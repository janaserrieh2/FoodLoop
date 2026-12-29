const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");

const foodListingsRoutes = require("./routes/foodListings");
const authRoutes = require("./routes/auth");
const restaurantRoutes = require("./routes/restaurants");
const reservationRoutes = require("./routes/reservations");
const deliveryRoutes = require("./routes/deliveries");
const notificationRoutes = require("./routes/notifications");
const reviewRoutes = require("./routes/reviews");
const adminRoutes = require("./routes/admin");

const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/food-listings", foodListingsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/deliveries", deliveryRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/admin", adminRoutes);

// Home Route
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to FoodLoop API!"
    });
});

// Database Test Route
app.get("/api/test-db", async (req, res) => {
    try {
        const [result] = await db.query("SELECT 1 AS test");

        res.status(200).json({
            message: "Database connected successfully!",
            result
        });

    } catch (error) {
        console.error("Database connection error:", error);

        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

// Error Middleware
app.use(errorMiddleware);

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`FoodLoop server running on port ${PORT}`);
});