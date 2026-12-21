import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import errorHandler from "./middlewares/error.middleware";
import connectDatabase from "./config/database";
import routes from "./routes";

const app: Application = express();

// Security middleware
app.use(helmet());

// CORS
app.use(cors());

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// HTTP request logger
app.use(morgan("dev"));

// Database connection middleware
// Ensures MongoDB is connected before processing API requests
app.use("/api", async (_req, _res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (error) {
    next(error);
  }
});

// Health check
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Cold Chain API is running!",
    timestamp: new Date().toISOString(),
    database: "Connected",
  });
});

// Central API routes
app.use("/api", routes);

// Global error handler
app.use(errorHandler);

export = app;