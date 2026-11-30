
import { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const emptyForm = {
    title: "",
    content: "",
    category: "General"
};

const categories = [
    "General",
    "Academic",
    "Examination",
    "Events",
    "Urgent"
];

function Announcements() {
    const { user } = useAuth();

    const [announcements, setAnnouncements] = useState([]);
    const [formData, setFormData] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const canManage = ["admin", "lecturer"].includes(user?.role);

    const loadAnnouncements = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/announcements");

            setAnnouncements(response.data.announcements || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load announcements."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAnnouncements();
    }, []);

    const filteredAnnouncements = useMemo(() => {
        const term = search.toLowerCase();

        return announcements.filter(item => {
            const matchesSearch =
                item.title?.toLowerCase().includes(term) ||
                item.content?.toLowerCase().includes(term) ||
                item.category?.toLowerCase().includes(term);

            const matchesCategory =
                categoryFilter === "All" ||
                item.category === categoryFilter;

            return matchesSearch && matchesCategory;
        });
    }, [announcements, search, categoryFilter]);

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

    const openEditForm = (announcement) => {
        setEditingId(announcement._id);

        setFormData({
            title: announcement.title || "",
            content: announcement.content || "",
            category: announcement.category || "General"
        });

        setError("");
        setMessage("");
        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");
        setMessage("");

        try {
            if (editingId) {
                await API.put(
                    `/announcements/${editingId}`,
                    formData
                );

                setMessage("Announcement updated successfully.");
            } else {
                await API.post("/announcements", formData);

                setMessage("Announcement published successfully.");
            }

            setShowForm(false);
            setFormData(emptyForm);
            setEditingId(null);

            await loadAnnouncements();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save the announcement."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (announcement) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${announcement.title}"?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setMessage("");

            await API.delete(`/announcements/${announcement._id}`);

            setMessage("Announcement deleted successfully.");
            await loadAnnouncements();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete the announcement."
            );
        }
    };

    const getCategoryClass = (category) => {
        const classes = {
            General: "announcement-general",
            Academic: "announcement-academic",
            Examination: "announcement-examination",
            Events: "announcement-events",
            Urgent: "announcement-urgent"
        };

        return classes[category] || "announcement-general";
    };

    return (
        <div>
            <div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
                <div>
                    <h2>Announcements</h2>
                    <p>Stay informed about university news and updates.</p>
                </div>

                {canManage && (
                    <button
                        className="btn btn-success"
                        onClick={openAddForm}
                    >
                        <i className="bi bi-plus-lg me-2"></i>
                        Publish Announcement
                    </button>
                )}
            </div>

            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            {message && (
                <div className="alert alert-success">{message}</div>
            )}

            <div className="announcement-toolbar content-card">
                <div>
                    <h5 className="fw-bold mb-1">University Updates</h5>
                    <small className="text-muted">
                        {filteredAnnouncements.length} announcements displayed
                    </small>
                </div>

                <div className="announcement-filters">
                    <input
                        type="search"
                        className="form-control"
                        placeholder="Search announcements..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />

                    <select
                        className="form-select"
                        value={categoryFilter}
                        onChange={e => setCategoryFilter(e.target.value)}
                    >
                        <option value="All">All Categories</option>
                        {categories.map(category => (
                            <option key={category} value={category}>
                                {category}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {showForm && canManage && (
                <div className="content-card mb-4">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h5 className="fw-bold mb-0">
                            {editingId ? "Edit Announcement" : "New Announcement"}
                        </h5>

                        <button
                            type="button"
                            className="btn-close"
                            onClick={() => setShowForm(false)}
                            aria-label="Close"
                        ></button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="row g-3">
                            <div className="col-md-8">
                                <label className="form-label">
                                    Announcement Title
                                </label>

                                <input
                                    type="text"
                                    name="title"
                                    className="form-control"
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="Enter announcement title"
                                    required
                                />
                            </div>

                            <div className="col-md-4">
                                <label className="form-label">
                                    Category
                                </label>

                                <select
                                    name="category"
                                    className="form-select"
                                    value={formData.category}
                                    onChange={handleChange}
                                    required
                                >
                                    {categories.map(category => (
                                        <option key={category} value={category}>
                                            {category}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-12">
                                <label className="form-label">
                                    Announcement Content
                                </label>

                                <textarea
                                    name="content"
                                    className="form-control"
                                    rows="5"
                                    value={formData.content}
                                    onChange={handleChange}
                                    placeholder="Write the announcement details..."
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
                                        ? "Update Announcement"
                                        : "Publish Announcement"}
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

            {loading ? (
                <div className="content-card">
                    <p className="text-muted mb-0">Loading announcements...</p>
                </div>
            ) : (
                <div className="announcement-list">
                    {filteredAnnouncements.map(item => (
                        <article
                            className="content-card announcement-card"
                            key={item._id}
                        >
                            <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap">
                                <div className="announcement-heading">
                                    <span className={`announcement-category ${getCategoryClass(item.category)}`}>
                                        {item.category || "General"}
                                    </span>

                                    <h5 className="fw-bold mt-3 mb-2">
                                        {item.title}
                                    </h5>
                                </div>

                                <small className="text-muted">
                                    {item.createdAt
                                        ? new Date(item.createdAt).toLocaleDateString()
                                        : ""}
                                </small>
                            </div>

                            <p className="announcement-content">
                                {item.content}
                            </p>

                            <div className="announcement-footer">
                                <span>
                                    <i className="bi bi-person me-2"></i>
                                    {item.createdBy?.name || "University staff"}
                                </span>

                                {canManage && (
                                    <div className="d-flex gap-2">
                                        <button
                                            className="btn btn-sm btn-outline-success"
                                            onClick={() => openEditForm(item)}
                                        >
                                            <i className="bi bi-pencil me-1"></i>
                                            Edit
                                        </button>

                                        {user?.role === "admin" && (
                                            <button
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={() => handleDelete(item)}
                                            >
                                                <i className="bi bi-trash me-1"></i>
                                                Delete
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </article>
                    ))}

                    {filteredAnnouncements.length === 0 && (
                        <div className="content-card text-center py-5">
                            <i className="bi bi-megaphone display-5 text-muted"></i>
                            <h5 className="mt-3">No announcements found</h5>
                            <p className="text-muted mb-0">
                                There are no announcements matching your search.
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default Announcements;