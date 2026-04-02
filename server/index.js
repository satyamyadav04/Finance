require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

const startServer = async () => {
  await connectDB();

  // ─── Global Middleware ───────────────────────────────────────
  app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000" }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));
  if (process.env.NODE_ENV === "development") {
    app.use(morgan("dev"));
  }

  // ─── Rate Limiting ───────────────────────────────────────────
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    message: { success: false, message: "Too many requests. Please try again later." },
  });
  app.use("/api", limiter);

  // Auth endpoints get a stricter limit
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: { success: false, message: "Too many login attempts. Please wait." },
  });
  app.use("/api/auth", authLimiter);

  // ─── Routes ──────────────────────────────────────────────────
  app.use("/api/auth", authRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/transactions", transactionRoutes);
  app.use("/api/dashboard", dashboardRoutes);

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ success: true, message: "Finance Dashboard API is running ✅", env: process.env.NODE_ENV });
  });

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found.` });
  });

  // ─── Global Error Handler ─────────────────────────────────────
  app.use(errorHandler);

  // ─── Start Server ─────────────────────────────────────────────
  const PORT = process.env.PORT || 5002;
  const server = app.listen(PORT, () => {
    console.log(` Server running on http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(`Port ${PORT} is already in use. Stop the other process or change PORT in .env.`);
      process.exit(1);
    }
    console.error(" Server error:", err);
    process.exit(1);
  });
};

startServer();

module.exports = app;
