const db = require("../config/db");

// Get all reviews
const getAllReviews = async (req, res, next) => {
    try {
        let query = `
            SELECT
                reviews.*,
                users.name AS reviewer_name,
                reservations.food_listing_id,
                food_listings.title AS food_title
            FROM reviews
            JOIN users
                ON reviews.reviewer_user_id = users.id
            JOIN reservations
                ON reviews.reservation_id = reservations.id
            JOIN food_listings
                ON reservations.food_listing_id = food_listings.id
        `;

        const params = [];

        if (req.user.role !== "admin") {
            query += " WHERE reviews.reviewer_user_id = ?";
            params.push(req.user.id);
        }

        query += " ORDER BY reviews.created_at DESC";

        const [reviews] = await db.query(query, params);

        res.status(200).json({
            success: true,
            count: reviews.length,
            data: reviews
        });

    } catch (error) {
        next(error);
    }
};

// Create a review
const createReview = async (req, res, next) => {
    try {
        const { reservation_id, rating, comment } = req.body;

        if (!reservation_id || rating === undefined) {
            return res.status(400).json({
                success: false,
                message: "Reservation ID and rating are required"
            });
        }

        if (
            !Number.isInteger(Number(rating)) ||
            Number(rating) < 1 ||
            Number(rating) > 5
        ) {
            return res.status(400).json({
                success: false,
                message: "Rating must be a whole number between 1 and 5"
            });
        }

        const [reservations] = await db.query(
            `SELECT id, status
             FROM reservations
             WHERE id = ?
               AND ngo_user_id = ?`,
            [reservation_id, req.user.id]
        );

        if (reservations.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Reservation not found or access denied"
            });
        }

        if (reservations[0].status !== "completed") {
            return res.status(400).json({
                success: false,
                message: "You can only review completed reservations"
            });
        }

        const [existingReviews] = await db.query(
            `SELECT id
             FROM reviews
             WHERE reservation_id = ?
               AND reviewer_user_id = ?`,
            [reservation_id, req.user.id]
        );

        if (existingReviews.length > 0) {
            return res.status(409).json({
                success: false,
                message: "You have already reviewed this reservation"
            });
        }

        const [result] = await db.query(
            `INSERT INTO reviews
             (reservation_id, reviewer_user_id, rating, comment)
             VALUES (?, ?, ?, ?)`,
            [
                reservation_id,
                req.user.id,
                Number(rating),
                comment || null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Review created successfully",
            reviewId: result.insertId
        });

    } catch (error) {
        next(error);
    }
};

// Delete a review
const deleteReview = async (req, res, next) => {
    try {
        const { id } = req.params;

        let query = "DELETE FROM reviews WHERE id = ?";
        const params = [id];

        if (req.user.role !== "admin") {
            query += " AND reviewer_user_id = ?";
            params.push(req.user.id);
        }

        const [result] = await db.query(query, params);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Review not found or access denied"
            });
        }

        res.status(200).json({
            success: true,
            message: "Review deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllReviews,
    createReview,
    deleteReview
};