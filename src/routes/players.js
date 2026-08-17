const express = require("express");
const playersController = require("../controllers/playersController");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAdmin, playersController.listPlayers);
router.post("/", requireAdmin, playersController.createPlayer);
router.put("/:id", requireAdmin, playersController.updatePlayer);
router.delete("/:id", requireAdmin, playersController.deletePlayer);

module.exports = router;
