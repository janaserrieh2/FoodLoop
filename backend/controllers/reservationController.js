const db = require("../config/db");
const createNotification = require("../utils/notificationHelper");

// Get all reservations
const getAllReservations = async (req, res, next) => {
    try {
        let query = `
            SELECT
                reservations.*,
                food_listings.title AS food_title,
                food_listings.quantity AS available_quantity,
                restaurants.restaurant_name,
                users.name AS ngo_name,
                users.email AS ngo_email
            FROM reservations
            JOIN food_listings
                ON reservations.food_listing_id = food_listings.id
            JOIN restaurants
                ON food_listings.restaurant_id = restaurants.id
            JOIN users
                ON reservations.ngo_user_id = users.id
        `;

        const params = [];

        if (req.user.role === "ngo") {
            query += " WHERE reservations.ngo_user_id = ?";
            params.push(req.user.id);
        } else if (req.user.role === "restaurant") {
            query += " WHERE restaurants.user_id = ?";
            params.push(req.user.id);
        }

        query += " ORDER BY reservations.reserved_at DESC";

        const [reservations] = await db.query(query, params);

        res.status(200).json({
            success: true,
            count: reservations.length,
            data: reservations
        });

    } catch (error) {
        next(error);
    }
};

// Get reservation by ID
const getReservationById = async (req, res, next) => {
    try {
        const { id } = req.params;

        let query = `
            SELECT reservations.*
            FROM reservations
            JOIN food_listings
                ON reservations.food_listing_id = food_listings.id
            JOIN restaurants
                ON food_listings.restaurant_id = restaurants.id
            WHERE reservations.id = ?
        `;

        const params = [id];

        if (req.user.role === "ngo") {
            query += " AND reservations.ngo_user_id = ?";
            params.push(req.user.id);
        } else if (req.user.role === "restaurant") {
            query += " AND restaurants.user_id = ?";
            params.push(req.user.id);
        }

        const [reservations] = await db.query(query, params);

        if (reservations.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Reservation not found or access denied"
            });
        }

        res.status(200).json({
            success: true,
            data: reservations[0]
        });

    } catch (error) {
        next(error);
    }
};

// Create reservation (NGO only)
const createReservation = async (req, res, next) => {
    let connection;

    try {
        const { food_listing_id, quantity_requested } = req.body;

        if (!food_listing_id || quantity_requested === undefined) {
            return res.status(400).json({
                success: false,
                message: "Food listing ID and requested quantity are required"
            });
        }

        if (
            !Number.isInteger(Number(quantity_requested)) ||
            Number(quantity_requested) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Requested quantity must be a positive whole number"
            });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        const [listings] = await connection.query(
            `SELECT
                food_listings.id,
                food_listings.quantity,
                food_listings.status,
                food_listings.expiry_date,
                restaurants.user_id AS restaurant_user_id
             FROM food_listings
             JOIN restaurants
                ON food_listings.restaurant_id = restaurants.id
             WHERE food_listings.id = ?
             FOR UPDATE`,
            [food_listing_id]
        );

        if (listings.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Food listing not found"
            });
        }

        const listing = listings[0];

        if (
            listing.status !== "available" ||
            new Date(listing.expiry_date) <= new Date()
        ) {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "This food listing is not available"
            });
        }

        if (Number(quantity_requested) > listing.quantity) {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "Requested quantity exceeds available quantity"
            });
        }

        const [result] = await connection.query(
            `INSERT INTO reservations
             (food_listing_id, ngo_user_id, quantity_requested)
             VALUES (?, ?, ?)`,
            [
                food_listing_id,
                req.user.id,
                Number(quantity_requested)
            ]
        );

        await createNotification(
            listing.restaurant_user_id,
            `A new food reservation has been submitted. Reservation ID: ${result.insertId}`,
            connection
        );

        await connection.commit();

        res.status(201).json({
            success: true,
            message: "Reservation created successfully",
            reservationId: result.insertId
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        next(error);

    } finally {
        if (connection) {
            connection.release();
        }
    }
};

// Update reservation status (Restaurant only)
const updateReservationStatus = async (req, res, next) => {
    let connection;

    try {
        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = ["approved", "rejected"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be approved or rejected"
            });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        const [reservations] = await connection.query(
            `SELECT
                reservations.id,
                reservations.status,
                reservations.food_listing_id,
                reservations.quantity_requested,
                reservations.ngo_user_id,
                restaurants.user_id
             FROM reservations
             JOIN food_listings
                ON reservations.food_listing_id = food_listings.id
             JOIN restaurants
                ON food_listings.restaurant_id = restaurants.id
             WHERE reservations.id = ?
               AND restaurants.user_id = ?
             FOR UPDATE`,
            [id, req.user.id]
        );

        if (reservations.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Reservation not found or access denied"
            });
        }

        const reservation = reservations[0];

        if (reservation.status !== "pending") {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "This reservation has already been processed"
            });
        }

        if (status === "approved") {
            const [listings] = await connection.query(
                `SELECT quantity, status
                 FROM food_listings
                 WHERE id = ?
                 FOR UPDATE`,
                [reservation.food_listing_id]
            );

            if (
                listings.length === 0 ||
                listings[0].status !== "available" ||
                listings[0].quantity < reservation.quantity_requested
            ) {
                await connection.rollback();

                return res.status(400).json({
                    success: false,
                    message: "Not enough food quantity available"
                });
            }

            const newQuantity =
                listings[0].quantity - reservation.quantity_requested;

            const newListingStatus =
                newQuantity === 0 ? "reserved" : "available";

            await connection.query(
                `UPDATE food_listings
                 SET quantity = ?, status = ?
                 WHERE id = ?`,
                [
                    newQuantity,
                    newListingStatus,
                    reservation.food_listing_id
                ]
            );

            await connection.query(
                `UPDATE reservations
                 SET status = 'approved'
                 WHERE id = ?`,
                [id]
            );

            await connection.query(
                `INSERT INTO deliveries
                 (reservation_id, status)
                 VALUES (?, 'pending')
                 ON DUPLICATE KEY UPDATE
                 reservation_id = reservation_id`,
                [id]
            );

        } else {
            await connection.query(
                `UPDATE reservations
                 SET status = 'rejected'
                 WHERE id = ?`,
                [id]
            );
        }

        await createNotification(
            reservation.ngo_user_id,
            `Your reservation #${id} has been ${status}.`,
            connection
        );

        await connection.commit();

        res.status(200).json({
            success: true,
            message: `Reservation ${status} successfully`,
            deliveryCreated: status === "approved"
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        next(error);

    } finally {
        if (connection) {
            connection.release();
        }
    }
};

module.exports = {
    getAllReservations,
    getReservationById,
    createReservation,
    updateReservationStatus
};