const express = require("express");
const router = express.Router();

const {
    signup,
    login
} = require("../controllers/authController");

// POST: Register a new user
router.post("/signup", signup);

// POST: Login user
router.post("/login", login);

module.exports = router;