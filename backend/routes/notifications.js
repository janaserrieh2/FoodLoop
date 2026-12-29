const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

const {
    getMyNotifications,
    markNotificationAsRead,
    deleteNotification
} = require("../controllers/notificationController");

// All notification routes require authentication
router.use(verifyToken);

// Get logged-in user's notifications
router.get("/", getMyNotifications);

// Mark notification as read
router.put("/:id/read", markNotificationAsRead);

// Delete notification
router.delete("/:id", deleteNotification);

module.exports = router;