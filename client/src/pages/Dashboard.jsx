
import { useEffect, useMemo, useState } from "react";
import { Bar, Doughnut } from "react-chartjs-2";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Tooltip,
    Legend,
    Title
} from "chart.js";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Tooltip,
    Legend,
    Title
);

function Dashboard() {
    const { user } = useAuth();

    const isStaff = ["admin", "lecturer"].includes(user?.role);

    const [courses, setCourses] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [announcements, setAnnouncements] = useState([]);
    const [students, setStudents] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                setLoading(true);
                setError("");

                const requests = [
                    API.get("/courses"),
                    API.get("/assignments"),
                    API.get("/announcements")
                ];

                if (isStaff) {
                    requests.push(
                        API.get("/students"),
                        API.get("/attendance")
                    );
                }

                const results = await Promise.allSettled(requests);

                const getData = (result, key) => {
                    if (result.status !== "fulfilled") return [];
                    return result.value.data[key] || [];
                };

                setCourses(getData(results[0], "courses"));
                setAssignments(getData(results[1], "assignments"));
                setAnnouncements(getData(results[2], "announcements"));

                if (isStaff) {
                    setStudents(getData(results[3], "students"));
                    setAttendance(getData(results[4], "attendance"));
                }

                const failedRequests = results.filter(
                    result => result.status === "rejected"
                );

                if (failedRequests.length === results.length) {
                    setError("Unable to load dashboard information. Please check your connection.");
                }
            } catch {
                setError("Unable to load dashboard information.");
            } finally {
                setLoading(false);
            }
        };

        loadDashboard();
    }, [isStaff]);

    const attendanceCounts = useMemo(() => {
        return {
            present: attendance.filter(item => item.status === "Present").length,
            absent: attendance.filter(item => item.status === "Absent").length,
            late: attendance.filter(item => item.status === "Late").length
        };
    }, [attendance]);

    const assignmentCounts = useMemo(() => {
        const now = new Date();

        return {
            upcoming: assignments.filter(
                item => new Date(item.dueDate) >= now
            ).length,
            overdue: assignments.filter(
                item => new Date(item.dueDate) < now
            ).length
        };
    }, [assignments]);

    const attendanceChartData = {
        labels: ["Present", "Absent", "Late"],
        datasets: [
            {
                label: "Attendance Records",
                data: [
                    attendanceCounts.present,
                    attendanceCounts.absent,
                    attendanceCounts.late
                ],
                backgroundColor: ["#39845a", "#d96c5f", "#e9a66c"],
                borderWidth: 0
            }
        ]
    };

    const assignmentChartData = {
        labels: ["Upcoming", "Overdue"],
        datasets: [
            {
                label: "Assignments",
                data: [
                    assignmentCounts.upcoming,
                    assignmentCounts.overdue
                ],
                backgroundColor: ["#39845a", "#d96c5f"],
                borderWidth: 0
            }
        ]
    };

    const courseChartData = {
        labels: courses.map(course => course.courseCode),
        datasets: [
            {
                label: "Assignments",
                data: courses.map(course =>
                    assignments.filter(
                        assignment =>
                            assignment.course?._id === course._id
                    ).length
                ),
                backgroundColor: "#e9a66c",
                borderRadius: 6
            }
        ]
    };

    const upcomingAssignments = [...assignments]
        .filter(item => new Date(item.dueDate) >= new Date())
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 5);

    const recentAnnouncements = [...announcements]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

    const statCards = [
        {
            title: "Total Courses",
            value: courses.length,
            icon: "bi-book",
            color: "orange"
        },
        {
            title: "Assignments",
            value: assignments.length,
            icon: "bi-journal-text",
            color: "green"
        },
        {
            title: "Announcements",
            value: announcements.length,
            icon: "bi-megaphone",
            color: "orange"
        },
        ...(isStaff ? [
            {
                title: "Registered Students",
                value: students.length,
                icon: "bi-people",
                color: "green"
            },
            {
                title: "Attendance Records",
                value: attendance.length,
                icon: "bi-calendar-check",
                color: "orange"
            }
        ] : [])
    ];

    if (loading) {
        return (
            <div className="content-card">
                <p className="text-muted mb-0">
                    Loading dashboard...
                </p>
            </div>
        );
    }

    return (
        <div>
            <div className="page-header">
                <h2>Dashboard</h2>
                <p>
                    Welcome back, {user?.name || "User"}. Here is your
                    university management overview.
                </p>
            </div>

            {error && (
                <div className="alert alert-warning">{error}</div>
            )}

            {/* Summary cards */}
            <div className="row g-3 mb-4">
                {statCards.map((card, index) => (
                    <div
                        className="col-12 col-sm-6 col-xl-3"
                        key={index}
                    >
                        <div className="dashboard-stat-card">
                            <div className={`dashboard-stat-icon ${card.color}`}>
                                <i className={`bi ${card.icon}`}></i>
                            </div>

                            <div>
                                <p>{card.title}</p>
                                <h3>{card.value}</h3>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts */}
            <div className="row g-4 mb-4">
                {isStaff && (
                    <div className="col-12 col-lg-6">
                        <div className="content-card dashboard-chart-card">
                            <h5 className="fw-bold mb-4">
                                Attendance Overview
                            </h5>

                            {attendance.length === 0 ? (
                                <p className="text-muted">
                                    No attendance records are available yet.
                                </p>
                            ) : (
                                <div className="dashboard-doughnut">
                                    <Doughnut
                                        data={attendanceChartData}
                                        options={{
                                            responsive: true,
                                            maintainAspectRatio: false,
                                            plugins: {
                                                legend: {
                                                    position: "bottom"
                                                }
                                            }
                                        }}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div className={`col-12 ${isStaff ? "col-lg-6" : "col-lg-6"}`}>
                    <div className="content-card dashboard-chart-card">
                        <h5 className="fw-bold mb-4">
                            Assignment Deadlines
                        </h5>

                        {assignments.length === 0 ? (
                            <p className="text-muted">
                                No assignments are available yet.
                            </p>
                        ) : (
                            <div className="dashboard-doughnut">
                                <Doughnut
                                    data={assignmentChartData}
                                    options={{
                                        responsive: true,
                                        maintainAspectRatio: false,
                                        plugins: {
                                            legend: {
                                                position: "bottom"
                                            }
                                        }
                                    }}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Course assignment chart */}
            {isStaff && (
                <div className="content-card mb-4">
                    <h5 className="fw-bold mb-4">
                        Assignments by Course
                    </h5>

                    {courses.length === 0 ? (
                        <p className="text-muted">
                            No courses are available yet.
                        </p>
                    ) : (
                        <div className="dashboard-bar-chart">
                            <Bar
                                data={courseChartData}
                                options={{
                                    responsive: true,
                                    maintainAspectRatio: false,
                                    plugins: {
                                        legend: {
                                            display: false
                                        }
                                    },
                                    scales: {
                                        y: {
                                            beginAtZero: true,
                                            ticks: {
                                                precision: 0
                                            }
                                        }
                                    }
                                }}
                            />
                        </div>
                    )}
                </div>
            )}

            {/* Recent announcements and upcoming assignments */}
            <div className="row g-4">
                <div className="col-12 col-lg-6">
                    <div className="content-card h-100">
                        <h5 className="fw-bold mb-3">
                            Recent Announcements
                        </h5>

                        {recentAnnouncements.length === 0 ? (
                            <p className="text-muted">
                                No announcements available.
                            </p>
                        ) : (
                            recentAnnouncements.map(item => (
                                <div
                                    className="dashboard-list-item"
                                    key={item._id}
                                >
                                    <div>
                                        <strong>{item.title}</strong>
                                        <p>{item.category}</p>
                                    </div>

                                    <small>
                                        {item.createdAt
                                            ? new Date(item.createdAt).toLocaleDateString()
                                            : ""}
                                    </small>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="col-12 col-lg-6">
                    <div className="content-card h-100">
                        <h5 className="fw-bold mb-3">
                            Upcoming Assignments
                        </h5>

                        {upcomingAssignments.length === 0 ? (
                            <p className="text-muted">
                                No upcoming assignments.
                            </p>
                        ) : (
                            upcomingAssignments.map(item => (
                                <div
                                    className="dashboard-list-item"
                                    key={item._id}
                                >
                                    <div>
                                        <strong>{item.title}</strong>
                                        <p>
                                            {item.course?.courseName || "Course"}
                                        </p>
                                    </div>

                                    <small>
                                        {new Date(item.dueDate).toLocaleDateString()}
                                    </small>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;