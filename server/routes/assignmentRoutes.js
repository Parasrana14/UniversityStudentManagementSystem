const express = require("express");
const router = express.Router();

const {
    getAssignments,
    getAssignmentById,
    getAssignmentsByCourse,
    createAssignment,
    updateAssignment,
    deleteAssignment
} = require("../controllers/assignmentController");

const { protect, authorize } = require("../middleware/authMiddleware");

// View all assignments
router.get("/", protect, getAssignments);

// View assignments by course
router.get("/course/:courseId", protect, getAssignmentsByCourse);

// View individual assignment
router.get("/:id", protect, getAssignmentById);

// Create assignment
router.post("/", protect, authorize("admin", "lecturer"), createAssignment);

// Update assignment
router.put("/:id", protect, authorize("admin", "lecturer"), updateAssignment);

// Delete assignment
router.delete("/:id", protect, authorize("admin", "lecturer"), deleteAssignment);

module.exports = router;