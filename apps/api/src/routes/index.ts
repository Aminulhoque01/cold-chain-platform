
import { Router } from "express";

import truckRouter from "../modules/trucks/truck.route";
import shipmentRouter from "../modules/shipments/shipment.routes";
import auditLogRouter from "../modules/audit-logs/audit-log.routes";
import emergencyRouter from "../modules/emergencies/emergency.routes";
import rescueRouter from "../modules/rescue/rescue.routes";

const router = Router();

// Truck module routes
router.use("/trucks", truckRouter);

// Shipment module routes
router.use("/shipments", shipmentRouter);


router.use("/audit-logs", auditLogRouter);

router.use("/emergencies", emergencyRouter);

router.use("/rescue", rescueRouter);

export default router;
