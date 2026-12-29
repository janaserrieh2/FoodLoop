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

// All reservation routes require authentication
router.use(verifyToken);

// NGO and Restaurant can view their reservations
router.get(
    "/",
    authorizeRoles("ngo", "restaurant"),
    getAllReservations
);

router.get(
    "/:id",
    authorizeRoles("ngo", "restaurant"),
    getReservationById
);

// Only NGO can create reservations
router.post(
    "/",
    authorizeRoles("ngo"),
    createReservation
);

// Only Restaurant can approve or reject reservations
router.put(
    "/:id",
    authorizeRoles("restaurant"),
    updateReservationStatus
);

module.exports = router;