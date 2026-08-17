require("dotenv").config();

const { connectDb } = require("../src/config/db");
const { AnalyticsEvent } = require("../src/models/AnalyticsEvent");
const { FightVote } = require("../src/models/FightVote");
const { Event } = require("../src/models/Event");

async function reset() {
  await connectDb();
  const [analytics, votes] = await Promise.all([
    AnalyticsEvent.deleteMany({}),
    FightVote.deleteMany({}),
  ]);

  const events = await Event.find();
  for (const event of events) {
    for (const fight of event.fightCard) {
      fight.fighter1Votes = 0;
      fight.fighter2Votes = 0;
    }
    await event.save();
  }

  console.log(`Cleared ${analytics.deletedCount} analytics records`);
  console.log(`Cleared ${votes.deletedCount} unique votes`);
  console.log(`Reset vote counts on ${events.length} events`);
  process.exit(0);
}

reset().catch((err) => {
  console.error(err);
  process.exit(1);
});
