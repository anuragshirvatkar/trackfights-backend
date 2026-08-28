const { Event, RESULT_VALUES, STATUS_VALUES } = require("../models/Event");
const { FightVote } = require("../models/FightVote");
const { Player } = require("../models/Player");

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function sortFightCard(event) {
  event.fightCard.sort((a, b) => a.fightOrder - b.fightOrder);
  return event;
}

function asPlainEvent(event) {
  return typeof event.toObject === "function" ? event.toObject() : event;
}

async function attachPlayerCountries(event) {
  const plain = asPlainEvent(event);
  const fights = plain.fightCard || [];
  const ids = [];
  const names = [];
  for (const fight of fights) {
    if (fight.fighter1Id) ids.push(fight.fighter1Id);
    if (fight.fighter2Id) ids.push(fight.fighter2Id);
    if (fight.fighter1) names.push(fight.fighter1);
    if (fight.fighter2) names.push(fight.fighter2);
  }
  if (!ids.length && !names.length) return plain;

  const filters = [];
  if (ids.length) filters.push({ _id: { $in: ids } });
  if (names.length) filters.push({ name: { $in: names } });
  const players = await Player.find(filters.length === 1 ? filters[0] : { $or: filters }).lean();
  const byId = new Map(players.map((player) => [String(player._id), player]));
  const byName = new Map(
    players.map((player) => [String(player.name).trim().toLowerCase(), player])
  );

  function playerFor(id, name) {
    return (id && byId.get(String(id))) || byName.get(String(name || "").trim().toLowerCase()) || null;
  }

  for (const fight of fights) {
    const left = playerFor(fight.fighter1Id, fight.fighter1);
    const right = playerFor(fight.fighter2Id, fight.fighter2);
    if (left) {
      fight.fighter1Country = left.countryName || fight.fighter1Country || "";
      fight.fighter1CountryFlag = left.countryFlag || fight.fighter1CountryFlag || "";
    }
    if (right) {
      fight.fighter2Country = right.countryName || fight.fighter2Country || "";
      fight.fighter2CountryFlag = right.countryFlag || fight.fighter2CountryFlag || "";
    }
  }
  return plain;
}

async function fillFightFromPlayers(fightPayload) {
  const ids = [fightPayload.fighter1Id, fightPayload.fighter2Id].filter(Boolean);
  if (!ids.length) return fightPayload;
  const players = await Player.find({ _id: { $in: ids } }).lean();
  const byId = new Map(players.map((player) => [String(player._id), player]));
  const left = byId.get(String(fightPayload.fighter1Id || ""));
  const right = byId.get(String(fightPayload.fighter2Id || ""));
  if (left) {
    fightPayload.fighter1Country = left.countryName || "";
    fightPayload.fighter1CountryFlag = left.countryFlag || "";
  }
  if (right) {
    fightPayload.fighter2Country = right.countryName || "";
    fightPayload.fighter2CountryFlag = right.countryFlag || "";
  }
  return fightPayload;
}

async function listEvents({ status, banner } = {}) {
  const filter = {};
  if (status) {
    if (!STATUS_VALUES.includes(status)) {
      throw httpError(400, "Invalid status");
    }
    filter.status = status;
  }
  if (banner === "true" || banner === true) {
    filter.showOnBanner = true;
  }

  const events = await Event.find(filter).sort({ date: 1 }).lean();
  return Promise.all(
    events.map((event) => {
      event.fightCard.sort((a, b) => a.fightOrder - b.fightOrder);
      return attachPlayerCountries(event);
    })
  );
}

async function getEventById(id) {
  const event = await Event.findById(id);
  if (!event) throw httpError(404, "Event not found");
  return attachPlayerCountries(sortFightCard(event));
}

function assertWatchPlatforms(platforms = []) {
  for (const platform of platforms) {
    if (platform.type === "ott" && !String(platform.url || "").trim()) {
      throw httpError(400, `URL is required for OTT platform "${platform.name || ""}"`);
    }
  }
}

