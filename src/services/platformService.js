const { Platform } = require("../models/Platform");

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function assertPlatform(payload) {
  if (!payload.name || !String(payload.name).trim()) {
    throw httpError(400, "Platform name is required");
  }
  if (!["ott", "channel"].includes(payload.type)) {
    throw httpError(400, "Type must be ott or channel");
  }
  if (payload.type === "ott" && !String(payload.url || "").trim()) {
    throw httpError(400, "URL is required for OTT platforms");
  }
}

async function listPlatforms() {
  return Platform.find().sort({ name: 1 });
}

async function createPlatform(payload) {
  assertPlatform(payload);
  return Platform.create({
    name: payload.name.trim(),
    svg: payload.svg || "",
    url: payload.url || "",
    type: payload.type,
  });
}

async function updatePlatform(id, payload) {
  assertPlatform(payload);
  const platform = await Platform.findByIdAndUpdate(
    id,
    {
      name: payload.name.trim(),
      svg: payload.svg || "",
      url: payload.url || "",
      type: payload.type,
    },
    { new: true, runValidators: true }
  );
  if (!platform) throw httpError(404, "Platform not found");
  return platform;
}

async function deletePlatform(id) {
  const platform = await Platform.findByIdAndDelete(id);
  if (!platform) throw httpError(404, "Platform not found");
  return platform;
}

module.exports = {
  listPlatforms,
  createPlatform,
  updatePlatform,
  deletePlatform,
};
