
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const createAdmin = async () => {
    try {
        const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

        if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
            throw new Error("Administrator details are missing from the .env file.");
        }

        if (ADMIN_PASSWORD.length < 12) {
            throw new Error("Administrator password must contain at least 12 characters.");
        }

        await mongoose.connect(process.env.MONGO_URI);

        const email = ADMIN_EMAIL.trim().toLowerCase();

        let admin = await User.findOne({ email });

        if (admin) {
            admin.role = "admin";
            admin.name = ADMIN_NAME.trim();
            await admin.save();

            console.log("Existing account updated with administrator role.");
        } else {
            const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

            admin = await User.create({
                name: ADMIN_NAME.trim(),
                email,
                password: hashedPassword,
                role: "admin"
            });

            console.log("Administrator account created successfully.");
        }

        console.log(`Administrator email: ${admin.email}`);

    } catch (error) {
        console.error("Administrator setup failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();