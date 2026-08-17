const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { asyncHandler } = require("../utils/asyncHandler");

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

const login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const adminEmail = String(process.env.ADMIN_EMAIL || "").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "";

  if (!safeEqual(email, adminEmail) || !safeEqual(password, adminPassword)) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const token = jwt.sign({ email: adminEmail, role: "admin" }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  res.json({ token, email: adminEmail });
});

const me = asyncHandler(async (req, res) => {
  res.json({ email: req.admin.email, role: "admin" });
});

module.exports = { login, me };
