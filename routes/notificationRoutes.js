
const express = require("express");
const router = express.Router();
// const authMiddleware = require("../middleware/authMiddleware");
const authMiddleware = require("../middleware/authmiddleware");

const {
    createNotification,
    getMyNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification
} = require("../controllers/notificationController");



// Create Notification
router.post("/", authMiddleware, createNotification);

// Get My Notifications
router.get("/my-notifications", authMiddleware, getMyNotifications);

// Mark Notification as Read
router.put("/:id/read", authMiddleware, markNotificationAsRead);

// Mark All Notifications as Read
router.put("/mark-all-read", authMiddleware, markAllNotificationsAsRead);

// Delete Notification
router.delete("/:id", authMiddleware, deleteNotification);

module.exports = router;
