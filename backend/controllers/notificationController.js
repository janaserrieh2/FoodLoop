const db = require("../config/db");

// Get logged-in user's notifications
const getMyNotifications = async (req, res, next) => {
    try {
        const [notifications] = await db.query(
            `SELECT *
             FROM notifications
             WHERE user_id = ?
             ORDER BY created_at DESC`,
            [req.user.id]
        );

        res.status(200).json({
            success: true,
            count: notifications.length,
            data: notifications
        });

    } catch (error) {
        next(error);
    }
};

// Mark notification as read
const markNotificationAsRead = async (req, res, next) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            `UPDATE notifications
             SET is_read = TRUE
             WHERE id = ?
               AND user_id = ?`,
            [id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Notification marked as read"
        });

    } catch (error) {
        next(error);
    }
};

// Delete notification
const deleteNotification = async (req, res, next) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            `DELETE FROM notifications
             WHERE id = ?
               AND user_id = ?`,
            [id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Notification deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getMyNotifications,
    markNotificationAsRead,
    deleteNotification
};