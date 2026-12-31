const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
    getAllReservations,
    getReservationById,
    createReservation,
    updateReservationStatus
} = require("../controllers/reservationController");

// Authentication required for all reservation routes
router.use(verifyToken);

// Get reservations (NGO and Restaurant)
router.get(
    "/",
    authorizeRoles("ngo", "restaurant"),
    getAllReservations
);

// Get reservation by ID
router.get(
    "/:id",
    authorizeRoles("ngo", "restaurant"),
    getReservationById
);

// Create reservation (NGO only)
router.post(
    "/",
    authorizeRoles("ngo"),
    createReservation
);

// Approve or reject reservation (Restaurant only)
router.put(
    "/:id",
    authorizeRoles("restaurant"),
    updateReservationStatus
);

module.exports = router;