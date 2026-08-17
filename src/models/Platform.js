const mongoose = require("mongoose");

const platformSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    svg: { type: String, default: "" },
    url: { type: String, default: "" },
    type: { type: String, enum: ["ott", "channel"], required: true },
  },
  { timestamps: true }
);

platformSchema.pre("validate", function (next) {
  if (this.type === "ott" && !String(this.url || "").trim()) {
    this.invalidate("url", "URL is required for OTT platforms");
  }
  next();
});

const Platform = mongoose.model("Platform", platformSchema);

module.exports = { Platform };
