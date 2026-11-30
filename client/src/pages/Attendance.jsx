
import { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const emptyForm = {
    student: "",
    course: "",
    date: new Date().toISOString().split("T")[0],
    status: "Present"
};

function Attendance() {
    const { user } = useAuth();

    const [records, setRecords] = useState([]);
    const [students, setStudents] = useState([]);
    const [courses, setCourses] = useState([]);
    const [formData, setFormData] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const isAdmin = user?.role === "admin";

    // Load attendance, students and courses
    const loadData = async () => {
        try {
            setLoading(true);

            const [attendanceResponse, studentResponse, courseResponse] =
                await Promise.all([
                    API.get("/attendance"),
                    API.get("/students"),
                    API.get("/courses")
                ]);

            setRecords(attendanceResponse.data.attendance || []);
            setStudents(studentResponse.data.students || []);
            setCourses(courseResponse.data.courses || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to retrieve attendance information."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // Search and filter attendance
    const filteredRecords = useMemo(() => {
        const term = search.toLowerCase();

        return records.filter(record => {
            const studentName = record.student?.user?.name || "";
            const studentId = record.student?.studentId || "";
            const courseName = record.course?.courseName || "";

            const matchesSearch =
                studentName.toLowerCase().includes(term) ||
                studentId.toLowerCase().includes(term) ||
                courseName.toLowerCase().includes(term);

            const matchesStatus =
                statusFilter === "All" ||
                record.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [records, search, statusFilter]);

    // Attendance summary
    const presentCount = records.filter(
        record => record.status === "Present"
    ).length;

    const absentCount = records.filter(
        record => record.status === "Absent"
    ).length;

    const lateCount = records.filter(
        record => record.status === "Late"
    ).length;

    const openAddForm = () => {
        setEditingId(null);
        setFormData(emptyForm);
        setError("");
        setMessage("");
        setShowForm(true);
    };

    // Update input values
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Open status editing form
    const openEditForm = (record) => {
        setEditingId(record._id);

        setFormData({
            student: record.student?._id || "",
            course: record.course?._id || "",
            date: record.date
                ? new Date(record.date).toISOString().split("T")[0]
                : "",
            status: record.status
        });

        setError("");
        setMessage("");
        setShowForm(true);
    };

    // Create or update attendance
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");

        try {
            setSaving(true);

            if (editingId) {
                await API.put(`/attendance/${editingId}`, {
                    status: formData.status
                });

                setMessage("Attendance updated successfully.");
            } else {
                await API.post("/attendance", formData);

                setMessage("Attendance recorded successfully.");
            }

            setShowForm(false);
            setFormData(emptyForm);
            setEditingId(null);

            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save attendance."
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete attendance
    const handleDelete = async (record) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this attendance record?"
        );

        if (!confirmed) return;

        try {
            await API.delete(`/attendance/${record._id}`);

            setMessage("Attendance record deleted successfully.");
            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete attendance record."
            );
        }
    };

    const getStatusClass = (status) => {
        if (status === "Present") return "attendance-present";
        if (status === "Absent") return "attendance-absent";
        return "attendance-late";
    };

    return (
        <div>
            <div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
                <div>
                    <h2>Attendance Management</h2>
                    <p>Record and monitor student attendance.</p>
                </div>

                <button
                    className="btn btn-success"
                    onClick={openAddForm}
                >
                    <i className="bi bi-plus-lg me-2"></i>
                    Record Attendance
                </button>
            </div>

            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            {message && (
                <div className="alert alert-success">{message}</div>
            )}

            {/* Attendance statistics */}
            <div className="row g-3 mb-4">
                <div className="col-12 col-sm-4">
                    <div className="attendance-summary present-summary">
                        <span>Present</span>
                        <h3>{presentCount}</h3>
                        <small>Attendance records</small>
                    </div>
                </div>

                <div className="col-12 col-sm-4">
                    <div className="attendance-summary absent-summary">
                        <span>Absent</span>
                        <h3>{absentCount}</h3>
                        <small>Attendance records</small>
                    </div>
                </div>

                <div className="col-12 col-sm-4">
                    <div className="attendance-summary late-summary">
                        <span>Late</span>
                        <h3>{lateCount}</h3>
                        <small>Attendance records</small>
                    </div>
                </div>
            </div>

            {/* Attendance form */}
            {showForm && (
                <div className="content-card">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h5 className="fw-bold mb-0">
                            {editingId ? "Update Attendance" : "Record New Attendance"}
                        </h5>

                        <button
                            className="btn-close"
                            onClick={() => setShowForm(false)}
                            aria-label="Close"
                        ></button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="row g-3">

                            {!editingId && (
                                <>
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Select Student
                                        </label>

                                        <select
                                            name="student"
                                            className="form-select"
                                            value={formData.student}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">
                                                Choose student
                                            </option>

                                            {students.map(student => (
                                                <option
                                                    key={student._id}
                                                    value={student._id}
                                                >
                                                    {student.user?.name} ({student.studentId})
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Select Course
                                        </label>

                                        <select
                                            name="course"
                                            className="form-select"
                                            value={formData.course}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">
                                                Choose course
                                            </option>

                                            {courses.map(course => (
                                                <option
                                                    key={course._id}
                                                    value={course._id}
                                                >
                                                    {course.courseName}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Attendance Date
                                        </label>

                                        <input
                                            type="date"
                                            name="date"
                                            className="form-control"
                                            value={formData.date}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </>
                            )}

                            <div className="col-md-6">
                                <label className="form-label">
                                    Attendance Status
                                </label>

                                <select
                                    name="status"
                                    className="form-select"
                                    value={formData.status}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="Present">Present</option>
                                    <option value="Absent">Absent</option>
                                    <option value="Late">Late</option>
                                </select>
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
                                        ? "Update Attendance"
                                        : "Save Attendance"}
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

            {/* Attendance records */}
            <div className="content-card">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                    <div>
                        <h5 className="fw-bold mb-1">
                            Attendance Records
                        </h5>

                        <small className="text-muted">
                            {records.length} total records
                        </small>
                    </div>

                    <div className="d-flex gap-2 flex-wrap">
                        <input
                            type="search"
                            className="form-control attendance-search"
                            placeholder="Search records..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />

                        <select
                            className="form-select attendance-filter"
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All Statuses</option>
                            <option value="Present">Present</option>
                            <option value="Absent">Absent</option>
                            <option value="Late">Late</option>
                        </select>
                    </div>
                </div>

                {loading ? (
                    <p className="text-muted">Loading attendance records...</p>
                ) : (
                    <div className="table-responsive">
                        <table className="table table-hover">
                            <thead>
                                <tr>
                                    <th>Student</th>
                                    <th>Student ID</th>
                                    <th>Course</th>
                                    <th>Date</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredRecords.map(record => (
                                    <tr key={record._id}>
                                        <td>
                                            {record.student?.user?.name || "Unknown"}
                                        </td>

                                        <td>
                                            {record.student?.studentId || "N/A"}
                                        </td>

                                        <td>
                                            {record.course?.courseName || "Unknown"}
                                        </td>

                                        <td>
                                            {new Date(record.date).toLocaleDateString()}
                                        </td>

                                        <td>
                                            <span className={`attendance-badge ${getStatusClass(record.status)}`}>
                                                {record.status}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="d-flex gap-2">
                                                <button
                                                    className="btn btn-sm btn-outline-success"
                                                    onClick={() => openEditForm(record)}
                                                    title="Update status"
                                                >
                                                    <i className="bi bi-pencil"></i>
                                                </button>

                                                {isAdmin && (
                                                    <button
                                                        className="btn btn-sm btn-outline-danger"
                                                        onClick={() => handleDelete(record)}
                                                        title="Delete record"
                                                    >
                                                        <i className="bi bi-trash"></i>
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {filteredRecords.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="text-center text-muted py-4">
                                            No attendance records found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Attendance;