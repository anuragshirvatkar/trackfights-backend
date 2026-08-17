const express = require("express");
const eventsController = require("../controllers/eventsController");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/", eventsController.listEvents);
router.get("/:id", eventsController.getEvent);
router.post("/", requireAdmin, eventsController.createEvent);
router.put("/:id", requireAdmin, eventsController.updateEvent);
router.delete("/:id", requireAdmin, eventsController.deleteEvent);

router.post("/:id/fights", requireAdmin, eventsController.addFight);
router.put("/:id/fights/:fightId", requireAdmin, eventsController.updateFight);
router.delete("/:id/fights/:fightId", requireAdmin, eventsController.deleteFight);

router.post("/:id/fights/:fightId/vote", eventsController.voteOnFight);
router.patch("/:id/fights/:fightId/result", requireAdmin, eventsController.setFightResult);

module.exports = router;
