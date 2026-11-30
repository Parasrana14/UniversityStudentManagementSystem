const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
    {
        courseCode: {
            type: String,
            required: true,
            unique: true
        },
        courseName: {
            type: String,
            required: true
        },
        description: {
            type: String,
            default: ""
        },
        lecturer: {
            type: String,
            default: ""
        },
        duration: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Course", courseSchema);