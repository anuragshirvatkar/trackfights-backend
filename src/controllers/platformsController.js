const { asyncHandler } = require("../utils/asyncHandler");
const platformService = require("../services/platformService");

const listPlatforms = asyncHandler(async (req, res) => {
  res.json(await platformService.listPlatforms());
});

const createPlatform = asyncHandler(async (req, res) => {
  res.status(201).json(await platformService.createPlatform(req.body));
});

const updatePlatform = asyncHandler(async (req, res) => {
  res.json(await platformService.updatePlatform(req.params.id, req.body));
});

const deletePlatform = asyncHandler(async (req, res) => {
  await platformService.deletePlatform(req.params.id);
  res.status(204).send();
});

module.exports = {
  listPlatforms,
  createPlatform,
  updatePlatform,
  deletePlatform,
};