async function createEvent(payload) {
  assertWatchPlatforms(payload.watchPlatforms);
  const event = await Event.create(payload);
  return attachPlayerCountries(sortFightCard(event));
}

async function updateEvent(id, payload) {
  if (payload.watchPlatforms) assertWatchPlatforms(payload.watchPlatforms);
  const event = await Event.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });
  if (!event) throw httpError(404, "Event not found");
  return attachPlayerCountries(sortFightCard(event));
}

async function deleteEvent(id) {
  const event = await Event.findByIdAndDelete(id);
  if (!event) throw httpError(404, "Event not found");
  return event;
}

async function addFight(eventId, fightPayload) {
  const event = await Event.findById(eventId);
  if (!event) throw httpError(404, "Event not found");
  event.fightCard.push(await fillFightFromPlayers(fightPayload));
  await event.save();
  return attachPlayerCountries(sortFightCard(event));
}

async function updateFight(eventId, fightId, fightPayload) {
  const event = await Event.findById(eventId);
  if (!event) throw httpError(404, "Event not found");
  const fight = event.fightCard.id(fightId);
  if (!fight) throw httpError(404, "Fight not found");

  Object.assign(fight, await fillFightFromPlayers(fightPayload));
  await event.save();
  return attachPlayerCountries(sortFightCard(event));
}

async function deleteFight(eventId, fightId) {
  const event = await Event.findById(eventId);
  if (!event) throw httpError(404, "Event not found");
  const fight = event.fightCard.id(fightId);
  if (!fight) throw httpError(404, "Fight not found");
  fight.deleteOne();
  await event.save();
  return attachPlayerCountries(sortFightCard(event));
}

async function recountFightVotes(event, fightId) {
  const fight = event.fightCard.id(fightId);
  if (!fight) return event;
  const rows = await FightVote.aggregate([
    { $match: { fightId: String(fightId) } },
    { $group: { _id: "$pick", count: { $sum: 1 } } },
  ]);
  fight.fighter1Votes = rows.find((row) => row._id === "fighter1")?.count || 0;
  fight.fighter2Votes = rows.find((row) => row._id === "fighter2")?.count || 0;
  await event.save();
  return sortFightCard(event);
}

async function voteOnFight(eventId, fightId, pick, visitorId) {
  if (pick !== "fighter1" && pick !== "fighter2") {
    throw httpError(400, "pick must be fighter1 or fighter2");
  }
  const vid = String(visitorId || "").slice(0, 64);
  if (!/^[a-zA-Z0-9-]{8,64}$/.test(vid)) {
    throw httpError(400, "visitorId is required");
  }

  const event = await Event.findById(eventId);
  if (!event) throw httpError(404, "Event not found");
  const fight = event.fightCard.id(fightId);
  if (!fight) throw httpError(404, "Fight not found");
  if (event.status === "completed") {
    throw httpError(400, "Voting is closed for completed events");
  }
  if (fight.result) {
    throw httpError(400, "Voting is closed for this fight");
  }

  await FightVote.findOneAndUpdate(
    { visitorId: vid, fightId: String(fightId) },
    {
      $set: { pick, eventId: String(eventId) },
      $setOnInsert: { visitorId: vid, fightId: String(fightId) },
    },
    { upsert: true, new: true }
  );

  return attachPlayerCountries(await recountFightVotes(event, fightId));
}

async function setFightResult(eventId, fightId, result) {
  if (result !== null && result !== "" && !RESULT_VALUES.includes(result)) {
    throw httpError(400, "Invalid result");
  }

  const event = await Event.findById(eventId);
  if (!event) throw httpError(404, "Event not found");
  const fight = event.fightCard.id(fightId);
  if (!fight) throw httpError(404, "Fight not found");

  fight.result = result || null;
  await event.save();
  return attachPlayerCountries(sortFightCard(event));
}

module.exports = {
  listEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  addFight,
  updateFight,
  deleteFight,
  voteOnFight,
  setFightResult,
};
