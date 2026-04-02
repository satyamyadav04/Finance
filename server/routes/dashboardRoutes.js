const express = require("express");
const { getSummary, getWeeklyTrends } = require("../controllers/dashboardController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

// Dashboard analytics require at least analyst role
router.use(protect, authorize("analyst", "admin"));

router.get("/summary", getSummary);
router.get("/trends", getWeeklyTrends);

module.exports = router;
