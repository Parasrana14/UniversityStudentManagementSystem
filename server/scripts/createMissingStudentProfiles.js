
require("dotenv").config();

const mongoose = require("mongoose");
const { randomInt } = require("crypto");

const User = require("../models/User");
const Student = require("../models/Student");

const createMissingProfiles = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const studentUsers = await User.find({
            role: "student"
        });

        let createdCount = 0;

        for (const user of studentUsers) {
            const existingProfile = await Student.findOne({
                user: user._id
            });

            if (existingProfile) {
                continue;
            }

            await Student.create({
                user: user._id,
                studentId: `STU-${Date.now()}-${randomInt(100, 1000)}`,
                enrollmentDate: new Date()
            });

            createdCount++;
        }

        console.log(`${createdCount} missing student profiles created.`);
        console.log("Student profile setup completed.");

    } catch (error) {
        console.error("Profile setup failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

createMissingProfiles();