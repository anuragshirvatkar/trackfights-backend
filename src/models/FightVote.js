const mongoose = require("mongoose");

const fightVoteSchema = new mongoose.Schema(
  {
    visitorId: { type: String, required: true, index: true },
    eventId: { type: String, required: true, index: true },
    fightId: { type: String, required: true, index: true },
    pick: { type: String, required: true, enum: ["fighter1", "fighter2"] },
  },
  { timestamps: true }
);

fightVoteSchema.index({ visitorId: 1, fightId: 1 }, { unique: true });

const FightVote = mongoose.model("FightVote", fightVoteSchema);

module.exports = { FightVote };
