
import { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const emptyForm = {
    title: "",
    description: "",
    course: "",
    dueDate: ""
};

function Assignments() {
    const { user } = useAuth();

    const [assignments, setAssignments] = useState([]);
    const [courses, setCourses] = useState([]);
    const [search, setSearch] = useState("");
    const [courseFilter, setCourseFilter] = useState("All");
    const [formData, setFormData] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const canManage = ["admin", "lecturer"].includes(user?.role);

    // Load assignments and courses
    const loadData = async () => {
        try {
            setLoading(true);

            const [assignmentResponse, courseResponse] = await Promise.all([
                API.get("/assignments"),
                API.get("/courses")
            ]);

            setAssignments(
                assignmentResponse.data.assignments || []
            );

            setCourses(
                courseResponse.data.courses || []
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to retrieve assignments."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // Search and filter assignments
    const filteredAssignments = useMemo(() => {
        const term = search.toLowerCase();

        return assignments.filter(assignment => {
            const matchesSearch =
                assignment.title?.toLowerCase().includes(term) ||
                assignment.description?.toLowerCase().includes(term) ||
                assignment.course?.courseName?.toLowerCase().includes(term);

            const matchesCourse =
                courseFilter === "All" ||
                assignment.course?._id === courseFilter;

            return matchesSearch && matchesCourse;
        });
    }, [assignments, search, courseFilter]);

    // Assignment statistics
    const now = new Date();

    const upcomingCount = assignments.filter(
        item => new Date(item.dueDate) >= now
    ).length;

    const overdueCount = assignments.filter(
        item => new Date(item.dueDate) < now
    ).length;

    // Handle form changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Open create form
    const openAddForm = () => {
        setEditingId(null);
        setFormData(emptyForm);
        setError("");
        setMessage("");
        setShowForm(true);
    };

    // Open edit form
    const openEditForm = (assignment) => {
        setEditingId(assignment._id);

        setFormData({
            title: assignment.title || "",
            description: assignment.description || "",
            course: assignment.course?._id || "",
            dueDate: assignment.dueDate
                ? new Date(assignment.dueDate).toISOString().split("T")[0]
                : ""
        });

        setError("");
        setMessage("");
        setShowForm(true);
    };

    // Create or update assignment
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");

        try {
            setSaving(true);

            if (editingId) {
                await API.put(
                    `/assignments/${editingId}`,
                    formData
                );

                setMessage("Assignment updated successfully.");
            } else {
                await API.post("/assignments", formData);

                setMessage("Assignment created successfully.");
            }

            setShowForm(false);
            setFormData(emptyForm);
            setEditingId(null);

            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save assignment."
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete assignment
    const handleDelete = async (assignment) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${assignment.title}"?`
        );

        if (!confirmed) return;

        try {
            await API.delete(`/assignments/${assignment._id}`);

            setMessage("Assignment deleted successfully.");
            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete assignment."
            );
        }
    };

    return (
        <div>
            <div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
                <div>
                    <h2>Assignment Management</h2>
                    <p>View and manage academic assignments and deadlines.</p>
                </div>

                {canManage && (
                    <button
                        className="btn btn-success"
                        onClick={openAddForm}
                    >
                        <i className="bi bi-plus-lg me-2"></i>
                        Create Assignment
                    </button>
                )}
            </div>

            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            {message && (
                <div className="alert alert-success">{message}</div>
            )}

            {/* Assignment statistics */}
            <div className="row g-3 mb-4">
                <div className="col-12 col-sm-6 col-lg-4">
                    <div className="attendance-summary">
                        <span>Total Assignments</span>
                        <h3>{assignments.length}</h3>
                        <small>Published assignments</small>
                    </div>
                </div>

                <div className="col-12 col-sm-6 col-lg-4">
                    <div className="attendance-summary present-summary">
                        <span>Upcoming</span>
                        <h3>{upcomingCount}</h3>
                        <small>Future deadlines</small>
                    </div>
                </div>

                <div className="col-12 col-sm-6 col-lg-4">
                    <div className="attendance-summary absent-summary">
                        <span>Overdue</span>
                        <h3>{overdueCount}</h3>
                        <small>Past deadlines</small>
                    </div>
                </div>
            </div>

            {/* Assignment form */}
            {showForm && canManage && (
                <div className="content-card">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h5 className="fw-bold mb-0">
                            {editingId ? "Edit Assignment" : "Create New Assignment"}
                        </h5>

                        <button
                            className="btn-close"
                            onClick={() => setShowForm(false)}
                            aria-label="Close"
                        ></button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="row g-3">

                            <div className="col-md-6">
                                <label className="form-label">
                                    Assignment Title
                                </label>

                                <input
                                    type="text"
                                    name="title"
                                    className="form-control"
                                    placeholder="Enter assignment title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="form-label">
                                    Associated Course
                                </label>

                                <select
                                    name="course"
                                    className="form-select"
                                    value={formData.course}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select a course</option>

                                    {courses.map(course => (
                                        <option
                                            key={course._id}
                                            value={course._id}
                                        >
                                            {course.courseCode} - {course.courseName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-6">
                                <label className="form-label">
                                    Submission Deadline
                                </label>

                                <input
                                    type="date"
                                    name="dueDate"
                                    className="form-control"
                                    value={formData.dueDate}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-12">
                                <label className="form-label">
                                    Assignment Description
                                </label>

                                <textarea
                                    name="description"
                                    className="form-control"
                                    rows="4"
                                    placeholder="Enter assignment instructions and requirements..."
                                    value={formData.description}
                                    onChange={handleChange}
                                    required
                                ></textarea>
                            </div>

                        </div>

                        <div className="d-flex gap-2 mt-4">
                            <button
                                type="submit"
                                className="btn btn-success"
                                disabled={saving}
                            >
                                {saving
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Assignment"
                                        : "Publish Assignment"}
                            </button>

                            <button
                                type="button"
                                className="btn btn-light border"
                                onClick={() => setShowForm(false)}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Assignment listing */}
            <div className="content-card">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                    <div>
                        <h5 className="fw-bold mb-1">
                            Published Assignments
                        </h5>

                        <small className="text-muted">
                            {filteredAssignments.length} assignments displayed
                        </small>
                    </div>

                    <div className="d-flex gap-2 flex-wrap assignment-filters">
                        <input
                            type="search"
                            className="form-control"
                            placeholder="Search assignments..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />

                        <select
                            className="form-select"
                            value={courseFilter}
                            onChange={e => setCourseFilter(e.target.value)}
                        >
                            <option value="All">All Courses</option>

                            {courses.map(course => (
                                <option key={course._id} value={course._id}>
                                    {course.courseName}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {loading ? (
                    <p className="text-muted">Loading assignments...</p>
                ) : (
                    <div className="row g-3">

                        {filteredAssignments.map(assignment => {
                            const isOverdue = new Date(assignment.dueDate) < now;

                            return (
                                <div
                                    className="col-12 col-lg-6"
                                    key={assignment._id}
                                >
                                    <div className="assignment-card">

                                        <div className="d-flex justify-content-between align-items-start gap-2">
                                            <div className="assignment-icon">
                                                <i className="bi bi-journal-text"></i>
                                            </div>

                                            <span className={`badge ${isOverdue ? "text-bg-danger" : "text-bg-success"}`}>
                                                {isOverdue ? "Overdue" : "Upcoming"}
                                            </span>
                                        </div>

                                        <h5 className="fw-bold mt-3">
                                            {assignment.title}
                                        </h5>

                                        <span className="badge text-bg-light mb-2">
                                            {assignment.course?.courseName || "Course"}
                                        </span>

                                        <p className="text-muted assignment-description">
                                            {assignment.description}
                                        </p>

                                        <div className="assignment-meta">
                                            <span>
                                                <i className="bi bi-calendar-event me-2"></i>
                                                Due: {new Date(assignment.dueDate).toLocaleDateString()}
                                            </span>

                                            <span>
                                                <i className="bi bi-person me-2"></i>
                                                {assignment.createdBy?.name || "Academic staff"}
                                            </span>
                                        </div>

                                        {canManage && (
                                            <div className="d-flex gap-2 mt-3">
                                                <button
                                                    className="btn btn-sm btn-outline-success"
                                                    onClick={() => openEditForm(assignment)}
                                                >
                                                    <i className="bi bi-pencil me-1"></i>
                                                    Edit
                                                </button>

                                                <button
                                                    className="btn btn-sm btn-outline-danger"
                                                    onClick={() => handleDelete(assignment)}
                                                >
                                                    <i className="bi bi-trash me-1"></i>
                                                    Delete
                                                </button>
                                            </div>
                                        )}

                                    </div>
                                </div>
                            );
                        })}

                        {filteredAssignments.length === 0 && (
                            <div className="col-12 text-center py-5">
                                <i className="bi bi-journal-x display-5 text-muted"></i>

                                <p className="text-muted mt-3">
                                    No assignments found.
                                </p>
                            </div>
                        )}

                    </div>
                )}
            </div>
        </div>
    );
}

export default Assignments;