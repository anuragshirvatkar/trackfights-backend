const { asyncHandler } = require("../utils/asyncHandler");
const playerService = require("../services/playerService");

const listPlayers = asyncHandler(async (req, res) => {
  res.json(await playerService.listPlayers());
});

const createPlayer = asyncHandler(async (req, res) => {
  res.status(201).json(await playerService.createPlayer(req.body));
});

const updatePlayer = asyncHandler(async (req, res) => {
  res.json(await playerService.updatePlayer(req.params.id, req.body));
});

const deletePlayer = asyncHandler(async (req, res) => {
  await playerService.deletePlayer(req.params.id);
  res.status(204).send();
});

module.exports = {
  listPlayers,
  createPlayer,
  updatePlayer,
  deletePlayer,
};
