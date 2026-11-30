const Assignment = require("../models/Assignment");
const Course = require("../models/Course");

// Get all assignments
const getAssignments = async (req, res) => {
    try {
        const assignments = await Assignment.find()
            .populate("course")
            .populate("createdBy", "name email")
            .sort({ dueDate: 1 });

        res.status(200).json({
            count: assignments.length,
            assignments
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve assignments",
            error: error.message
        });
    }
};

// Get one assignment
const getAssignmentById = async (req, res) => {
    try {
        const assignment = await Assignment.findById(req.params.id)
            .populate("course")
            .populate("createdBy", "name email");

        if (!assignment) {
            return res.status(404).json({
                message: "Assignment not found"
            });
        }

        res.status(200).json(assignment);
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve assignment",
            error: error.message
        });
    }
};

// Get assignments by course
const getAssignmentsByCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.courseId);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        const assignments = await Assignment.find({
            course: req.params.courseId
        })
            .populate("course")
            .populate("createdBy", "name email")
            .sort({ dueDate: 1 });

        res.status(200).json({
            count: assignments.length,
            assignments
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve course assignments",
            error: error.message
        });
    }
};

// Create assignment
const createAssignment = async (req, res) => {
    try {
        const {
            title,
            description,
            course,
            dueDate
        } = req.body;

        if (!title || !description || !course || !dueDate) {
            return res.status(400).json({
                message: "All assignment fields are required"
            });
        }

        const courseExists = await Course.findById(course);

        if (!courseExists) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        const deadline = new Date(dueDate);

        if (Number.isNaN(deadline.getTime())) {
            return res.status(400).json({
                message: "Invalid due date"
            });
        }

        const assignment = await Assignment.create({
            title,
            description,
            course,
            dueDate: deadline,
            createdBy: req.user._id
        });

        res.status(201).json({
            message: "Assignment created successfully",
            assignment
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to create assignment",
            error: error.message
        });
    }
};

// Update assignment
const updateAssignment = async (req, res) => {
    try {
        const assignment = await Assignment.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        )
            .populate("course")
            .populate("createdBy", "name email");

        if (!assignment) {
            return res.status(404).json({
                message: "Assignment not found"
            });
        }

        res.status(200).json({
            message: "Assignment updated successfully",
            assignment
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to update assignment",
            error: error.message
        });
    }
};

// Delete assignment
const deleteAssignment = async (req, res) => {
    try {
        const assignment = await Assignment.findByIdAndDelete(req.params.id);

        if (!assignment) {
            return res.status(404).json({
                message: "Assignment not found"
            });
        }

        res.status(200).json({
            message: "Assignment deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to delete assignment",
            error: error.message
        });
    }
};

module.exports = {
    getAssignments,
    getAssignmentById,
    getAssignmentsByCourse,
    createAssignment,
    updateAssignment,
    deleteAssignment
};