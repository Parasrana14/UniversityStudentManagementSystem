
import { useAuth } from "../context/AuthContext";

function Profile() {
    const { user } = useAuth();

    const getInitials = (name) => {
        if (!name) return "U";

        return name
            .trim()
            .split(/\s+/)
            .map(part => part[0])
            .join("")
            .substring(0, 2)
            .toUpperCase();
    };

    const getRoleLabel = (role) => {
        const roles = {
            admin: "Administrator",
            lecturer: "Lecturer",
            student: "Student"
        };

        return roles[role] || "User";
    };

    return (
        <div>
            <div className="page-header">
                <h2>My Profile</h2>
                <p>View your university account information.</p>
            </div>

            <div className="row g-4">
                <div className="col-12 col-lg-4">
                    <div className="content-card profile-summary text-center">
                        <div className="profile-avatar">
                            {getInitials(user?.name)}
                        </div>

                        <h4 className="fw-bold mt-3 mb-1">
                            {user?.name || "User"}
                        </h4>

                        <p className="text-muted mb-3">
                            {user?.email || "Email not available"}
                        </p>

                        <span className="profile-role">
                            {getRoleLabel(user?.role)}
                        </span>
                    </div>
                </div>

                <div className="col-12 col-lg-8">
                    <div className="content-card">
                        <h5 className="fw-bold mb-4">
                            Account Information
                        </h5>

                        <div className="profile-information">
                            <div className="profile-information-row">
                                <span>Full Name</span>
                                <strong>{user?.name || "Not available"}</strong>
                            </div>

                            <div className="profile-information-row">
                                <span>Email Address</span>
                                <strong>{user?.email || "Not available"}</strong>
                            </div>

                            <div className="profile-information-row">
                                <span>Account Role</span>
                                <strong>{getRoleLabel(user?.role)}</strong>
                            </div>

                            <div className="profile-information-row">
                                <span>Account Status</span>
                                <strong className="text-success">Active</strong>
                            </div>
                        </div>
                    </div>

                    <div className="content-card mt-4">
                        <h5 className="fw-bold mb-3">
                            Account Security
                        </h5>

                        <div className="d-flex align-items-start gap-3">
                            <div className="profile-security-icon">
                                <i className="bi bi-shield-check"></i>
                            </div>

                            <div>
                                <h6 className="fw-semibold">
                                    Protected Account
                                </h6>

                                <p className="text-muted small mb-0">
                                    Your account uses password authentication
                                    and a secure login session.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Profile;