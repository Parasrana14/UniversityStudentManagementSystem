const Attendance = require("../models/Attendance");
const Student = require("../models/Student");
const Course = require("../models/Course");

// Get all attendance records
const getAttendance = async (req, res) => {
    try {
        const records = await Attendance.find()
            .populate({
                path: "student",
                populate: {
                    path: "user",
                    select: "name email"
                }
            })
            .populate("course")
            .sort({ date: -1 });

        res.status(200).json({
            count: records.length,
            attendance: records
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve attendance records",
            error: error.message
        });
    }
};

// Get attendance by student
const getAttendanceByStudent = async (req, res) => {
    try {
        const student = await Student.findById(req.params.studentId);

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        const records = await Attendance.find({
            student: req.params.studentId
        })
            .populate("course")
            .sort({ date: -1 });

        res.status(200).json({
            count: records.length,
            attendance: records
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve student attendance",
            error: error.message
        });
    }
};

// Get attendance by course
const getAttendanceByCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.courseId);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        const records = await Attendance.find({
            course: req.params.courseId
        })
            .populate({
                path: "student",
                populate: {
                    path: "user",
                    select: "name email"
                }
            })
            .sort({ date: -1 });

        res.status(200).json({
            count: records.length,
            attendance: records
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve course attendance",
            error: error.message
        });
    }
};

// Record attendance
const createAttendance = async (req, res) => {
    try {
        const { student, course, date, status } = req.body;

        if (!student || !course || !date || !status) {
            return res.status(400).json({
                message: "Student, course, date and status are required"
            });
        }

        const validStatuses = ["Present", "Absent", "Late"];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid attendance status"
            });
        }

        const studentExists = await Student.findById(student);
        const courseExists = await Course.findById(course);

        if (!studentExists || !courseExists) {
            return res.status(404).json({
                message: "Student or course not found"
            });
        }

        const attendanceDate = new Date(date);

        if (Number.isNaN(attendanceDate.getTime())) {
            return res.status(400).json({
                message: "Invalid attendance date"
            });
        }

        const existingRecord = await Attendance.findOne({
            student,
            course,
            date: attendanceDate
        });

        if (existingRecord) {
            return res.status(400).json({
                message: "Attendance has already been recorded for this student, course and date"
            });
        }

        const record = await Attendance.create({
            student,
            course,
            date: attendanceDate,
            status
        });

        res.status(201).json({
            message: "Attendance recorded successfully",
            attendance: record
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to record attendance",
            error: error.message
        });
    }
};

// Update attendance
const updateAttendance = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Present", "Absent", "Late"].includes(status)) {
            return res.status(400).json({
                message: "Invalid attendance status"
            });
        }

        const record = await Attendance.findByIdAndUpdate(
            req.params.id,
            { status },
            {
                new: true,
                runValidators: true
            }
        )
            .populate("student")
            .populate("course");

        if (!record) {
            return res.status(404).json({
                message: "Attendance record not found"
            });
        }

        res.status(200).json({
            message: "Attendance updated successfully",
            attendance: record
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to update attendance",
            error: error.message
        });
    }
};

// Delete attendance
const deleteAttendance = async (req, res) => {
    try {
        const record = await Attendance.findByIdAndDelete(req.params.id);

        if (!record) {
            return res.status(404).json({
                message: "Attendance record not found"
            });
        }

        res.status(200).json({
            message: "Attendance record deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to delete attendance",
            error: error.message
        });
    }
};

module.exports = {
    getAttendance,
    getAttendanceByStudent,
    getAttendanceByCourse,
    createAttendance,
    updateAttendance,
    deleteAttendance
};