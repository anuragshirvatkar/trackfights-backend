const mongoose = require("mongoose");

const countrySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    flag: { type: String, default: "" },
  },
  { timestamps: true }
);

countrySchema.index({ name: 1 }, { unique: true });

const Country = mongoose.model("Country", countrySchema);

module.exports = { Country };
