const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
    getAllUsers,
    getUserById,
    getDashboardStats
} = require("../controllers/adminController");

// All admin routes require admin authentication
router.use(verifyToken);
router.use(authorizeRoles("admin"));

// Get dashboard statistics
router.get("/stats", getDashboardStats);

// Get all users
router.get("/users", getAllUsers);

// Get user by ID
router.get("/users/:id", getUserById);

module.exports = router;