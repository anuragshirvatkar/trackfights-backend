const express = require("express");
const analyticsController = require("../controllers/analyticsController");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.post("/", analyticsController.track);
router.get("/stats", requireAdmin, analyticsController.stats);

module.exports = router;
