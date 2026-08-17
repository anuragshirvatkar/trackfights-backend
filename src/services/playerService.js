const { Player } = require("../models/Player");
const { Country } = require("../models/Country");
const { Event } = require("../models/Event");

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

async function countryFields(countryId) {
  if (!countryId) return { countryId: null, countryName: "", countryFlag: "" };
  const country = await Country.findById(countryId);
  if (!country) throw httpError(400, "Country not found");
  return {
    countryId: country._id,
    countryName: country.name,
    countryFlag: country.flag || "",
  };
}

async function listPlayers() {
  return Player.find().sort({ name: 1 });
}

async function createPlayer(payload) {
  if (!payload.name || !String(payload.name).trim()) {
    throw httpError(400, "Player name is required");
  }
  const country = await countryFields(payload.countryId);
  return Player.create({
    name: payload.name.trim(),
    image: payload.image || "",
    ...country,
  });
}

async function updatePlayer(id, payload) {
  if (!payload.name || !String(payload.name).trim()) {
    throw httpError(400, "Player name is required");
  }
  const country = await countryFields(payload.countryId);
  const player = await Player.findByIdAndUpdate(
    id,
    { name: payload.name.trim(), image: payload.image || "", ...country },
    { new: true, runValidators: true }
  );
  if (!player) throw httpError(404, "Player not found");
  await Event.updateMany(
    { "fightCard.fighter1Id": player._id },
    {
      $set: {
        "fightCard.$[slot].fighter1Country": player.countryName || "",
        "fightCard.$[slot].fighter1CountryFlag": player.countryFlag || "",
      },
    },
    { arrayFilters: [{ "slot.fighter1Id": player._id }] }
  );
  await Event.updateMany(
    { "fightCard.fighter2Id": player._id },
    {
      $set: {
        "fightCard.$[slot].fighter2Country": player.countryName || "",
        "fightCard.$[slot].fighter2CountryFlag": player.countryFlag || "",
      },
    },
    { arrayFilters: [{ "slot.fighter2Id": player._id }] }
  );
  return player;
}

async function deletePlayer(id) {
  const player = await Player.findByIdAndDelete(id);
  if (!player) throw httpError(404, "Player not found");
  return player;
}

module.exports = {
  listPlayers,
  createPlayer,
  updatePlayer,
  deletePlayer,
};
