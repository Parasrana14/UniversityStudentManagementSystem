const express = require("express");
const router = express.Router();

const {
    getAnnouncements,
    getAnnouncementById,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement
} = require("../controllers/announcementController");

const { protect, authorize } = require("../middleware/authMiddleware");

// View announcements
router.get("/", protect, getAnnouncements);

// View individual announcement
router.get("/:id", protect, getAnnouncementById);

// Publish announcement
router.post("/", protect, authorize("admin", "lecturer"), createAnnouncement);

// Update announcement
router.put("/:id", protect, authorize("admin", "lecturer"), updateAnnouncement);

// Delete announcement
router.delete("/:id", protect, authorize("admin"), deleteAnnouncement);

module.exports = router;