
const Notification = require("../models/notification");

// Create Notification
const createNotification = async (req, res) => {
    try {

        const { recipient, title, message, type } = req.body;

        const notification = await Notification.create({
            recipient,
            sender: req.user.id,
            title,
            message,
            type
        });

        res.status(201).json({
            message: "Notification created successfully",
            notification
        });

    } catch (error) {
        res.status(500).json({
            message: "Error creating notification",
            error: error.message
        });
    }
};

// Get My Notifications
const getMyNotifications = async (req, res) => {
    try {

        const notifications = await Notification.find({
            recipient: req.user.id
        })
        .populate("sender", "name email")
        .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Notifications fetched successfully",
            count: notifications.length,
            notifications
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching notifications",
            error: error.message
        });
    }
};


// Mark Notification as Read
const markNotificationAsRead = async (req, res) => {
    try {

        const notification = await Notification.findOneAndUpdate(
            {
                _id: req.params.id,
                recipient: req.user.id
            },
            {
                isRead: true
            },
            {
                new: true
            }
        );

        if (!notification) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        res.status(200).json({
            message: "Notification marked as read successfully",
            notification
        });

    } catch (error) {
        res.status(500).json({
            message: "Error marking notification as read",
            error: error.message
        });
    }
};


 // Mark All Notifications as Read
const markAllNotificationsAsRead = async (req, res) => {
    try {

        const result = await Notification.updateMany(
            {
                recipient: req.user.id,
                isRead: false
            },
            {
                $set: {
                    isRead: true
                }
            }
        );

        res.status(200).json({
            message: "All notifications marked as read successfully",
            modifiedCount: result.modifiedCount
        });

    } catch (error) {
        res.status(500).json({
            message: "Error marking all notifications as read",
            error: error.message
        });
    }
};


 // Delete Notification
const deleteNotification = async (req, res) => {
    try {

        const notification = await Notification.findOneAndDelete({
            _id: req.params.id,
            recipient: req.user.id
        });

        if (!notification) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        res.status(200).json({
            message: "Notification deleted successfully",
            notification
        });

    } catch (error) {
        res.status(500).json({
            message: "Error deleting notification",
            error: error.message
        });
    }
};



module.exports = {
    createNotification,
    getMyNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification
};
