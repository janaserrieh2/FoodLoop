const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET: Get all food listings
router.get("/", async (req, res) => {
    try {
        const [listings] = await db.query(
            "SELECT * FROM food_listings ORDER BY created_at DESC"
        );

        res.status(200).json(listings);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Error fetching food listings"
        });
    }
});

// POST: Create a new food listing
router.post("/", async (req, res) => {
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
                message: "Please provide all required fields"
            });
        }

        if (quantity <= 0) {
            return res.status(400).json({
                message: "Quantity must be greater than zero"
            });
        }

        const [result] = await db.query(
            `INSERT INTO food_listings
            (restaurant_id, title, description, quantity, expiry_date)
            VALUES (?, ?, ?, ?, ?)`,
            [restaurant_id, title, description || null, quantity, expiry_date]
        );

        res.status(201).json({
            message: "Food listing created successfully!",
            listing_id: result.insertId
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Error creating food listing"
        });
    }
});

// PUT: Update a food listing
router.put("/:id", async (req, res) => {
    try {
        const { title, description, quantity, expiry_date, status } = req.body;
        const { id } = req.params;

        if (!title || !quantity || !expiry_date || !status) {
            return res.status(400).json({
                message: "Please provide all required fields"
            });
        }

        if (quantity <= 0) {
            return res.status(400).json({
                message: "Quantity must be greater than zero"
            });
        }

        const [result] = await db.query(
            `UPDATE food_listings
            SET title = ?, description = ?, quantity = ?,
                expiry_date = ?, status = ?
            WHERE id = ?`,
            [title, description || null, quantity, expiry_date, status, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Food listing not found"
            });
        }

        res.status(200).json({
            message: "Food listing updated successfully!"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Error updating food listing"
        });
    }
});

// DELETE: Delete a food listing
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            "DELETE FROM food_listings WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Food listing not found"
            });
        }

        res.status(200).json({
            message: "Food listing deleted successfully!"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Error deleting food listing"
        });
    }
});

module.exports = router;