const db = require("../config/db");

// Create a notification for a user
const createNotification = async (userId, message, connection = db) => {
    if (!userId || !message) {
        throw new Error("User ID and notification message are required");
    }

    await connection.query(
        `INSERT INTO notifications (user_id, message)
         VALUES (?, ?)`,
        [userId, message]
    );
};

module.exports = createNotification;