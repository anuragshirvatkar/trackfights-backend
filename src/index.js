require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { connectDb } = require("./config/db");
const eventRoutes = require("./routes/events");
const authRoutes = require("./routes/auth");
const uploadRoutes = require("./routes/uploads");
const platformRoutes = require("./routes/platforms");
const playerRoutes = require("./routes/players");
const countryRoutes = require("./routes/countries");
const analyticsRoutes = require("./routes/analytics");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "trackfights-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/platforms", platformRoutes);
app.use("/api/players", playerRoutes);
app.use("/api/countries", countryRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/events", eventRoutes);

app.use(notFound);
app.use(errorHandler);

connectDb()
  .then(() => {
    app.listen(port, () => {
      console.log(`TrackFights API running on port ${port}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start server", err);
    process.exit(1);
  });
