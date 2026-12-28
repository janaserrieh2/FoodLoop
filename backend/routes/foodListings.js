const express = require("express");
const router = express.Router();

const db = require("../config/db");

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// GET: Get all food listings
router.get("/", async (req, res) => {
    try {
        const [listings] = await db.query(
            `SELECT food_listings.*, restaurants.restaurant_name
             FROM food_listings
             JOIN restaurants ON food_listings.restaurant_id = restaurants.id
             ORDER BY food_listings.created_at DESC`
        );

        res.status(200).json(listings);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching food listings"
        });
    }
});

// POST: Create food listing (Restaurant only)
router.post(
    "/",
    verifyToken,
    authorizeRoles("restaurant"),
    async (req, res) => {
        try {
            const {
                restaurant_id,
                title,
                description,
                quantity,
                expiry_date
            } = req.body;

            if (!restaurant_id || !title || !quantity || !expiry_date) {
                return res.status(400).json({
                    message: "Required fields are missing"
                });
            }

            if (Number(quantity) <= 0) {
                return res.status(400).json({
                    message: "Quantity must be greater than zero"
                });
            }

            // Verify that this restaurant belongs to logged-in user
            const [restaurants] = await db.query(
                "SELECT id FROM restaurants WHERE id = ? AND user_id = ?",
                [restaurant_id, req.user.id]
            );

            if (restaurants.length === 0) {
                return res.status(403).json({
                    message: "You cannot create listings for this restaurant"
                });
            }

            const [result] = await db.query(
                `INSERT INTO food_listings
                (restaurant_id, title, description, quantity, expiry_date)
                VALUES (?, ?, ?, ?, ?)`,
                [restaurant_id, title, description || null, quantity, expiry_date]
            );

            res.status(201).json({
                message: "Food listing created successfully",
                id: result.insertId
            });

        } catch (error) {
            res.status(500).json({
                message: "Error creating food listing"
            });
        }
    }
);

// PUT: Update food listing (Restaurant only)
router.put(
    "/:id",
    verifyToken,
    authorizeRoles("restaurant"),
    async (req, res) => {
        try {
            const {
                title,
                description,
                quantity,
                expiry_date,
                status
            } = req.body;

            if (!title || !quantity || !expiry_date) {
                return res.status(400).json({
                    message: "Required fields are missing"
                });
            }

            if (Number(quantity) <= 0) {
                return res.status(400).json({
                    message: "Quantity must be greater than zero"
                });
            }

            const [result] = await db.query(
                `UPDATE food_listings
                 SET title = ?, description = ?, quantity = ?,
                     expiry_date = ?, status = ?
                 WHERE id = ?
                 AND restaurant_id IN (
                     SELECT id FROM restaurants WHERE user_id = ?
                 )`,
                [
                    title,
                    description || null,
                    quantity,
                    expiry_date,
                    status || "available",
                    req.params.id,
                    req.user.id
                ]
            );

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Food listing not found"
                });
            }

            res.status(200).json({
                message: "Food listing updated successfully"
            });

        } catch (error) {
            res.status(500).json({
                message: "Error updating food listing"
            });
        }
    }
);

// DELETE: Delete food listing (Restaurant only)
router.delete(
    "/:id",
    verifyToken,
    authorizeRoles("restaurant"),
    async (req, res) => {
        try {
            const [result] = await db.query(
                `DELETE FROM food_listings
                 WHERE id = ?
                 AND restaurant_id IN (
                     SELECT id FROM restaurants WHERE user_id = ?
                 )`,
                [req.params.id, req.user.id]
            );

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Food listing not found"
                });
            }

            res.status(200).json({
                message: "Food listing deleted successfully"
            });

        } catch (error) {
            res.status(500).json({
                message: "Error deleting food listing"
            });
        }
    }
);

module.exports = router;