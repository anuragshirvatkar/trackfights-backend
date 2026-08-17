const express = require("express");
const authController = require("../controllers/authController");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.post("/login", authController.login);
router.get("/me", requireAdmin, authController.me);

module.exports = router;
