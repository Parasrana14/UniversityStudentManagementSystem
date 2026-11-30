
import { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const emptyForm = {
    courseCode: "",
    courseName: "",
    description: "",
    lecturer: "",
    duration: ""
};

function Courses() {
    const { user } = useAuth();

    const [courses, setCourses] = useState([]);
    const [search, setSearch] = useState("");
    const [formData, setFormData] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const isAdmin = user?.role === "admin";

    // Retrieve courses
    const loadCourses = async () => {
        try {
            setLoading(true);

            const response = await API.get("/courses");
            setCourses(response.data.courses || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to retrieve courses."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCourses();
    }, []);

    // Search courses
    const filteredCourses = useMemo(() => {
        const term = search.toLowerCase();

        return courses.filter(course =>
            course.courseCode?.toLowerCase().includes(term) ||
            course.courseName?.toLowerCase().includes(term) ||
            course.lecturer?.toLowerCase().includes(term)
        );
    }, [courses, search]);

    // Handle input changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Open add form
    const openAddForm = () => {
        setEditingId(null);
        setFormData(emptyForm);
        setError("");
        setMessage("");
        setShowForm(true);
    };

    // Open edit form
    const openEditForm = (course) => {
        setEditingId(course._id);

        setFormData({
            courseCode: course.courseCode || "",
            courseName: course.courseName || "",
            description: course.description || "",
            lecturer: course.lecturer || "",
            duration: course.duration || ""
        });

        setError("");
        setMessage("");
        setShowForm(true);
    };

    // Create or update course
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");

        try {
            setSaving(true);

            const payload = {
                ...formData,
                courseCode: formData.courseCode.trim().toUpperCase()
            };

            if (editingId) {
                await API.put(`/courses/${editingId}`, payload);
                setMessage("Course updated successfully.");
            } else {
                await API.post("/courses", payload);
                setMessage("Course created successfully.");
            }

            setShowForm(false);
            setFormData(emptyForm);
            setEditingId(null);

            await loadCourses();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save course information."
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete course
    const handleDelete = async (course) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${course.courseName}?`
        );

        if (!confirmed) return;

        try {
            await API.delete(`/courses/${course._id}`);

            setMessage("Course deleted successfully.");
            await loadCourses();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete course."
            );
        }
    };

    return (
        <div>
            <div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
                <div>
                    <h2>Course Management</h2>
                    <p>Manage university courses and academic information.</p>
                </div>

                {isAdmin && (
                    <button
                        className="btn btn-success"
                        onClick={openAddForm}
                    >
                        <i className="bi bi-plus-lg me-2"></i>
                        Add Course
                    </button>
                )}
            </div>

            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            {message && (
                <div className="alert alert-success">{message}</div>
            )}

            {showForm && isAdmin && (
                <div className="content-card">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h5 className="fw-bold mb-0">
                            {editingId ? "Edit Course" : "Add New Course"}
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
                                    Course Code
                                </label>

                                <input
                                    type="text"
                                    name="courseCode"
                                    className="form-control"
                                    placeholder="Example: CS101"
                                    value={formData.courseCode}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="form-label">
                                    Course Name
                                </label>

                                <input
                                    type="text"
                                    name="courseName"
                                    className="form-control"
                                    placeholder="Enter course name"
                                    value={formData.courseName}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="form-label">
                                    Lecturer Name
                                </label>

                                <input
                                    type="text"
                                    name="lecturer"
                                    className="form-control"
                                    placeholder="Enter lecturer name"
                                    value={formData.lecturer}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="form-label">
                                    Course Duration
                                </label>

                                <input
                                    type="text"
                                    name="duration"
                                    className="form-control"
                                    placeholder="Example: 3 Years"
                                    value={formData.duration}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-12">
                                <label className="form-label">
                                    Course Description
                                </label>

                                <textarea
                                    name="description"
                                    className="form-control"
                                    rows="3"
                                    placeholder="Describe the course..."
                                    value={formData.description}
                                    onChange={handleChange}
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
                                        ? "Update Course"
                                        : "Create Course"}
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

            <div className="content-card">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                    <div>
                        <h5 className="fw-bold mb-1">Available Courses</h5>

                        <small className="text-muted">
                            {courses.length} courses registered
                        </small>
                    </div>

                    <input
                        type="search"
                        className="form-control course-search"
                        placeholder="Search courses..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {loading ? (
                    <p className="text-muted">Loading courses...</p>
                ) : (
                    <div className="row g-3">

                        {filteredCourses.map(course => (
                            <div className="col-12 col-md-6 col-xl-4" key={course._id}>
                                <div className="course-card">

                                    <div className="d-flex justify-content-between align-items-start">
                                        <div className="course-icon">
                                            <i className="bi bi-book-half"></i>
                                        </div>

                                        <span className="badge text-bg-light">
                                            {course.courseCode}
                                        </span>
                                    </div>

                                    <h5 className="fw-bold mt-3">
                                        {course.courseName}
                                    </h5>

                                    <p className="text-muted course-description">
                                        {course.description || "No description available."}
                                    </p>

                                    <div className="course-details">
                                        <p>
                                            <i className="bi bi-person me-2"></i>
                                            {course.lecturer || "Lecturer not assigned"}
                                        </p>

                                        <p>
                                            <i className="bi bi-clock me-2"></i>
                                            {course.duration}
                                        </p>
                                    </div>

                                    {isAdmin && (
                                        <div className="d-flex gap-2 mt-3">
                                            <button
                                                className="btn btn-sm btn-outline-success"
                                                onClick={() => openEditForm(course)}
                                            >
                                                <i className="bi bi-pencil me-1"></i>
                                                Edit
                                            </button>

                                            <button
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={() => handleDelete(course)}
                                            >
                                                <i className="bi bi-trash me-1"></i>
                                                Delete
                                            </button>
                                        </div>
                                    )}

                                </div>
                            </div>
                        ))}

                        {filteredCourses.length === 0 && (
                            <div className="col-12 text-center py-5">
                                <i className="bi bi-book display-5 text-muted"></i>
                                <p className="text-muted mt-3">
                                    No courses found.
                                </p>
                            </div>
                        )}

                    </div>
                )}
            </div>
        </div>
    );
}

export default Courses;