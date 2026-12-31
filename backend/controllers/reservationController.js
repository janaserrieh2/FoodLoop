const db = require("../config/db");
const createNotification = require("../utils/notificationHelper");

const isValidId = (id) =>
    /^\d+$/.test(String(id)) &&
    Number.isSafeInteger(Number(id)) &&
    Number(id) > 0;

const isValidQuantity = (quantity) =>
    Number.isSafeInteger(Number(quantity)) &&
    Number(quantity) > 0;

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

        return res.status(200).json({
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

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid reservation ID"
            });
        }

        let query = `
            SELECT reservations.*
            FROM reservations
            JOIN food_listings
                ON reservations.food_listing_id = food_listings.id
            JOIN restaurants
                ON food_listings.restaurant_id = restaurants.id
            WHERE reservations.id = ?
        `;

        const params = [Number(id)];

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

        return res.status(200).json({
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
    let transactionStarted = false;

    try {
        const { food_listing_id, quantity_requested } = req.body || {};

        if (
            !isValidId(food_listing_id) ||
            quantity_requested === undefined ||
            !isValidQuantity(quantity_requested)
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid food listing ID and positive whole requested quantity are required"
            });
        }

        connection = await db.getConnection();

        await connection.beginTransaction();
        transactionStarted = true;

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
            [Number(food_listing_id)]
        );

        if (listings.length === 0) {
            await connection.rollback();
            transactionStarted = false;

            return res.status(404).json({
                success: false,
                message: "Food listing not found"
            });
        }

        const listing = listings[0];

        if (
            listing.status !== "available" ||
            new Date(listing.expiry_date).getTime() <= Date.now()
        ) {
            await connection.rollback();
            transactionStarted = false;

            return res.status(400).json({
                success: false,
                message: "This food listing is not available or has expired"
            });
        }

        if (Number(quantity_requested) > Number(listing.quantity)) {
            await connection.rollback();
            transactionStarted = false;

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
                Number(food_listing_id),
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
        transactionStarted = false;

        return res.status(201).json({
            success: true,
            message: "Reservation created successfully",
            reservationId: result.insertId
        });
    } catch (error) {
        if (connection && transactionStarted) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error("Reservation rollback error:", rollbackError);
            }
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
    let transactionStarted = false;

    try {
        const { id } = req.params;
        const { status } = req.body || {};

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid reservation ID"
            });
        }

        const allowedStatuses = ["approved", "rejected"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be approved or rejected"
            });
        }

        connection = await db.getConnection();

        await connection.beginTransaction();
        transactionStarted = true;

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
            [Number(id), req.user.id]
        );

        if (reservations.length === 0) {
            await connection.rollback();
            transactionStarted = false;

            return res.status(404).json({
                success: false,
                message: "Reservation not found or access denied"
            });
        }

        const reservation = reservations[0];

        if (reservation.status !== "pending") {
            await connection.rollback();
            transactionStarted = false;

            return res.status(400).json({
                success: false,
                message: "This reservation has already been processed"
            });
        }

        if (status === "approved") {
            const [listings] = await connection.query(
                `SELECT quantity, status, expiry_date
                 FROM food_listings
                 WHERE id = ?
                 FOR UPDATE`,
                [reservation.food_listing_id]
            );

            if (
                listings.length === 0 ||
                listings[0].status !== "available" ||
                new Date(listings[0].expiry_date).getTime() <= Date.now() ||
                Number(listings[0].quantity) <
                Number(reservation.quantity_requested)
            ) {
                await connection.rollback();
                transactionStarted = false;

                return res.status(400).json({
                    success: false,
                    message: "Food is expired or not available in the requested quantity"
                });
            }

            const newQuantity =
                Number(listings[0].quantity) -
                Number(reservation.quantity_requested);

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
                [Number(id)]
            );

            await connection.query(
                `INSERT INTO deliveries (reservation_id, status)
                 VALUES (?, 'pending')
                 ON DUPLICATE KEY UPDATE id = id`,
                [Number(id)]
            );
        } else {
            await connection.query(
                `UPDATE reservations
                 SET status = 'rejected'
                 WHERE id = ?`,
                [Number(id)]
            );
        }

        await createNotification(
            reservation.ngo_user_id,
            `Your reservation #${id} has been ${status}.`,
            connection
        );

        await connection.commit();
        transactionStarted = false;

        return res.status(200).json({
            success: true,
            message: `Reservation ${status} successfully`,
            deliveryCreated: status === "approved"
        });
    } catch (error) {
        if (connection && transactionStarted) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error("Reservation rollback error:", rollbackError);
            }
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