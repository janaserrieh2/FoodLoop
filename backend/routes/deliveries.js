const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
    getAllDeliveries,
    assignDelivery,
    updateDeliveryStatus
} = require("../controllers/deliveryController");

// All delivery routes require authentication
router.use(verifyToken);

// View deliveries
router.get(
    "/",
    authorizeRoles("admin", "restaurant", "ngo", "volunteer"),
    getAllDeliveries
);

// Volunteer assigns delivery to themselves
router.put(
    "/:id/assign",
    authorizeRoles("volunteer"),
    assignDelivery
);

// Volunteer updates delivery status
router.put(
    "/:id/status",
    authorizeRoles("volunteer"),
    updateDeliveryStatus
);

module.exports = router;