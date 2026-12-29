const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
    getAllReviews,
    createReview,
    deleteReview
} = require("../controllers/reviewController");

router.use(verifyToken);

// View reviews
router.get(
    "/",
    authorizeRoles("admin", "ngo"),
    getAllReviews
);

// Only NGO can create reviews
router.post(
    "/",
    authorizeRoles("ngo"),
    createReview
);

// NGO can delete own reviews, Admin can delete any review
router.delete(
    "/:id",
    authorizeRoles("admin", "ngo"),
    deleteReview
);

module.exports = router;