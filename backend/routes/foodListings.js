const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
    getAllFoodListings,
    createFoodListing,
    updateFoodListing,
    deleteFoodListing
} = require("../controllers/foodListingController");

// GET: Get all food listings
router.get("/", getAllFoodListings);

// POST: Create food listing (Restaurant only)
router.post(
    "/",
    verifyToken,
    authorizeRoles("restaurant"),
    createFoodListing
);

// PUT: Update food listing (Restaurant only)
router.put(
    "/:id",
    verifyToken,
    authorizeRoles("restaurant"),
    updateFoodListing
);

// DELETE: Delete food listing (Restaurant only)
router.delete(
    "/:id",
    verifyToken,
    authorizeRoles("restaurant"),
    deleteFoodListing
);

module.exports = router;