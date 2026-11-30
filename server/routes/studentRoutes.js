const express = require("express");
const router = express.Router();

const {
    getStudents,
    getStudentById,
    createStudent,
    updateStudent,
    deleteStudent
} = require("../controllers/studentController");

const { protect, authorize } = require("../middleware/authMiddleware");

// View student records
router.get("/", protect, authorize("admin", "lecturer"), getStudents);

// View one student
router.get("/:id", protect, authorize("admin", "lecturer"), getStudentById);

// Create a student record
router.post("/", protect, authorize("admin"), createStudent);

// Update a student record
router.put("/:id", protect, authorize("admin"), updateStudent);

// Delete a student record
router.delete("/:id", protect, authorize("admin"), deleteStudent);

module.exports = router;