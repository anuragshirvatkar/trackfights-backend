const mongoose = require("mongoose");

const EVENT_NAMES = [
  "page_view",
  "event_view",
  "fight_view",
  "watch_provider_click",
  "fight_vote",
];

const analyticsEventSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, enum: EVENT_NAMES, index: true },
    visitorId: { type: String, default: "", index: true },
    fingerprint: { type: String, default: "", index: true },
    eventId: { type: String, default: "", index: true },
    fightId: { type: String, default: "", index: true },
    params: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

analyticsEventSchema.index(
  { visitorId: 1, fingerprint: 1 },
  {
    unique: true,
    partialFilterExpression: { visitorId: { $gt: "" }, fingerprint: { $gt: "" } },
  }
);
analyticsEventSchema.index({ name: 1, createdAt: -1 });
analyticsEventSchema.index({ eventId: 1, name: 1 });

const AnalyticsEvent = mongoose.model("AnalyticsEvent", analyticsEventSchema);

module.exports = { AnalyticsEvent, EVENT_NAMES };
