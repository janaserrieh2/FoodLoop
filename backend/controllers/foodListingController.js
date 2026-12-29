const db = require("../config/db");

// Get all food listings
const getAllFoodListings = async (req, res) => {
    try {
        const [listings] = await db.query(
            `SELECT 
                fl.*,
                r.restaurant_name,
                r.address AS restaurant_address
             FROM food_listings fl
             JOIN restaurants r ON fl.restaurant_id = r.id
             ORDER BY fl.created_at DESC`
        );

        res.status(200).json({
            success: true,
            count: listings.length,
            data: listings
        });

    } catch (error) {
        console.error("Get food listings error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to retrieve food listings"
        });
    }
};


// Create a food listing
const createFoodListing = async (req, res) => {
    try {
        const { restaurant_id, title, description, quantity, expiry_date } = req.body;

        if (!restaurant_id || !title || !quantity || !expiry_date) {
            return res.status(400).json({
                success: false,
                message: "Restaurant ID, title, quantity and expiry date are required"
            });
        }

        if (Number(quantity) <= 0 || !Number.isInteger(Number(quantity))) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive whole number"
            });
        }

        // Check restaurant ownership
        const [restaurants] = await db.query(
            "SELECT id FROM restaurants WHERE id = ? AND user_id = ?",
            [restaurant_id, req.user.id]
        );

        if (restaurants.length === 0) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to create a listing for this restaurant"
            });
        }

        const [result] = await db.query(
            `INSERT INTO food_listings
             (restaurant_id, title, description, quantity, expiry_date)
             VALUES (?, ?, ?, ?, ?)`,
            [
                restaurant_id,
                title,
                description || null,
                quantity,
                expiry_date
            ]
        );

        res.status(201).json({
            success: true,
            message: "Food listing created successfully",
            listingId: result.insertId
        });

    } catch (error) {
        console.error("Create food listing error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to create food listing"
        });
    }
};


// Update a food listing
const updateFoodListing = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, quantity, expiry_date } = req.body;

        // Check listing ownership
        const [listings] = await db.query(
            `SELECT fl.*
             FROM food_listings fl
             JOIN restaurants r ON fl.restaurant_id = r.id
             WHERE fl.id = ? AND r.user_id = ?`,
            [id, req.user.id]
        );

        if (listings.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Food listing not found or access denied"
            });
        }

        const currentListing = listings[0];

        const updatedTitle = title ?? currentListing.title;
        const updatedDescription = description ?? currentListing.description;
        const updatedQuantity = quantity ?? currentListing.quantity;
        const updatedExpiryDate = expiry_date ?? currentListing.expiry_date;

        if (!updatedTitle || Number(updatedQuantity) <= 0 ||
            !Number.isInteger(Number(updatedQuantity)) || !updatedExpiryDate) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid listing information"
            });
        }

        await db.query(
            `UPDATE food_listings
             SET title = ?,
                 description = ?,
                 quantity = ?,
                 expiry_date = ?
             WHERE id = ?`,
            [
                updatedTitle,
                updatedDescription,
                updatedQuantity,
                updatedExpiryDate,
                id
            ]
        );

        res.status(200).json({
            success: true,
            message: "Food listing updated successfully"
        });

    } catch (error) {
        console.error("Update food listing error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update food listing"
        });
    }
};


// Delete a food listing
const deleteFoodListing = async (req, res) => {
    try {
        const { id } = req.params;

        // Check listing ownership
        const [listings] = await db.query(
            `SELECT fl.id
             FROM food_listings fl
             JOIN restaurants r ON fl.restaurant_id = r.id
             WHERE fl.id = ? AND r.user_id = ?`,
            [id, req.user.id]
        );

        if (listings.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Food listing not found or access denied"
            });
        }

        await db.query(
            "DELETE FROM food_listings WHERE id = ?",
            [id]
        );

        res.status(200).json({
            success: true,
            message: "Food listing deleted successfully"
        });

    } catch (error) {
        console.error("Delete food listing error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to delete food listing"
        });
    }
};


module.exports = {
    getAllFoodListings,
    createFoodListing,
    updateFoodListing,
    deleteFoodListing
};