import { Router } from "express";

import truckRouter from "../modules/trucks/truck.route";
import shipmentRouter from "../modules/shipments/shipment.routes";
import auditLogRouter from "../modules/audit-logs/audit-log.routes";
import emergencyRouter from "../modules/emergencies/emergency.routes";
import rescueRouter from "../modules/rescue/rescue.routes";
import temperatureRouter from "../modules/temperature/temperature.routes";

const router = Router();

// Truck module routes
router.use("/trucks", truckRouter);

// Shipment module routes
router.use("/shipments", shipmentRouter);

// Audit Log module routes
router.use("/audit-logs", auditLogRouter);

// Emergency module routes
router.use("/emergencies", emergencyRouter);

// Rescue Planner module routes
router.use("/rescue", rescueRouter);

// Temperature Monitoring module routes
router.use("/temperature", temperatureRouter);

export default router;