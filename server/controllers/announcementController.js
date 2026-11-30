const Announcement = require("../models/Announcement");

// Get all announcements
const getAnnouncements = async (req, res) => {
    try {
        const announcements = await Announcement.find()
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: announcements.length,
            announcements
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve announcements",
            error: error.message
        });
    }
};

// Get one announcement
const getAnnouncementById = async (req, res) => {
    try {
        const announcement = await Announcement.findById(req.params.id)
            .populate("createdBy", "name email");

        if (!announcement) {
            return res.status(404).json({
                message: "Announcement not found"
            });
        }

        res.status(200).json(announcement);
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve announcement",
            error: error.message
        });
    }
};

// Create announcement
const createAnnouncement = async (req, res) => {
    try {
        const { title, content, category } = req.body;

        if (!title || !content) {
            return res.status(400).json({
                message: "Title and content are required"
            });
        }

        const announcement = await Announcement.create({
            title,
            content,
            category,
            createdBy: req.user._id
        });

        res.status(201).json({
            message: "Announcement published successfully",
            announcement
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to publish announcement",
            error: error.message
        });
    }
};

// Update announcement
const updateAnnouncement = async (req, res) => {
    try {
        const announcement = await Announcement.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        ).populate("createdBy", "name email");

        if (!announcement) {
            return res.status(404).json({
                message: "Announcement not found"
            });
        }

        res.status(200).json({
            message: "Announcement updated successfully",
            announcement
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to update announcement",
            error: error.message
        });
    }
};

// Delete announcement
const deleteAnnouncement = async (req, res) => {
    try {
        const announcement = await Announcement.findByIdAndDelete(req.params.id);

        if (!announcement) {
            return res.status(404).json({
                message: "Announcement not found"
            });
        }

        res.status(200).json({
            message: "Announcement deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to delete announcement",
            error: error.message
        });
    }
};

module.exports = {
    getAnnouncements,
    getAnnouncementById,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement
};