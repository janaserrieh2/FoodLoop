const db = require("../config/db");
const createNotification = require("../utils/notificationHelper");

// Get deliveries based on user role
const getAllDeliveries = async (req, res, next) => {
    try {
        let query = `
            SELECT
                deliveries.*,
                reservations.food_listing_id,
                reservations.quantity_requested,
                food_listings.title AS food_title,
                restaurants.restaurant_name,
                restaurants.address AS pickup_address,
                ngo.name AS ngo_name,
                volunteer.name AS volunteer_name
            FROM deliveries
            JOIN reservations
                ON deliveries.reservation_id = reservations.id
            JOIN food_listings
                ON reservations.food_listing_id = food_listings.id
            JOIN restaurants
                ON food_listings.restaurant_id = restaurants.id
            JOIN users AS ngo
                ON reservations.ngo_user_id = ngo.id
            LEFT JOIN users AS volunteer
                ON deliveries.volunteer_user_id = volunteer.id
        `;

        const params = [];

        if (req.user.role === "volunteer") {
            query += `
                WHERE deliveries.volunteer_user_id = ?
                   OR (
                       deliveries.volunteer_user_id IS NULL
                       AND deliveries.status = 'pending'
                   )
            `;
            params.push(req.user.id);
        } else if (req.user.role === "restaurant") {
            query += " WHERE restaurants.user_id = ?";
            params.push(req.user.id);
        } else if (req.user.role === "ngo") {
            query += " WHERE reservations.ngo_user_id = ?";
            params.push(req.user.id);
        }

        query += " ORDER BY deliveries.created_at DESC";

        const [deliveries] = await db.query(query, params);

        res.status(200).json({
            success: true,
            count: deliveries.length,
            data: deliveries
        });

    } catch (error) {
        next(error);
    }
};

// Volunteer assigns a delivery to themselves
const assignDelivery = async (req, res, next) => {
    let connection;

    try {
        const { id } = req.params;

        connection = await db.getConnection();
        await connection.beginTransaction();

        const [deliveries] = await connection.query(
            `SELECT
                deliveries.id,
                reservations.ngo_user_id,
                restaurants.user_id AS restaurant_user_id
             FROM deliveries
             JOIN reservations
                ON deliveries.reservation_id = reservations.id
             JOIN food_listings
                ON reservations.food_listing_id = food_listings.id
             JOIN restaurants
                ON food_listings.restaurant_id = restaurants.id
             WHERE deliveries.id = ?
               AND deliveries.volunteer_user_id IS NULL
               AND deliveries.status = 'pending'
             FOR UPDATE`,
            [id]
        );

        if (deliveries.length === 0) {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "Delivery is not available for assignment"
            });
        }

        const delivery = deliveries[0];

        await connection.query(
            `UPDATE deliveries
             SET volunteer_user_id = ?,
                 status = 'assigned'
             WHERE id = ?`,
            [req.user.id, id]
        );

        await createNotification(
            delivery.ngo_user_id,
            `A volunteer has been assigned to your delivery #${id}.`,
            connection
        );

        await createNotification(
            delivery.restaurant_user_id,
            `A volunteer has been assigned to delivery #${id}.`,
            connection
        );

        await connection.commit();

        res.status(200).json({
            success: true,
            message: "Delivery assigned successfully"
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

// Volunteer updates delivery status
const updateDeliveryStatus = async (req, res, next) => {
    let connection;

    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!["picked_up", "delivered"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be picked_up or delivered"
            });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        const [deliveries] = await connection.query(
            `SELECT
                deliveries.id,
                deliveries.status,
                reservations.id AS reservation_id,
                reservations.ngo_user_id,
                restaurants.user_id AS restaurant_user_id
             FROM deliveries
             JOIN reservations
                ON deliveries.reservation_id = reservations.id
             JOIN food_listings
                ON reservations.food_listing_id = food_listings.id
             JOIN restaurants
                ON food_listings.restaurant_id = restaurants.id
             WHERE deliveries.id = ?
               AND deliveries.volunteer_user_id = ?
             FOR UPDATE`,
            [id, req.user.id]
        );

        if (deliveries.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Delivery not found or access denied"
            });
        }

        const delivery = deliveries[0];
        const currentStatus = delivery.status;

        if (
            (status === "picked_up" && currentStatus !== "assigned") ||
            (status === "delivered" && currentStatus !== "picked_up")
        ) {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "Invalid delivery status transition"
            });
        }

        if (status === "picked_up") {
            await connection.query(
                `UPDATE deliveries
                 SET status = 'picked_up',
                     pickup_time = NOW()
                 WHERE id = ?`,
                [id]
            );

            await createNotification(
                delivery.ngo_user_id,
                `Your food reservation #${delivery.reservation_id} has been picked up by the volunteer.`,
                connection
            );

            await createNotification(
                delivery.restaurant_user_id,
                `Food for delivery #${id} has been picked up.`,
                connection
            );

        } else {
            await connection.query(
                `UPDATE deliveries
                 SET status = 'delivered',
                     delivery_time = NOW()
                 WHERE id = ?`,
                [id]
            );

            await connection.query(
                `UPDATE reservations
                 SET status = 'completed'
                 WHERE id = ?`,
                [delivery.reservation_id]
            );

            await createNotification(
                delivery.ngo_user_id,
                `Your food reservation #${delivery.reservation_id} has been delivered successfully.`,
                connection
            );

            await createNotification(
                delivery.restaurant_user_id,
                `Delivery #${id} has been completed successfully.`,
                connection
            );
        }

        await connection.commit();

        res.status(200).json({
            success: true,
            message: `Delivery status updated to ${status}`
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
    getAllDeliveries,
    assignDelivery,
    updateDeliveryStatus
};