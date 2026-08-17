const express = require("express");
const platformsController = require("../controllers/platformsController");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAdmin, platformsController.listPlatforms);
router.post("/", requireAdmin, platformsController.createPlatform);
router.put("/:id", requireAdmin, platformsController.updatePlatform);
router.delete("/:id", requireAdmin, platformsController.deletePlatform);

module.exports = router;
