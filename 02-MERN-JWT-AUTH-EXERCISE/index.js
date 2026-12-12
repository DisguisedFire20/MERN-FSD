require("dotenv").config();

const express = require("express");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoute");
const userRoutes = require("./routes/userRoute");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

// Body and cookie parsing middleware (must run before routes)
app.use(express.json());
app.use(cookieParser());

// Public health check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Server is running",
  });
});

// Mount auth and user routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

// Catch-all 404 handler for unknown routes (including POST /api/users)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Centralized error handler (must be registered after all routes)
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    console.error("Startup error: JWT_SECRET is missing in environment variables");
    process.exit(1);
  }

  await connectDB();
  return app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

if (require.main === module) {
  startServer();
}

module.exports = app;
