const db = require("../config/db");

// Get all users
const getAllUsers = async (req, res, next) => {
    try {
        const [users] = await db.query(
            `SELECT id, name, email, role, created_at
             FROM users
             ORDER BY created_at DESC`
        );

        res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });

    } catch (error) {
        next(error);
    }
};

// Get user by ID
const getUserById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const [users] = await db.query(
            `SELECT id, name, email, role, created_at
             FROM users
             WHERE id = ?`,
            [id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            data: users[0]
        });

    } catch (error) {
        next(error);
    }
};

// Get dashboard statistics
const getDashboardStats = async (req, res, next) => {
    try {
        const [userStats] = await db.query(
            `SELECT role, COUNT(*) AS total
             FROM users
             GROUP BY role`
        );

        const [foodStats] = await db.query(
            `SELECT status, COUNT(*) AS total
             FROM food_listings
             GROUP BY status`
        );

        const [reservationStats] = await db.query(
            `SELECT status, COUNT(*) AS total
             FROM reservations
             GROUP BY status`
        );

        const [deliveryStats] = await db.query(
            `SELECT status, COUNT(*) AS total
             FROM deliveries
             GROUP BY status`
        );

        res.status(200).json({
            success: true,
            data: {
                users: userStats,
                foodListings: foodStats,
                reservations: reservationStats,
                deliveries: deliveryStats
            }
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllUsers,
    getUserById,
    getDashboardStats
};