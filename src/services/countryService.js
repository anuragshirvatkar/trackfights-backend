const { Country } = require("../models/Country");
const { Player } = require("../models/Player");

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function assertCountry(payload) {
  if (!payload.name || !String(payload.name).trim()) {
    throw httpError(400, "Country name is required");
  }
}

async function listCountries() {
  return Country.find().sort({ name: 1 });
}

async function createCountry(payload) {
  assertCountry(payload);
  return Country.create({
    name: payload.name.trim(),
    flag: payload.flag || "",
  });
}

async function updateCountry(id, payload) {
  assertCountry(payload);
  const country = await Country.findByIdAndUpdate(
    id,
    { name: payload.name.trim(), flag: payload.flag || "" },
    { new: true, runValidators: true }
  );
  if (!country) throw httpError(404, "Country not found");
  await Player.updateMany(
    { countryId: country._id },
    { countryName: country.name, countryFlag: country.flag || "" }
  );
  return country;
}

async function deleteCountry(id) {
  const country = await Country.findByIdAndDelete(id);
  if (!country) throw httpError(404, "Country not found");
  await Player.updateMany(
    { countryId: id },
    { countryId: null, countryName: "", countryFlag: "" }
  );
  return country;
}

module.exports = {
  listCountries,
  createCountry,
  updateCountry,
  deleteCountry,
};
