const express = require("express");
const router = express.Router();

const {
    getAttendance,
    getAttendanceByStudent,
    getAttendanceByCourse,
    createAttendance,
    updateAttendance,
    deleteAttendance
} = require("../controllers/attendanceController");

const { protect, authorize } = require("../middleware/authMiddleware");

// View attendance records
router.get("/", protect, authorize("admin", "lecturer"), getAttendance);

// View attendance by student
router.get("/student/:studentId", protect, authorize("admin", "lecturer"), getAttendanceByStudent);

// View attendance by course
router.get("/course/:courseId", protect, authorize("admin", "lecturer"), getAttendanceByCourse);

// Record attendance
router.post("/", protect, authorize("admin", "lecturer"), createAttendance);

// Update attendance
router.put("/:id", protect, authorize("admin", "lecturer"), updateAttendance);

// Delete attendance
router.delete("/:id", protect, authorize("admin"), deleteAttendance);

module.exports = router;