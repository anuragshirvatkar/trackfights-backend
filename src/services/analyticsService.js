const { AnalyticsEvent, EVENT_NAMES } = require("../models/AnalyticsEvent");
const { Event } = require("../models/Event");

const ALLOWED_PARAMS = [
  "event_id",
  "event_status",
  "promotion",
  "fight_count",
  "fight_id",
  "is_main_event",
  "is_title_fight",
  "weight_class",
  "fight_order",
  "provider_id",
  "provider_name",
  "provider_type",
  "source",
  "pick",
  "page_path",
];

function sanitizeParams(params = {}) {
  const out = {};
  for (const key of ALLOWED_PARAMS) {
    const value = params[key];
    if (value === undefined || value === null || value === "") continue;
    if (typeof value === "boolean" || typeof value === "number") {
      out[key] = value;
      continue;
    }
    out[key] = String(value).slice(0, 120);
  }
  return out;
}

async function trackEvent({ name, params, visitorId }) {
  if (!EVENT_NAMES.includes(name)) {
    const err = new Error("Unknown analytics event");
    err.status = 400;
    throw err;
  }

  const vid = String(visitorId || "").slice(0, 64);
  if (!/^[a-zA-Z0-9-]{8,64}$/.test(vid)) return;

  const safe = sanitizeParams(params);
  const fingerprint = [
    name,
    safe.event_id || "",
    safe.fight_id || "",
    safe.page_path || "",
    safe.provider_id || "",
    safe.source || "",
    name === "fight_vote" ? "" : safe.pick || "",
  ].join("|");

  await AnalyticsEvent.updateOne(
    { visitorId: vid, fingerprint },
    {
      $setOnInsert: {
        name,
        visitorId: vid,
        fingerprint,
        eventId: safe.event_id || "",
        fightId: safe.fight_id || "",
      },
      $set: { params: safe },
    },
    { upsert: true }
  );
}

function sinceDate(range) {
  if (range === "7d") return new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  if (range === "30d") return new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  return null;
}

function countByName(rows) {
  const totals = Object.fromEntries(EVENT_NAMES.map((name) => [name, 0]));
  for (const row of rows) totals[row._id] = row.count;
  return totals;
}

