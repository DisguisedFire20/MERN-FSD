
require("dotenv").config();

const express = require("express");
const cookieParser = require("cookie-parser");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoute");
const userRoutes = require("./routes/userRoute");
const requestRoutes = require("./routes/requestRoute");

const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

// BODY AND COOKIE PARSING
app.use(express.json());
app.use(cookieParser());

// HEALTH CHECK
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "OK",
    message: "Server is running",
  });
});

// MOUNT API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/requests", requestRoutes);

// 404 HANDLER
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// CENTRALIZED ERROR HANDLER
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

// START SERVER
const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    console.error(
      "Startup error: JWT_SECRET is missing in environment variables"
    );
    process.exit(1);
  }

  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = app;
