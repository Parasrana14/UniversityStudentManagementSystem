import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Sidebar() {
    const { user } = useAuth();

    const isAdmin = user?.role === "admin";
    const isLecturer = user?.role === "lecturer";

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <div className="brand-icon">
                    <i className="bi bi-mortarboard-fill"></i>
                </div>
                <div>
                    <h5>UniManager</h5>
                    <small>Student Portal</small>
                </div>
            </div>

            <div className="sidebar-section">
                <small className="sidebar-heading">MAIN MENU</small>

                <NavLink to="/dashboard" className="sidebar-link">
                    <i className="bi bi-grid"></i>
                    Dashboard
                </NavLink>

                {(isAdmin || isLecturer) && (
                    <NavLink to="/students" className="sidebar-link">
                        <i className="bi bi-people"></i>
                        Students
                    </NavLink>
                )}

                <NavLink to="/courses" className="sidebar-link">
                    <i className="bi bi-book"></i>
                    Courses
                </NavLink>

                {(isAdmin || isLecturer) && (
                    <NavLink to="/attendance" className="sidebar-link">
                        <i className="bi bi-calendar-check"></i>
                        Attendance
                    </NavLink>
                )}

                <NavLink to="/assignments" className="sidebar-link">
                    <i className="bi bi-journal-text"></i>
                    Assignments
                </NavLink>

                <NavLink to="/announcements" className="sidebar-link">
                    <i className="bi bi-megaphone"></i>
                    Announcements
                </NavLink>
            </div>

            <div className="sidebar-section">
                <small className="sidebar-heading">ACCOUNT</small>

                <NavLink to="/profile" className="sidebar-link">
                    <i className="bi bi-person-circle"></i>
                    My Profile
                </NavLink>
            </div>

            <div className="sidebar-bottom">
                <div className="sidebar-user">
                    <div className="user-avatar">
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <strong>{user?.name}</strong>
                        <small>{user?.role}</small>
                    </div>
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;