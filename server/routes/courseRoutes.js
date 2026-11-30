const express = require("express");
const router = express.Router();

const {
    getCourses,
    getCourseById,
    createCourse,
    updateCourse,
    deleteCourse
} = require("../controllers/courseController");

const { protect, authorize } = require("../middleware/authMiddleware");

// View courses
router.get("/", protect, getCourses);

// View individual course
router.get("/:id", protect, getCourseById);

// Create course
router.post("/", protect, authorize("admin"), createCourse);

// Update course
router.put("/:id", protect, authorize("admin"), updateCourse);

// Delete course
router.delete("/:id", protect, authorize("admin"), deleteCourse);

module.exports = router;