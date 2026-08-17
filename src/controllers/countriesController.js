const { asyncHandler } = require("../utils/asyncHandler");
const countryService = require("../services/countryService");

const listCountries = asyncHandler(async (req, res) => {
  res.json(await countryService.listCountries());
});

const createCountry = asyncHandler(async (req, res) => {
  res.status(201).json(await countryService.createCountry(req.body));
});

const updateCountry = asyncHandler(async (req, res) => {
  res.json(await countryService.updateCountry(req.params.id, req.body));
});

const deleteCountry = asyncHandler(async (req, res) => {
  await countryService.deleteCountry(req.params.id);
  res.status(204).send();
});

module.exports = {
  listCountries,
  createCountry,
  updateCountry,
  deleteCountry,
};
