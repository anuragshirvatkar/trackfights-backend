const mongoose = require("mongoose");

const playerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    image: { type: String, default: "" },
    countryId: { type: mongoose.Schema.Types.ObjectId, ref: "Country", default: null },
    countryName: { type: String, default: "" },
    countryFlag: { type: String, default: "" },
  },
  { timestamps: true }
);

playerSchema.index({ name: 1 });

const Player = mongoose.model("Player", playerSchema);

module.exports = { Player };
