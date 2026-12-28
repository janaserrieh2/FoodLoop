const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
    getAllRestaurants,
    getRestaurantById,
    createRestaurant,
    updateRestaurant,
    deleteRestaurant
} = require("../controllers/restaurantController");

// Public routes
router.get("/", getAllRestaurants);
router.get("/:id", getRestaurantById);

// Protected routes
router.post(
    "/",
    verifyToken,
    authorizeRoles("restaurant"),
    createRestaurant
);

router.put(
    "/:id",
    verifyToken,
    authorizeRoles("restaurant"),
    updateRestaurant
);

router.delete(
    "/:id",
    verifyToken,
    authorizeRoles("restaurant"),
    deleteRestaurant
);

module.exports = router;