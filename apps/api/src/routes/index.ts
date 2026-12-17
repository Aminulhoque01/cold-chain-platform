
import { Router } from "express";

import truckRouter from "../modules/trucks/truck.route";

const router = Router();

// Truck module routes
router.use("/trucks", truckRouter);

export default router;
