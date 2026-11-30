const Course = require("../models/Course");

// Get all courses
const getCourses = async (req, res) => {
    try {
        const courses = await Course.find().sort({ courseName: 1 });

        res.status(200).json({
            count: courses.length,
            courses
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve courses",
            error: error.message
        });
    }
};

// Get one course
const getCourseById = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        res.status(200).json(course);
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve course",
            error: error.message
        });
    }
};

// Create a course
const createCourse = async (req, res) => {
    try {
        const {
            courseCode,
            courseName,
            description,
            lecturer,
            duration
        } = req.body;

        if (!courseCode || !courseName || !duration) {
            return res.status(400).json({
                message: "Course code, course name and duration are required"
            });
        }

        const existingCourse = await Course.findOne({
            courseCode: courseCode.trim().toUpperCase()
        });

        if (existingCourse) {
            return res.status(400).json({
                message: "A course with this course code already exists"
            });
        }

        const course = await Course.create({
            courseCode: courseCode.trim().toUpperCase(),
            courseName,
            description,
            lecturer,
            duration
        });

        res.status(201).json({
            message: "Course created successfully",
            course
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to create course",
            error: error.message
        });
    }
};

// Update a course
const updateCourse = async (req, res) => {
    try {
        if (req.body.courseCode) {
            req.body.courseCode = req.body.courseCode.trim().toUpperCase();
        }

        const course = await Course.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        res.status(200).json({
            message: "Course updated successfully",
            course
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to update course",
            error: error.message
        });
    }
};

// Delete a course
const deleteCourse = async (req, res) => {
    try {
        const course = await Course.findByIdAndDelete(req.params.id);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        res.status(200).json({
            message: "Course deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to delete course",
            error: error.message
        });
    }
};

module.exports = {
    getCourses,
    getCourseById,
    createCourse,
    updateCourse,
    deleteCourse
};