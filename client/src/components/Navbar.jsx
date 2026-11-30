import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <header className="top-navbar">
            <div>
                <h6>University Student Management System</h6>
                <small>Academic Management Portal</small>
            </div>

            <div className="navbar-user">
                <div className="navbar-user-info">
                    <strong>{user?.name}</strong>
                    <small>{user?.role}</small>
                </div>

                <button
                    className="btn btn-outline-danger btn-sm"
                    onClick={handleLogout}
                >
                    <i className="bi bi-box-arrow-right me-1"></i>
                    Logout
                </button>
            </div>
        </header>
    );
}

export default Navbar;