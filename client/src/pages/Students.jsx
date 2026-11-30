import { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const emptyForm = {
    name: "",
    email: "",
    password: "",
    studentId: "",
    phone: "",
    address: "",
    course: "",
    enrollmentDate: new Date().toISOString().split("T")[0]
};

function Students() {
    const { user } = useAuth();

    const [students, setStudents] = useState([]);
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

    const loadData = async () => {
        try {
            setLoading(true);
            const [studentResponse, courseResponse] = await Promise.all([
                API.get("/students"),
                API.get("/courses")
            ]);

            setStudents(studentResponse.data.students || []);
            setCourses(courseResponse.data.courses || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load student records."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filteredStudents = useMemo(() => {
        const term = search.toLowerCase();

        return students.filter((student) => {
            const name = student.user?.name || "";
            const email = student.user?.email || "";

            return (
                name.toLowerCase().includes(term) ||
                email.toLowerCase().includes(term) ||
                student.studentId?.toLowerCase().includes(term) ||
                student.course?.toLowerCase().includes(term)
            );
        });
    }, [students, search]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const openAddForm = () => {
        setEditingId(null);
        setFormData(emptyForm);
        setError("");
        setMessage("");
        setShowForm(true);
    };

    const openEditForm = (student) => {
        setEditingId(student._id);

        setFormData({
            name: student.user?.name || "",
            email: student.user?.email || "",
            password: "",
            studentId: student.studentId || "",
            phone: student.phone || "",
            address: student.address || "",
            course: student.course || "",
            enrollmentDate: student.enrollmentDate
                ? new Date(student.enrollmentDate).toISOString().split("T")[0]
                : ""
        });

        setError("");
        setMessage("");
        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        if (!editingId && formData.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        try {
            setSaving(true);

            const payload = { ...formData };

            if (editingId) {
                delete payload.password;

                await API.put(`/students/${editingId}`, payload);
                setMessage("Student details updated successfully.");
            } else {
                await API.post("/students", payload);
                setMessage("Student account and profile created successfully.");
            }

            setShowForm(false);
            setFormData(emptyForm);
            setEditingId(null);

            await loadData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save student information."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (student) => {
        const confirmed = window.confirm(
            `Delete the student account for ${student.user?.name || "this student"}?`
        );

        if (!confirmed) return;

        try {
            await API.delete(`/students/${student._id}`);
            setMessage("Student account and profile deleted successfully.");
            await loadData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete student."
            );
        }
    };

    return (
        <div>
            <div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
                <div>
                    <h2>Student Management</h2>
                    <p>Manage student accounts and academic information.</p>
                </div>

                {isAdmin && (
                    <button className="btn btn-success" onClick={openAddForm}>
                        <i className="bi bi-plus-lg me-2"></i>
                        Add Student
                    </button>
                )}
            </div>

            {error && <div className="alert alert-danger">{error}</div>}
            {message && <div className="alert alert-success">{message}</div>}

            {showForm && isAdmin && (
                <div className="content-card">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h5 className="fw-bold mb-0">
                            {editingId ? "Edit Student" : "Add New Student"}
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
                                <label className="form-label">Full Name</label>
                                <input
                                    className="form-control"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="form-label">Email Address</label>
                                <input
                                    type="email"
                                    className="form-control"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            {!editingId && (
                                <div className="col-md-6">
                                    <label className="form-label">Initial Password</label>
                                    <input
                                        type="password"
                                        className="form-control"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        minLength={8}
                                        required
                                    />
                                    <small className="text-muted">
                                        Minimum 8 characters
                                    </small>
                                </div>
                            )}

                            <div className="col-md-6">
                                <label className="form-label">Student ID</label>
                                <input
                                    className="form-control"
                                    name="studentId"
                                    value={formData.studentId}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="form-label">Phone</label>
                                <input
                                    className="form-control"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="col-md-6">
                                <label className="form-label">Course</label>
                                <select
                                    className="form-select"
                                    name="course"
                                    value={formData.course}
                                    onChange={handleChange}
                                >
                                    <option value="">Select a course</option>
                                    {courses.map((course) => (
                                        <option
                                            key={course._id}
                                            value={course.courseName}
                                        >
                                            {course.courseName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-6">
                                <label className="form-label">Enrollment Date</label>
                                <input
                                    type="date"
                                    className="form-control"
                                    name="enrollmentDate"
                                    value={formData.enrollmentDate}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="col-12">
                                <label className="form-label">Address</label>
                                <textarea
                                    className="form-control"
                                    name="address"
                                    rows="2"
                                    value={formData.address}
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
                                {saving ? "Saving..." : editingId ? "Update Student" : "Create Student"}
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
                        <h5 className="fw-bold mb-1">Student Records</h5>
                        <small className="text-muted">
                            {students.length} registered student profiles
                        </small>
                    </div>

                    <input
                        type="search"
                        className="form-control student-search"
                        placeholder="Search by name, email or ID..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {loading ? (
                    <p className="text-muted">Loading student records...</p>
                ) : (
                    <div className="table-responsive">
                        <table className="table table-hover">
                            <thead>
                                <tr>
                                    <th>Student ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Course</th>
                                    <th>Phone</th>
                                    {isAdmin && <th>Actions</th>}
                                </tr>
                            </thead>

                            <tbody>
                                {filteredStudents.map((student) => (
                                    <tr key={student._id}>
                                        <td>{student.studentId}</td>
                                        <td>{student.user?.name || "Unknown"}</td>
                                        <td>{student.user?.email || "Unknown"}</td>
                                        <td>{student.course || "Not assigned"}</td>
                                        <td>{student.phone || "Not provided"}</td>

                                        {isAdmin && (
                                            <td>
                                                <div className="d-flex gap-2">
                                                    <button
                                                        className="btn btn-sm btn-outline-success"
                                                        onClick={() => openEditForm(student)}
                                                        title="Edit student"
                                                    >
                                                        <i className="bi bi-pencil"></i>
                                                    </button>

                                                    <button
                                                        className="btn btn-sm btn-outline-danger"
                                                        onClick={() => handleDelete(student)}
                                                        title="Delete student"
                                                    >
                                                        <i className="bi bi-trash"></i>
                                                    </button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))}

                                {filteredStudents.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={isAdmin ? 6 : 5}
                                            className="text-center text-muted py-4"
                                        >
                                            No student records found.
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

export default Students;