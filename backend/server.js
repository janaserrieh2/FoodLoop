const express = require("express");

const app = express();
const PORT = 5000;

// Middleware
app.use(express.json());

// Test route
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to FoodLoop API!"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`FoodLoop server running on http://localhost:${PORT}`);
});