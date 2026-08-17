const { asyncHandler } = require("../utils/asyncHandler");
const eventService = require("../services/eventService");

const listEvents = asyncHandler(async (req, res) => {
  const events = await eventService.listEvents({
    status: req.query.status,
    banner: req.query.banner,
  });
  res.json(events);
});

const getEvent = asyncHandler(async (req, res) => {
  const event = await eventService.getEventById(req.params.id);
  res.json(event);
});

const createEvent = asyncHandler(async (req, res) => {
  const event = await eventService.createEvent(req.body);
  res.status(201).json(event);
});

const updateEvent = asyncHandler(async (req, res) => {
  const event = await eventService.updateEvent(req.params.id, req.body);
  res.json(event);
});

const deleteEvent = asyncHandler(async (req, res) => {
  await eventService.deleteEvent(req.params.id);
  res.status(204).send();
});

const addFight = asyncHandler(async (req, res) => {
  const event = await eventService.addFight(req.params.id, req.body);
  res.status(201).json(event);
});

const updateFight = asyncHandler(async (req, res) => {
  const event = await eventService.updateFight(
    req.params.id,
    req.params.fightId,
    req.body
  );
  res.json(event);
});

const deleteFight = asyncHandler(async (req, res) => {
  const event = await eventService.deleteFight(req.params.id, req.params.fightId);
  res.json(event);
});

const voteOnFight = asyncHandler(async (req, res) => {
  const event = await eventService.voteOnFight(
    req.params.id,
    req.params.fightId,
    req.body.pick,
    req.body.visitorId
  );
  res.json(event);
});

const setFightResult = asyncHandler(async (req, res) => {
  const event = await eventService.setFightResult(
    req.params.id,
    req.params.fightId,
    req.body.result
  );
  res.json(event);
});

module.exports = {
  listEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  addFight,
  updateFight,
  deleteFight,
  voteOnFight,
  setFightResult,
};
