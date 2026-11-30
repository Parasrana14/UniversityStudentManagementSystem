
const Student = require("../models/Student");
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// Get all student records
const getStudents = async (req, res) => {
    try {
        const students = await Student.find()
            .populate("user", "name email role")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: students.length,
            students
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve students",
            error: error.message
        });
    }
};

// Get one student record
const getStudentById = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id)
            .populate("user", "name email role");

        if (!student) {
            return res.status(404).json({
                message: "Student record not found"
            });
        }

        res.status(200).json(student);
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve student",
            error: error.message
        });
    }
};

// Create a student account and profile together
const createStudent = async (req, res) => {
    let newUser;

    try {
        const {
            name,
            email,
            password,
            studentId,
            phone,
            address,
            course,
            enrollmentDate
        } = req.body;

        if (!name || !email || !password || !studentId) {
            return res.status(400).json({
                message: "Name, email, password and student ID are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (existingUser) {
            return res.status(400).json({
                message: "An account with this email already exists"
            });
        }

        const existingStudent = await Student.findOne({ studentId });

        if (existingStudent) {
            return res.status(400).json({
                message: "This student ID is already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        newUser = await User.create({
            name,
            email: email.toLowerCase().trim(),
            password: hashedPassword,
            role: "student"
        });

        const student = await Student.create({
            user: newUser._id,
            studentId,
            phone,
            address,
            course,
            enrollmentDate: enrollmentDate || new Date()
        });

        const populatedStudent = await Student.findById(student._id)
            .populate("user", "name email role");

        res.status(201).json({
            message: "Student account and profile created successfully",
            student: populatedStudent
        });
    } catch (error) {
        // Remove the account if profile creation fails
        if (newUser) {
            await User.findByIdAndDelete(newUser._id);
        }

        res.status(500).json({
            message: "Failed to create student",
            error: error.message
        });
    }
};

// Update student profile and account details
const updateStudent = async (req, res) => {
    try {
        const {
            name,
            email,
            studentId,
            phone,
            address,
            course,
            enrollmentDate
        } = req.body;

        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({
                message: "Student record not found"
            });
        }

        if (studentId !== undefined) student.studentId = studentId;
        if (phone !== undefined) student.phone = phone;
        if (address !== undefined) student.address = address;
        if (course !== undefined) student.course = course;
        if (enrollmentDate !== undefined) {
            student.enrollmentDate = enrollmentDate;
        }

        await student.save();

        const userUpdates = {};

        if (name !== undefined) userUpdates.name = name;

        if (email !== undefined) {
            userUpdates.email = email.toLowerCase().trim();
        }

        if (Object.keys(userUpdates).length > 0) {
            await User.findByIdAndUpdate(
                student.user,
                userUpdates,
                { runValidators: true }
            );
        }

        const updatedStudent = await Student.findById(student._id)
            .populate("user", "name email role");

        res.status(200).json({
            message: "Student updated successfully",
            student: updatedStudent
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to update student",
            error: error.message
        });
    }
};

// Delete student profile and associated login account
const deleteStudent = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({
                message: "Student record not found"
            });
        }

        await User.findByIdAndDelete(student.user);
        await Student.findByIdAndDelete(student._id);

        res.status(200).json({
            message: "Student account and profile deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to delete student",
            error: error.message
        });
    }
};

module.exports = {
    getStudents,
    getStudentById,
    createStudent,
    updateStudent,
    deleteStudent
};