async function getStats(range = "all") {
  const since = sinceDate(range);
  const match = since ? { createdAt: { $gte: since } } : {};

  const [totalsRows, byEventRows, watchRows, voteRows, recent, events, uniqueViewerRows, pageViewRows] = await Promise.all([
    AnalyticsEvent.aggregate([
      { $match: match },
      {
        $group: {
          _id: {
            name: "$name",
            visitorId: "$visitorId",
            fingerprint: "$fingerprint",
            eventId: "$eventId",
            fightId: "$fightId",
            pagePath: "$params.page_path",
            providerId: "$params.provider_id",
            pick: "$params.pick",
          },
        },
      },
      { $group: { _id: "$_id.name", count: { $sum: 1 } } },
    ]),
    AnalyticsEvent.aggregate([
      { $match: { ...match, eventId: { $ne: "" } } },
      {
        $group: {
          _id: {
            eventId: "$eventId",
            name: "$name",
            visitorId: "$visitorId",
            fingerprint: "$fingerprint",
            fightId: "$fightId",
            providerId: "$params.provider_id",
            pick: "$params.pick",
          },
        },
      },
      { $group: { _id: { eventId: "$_id.eventId", name: "$_id.name" }, count: { $sum: 1 } } },
    ]),
    AnalyticsEvent.aggregate([
      { $match: { ...match, name: "watch_provider_click" } },
      {
        $group: {
          _id: {
            providerId: "$params.provider_id",
            providerName: "$params.provider_name",
            providerType: "$params.provider_type",
            source: "$params.source",
            eventId: "$eventId",
            visitorId: "$visitorId",
          },
        },
      },
      {
        $group: {
          _id: {
            providerId: "$_id.providerId",
            providerName: "$_id.providerName",
            providerType: "$_id.providerType",
            source: "$_id.source",
            eventId: "$_id.eventId",
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 50 },
    ]),
    AnalyticsEvent.aggregate([
      { $match: { ...match, name: "fight_vote" } },
      {
        $group: {
          _id: {
            eventId: "$eventId",
            fightId: "$fightId",
            pick: "$params.pick",
            visitorId: "$visitorId",
          },
        },
      },
      {
        $group: {
          _id: { eventId: "$_id.eventId", fightId: "$_id.fightId", pick: "$_id.pick" },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 80 },
    ]),
    AnalyticsEvent.find(match).sort({ createdAt: -1 }).limit(40).lean(),
    Event.find({}, "eventName promotion fightCard._id fightCard.fighter1 fightCard.fighter2").lean(),
    AnalyticsEvent.aggregate([
      { $match: { ...match, name: "page_view" } },
      { $group: { _id: "$visitorId" } },
      { $count: "count" },
    ]),
    AnalyticsEvent.aggregate([
      { $match: { ...match, name: "page_view" } },
      { $group: { _id: { path: "$params.page_path", visitorId: "$visitorId" } } },
      { $group: { _id: "$_id.path", uniqueViewers: { $sum: 1 } } },
      { $sort: { uniqueViewers: -1 } },
    ]),
  ]);

  const eventMap = new Map(events.map((event) => [String(event._id), event]));
  const fightMap = new Map();
  for (const event of events) {
    for (const fight of event.fightCard || []) {
      fightMap.set(String(fight._id), {
        eventName: event.eventName,
        fighter1: fight.fighter1,
        fighter2: fight.fighter2,
      });
    }
  }

  const byEvent = {};
  for (const row of byEventRows) {
    const id = row._id.eventId;
    if (!byEvent[id]) {
      const event = eventMap.get(id);
      byEvent[id] = {
        eventId: id,
        eventName: event?.eventName || id,
        promotion: event?.promotion || "",
        event_view: 0,
        fight_view: 0,
        watch_provider_click: 0,
        fight_vote: 0,
      };
    }
    if (row._id.name in byEvent[id]) byEvent[id][row._id.name] = row.count;
  }

  return {
    range,
    uniqueViewers: uniqueViewerRows[0]?.count || 0,
    pageViews: pageViewRows.map((row) => {
      const path = row._id || "/";
      const eventId = String(path).match(/^\/events\/([^/?#]+)/)?.[1] || "";
      return {
        path,
        uniqueViewers: row.uniqueViewers,
        eventId,
        eventName: eventMap.get(eventId)?.eventName || "",
      };
    }),
    totals: countByName(totalsRows),
    byEvent: Object.values(byEvent).sort(
      (a, b) => b.event_view + b.watch_provider_click - (a.event_view + a.watch_provider_click)
    ),
    watchProviders: watchRows.map((row) => ({
      providerId: row._id.providerId || "unknown",
      providerName: row._id.providerName || row._id.providerId || "unknown",
      providerType: row._id.providerType || "",
      source: row._id.source || "",
      eventId: row._id.eventId || "",
      eventName: eventMap.get(row._id.eventId)?.eventName || "",
      count: row.count,
    })),
    votes: voteRows.map((row) => {
      const fight = fightMap.get(row._id.fightId);
      return {
        eventId: row._id.eventId || "",
        eventName: fight?.eventName || eventMap.get(row._id.eventId)?.eventName || "",
        fightId: row._id.fightId || "",
        pick: row._id.pick || "",
        fighter: row._id.pick === "fighter2" ? fight?.fighter2 : fight?.fighter1,
        count: row.count,
      };
    }),
    recent: recent.map((item) => ({
      id: item._id,
      name: item.name,
      eventId: item.eventId,
      eventName: eventMap.get(item.eventId)?.eventName || "",
      fightId: item.fightId,
      params: item.params,
      createdAt: item.createdAt,
    })),
  };
}

module.exports = { trackEvent, getStats };
