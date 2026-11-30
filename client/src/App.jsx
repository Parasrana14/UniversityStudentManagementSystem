import { Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./components/AppLayout";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Courses from "./pages/Courses";
import Attendance from "./pages/Attendance";
import Assignments from "./pages/Assignments";
import Announcements from "./pages/Announcements";
import Profile from "./pages/Profile";

function App() {
    return (
        <AuthProvider>
            <Routes>

                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route element={<ProtectedRoute />}>
                    <Route element={<AppLayout />}>

                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/courses" element={<Courses />} />
                        <Route path="/assignments" element={<Assignments />} />
                        <Route path="/announcements" element={<Announcements />} />
                        <Route path="/profile" element={<Profile />} />

                        <Route element={
                            <ProtectedRoute allowedRoles={["admin", "lecturer"]} />
                        }>
                            <Route path="/students" element={<Students />} />
                            <Route path="/attendance" element={<Attendance />} />
                        </Route>

                    </Route>
                </Route>

                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />

            </Routes>
        </AuthProvider>
    );
}

export default App;