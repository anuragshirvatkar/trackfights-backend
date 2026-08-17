const express = require("express");
const countriesController = require("../controllers/countriesController");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAdmin, countriesController.listCountries);
router.post("/", requireAdmin, countriesController.createCountry);
router.put("/:id", requireAdmin, countriesController.updateCountry);
router.delete("/:id", requireAdmin, countriesController.deleteCountry);

module.exports = router;
