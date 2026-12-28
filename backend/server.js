const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");
const foodListingsRoutes = require("./routes/foodListings");

const app = express();


app.use(cors());
app.use(express.json());
app.use("/api/food-listings", foodListingsRoutes);

app.get("/", (req, res) => {
    res.json({ message: "Welcome to FoodLoop API!" });
});

app.get("/api/test-db", async (req, res) => {
    try {
        const [result] = await db.query("SELECT 1 AS test");

        res.json({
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

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`FoodLoop server running on port ${PORT}`);
});