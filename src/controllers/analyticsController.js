const { asyncHandler } = require("../utils/asyncHandler");
const analyticsService = require("../services/analyticsService");

const track = asyncHandler(async (req, res) => {
  await analyticsService.trackEvent(req.body);
  res.status(204).send();
});

const stats = asyncHandler(async (req, res) => {
  const data = await analyticsService.getStats(req.query.range);
  res.json(data);
});

module.exports = { track, stats };
