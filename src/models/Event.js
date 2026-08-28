const mongoose = require("mongoose");

const RESULT_VALUES = ["fighter1", "fighter2", "draw", "no_contest", "cancelled"];
const STATUS_VALUES = ["upcoming", "live", "completed"];

const watchPlatformSchema = new mongoose.Schema(
  {
    svg: { type: String, default: "" },
    name: { type: String, required: true, trim: true },
    url: { type: String, default: "" },
    type: { type: String, enum: ["ott", "channel"], required: true },
    platformId: { type: mongoose.Schema.Types.ObjectId, ref: "Platform", default: null },
  },
  { _id: true }
);

watchPlatformSchema.pre("validate", function (next) {
  if (this.type === "ott" && !String(this.url || "").trim()) {
    this.invalidate("url", "URL is required for OTT platforms");
  }
  next();
});

const fightSchema = new mongoose.Schema(
  {
    fighter1: { type: String, required: true, trim: true },
    fighter1Image: { type: String, default: "" },
    fighter1Record: { type: String, default: "" },
    fighter1Id: { type: mongoose.Schema.Types.ObjectId, ref: "Player", default: null },
    fighter1Country: { type: String, default: "" },
    fighter1CountryFlag: { type: String, default: "" },
    fighter2: { type: String, required: true, trim: true },
    fighter2Image: { type: String, default: "" },
    fighter2Record: { type: String, default: "" },
    fighter2Id: { type: mongoose.Schema.Types.ObjectId, ref: "Player", default: null },
    fighter2Country: { type: String, default: "" },
    fighter2CountryFlag: { type: String, default: "" },
    weightClass: { type: String, default: "" },
    isTitleFight: { type: Boolean, default: false },
    isMainEvent: { type: Boolean, default: false },
    fightOrder: { type: Number, default: 0 },
    fighter1Votes: { type: Number, default: 0, min: 0 },
    fighter2Votes: { type: Number, default: 0, min: 0 },
    result: {
      type: String,
      enum: [...RESULT_VALUES, null],
      default: null,
    },
  },
  { timestamps: true }
);

const eventSchema = new mongoose.Schema(
  {
    eventName: { type: String, required: true, trim: true },
    promotion: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    startTime: { type: String, required: true, trim: true },
    watchPlatform: { type: String, default: "" },
    watchPlatforms: { type: [watchPlatformSchema], default: [] },
    venue: { type: String, default: "" },
    location: { type: String, default: "" },
    eventPoster: { type: String, default: "" },
    status: {
      type: String,
      enum: STATUS_VALUES,
      default: "upcoming",
    },
    showOnBanner: { type: Boolean, default: false },
    fightCard: { type: [fightSchema], default: [] },
  },
  { timestamps: true }
);

eventSchema.index({ status: 1, date: 1 });
eventSchema.index({ showOnBanner: 1, date: 1 });

const Event = mongoose.model("Event", eventSchema);

module.exports = {
  Event,
  RESULT_VALUES,
  STATUS_VALUES,
};
