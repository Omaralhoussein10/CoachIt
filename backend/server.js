require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Routes ──────────────────────────────────────────────────────────────────
app.use("/api/auth", require("./routes/auth"));
app.use("/api/clients", require("./routes/clients"));
app.use("/api/plan-requests", require("./routes/planRequests"));
app.use("/api/workout-plans", require("./routes/workoutPlans"));
app.use("/api/diet-plans", require("./routes/dietPlans"));
app.use("/api/messages", require("./routes/messages"));
app.use("/api/exercises", require("./routes/exercises"));
app.use("/api/foods", require("./routes/foods"));
app.use("/api/progress", require("./routes/progress"));
app.use("/api/account", require("./routes/account"));
app.use("/api/client-profile", require("./routes/clientProfile"));
app.use("/api/plan-completions", require("./routes/planCompletions"));

// ── Health check ────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ── 404 handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// ── Global error handler ────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// ── Auto-disable clients with expired plans ─────────────────────────────────
const db = require("./db");
async function checkExpiredPlans() {
  try {
    await db.query(`
      UPDATE users u
      SET u.status = 'disabled', u.disabled_at = NOW(), u.disabled_reason = 'Plan expired'
      WHERE u.role = 'client'
        AND u.status = 'active'
        AND EXISTS (
          SELECT 1 FROM workout_plans wp WHERE wp.client_id = u.id AND wp.end_date IS NOT NULL AND wp.end_date < CURDATE()
        )
        AND NOT EXISTS (
          SELECT 1 FROM workout_plans wp2 WHERE wp2.client_id = u.id AND (wp2.end_date IS NULL OR wp2.end_date >= CURDATE())
        )
        AND NOT EXISTS (
          SELECT 1 FROM diet_plans dp WHERE dp.client_id = u.id AND (dp.end_date IS NULL OR dp.end_date >= CURDATE())
        )
    `);
    console.log("✅ Checked for expired plans");
  } catch (err) {
    console.error("Auto-disable check failed:", err.message);
  }
}

// ── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 CoachIt API running on http://localhost:${PORT}`);
  // Check expired plans on startup and every 24 hours
  checkExpiredPlans();
  setInterval(checkExpiredPlans, 24 * 60 * 60 * 1000);
});
