const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const studentRoutes = require("./routes/studentRoutes");
const courseRoutes = require("./routes/courseRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const assignmentRoutes = require("./routes/assignmentRoutes");
const announcementRoutes = require("./routes/announcementRoutes");

const { protect } = require("./middleware/authMiddleware");
const { authLimiter } = require("./middleware/rateLimitMiddleware");

const app = express();

// Security headers
app.use(helmet());

// Allow requests from the React frontend
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Limit incoming JSON request size
app.use(express.json({ limit: "10kb" }));

// API status route
app.get("/", (req, res) => {
    res.json({
        message: "University Student Management System API is running"
    });
});

// Authentication routes
app.use("/api/auth", authLimiter, authRoutes);

// Protected application routes
app.use("/api/students", studentRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/announcements", announcementRoutes);

// User profile route
app.get("/api/auth/profile", protect, (req, res) => {
    res.json({
        message: "Authentication successful",
        user: req.user
    });
});

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        message: "API endpoint not found."
    });
});

// General error handler
app.use((err, req, res, next) => {
    console.error("Server error:", err.message);

    res.status(err.status || 500).json({
        message: err.status && err.status < 500
            ? err.message
            : "An internal server error occurred."
    });
});

// Start application
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();