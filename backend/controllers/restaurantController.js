const db = require("../config/db");

// Get all restaurants
const getAllRestaurants = async (req, res, next) => {
    try {
        const [restaurants] = await db.query(`
            SELECT
                restaurants.id,
                restaurants.user_id,
                restaurants.restaurant_name,
                restaurants.address,
                restaurants.phone,
                restaurants.created_at,
                users.name,
                users.email
            FROM restaurants
            JOIN users ON restaurants.user_id = users.id
            ORDER BY restaurants.created_at DESC
        `);

        res.status(200).json({
            success: true,
            count: restaurants.length,
            data: restaurants
        });

    } catch (error) {
        next(error);
    }
};

// Get restaurant by ID
const getRestaurantById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const [restaurants] = await db.query(
            `SELECT * FROM restaurants WHERE id = ?`,
            [id]
        );

        if (restaurants.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found"
            });
        }

        res.status(200).json({
            success: true,
            data: restaurants[0]
        });

    } catch (error) {
        next(error);
    }
};

// Create restaurant profile
const createRestaurant = async (req, res, next) => {
    try {
        const { restaurant_name, address, phone } = req.body;

        if (!restaurant_name || !address) {
            return res.status(400).json({
                success: false,
                message: "Restaurant name and address are required"
            });
        }

        const [existing] = await db.query(
            "SELECT id FROM restaurants WHERE user_id = ?",
            [req.user.id]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Restaurant profile already exists"
            });
        }

        const [result] = await db.query(
            `INSERT INTO restaurants
            (user_id, restaurant_name, address, phone)
            VALUES (?, ?, ?, ?)`,
            [
                req.user.id,
                restaurant_name,
                address,
                phone || null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Restaurant profile created successfully",
            restaurantId: result.insertId
        });

    } catch (error) {
        next(error);
    }
};

// Update restaurant profile
const updateRestaurant = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { restaurant_name, address, phone } = req.body;

        if (!restaurant_name || !address) {
            return res.status(400).json({
                success: false,
                message: "Restaurant name and address are required"
            });
        }

        const [existing] = await db.query(
            "SELECT id FROM restaurants WHERE id = ? AND user_id = ?",
            [id, req.user.id]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found or access denied"
            });
        }

        await db.query(
            `UPDATE restaurants
            SET restaurant_name = ?, address = ?, phone = ?
            WHERE id = ? AND user_id = ?`,
            [
                restaurant_name,
                address,
                phone || null,
                id,
                req.user.id
            ]
        );

        res.status(200).json({
            success: true,
            message: "Restaurant updated successfully"
        });

    } catch (error) {
        next(error);
    }
};

// Delete restaurant profile
const deleteRestaurant = async (req, res, next) => {
    try {
        const { id } = req.params;

        const [existing] = await db.query(
            "SELECT id FROM restaurants WHERE id = ? AND user_id = ?",
            [id, req.user.id]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found or access denied"
            });
        }

        await db.query(
            "DELETE FROM restaurants WHERE id = ? AND user_id = ?",
            [id, req.user.id]
        );

        res.status(200).json({
            success: true,
            message: "Restaurant deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllRestaurants,
    getRestaurantById,
    createRestaurant,
    updateRestaurant,
    deleteRestaurant
};