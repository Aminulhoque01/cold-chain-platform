
import { Router } from "express";

import TemperatureController from "./temperature.controller";
import TemperatureAlertController from "./temperature-alert.controller";

const router = Router();

// =========================================
// TEMPERATURE READING ROUTES
// =========================================

// Create temperature reading
router.post(
  "/readings",
  TemperatureController.createTemperatureReading
);

// Get temperature readings with pagination and filters
router.get(
  "/readings",
  TemperatureController.getTemperatureReadings
);

// =========================================
// TEMPERATURE ALERT ROUTES
// =========================================

// Get all temperature alerts
router.get(
  "/alerts",
  TemperatureAlertController.getTemperatureAlerts
);

// Get single temperature alert
router.get(
  "/alerts/:id",
  TemperatureAlertController.getTemperatureAlertById
);

// Acknowledge temperature alert
router.patch(
  "/alerts/:id/acknowledge",
  TemperatureAlertController.acknowledgeTemperatureAlert
);

// Resolve temperature alert
router.patch(
  "/alerts/:id/resolve",
  TemperatureAlertController.resolveTemperatureAlert
);

export default router;
