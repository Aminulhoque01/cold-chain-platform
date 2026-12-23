    currentLocation: currentLocationSchema,

    routeHubIds: z.array(z.string().trim().min(1)),

    isActive: z.boolean(),
  })
  .strict()
  .partial();

// Export inferred TypeScript types
export type CreateTruckInput = z.infer<
  typeof createTruckSchema
>;

export type UpdateTruckInput = z.infer<
  typeof updateTruckSchema
>;

<!-- Original message ID: a5cf0ab7-f207-4e0c-8202-6d62e9772305 -->

### 35. ChatGPT response — 2026-12-18 22:15:33 BDT

ঠিক আছে। তোমার `createTruckSchema` অনুযায়ী নিচের request-টি valid হবে।

### Step 1: নতুন Replacement Truck তৈরি করো

**Method:** `POST`

**URL:**
```http
http://localhost:5000/api/trucks
```

**Body → raw → JSON:**

```json
{
  "truckNumber": "TRK-RESCUE-001",
  "totalCapacity": 20,
  "availableCapacity": 20,
  "reservedCapacity": 0,
  "temperatureRange": {
    "minCelsius": -30,
    "maxCelsius": -10
  },
  "currentTemperature": -20,
  "status": "AVAILABLE",
  "currentLocation": {
    "hubId": "DHAKA"
  },
  "routeHubIds": [
    "DHAKA",
    "CHITTAGONG"
  ],
  "isActive": true
}
```

**কেন এই configuration?**

- ৫টি pallet নেওয়ার জন্য ২০ capacity রাখা হয়েছে।
- Temperature range Shipment-এর requirement `-25°C` থেকে `-15°C` সম্পূর্ণ cover করে।
- Current temperature `-20°C`, যা Shipment-এর temperature requirement-এর মধ্যে।
- Route Shipment-এর origin ও destination-এর সঙ্গে মিলে যায়।

### Step 2: Rescue Plan আবার Generate করো

Truck তৈরি সফল হলে:

**Method:** `POST`

**URL:**
```http
http://localhost:5000/api/rescue/generate
```

**Body:**
```json
{
  "emergencyId": "6b2550578ddd9e4600512223"
}
```

<badge color="success">Expected result</badge>

- `status`: `PROPOSED`
- `requiredPallets`: `5`
- `allocatedPallets`: `5`
- `unallocatedPallets`: `0`
- `assignments`: `TRK-RESCUE-001` — 5 pallets

এটি expected result; API response দেখে নিশ্চিত হতে হবে।

**প্রথমে Step 1 সম্পন্ন করো এবং response পাঠাও। তারপর পরবর্তী ধাপে যাব।**

<!-- Original message ID: 0ea33bfc-a10d-46ff-8d87-7054668da509 -->

---

## Conversation 14: Greeting in Bengali (13)

- **Conversation ID:** `6b255c7f-241c-83ee-bc66-7d89aa182b6d`
- **Started:** 2026-12-18 22:17:03 BDT
- **Last included message:** 2026-12-18 22:32:13 BDT
- **Visible messages included:** 29

### 1. ChatGPT response — 2026-12-18 22:15:33 BDT

ঠিক আছে। তোমার `createTruckSchema` অনুযায়ী নিচের request-টি valid হবে।

### Step 1: নতুন Replacement Truck তৈরি করো

**Method:** `POST`

**URL:**
```http
http://localhost:5000/api/trucks
```

**Body → raw → JSON:**

```json
{
  "truckNumber": "TRK-RESCUE-001",
  "totalCapacity": 20,
  "availableCapacity": 20,
  "reservedCapacity": 0,
  "temperatureRange": {
    "minCelsius": -30,
    "maxCelsius": -10
  },
  "currentTemperature": -20,
  "status": "AVAILABLE",
  "currentLocation": {
    "hubId": "DHAKA"
  },
  "routeHubIds": [
    "DHAKA",
    "CHITTAGONG"
  ],
  "isActive": true
}
```

**কেন এই configuration?**

- ৫টি pallet নেওয়ার জন্য ২০ capacity রাখা হয়েছে।
- Temperature range Shipment-এর requirement `-25°C` থেকে `-15°C` সম্পূর্ণ cover করে।
- Current temperature `-20°C`, যা Shipment-এর temperature requirement-এর মধ্যে।
- Route Shipment-এর origin ও destination-এর সঙ্গে মিলে যায়।

### Step 2: Rescue Plan আবার Generate করো

Truck তৈরি সফল হলে:

**Method:** `POST`

**URL:**
```http
http://localhost:5000/api/rescue/generate
```

**Body:**
```json
{
  "emergencyId": "6b2550578ddd9e4600512223"
}
```

<badge color="success">Expected result</badge>

- `status`: `PROPOSED`
- `requiredPallets`: `5`
- `allocatedPallets`: `5`
- `unallocatedPallets`: `0`
- `assignments`: `TRK-RESCUE-001` — 5 pallets

এটি expected result; API response দেখে নিশ্চিত হতে হবে।

**প্রথমে Step 1 সম্পন্ন করো এবং response পাঠাও। তারপর পরবর্তী ধাপে যাব।**

<!-- Original message ID: 0ea33bfc-a10d-46ff-8d87-7054668da509 -->

### 2. User prompt / input — 2026-12-18 22:17:04 BDT

{
    "success": true,
    "message": "Truck created successfully",
    "data": {
        "truckNumber": "TRK-RESCUE-001",
        "totalCapacity": 20,
        "availableCapacity": 20,
        "reservedCapacity": 0,
        "temperatureRange": {
            "minCelsius": -30,
            "maxCelsius": -10
        },
        "currentTemperature": -20,
        "status": "AVAILABLE",
        "currentLocation": {
            "hubId": "DHAKA"
        },
        "routeHubIds": [
            "DHAKA",
            "CHITTAGONG"
        ],
        "isActive": true,
        "_id": "6b255c64dc70937acb8aae45",
        "createdAt": "2026-12-18T16:16:36.100Z",
        "updatedAt": "2026-12-18T16:16:36.100Z",
        "__v": 0
    }
}

<!-- Original message ID: 16d4eb71-48b2-4851-80bd-1d669c787814 -->

### 3. ChatGPT response — 2026-12-18 22:17:04 BDT

চমৎকার! <badge color="success">Truck created successfully</badge>

নতুন Replacement Truck তৈরি হয়েছে:

- **Truck:** `TRK-RESCUE-001`
- **ID:** `6b255c64dc70937acb8aae45`
- **Available Capacity:** 20 pallets
- **Temperature:** `-20°C`
- **Route:** DHAKA → CHITTAGONG

এখন Rescue Planner আবার পরীক্ষা করব।

### Step 2: Generate Rescue Plan

**Method:** `POST`

**URL:**
```http
http://localhost:5000/api/rescue/generate
```

**Body → raw → JSON:**
```json
{
  "emergencyId": "6b2550578ddd9e4600512223"
}
```

**Expected result:**

```json
{
  "status": "PROPOSED",
  "requiredPallets": 5,
  "allocatedPallets": 5,
  "unallocatedPallets": 0
}
```

এখন API response পাঠাও। এরপর আমরা Rescue Plan-এর approval ও rejection workflow তৈরি করব।

<!-- Original message ID: e7ad8df1-d91c-4b0a-89e2-9ac3bca36909 -->

### 4. User prompt / input — 2026-12-18 22:18:43 BDT

{
    "success": true,
    "message": "A complete rescue recommendation was generated",
    "data": {
        "emergencyId": "6b2550578ddd9e4600512223",
        "shipmentId": "6b25320736f7057035794fcc",
        "status": "PROPOSED",
        "affectedTrucks": [
            {
                "truckId": "6b2534d536f7057035794fd2",
                "truckNumber": "TRK-AUDIT-001",
                "palletCount": 5
            }
        ],
        "requiredPallets": 5,
        "allocatedPallets": 5,
        "unallocatedPallets": 0,
        "assignments": [
            {
                "truckId": "6b255c64dc70937acb8aae45",
                "truckNumber": "TRK-RESCUE-001",
                "palletCount": 5,
                "score": 100,
                "compatibility": {
                    "temperatureCompatible": true,
                    "routeCompatible": true,
                    "capacityAvailable": 20
                },
                "reasons": [
                    "Truck temperature range supports cargo requirements",
                    "Current truck temperature is within cargo requirements",
                    "Truck route covers shipment origin and destination",
                    "Available capacity: 20 pallets",
                    "Current hub: DHAKA"
                ]
            }
        ],
        "plannerVersion": "1.0.0",
        "generatedAt": "2026-12-18T16:18:10.496Z",
        "approvedBy": null,
        "approvedAt": null,
        "rejectedBy": null,
        "rejectedAt": null,
        "rejectionReason": null,
        "executedAt": null,
        "executionNotes": null,
        "_id": "6b255cc2dc70937acb8aae46",
        "createdAt": "2026-12-18T16:18:10.521Z",
        "updatedAt": "2026-12-18T16:18:10.521Z",
        "__v": 0
    }
}

<!-- Original message ID: f18a0b43-e462-4834-a36f-8e00ba72a649 -->

### 5. ChatGPT response — 2026-12-18 22:18:44 BDT

দারুণ! <badge color="success">Rescue recommendation successful</badge>

আমাদের Rescue Planner এখন সঠিকভাবে কাজ করছে।

**Generated Rescue Plan:**

| Field | Result |
|---|---|
| Plan ID | `6b255cc2dc70937acb8aae46` |
| Status | `PROPOSED` |
| Required pallets | 5 |
| Allocated pallets | 5 |
| Unallocated pallets | 0 |
| Replacement truck | TRK-RESCUE-001 |
| Compatibility score | 100 |

তিনটি গুরুত্বপূর্ণ validation-ও সফল:

- <icon name="check-circle-filled" color="success" inline/> Temperature compatible
- <icon name="check-circle-filled" color="success" inline/> Route compatible
- <icon name="check-circle-filled" color="success" inline/> Capacity available

**এখন পরবর্তী কাজ: Rescue Plan Approval ও Rejection Workflow।**

এখানে Dispatcher plan approve বা reject করতে পারবে। Approval-এর সময় concurrency protection রাখতে হবে, যাতে একাধিক Dispatcher একই Plan নিয়ে conflicting decision নিতে না পারে।

### Step 3: Approval ও Rejection Service

প্রথমে এই ফাইলটি খোলো:

`apps/api/src/modules/rescue/rescue-plan.service.ts`

এর সম্পূর্ণ code এখানে পাঠাও।

আমি তোমার existing code অনুযায়ী `approveRescuePlan()` এবং `rejectRescuePlan()` তৈরি করব। আমরা নিশ্চিত করব:

1. শুধু `PROPOSED` Plan approve/reject করা যাবে।
2. একই Plan একাধিকবার approve করা যাবে না।
3. Concurrent approval হলে একজনের সিদ্ধান্তই গ্রহণযোগ্য হবে।
4. প্রতিটি decision-এর জন্য Audit Log তৈরি হবে।

একবারে একটি ফাইলই করব।

<!-- Original message ID: 10a6469c-3b82-4b86-bbdb-24c6d72003af -->

### 6. User prompt / input — 2026-12-18 22:19:36 BDT

import mongoose from "mongoose";

import RescuePlan from "./rescue.model";
import RescuePlannerService from "./rescue-planner.service";

import { RescuePlanStatus } from "./rescue.interface";

import AppError from "../../utils/AppError";

class RescuePlanService {
  // Generate recommendation and save rescue plan
  async generateRescuePlan(emergencyId: string) {
    // Generate recommendation
    const recommendation =
      await RescuePlannerService.generateRescueRecommendation(
        emergencyId
      );

    // Determine plan status
    const status =
      recommendation.unallocatedPallets === 0
        ? RescuePlanStatus.PROPOSED
        : RescuePlanStatus.FAILED;

    // Save plan
    const [rescuePlan] = await RescuePlan.create([
      {
        emergencyId: recommendation.emergencyId,
        shipmentId: recommendation.shipmentId,

        status,

        affectedTrucks: recommendation.affectedTrucks,

        requiredPallets: recommendation.requiredPallets,
        allocatedPallets: recommendation.allocatedPallets,
        unallocatedPallets: recommendation.unallocatedPallets,

        assignments: recommendation.assignments,

        plannerVersion: recommendation.plannerVersion,
        generatedAt: recommendation.generatedAt,
      },
    ]);

    return {
      rescuePlan,
      message: recommendation.message,
    };
  }

  // Get all rescue plans
  async getAllRescuePlans() {
    return RescuePlan.find()
      .populate(
        "emergencyId",
        "reason severity status description"
      )
      .populate(
        "shipmentId",
        "shipmentNumber customerName status priority"
      )
      .populate(
        "assignments.truckId",
        "truckNumber status currentLocation"
      )
      .sort({ createdAt: -1 });
  }

  // Get rescue plan by ID
  async getRescuePlanById(rescuePlanId: string) {
    if (!mongoose.Types.ObjectId.isValid(rescuePlanId)) {
      throw new AppError("Invalid rescue plan ID", 400);
    }

    const rescuePlan = await RescuePlan.findById(rescuePlanId)
      .populate(
        "emergencyId",
        "reason severity status description"
      )
      .populate(
        "shipmentId",
        "shipmentNumber customerName status priority"
      )
      .populate(
        "assignments.truckId",
        "truckNumber status currentLocation"
      );

    if (!rescuePlan) {
      throw new AppError("Rescue plan not found", 404);
    }

    return rescuePlan;
  }

  // Get rescue plans for a specific emergency
  async getRescuePlansByEmergency(emergencyId: string) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    return RescuePlan.find({ emergencyId })
      .populate(
        "assignments.truckId",
        "truckNumber status currentLocation"
      )
      .sort({ createdAt: -1 });
  }
}

export default new RescuePlanService();

<!-- Original message ID: 7870c446-a4be-40e6-8988-936de50533d3 -->

### 7. ChatGPT response — 2026-12-18 22:19:37 BDT

তোমার existing service code ঠিক আছে। এখন এতে Approval ও Rejection workflow যোগ করব।

আমরা MongoDB-এর **conditional `findOneAndUpdate()`** ব্যবহার করব। এতে একই সময়ে দুইজন Dispatcher approve করতে চাইলেও শুধু একজন সফল হবে।

### Step 3.1: `rescue-plan.service.ts` সম্পূর্ণ replace করো

ফাইলের সব code মুছে নিচের code বসাও।

<CodeBlock language="typescript" editable>
import mongoose from "mongoose";

import RescuePlan from "./rescue.model";
import RescuePlannerService from "./rescue-planner.service";

import { RescuePlanStatus } from "./rescue.interface";

import AppError from "../../utils/AppError";

import AuditLogService from "../audit-logs/audit-log.service";
import { AuditAction } from "../audit-logs/audit-log.interface";

class RescuePlanService {
  // Generate recommendation and save rescue plan
  async generateRescuePlan(emergencyId: string) {
    const recommendation =
      await RescuePlannerService.generateRescueRecommendation(
        emergencyId
      );

    const status =
      recommendation.unallocatedPallets === 0
        ? RescuePlanStatus.PROPOSED
        : RescuePlanStatus.FAILED;

    const [rescuePlan] = await RescuePlan.create([
      {
        emergencyId: recommendation.emergencyId,
        shipmentId: recommendation.shipmentId,
        status,
        affectedTrucks: recommendation.affectedTrucks,
        requiredPallets: recommendation.requiredPallets,
        allocatedPallets: recommendation.allocatedPallets,
        unallocatedPallets: recommendation.unallocatedPallets,
        assignments: recommendation.assignments,
        plannerVersion: recommendation.plannerVersion,
        generatedAt: recommendation.generatedAt,
      },
    ]);

    return {
      rescuePlan,
      message: recommendation.message,
    };
  }

  // Approve rescue plan
  async approveRescuePlan(
    rescuePlanId: string,
    approvedBy: string
  ) {
    if (!mongoose.Types.ObjectId.isValid(rescuePlanId)) {
      throw new AppError("Invalid rescue plan ID", 400);
    }

    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      const rescuePlan = await RescuePlan.findOneAndUpdate(
        {
          _id: rescuePlanId,
          status: RescuePlanStatus.PROPOSED,
          allocatedPallets: { $gt: 0 },
          $expr: {
            $eq: ["$allocatedPallets", "$requiredPallets"],
          },
        },
        {
          $set: {
            status: RescuePlanStatus.APPROVED,
            approvedBy,
            approvedAt: new Date(),
          },
        },
        {
          new: true,
          runValidators: true,
          session,
        }
      );

      if (!rescuePlan) {
        throw new AppError(
          "Rescue plan not found, already processed, or incomplete",
          409
        );
      }

      await AuditLogService.createAuditLog(
        {
          action: AuditAction.DISPATCHER_OVERRIDE,
          resourceType: "RESCUE_PLAN",
          resourceId: rescuePlan._id.toString(),
          actor: approvedBy,
          description: "Rescue plan approved by dispatcher",
          metadata: {
            emergencyId: rescuePlan.emergencyId.toString(),
            shipmentId: rescuePlan.shipmentId.toString(),
            approvedBy,
          },
        },
        session
      );

      await session.commitTransaction();

      return rescuePlan;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      await session.endSession();
    }
  }

  // Reject rescue plan
  async rejectRescuePlan(
    rescuePlanId: string,
    rejectedBy: string,
    rejectionReason: string
  ) {
    if (!mongoose.Types.ObjectId.isValid(rescuePlanId)) {
      throw new AppError("Invalid rescue plan ID", 400);
    }

    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      const rescuePlan = await RescuePlan.findOneAndUpdate(
        {
          _id: rescuePlanId,
          status: RescuePlanStatus.PROPOSED,
        },
        {
          $set: {
            status: RescuePlanStatus.REJECTED,
            rejectedBy,
            rejectedAt: new Date(),
            rejectionReason,
          },
        },
        {
          new: true,
          runValidators: true,
          session,
        }
      );

      if (!rescuePlan) {
        throw new AppError(
          "Rescue plan not found or already processed",
          409
        );
      }

      await AuditLogService.createAuditLog(
        {
          action: AuditAction.DISPATCHER_OVERRIDE,
          resourceType: "RESCUE_PLAN",
          resourceId: rescuePlan._id.toString(),
          actor: rejectedBy,
          description: "Rescue plan rejected by dispatcher",
          metadata: {
            emergencyId: rescuePlan.emergencyId.toString(),
            shipmentId: rescuePlan.shipmentId.toString(),
            rejectedBy,
            rejectionReason,
          },
        },
        session
      );

      await session.commitTransaction();

      return rescuePlan;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      await session.endSession();
    }
  }

  // Get all rescue plans
  async getAllRescuePlans() {
    return RescuePlan.find()
      .populate("emergencyId", "reason severity status description")
      .populate("shipmentId", "shipmentNumber customerName status priority")
      .populate("assignments.truckId", "truckNumber status currentLocation")
      .sort({ createdAt: -1 });
  }

  // Get rescue plan by ID
  async getRescuePlanById(rescuePlanId: string) {
    if (!mongoose.Types.ObjectId.isValid(rescuePlanId)) {
      throw new AppError("Invalid rescue plan ID", 400);
    }

    const rescuePlan = await RescuePlan.findById(rescuePlanId)
      .populate("emergencyId", "reason severity status description")
      .populate("shipmentId", "shipmentNumber customerName status priority")
      .populate("assignments.truckId", "truckNumber status currentLocation");

    if (!rescuePlan) {
      throw new AppError("Rescue plan not found", 404);
    }

    return rescuePlan;
  }

  // Get rescue plans for a specific emergency
  async getRescuePlansByEmergency(emergencyId: string) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    return RescuePlan.find({ emergencyId })
      .populate("assignments.truckId", "truckNumber status currentLocation")
      .sort({ createdAt: -1 });
  }
}

export default new RescuePlanService();
</CodeBlock>

**একটি গুরুত্বপূর্ণ বিষয়:** এই code-এ `AuditAction.DISPATCHER_OVERRIDE` ব্যবহার করেছি, কারণ তোমার বর্তমান AuditAction enum-এ আলাদা rescue approval/rejection action নেই। পরে চাইলে আলাদা action যোগ করব।

### এখন তোমার কাজ

1. সম্পূর্ণ ফাইল replace করো।
2. চালাও:

```bash
npm run typecheck
```

কোনো error এলে সম্পূর্ণ error পাঠাও। সফল হলে শুধু `done` বলো। তারপর Controller ও Routes যুক্ত করব।

<!-- Original message ID: ccd0380f-f911-4733-a98b-b814619c3cbe -->

### 8. User prompt / input — 2026-12-18 22:21:29 BDT

done

<!-- Original message ID: 6cba6c91-b047-4a53-9b2b-e27b8c4840a4 -->

### 9. ChatGPT response — 2026-12-18 22:21:30 BDT

চমৎকার! `rescue-plan.service.ts` typecheck সফল হয়েছে।

### Step 3.2: Rescue Controller Update

এখন এই ফাইলটি পাঠাও:

`apps/api/src/modules/rescue/rescue.controller.ts`

তোমার existing controller-এর structure অনুযায়ী নিচের দুটি method যুক্ত করব:

- `approveRescuePlan`
- `rejectRescuePlan`

এরপর Routes-এ endpoint যুক্ত করে Postman দিয়ে Approval ও Rejection পরীক্ষা করব।

<!-- Original message ID: 23b467a8-2d56-4a40-8569-3101b12652be -->

### 10. User prompt / input — 2026-12-18 22:22:02 BDT

import { Request, Response, NextFunction, RequestHandler } from "express";

import RescuePlanService from "./rescue-plan.service";

class RescueController {
  // Generate rescue plan
  generateRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result = await RescuePlanService.generateRescuePlan(
        req.body.emergencyId
      );

      res.status(201).json({
        success: true,
        message: result.message,
        data: result.rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get all rescue plans
  getAllRescuePlans: RequestHandler = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlans =
        await RescuePlanService.getAllRescuePlans();

      res.status(200).json({
        success: true,
        message: "Rescue plans retrieved successfully",
        data: rescuePlans,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get rescue plan by ID
  getRescuePlanById: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan =
        await RescuePlanService.getRescuePlanById(req.params.id as string);

      res.status(200).json({
        success: true,
        message: "Rescue plan retrieved successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get rescue plans by emergency ID
  getRescuePlansByEmergency: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlans =
        await RescuePlanService.getRescuePlansByEmergency(
          req.params.emergencyId as string
        );

      res.status(200).json({
        success: true,
        message: "Emergency rescue plans retrieved successfully",
        data: rescuePlans,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new RescueController();

<!-- Original message ID: e81c8561-24e5-418e-b4ac-759bc85f55a6 -->

### 11. ChatGPT response — 2026-12-18 22:22:01 BDT

ঠিক আছে। এবার Controller-এ Approval ও Rejection method যুক্ত করব।

### Step 3.2: `rescue.controller.ts` সম্পূর্ণ replace করো

ফাইলের path:

`apps/api/src/modules/rescue/rescue.controller.ts`

<CodeBlock language="typescript" editable>
import {
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from "express";

import RescuePlanService from "./rescue-plan.service";

class RescueController {
  // Generate rescue plan
  generateRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result = await RescuePlanService.generateRescuePlan(
        req.body.emergencyId
      );

      res.status(201).json({
        success: true,
        message: result.message,
        data: result.rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Approve rescue plan
  approveRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan = await RescuePlanService.approveRescuePlan(
        req.params.id as string,
        req.body.approvedBy
      );

      res.status(200).json({
        success: true,
        message: "Rescue plan approved successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Reject rescue plan
  rejectRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan = await RescuePlanService.rejectRescuePlan(
        req.params.id as string,
        req.body.rejectedBy,
        req.body.rejectionReason
      );

      res.status(200).json({
        success: true,
        message: "Rescue plan rejected successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get all rescue plans
  getAllRescuePlans: RequestHandler = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlans =
        await RescuePlanService.getAllRescuePlans();

      res.status(200).json({
        success: true,
        message: "Rescue plans retrieved successfully",
        data: rescuePlans,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get rescue plan by ID
  getRescuePlanById: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan =
        await RescuePlanService.getRescuePlanById(
          req.params.id as string
        );

      res.status(200).json({
        success: true,
        message: "Rescue plan retrieved successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get rescue plans by emergency ID
  getRescuePlansByEmergency: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlans =
        await RescuePlanService.getRescuePlansByEmergency(
          req.params.emergencyId as string
        );

      res.status(200).json({
        success: true,
        message: "Emergency rescue plans retrieved successfully",
        data: rescuePlans,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new RescueController();
</CodeBlock>

### এখন Typecheck চালাও

```bash
npm run typecheck
```

সফল হলে `done` বলো। এরপর Routes যুক্ত করব।

<!-- Original message ID: 12af7488-7304-48fd-a40b-6a8c92cc3ddf -->

### 12. User prompt / input — 2026-12-18 22:22:44 BDT

done

<!-- Original message ID: c2444402-b64a-4ca8-b262-e718baf1ca70 -->

### 13. ChatGPT response — 2026-12-18 22:22:45 BDT

ভালো! Controller সম্পন্ন।

### Step 3.3: Routes Update

এখন এই ফাইলটি পাঠাও:

`apps/api/src/modules/rescue/rescue.routes.ts`

তোমার existing routes দেখে Approval ও Rejection endpoint যুক্ত করব। Zod validation-ও ব্যবহার করব, যাতে invalid request সরাসরি reject হয়।

<!-- Original message ID: abd5f79d-f272-42a5-b6b7-c0f26524d70a -->

### 14. User prompt / input — 2026-12-18 22:23:13 BDT

import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";

import RescueController from "./rescue.controller";

import {
  createRescuePlanSchema,
} from "./rescue.validation";

const router = Router();

// Zod validation middleware
const validateBody = (schema: z.ZodType) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues,
      });
      return;
    }

    req.body = result.data;
    next();
  };
};

// Generate rescue plan
router.post(
  "/generate",
  validateBody(createRescuePlanSchema),
  RescueController.generateRescuePlan
);

// Get all rescue plans
router.get(
  "/",
  RescueController.getAllRescuePlans
);

// Get rescue plans by emergency
router.get(
  "/emergency/:emergencyId",
  RescueController.getRescuePlansByEmergency
);

// Get rescue plan by ID
router.get(
  "/:id",
  RescueController.getRescuePlanById
);

export default router;

<!-- Original message ID: d24d5293-1a2b-42fa-9860-18718b7d6f82 -->

### 15. ChatGPT response — 2026-12-18 22:23:12 BDT

এবার Approval ও Rejection endpoint যুক্ত করব।

### Step 3.3: `rescue.routes.ts` সম্পূর্ণ replace করো

ফাইলের path:

`apps/api/src/modules/rescue/rescue.routes.ts`

<CodeBlock language="typescript" editable>
import {
  Router,
  Request,
  Response,
  NextFunction,
} from "express";

import { z } from "zod";

import RescueController from "./rescue.controller";

import {
  createRescuePlanSchema,
  approveRescuePlanSchema,
  rejectRescuePlanSchema,
} from "./rescue.validation";

const router = Router();

// Zod validation middleware
const validateBody = (schema: z.ZodType) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues,
      });
      return;
    }

    req.body = result.data;
    next();
  };
};

// Generate rescue plan
router.post(
  "/generate",
  validateBody(createRescuePlanSchema),
  RescueController.generateRescuePlan
);

// Approve rescue plan
router.patch(
  "/:id/approve",
  validateBody(approveRescuePlanSchema),
  RescueController.approveRescuePlan
);

// Reject rescue plan
router.patch(
  "/:id/reject",
  validateBody(rejectRescuePlanSchema),
  RescueController.rejectRescuePlan
);

// Get all rescue plans
router.get(
  "/",
  RescueController.getAllRescuePlans
);

// Get rescue plans by emergency
router.get(
  "/emergency/:emergencyId",
  RescueController.getRescuePlansByEmergency
);

// Get rescue plan by ID
router.get(
  "/:id",
  RescueController.getRescuePlanById
);

export default router;
</CodeBlock>

### Step 3.4: Typecheck

```bash
npm run typecheck
```

সফল হলে `done` বলো।

এরপর Postman দিয়ে Approval পরীক্ষা করব। আমাদের বর্তমান Plan ID:

`6b255cc2dc70937acb8aae46`

**মনে রেখো:** Approval মানে শুধু Dispatcher-এর অনুমোদন। এখনো Truck-এর capacity reserve বা Shipment reallocation হবে না। সেগুলো Execution workflow-তে করব।

<!-- Original message ID: f15cf9f1-2dfc-4e5a-95a9-0606ebda0899 -->

### 16. User prompt / input — 2026-12-18 22:23:52 BDT

done

<!-- Original message ID: 1f58513e-1cad-4bd3-89b7-3a29f7c720c6 -->

### 17. ChatGPT response — 2026-12-18 22:23:53 BDT

চমৎকার! Approval ও Rejection Routes-ও সম্পন্ন।

এখন Postman দিয়ে Approval পরীক্ষা করি।

### Step 3.5: Approve Rescue Plan

**Method:** `PATCH`

**URL:**
```http
http://localhost:5000/api/rescue/6b255cc2dc70937acb8aae46/approve
```

**Body → raw → JSON:**

```json
{
  "approvedBy": "DISPATCHER-001"
}
```

<text color="secondary" size="sm">Expected response</text>

```json
{
  "success": true,
  "message": "Rescue plan approved successfully",
  "data": {
    "status": "APPROVED",
    "approvedBy": "DISPATCHER-001"
  }
}
```

এটি expected structure; পুরো response-এ আরও fields থাকবে।

### Step 3.6: Duplicate Approval পরীক্ষা

একই request আবার পাঠাও।

Expected: `409 Conflict` — কারণ Plan ইতোমধ্যে approved।

**এখন প্রথম Approval request পাঠিয়ে response দাও।** তারপর duplicate approval এবং rejection test করব।

<!-- Original message ID: 733ca499-b415-4caa-9b65-9aca58b0bc3a -->

### 18. User prompt / input — 2026-12-18 22:26:50 BDT

{
    "success": true,
    "message": "Rescue plan approved successfully",
    "data": {
        "_id": "6b255cc2dc70937acb8aae46",
        "emergencyId": "6b2550578ddd9e4600512223",
        "shipmentId": "6b25320736f7057035794fcc",
        "status": "APPROVED",
        "affectedTrucks": [
            {
                "truckId": "6b2534d536f7057035794fd2",
                "truckNumber": "TRK-AUDIT-001",
                "palletCount": 5
            }
        ],
        "requiredPallets": 5,
        "allocatedPallets": 5,
        "unallocatedPallets": 0,
        "assignments": [
            {
                "truckId": "6b255c64dc70937acb8aae45",
                "truckNumber": "TRK-RESCUE-001",
                "palletCount": 5,
                "score": 100,
                "compatibility": {
                    "temperatureCompatible": true,
                    "routeCompatible": true,
                    "capacityAvailable": 20
                },
                "reasons": [
                    "Truck temperature range supports cargo requirements",
                    "Current truck temperature is within cargo requirements",
                    "Truck route covers shipment origin and destination",
                    "Available capacity: 20 pallets",
                    "Current hub: DHAKA"
                ]
            }
        ],
        "plannerVersion": "1.0.0",
        "generatedAt": "2026-12-18T16:18:10.496Z",
        "approvedBy": "DISPATCHER-001",
        "approvedAt": "2026-12-18T16:25:41.111Z",
        "rejectedBy": null,
        "rejectedAt": null,
        "rejectionReason": null,
        "executedAt": null,
        "executionNotes": null,
        "createdAt": "2026-12-18T16:18:10.521Z",
        "updatedAt": "2026-12-18T16:25:41.141Z",
        "__v": 0
    }
}

{
    "success": false,
    "message": "Rescue plan not found, already processed, or incomplete",
    "errors": null
}

<!-- Original message ID: 32da871f-511c-40a1-9b1b-2d7de64568f0 -->

### 19. ChatGPT response — 2026-12-18 22:26:49 BDT

Excellent! <badge color="success">Approval successful</badge>

তোমার Approval workflow সঠিকভাবে কাজ করছে।

### Test Result

| Test | Result |
|---|---|
| First approval | <badge color="success">200 Success</badge> |
| Plan status | `APPROVED` |
| Approved by | `DISPATCHER-001` |
| Duplicate approval | <badge color="success">409 Conflict</badge> |
| Concurrent state protection | Conditional update implemented |

Duplicate request-এ আগের approval পরিবর্তন হয়নি। অর্থাৎ একই Plan দ্বিতীয়বার approve করা যাচ্ছে না।

### Step 3.7: Audit Log পরীক্ষা

Postman-এ পাঠাও:

**GET**
```http
http://localhost:5000/api/audit-logs/resource/RESCUE_PLAN/6b255cc2dc70937acb8aae46
```

দেখবে Approval-এর জন্য Audit Log তৈরি হয়েছে কি না।

Expected:
- `action`: `DISPATCHER_OVERRIDE`
- `resourceType`: `RESCUE_PLAN`
- `actor`: `DISPATCHER-001`
- `description`: `Rescue plan approved by dispatcher`

Response পাঠাও। এরপর আমরা Rescue Execution workflow তৈরি করব—যেখানে transaction-এর মাধ্যমে replacement truck-এর capacity reserve এবং Shipment allocation update হবে।

<!-- Original message ID: 05f6829e-3871-4f63-9014-e6b473a059f1 -->

### 20. User prompt / input — 2026-12-18 22:29:15 BDT

{
    "success": true,
    "message": "Resource audit logs retrieved successfully",
    "data": [
        {
            "_id": "6b255e85d8c4be2ed0665064",
            "action": "DISPATCHER_OVERRIDE",
            "resourceType": "RESCUE_PLAN",
            "resourceId": "6b255cc2dc70937acb8aae46",
            "actor": "DISPATCHER-001",
            "description": "Rescue plan approved by dispatcher",
            "metadata": {
                "emergencyId": "6b2550578ddd9e4600512223",
                "shipmentId": "6b25320736f7057035794fcc",
                "approvedBy": "DISPATCHER-001"
            },
            "createdAt": "2026-12-18T16:25:42.007Z",
            "updatedAt": "2026-12-18T16:25:42.007Z"
        }
    ]
}

<!-- Original message ID: e7de7f4e-f8be-47c1-9855-5b064ddf59c0 -->

### 21. ChatGPT response — 2026-12-18 22:29:15 BDT

চমৎকার! <badge color="success">Audit Log verified</badge>

Approval workflow-এর তিনটি অংশই এখন কাজ করছে:

1. Plan সফলভাবে `APPROVED` হয়েছে।
2. Duplicate approval `409 Conflict` দিয়েছে।
3. Audit Log-এ Dispatcher, Plan ID এবং approval action সংরক্ষিত হয়েছে।

এখন আমরা সবচেয়ে গুরুত্বপূর্ণ অংশে যাচ্ছি: **Rescue Execution**।

এখানে approved plan execute হলে:
- Replacement truck-এর capacity reserve হবে।
- Shipment-এর allocation পুরোনো affected truck থেকে replacement truck-এ স্থানান্তরিত হবে।
- Shipment-এর allocated pallet count ঠিক থাকবে।
- Rescue Plan `EXECUTED` হবে।
- Emergency-এর status update হবে।
- সব পরিবর্তন MongoDB transaction-এর মধ্যে হবে, যাতে মাঝপথে failure হলে rollback হয়।

### Step 4.1: Existing Capacity Service inspect করি

নতুন code লেখার আগে তোমার existing atomic capacity logic বুঝে নিতে হবে। আমরা duplicate capacity logic তৈরি করতে চাই না।

প্রথমে এই ফাইলটির সম্পূর্ণ code পাঠাও:

`apps/api/src/modules/trucks/truck.service.ts`

বিশেষ করে `reserveTruckCapacity()` এবং `releaseTruckCapacity()` method থাকলে সেগুলো গুরুত্বপূর্ণ।

তারপর একে একে Shipment allocation এবং Emergency update যুক্ত করব।

<!-- Original message ID: dfb596c1-992f-4272-94b0-2d982fd7d47a -->

### 22. User prompt / input — 2026-12-18 22:30:11 BDT

import { Types } from "mongoose";

import Truck from "./truck.model";
import { CreateTruckInput, UpdateTruckInput } from "./truck.validation";
import AppError from "../../utils/AppError";
 

// Create Truck
const createTruck = async (payload: CreateTruckInput) => {
  const existingTruck = await Truck.findOne({
    truckNumber: payload.truckNumber,
  });

  if (existingTruck) {
    throw new AppError("Truck number already exists", 409);
  }

  try {
    const truck = await Truck.create(payload);
    return truck;
  } catch (error) {
    // Handles duplicate-key race conditions
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AppError("Truck number already exists", 409);
    }

    throw error;
  }
};

// Get All Trucks
const getAllTrucks = async (query: {
  page?: number;
  limit?: number;
  status?: string;
  hubId?: string;
}) => {
  const page = Math.max(1, query.page || 1);
  const limit = Math.min(100, Math.max(1, query.limit || 10));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {
    isActive: true,
  };

  if (query.status) filter.status = query.status;
  if (query.hubId) filter["currentLocation.hubId"] = query.hubId;

  const [trucks, total] = await Promise.all([
    Truck.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Truck.countDocuments(filter),
  ]);

  return {
    trucks,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get Truck By ID
const getTruckById = async (id: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid truck ID", 400);
  }

  const truck = await Truck.findOne({
    _id: id,
    isActive: true,
  });

  if (!truck) {
    throw new AppError("Truck not found", 404);
  }

  return truck;
};

// Update Truck
const updateTruck = async (
  id: string,
  payload: UpdateTruckInput
) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid truck ID", 400);
  }

  const truck = await Truck.findOne({
    _id: id,
    isActive: true,
  });

  if (!truck) {
    throw new AppError("Truck not found", 404);
  }

  const totalCapacity =
    payload.totalCapacity ?? truck.totalCapacity;

  const availableCapacity =
    payload.availableCapacity ?? truck.availableCapacity;

  const reservedCapacity =
    payload.reservedCapacity ?? truck.reservedCapacity;

  if (availableCapacity + reservedCapacity > totalCapacity) {
    throw new AppError(
      "Available and reserved capacity cannot exceed total capacity",
      400
    );
  }

  if (
    payload.truckNumber &&
    payload.truckNumber !== truck.truckNumber
  ) {
    const duplicate = await Truck.findOne({
      truckNumber: payload.truckNumber,
      _id: { $ne: id },
    });

    if (duplicate) {
      throw new AppError("Truck number already exists", 409);
    }
  }

  truck.set(payload);
  await truck.save();

  return truck;
};

// Soft Delete Truck
const deleteTruck = async (id: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid truck ID", 400);
  }

  const truck = await Truck.findOne({
    _id: id,
    isActive: true,
  });

  if (!truck) {
    throw new AppError("Truck not found", 404);
  }

  if (truck.reservedCapacity > 0) {
    throw new AppError(
      "Cannot delete a truck with reserved cargo capacity",
      409
    );
  }

  truck.isActive = false;
  await truck.save();

  return {
    message: "Truck deleted successfully",
  };
};

const TruckService = {
  createTruck,
  getAllTrucks,
  getTruckById,
  updateTruck,
  deleteTruck,
};

export default TruckService;

<!-- Original message ID: 433e1424-db2d-430b-adeb-e3ae692985a4 -->

### 23. ChatGPT response — 2026-12-18 22:30:11 BDT

তোমার `truck.service.ts` দেখলাম। এখানে `reserveTruckCapacity()` এবং `releaseTruckCapacity()` নেই। এগুলো সম্ভবত আলাদা allocation service-এ আছে।

আমরা নতুন করে capacity logic না লিখে existing atomic logic reuse করব।

### Step 4.1: Shipment Allocation Service

এই ফাইলটির সম্পূর্ণ code পাঠাও:

`apps/api/src/modules/shipments/shipment.allocation.service.ts`

এখানে আমরা বিশেষভাবে দেখব:

- কীভাবে truck capacity reserve হচ্ছে।
- কীভাবে transaction পরিচালিত হচ্ছে।
- কীভাবে shipment allocation update হচ্ছে।
- কীভাবে rollback হচ্ছে।

এরপর Rescue Execution-এর সঠিক implementation তৈরি করব।

<!-- Original message ID: 0c961352-d730-49a5-8640-cc2b04f1f496 -->

### 24. User prompt / input — 2026-12-18 22:31:14 BDT



<!-- Original message ID: 93a9bcc9-d177-4991-95c3-c75f71bb1698 -->

### 25. ChatGPT response — 2026-12-18 22:31:13 BDT

তোমার `shipment.allocation.service.ts` পর্যালোচনা করেছি। এখানে খুব গুরুত্বপূর্ণ বিষয় পেয়েছি।

তোমার existing allocation system-এ:

- `Truck.updateOne()` দিয়ে atomic capacity reserve হয়।
- `session.withTransaction()` দিয়ে পুরো operation পরিচালিত হয়।
- Shipment update এবং Audit Log একই transaction-এ হয়।
- কোনো allocation ব্যর্থ হলে rollback হয়।

এই একই pattern আমরা Rescue Execution-এ ব্যবহার করব। <FileCite ref_id="turn0file0" line_range_start={132} line_range_end={145} /> <FileCite ref_id="turn0file0" line_range_start={248} line_range_end={278} /> <FileCite ref_id="turn0file0" line_range_start={302} line_range_end={315} />

### Step 4.2: Execution Service-এর আগে Shipment ও Emergency structure যাচাই

Execution-এ আমরা শুধু replacement truck-এ capacity reserve করব না। পুরোনো truck-এর reserved capacity-ও release করতে হবে। তারপর Shipment allocation নতুন truck-এ স্থানান্তর করতে হবে।

এজন্য দুটি ফাইলের code প্রয়োজন।

**প্রথমে পাঠাও:**

`apps/api/src/modules/shipments/shipment.interface.ts`

তারপর `emergency.interface.ts` দেখব।

এগুলো যাচাই না করে Execution code লিখলে shipment বা emergency status ভুলভাবে update হওয়ার ঝুঁকি থাকবে।

<!-- Original message ID: c60d3e87-5f71-43ac-9664-4882f895f257 -->

### 26. User prompt / input — 2026-12-18 22:31:44 BDT

import { Document, Types } from "mongoose";

export enum ShipmentStatus {
  PENDING = "PENDING",
  BOOKED = "BOOKED",
  IN_TRANSIT = "IN_TRANSIT",
  DELIVERED = "DELIVERED",
  DISRUPTED = "DISRUPTED",
  CANCELLED = "CANCELLED",
}

export enum ShipmentPriority {
  LOW = "LOW",
  NORMAL = "NORMAL",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL",
}

export interface IShipmentTemperatureRange {
  minCelsius: number;
  maxCelsius: number;
}

export interface IShipmentAllocation {
  truckId: Types.ObjectId;
  truckNumber: string;
  palletCount: number;
}

export interface IShipment extends Document {
  shipmentNumber: string;
  customerName: string;
  cargoType: string;

  palletCount: number;
  allocatedPallets: number;

  requiredTemperatureRange: IShipmentTemperatureRange;

  originHubId: string;
  destinationHubId: string;

  priority: ShipmentPriority;
  status: ShipmentStatus;

  allocations: IShipmentAllocation[];
}

<!-- Original message ID: 3d10a30e-73d1-493d-91ae-46f1c345737b -->

### 27. ChatGPT response — 2026-12-18 22:31:44 BDT

ঠিক আছে। Shipment interface অনুযায়ী allocation structure পরিষ্কার:

```ts
{
  truckId: Types.ObjectId;
  truckNumber: string;
  palletCount: number;
}
```

আমরা Execution-এর সময় এই allocation array পরিবর্তন করব, কিন্তু মোট allocated pallets অপরিবর্তিত রাখব।

### Step 4.3: Emergency Interface পাঠাও

এখন এই ফাইলটির সম্পূর্ণ code পাঠাও:

`apps/api/src/modules/emergencies/emergency.interface.ts`

বিশেষ করে `EmergencyStatus` এবং `IEmergency` দেখতে চাই। এগুলোর ভিত্তিতে Execution শেষে Emergency-এর status সঠিকভাবে update করব।

<!-- Original message ID: 9e7f9f98-8860-4abf-b47b-7b8da03bbbc7 -->

### 28. User prompt / input — 2026-12-18 22:32:13 BDT

import { Document, Types } from "mongoose";

export enum EmergencyReason {
  TRUCK_BREAKDOWN = "TRUCK_BREAKDOWN",
  TEMPERATURE_DEVIATION = "TEMPERATURE_DEVIATION",
  ROUTE_BLOCKAGE = "ROUTE_BLOCKAGE",
  VEHICLE_ACCIDENT = "VEHICLE_ACCIDENT",
  POWER_FAILURE = "POWER_FAILURE",
  WEATHER_DISRUPTION = "WEATHER_DISRUPTION",
  OTHER = "OTHER",
}

export enum EmergencySeverity {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL",
}

export enum EmergencyStatus {
  REPORTED = "REPORTED",
  INVESTIGATING = "INVESTIGATING",
  ACTION_REQUIRED = "ACTION_REQUIRED",
  RESOLVED = "RESOLVED",
  CANCELLED = "CANCELLED",
}

// Affected truck allocation details
export interface IEmergencyAffectedTruck {
  truckId: Types.ObjectId;
  truckNumber: string;
  palletCount: number;
}

export interface IEmergency extends Document {
  shipmentId: Types.ObjectId;

  // One emergency can affect multiple trucks
  affectedTrucks: IEmergencyAffectedTruck[];

  reason: EmergencyReason;
  severity: EmergencySeverity;
  status: EmergencyStatus;
  description: string;
  reportedBy: string;

  resolvedAt?: Date;
  resolutionNotes?: string;

  createdAt: Date;
  updatedAt: Date;
}

<!-- Original message ID: fd92462b-2f7d-4841-8ce4-d9d9c91a9f96 -->

### 29. ChatGPT response — 2026-12-18 22:32:13 BDT

চমৎকার। এখন `Shipment` এবং `Emergency`—দুটো interface-ই পাওয়া গেছে।

Execution সফল হলে আমার প্রস্তাব:

1. Replacement truck-এ নতুন capacity reserve হবে।
2. Affected truck থেকে নির্দিষ্ট pallet capacity release হবে।
3. Shipment-এর `allocations` update হবে; মোট `allocatedPallets` অপরিবর্তিত থাকবে।
4. Rescue Plan-এর status হবে `EXECUTED`।
5. Emergency-এর status হবে `RESOLVED`—তবে কেবল তখনই, যখন সম্পূর্ণ reallocation সফল হয়েছে।
6. সব database update এবং audit log একই MongoDB transaction-এর মধ্যে হবে।

### পরবর্তী ধাপ

এখন এই ফাইলটি পাঠাও:

`apps/api/src/modules/emergencies/emergency.model.ts`

Emergency model-এর schema দেখতে চাই, যাতে Execution Service লেখার সময় field ও session handling-এ কোনো mismatch না হয়।

<!-- Original message ID: a2376ac4-9951-43c7-82ea-6fb8926a6555 -->

---

## Conversation 15: Greeting in Bengali (14)

- **Conversation ID:** `6b25601f-ed18-83ec-9f31-d2b0509a2286`
- **Started:** 2026-12-18 22:32:32 BDT
- **Last included message:** 2026-12-18 22:48:50 BDT
- **Visible messages included:** 31

### 1. ChatGPT response — 2026-12-18 22:32:13 BDT

চমৎকার। এখন `Shipment` এবং `Emergency`—দুটো interface-ই পাওয়া গেছে।

Execution সফল হলে আমার প্রস্তাব:

1. Replacement truck-এ নতুন capacity reserve হবে।
2. Affected truck থেকে নির্দিষ্ট pallet capacity release হবে।
3. Shipment-এর `allocations` update হবে; মোট `allocatedPallets` অপরিবর্তিত থাকবে।
4. Rescue Plan-এর status হবে `EXECUTED`।
5. Emergency-এর status হবে `RESOLVED`—তবে কেবল তখনই, যখন সম্পূর্ণ reallocation সফল হয়েছে।
6. সব database update এবং audit log একই MongoDB transaction-এর মধ্যে হবে।

### পরবর্তী ধাপ

এখন এই ফাইলটি পাঠাও:

`apps/api/src/modules/emergencies/emergency.model.ts`

Emergency model-এর schema দেখতে চাই, যাতে Execution Service লেখার সময় field ও session handling-এ কোনো mismatch না হয়।

<!-- Original message ID: a2376ac4-9951-43c7-82ea-6fb8926a6555 -->

### 2. User prompt / input — 2026-12-18 22:32:34 BDT

import mongoose, { Schema, Model } from "mongoose";

import {
  IEmergency,
  EmergencyReason,
  EmergencySeverity,
  EmergencyStatus,
} from "./emergency.interface";

// Affected truck subdocument schema
const affectedTruckSchema = new Schema(
  {
    truckId: {
      type: Schema.Types.ObjectId,
      ref: "Truck",
      required: true,
    },

    truckNumber: {
      type: String,
      required: true,
      trim: true,
    },

    palletCount: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: (value: number) =>
          Number.isSafeInteger(value),
        message: "Pallet count must be a positive integer",
      },
    },
  },
  {
    _id: false,
  }
);

const emergencySchema = new Schema<IEmergency>(
  {
    shipmentId: {
      type: Schema.Types.ObjectId,
      ref: "Shipment",
      required: true,
      index: true,
    },

    affectedTrucks: {
      type: [affectedTruckSchema],
      default: [],
    },

    reason: {
      type: String,
      enum: Object.values(EmergencyReason),
      required: true,
    },

    severity: {
      type: String,
      enum: Object.values(EmergencySeverity),
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: Object.values(EmergencyStatus),
      default: EmergencyStatus.REPORTED,
      index: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },

    reportedBy: {
      type: String,
      required: true,
      trim: true,
      default: "SYSTEM",
    },

    resolvedAt: {
      type: Date,
      default: null,
    },

    resolutionNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Query optimization indexes
emergencySchema.index({
  status: 1,
  severity: 1,
  createdAt: -1,
});

emergencySchema.index({
  shipmentId: 1,
  createdAt: -1,
});

const Emergency: Model<IEmergency> =
  mongoose.models.Emergency ||
  mongoose.model<IEmergency>("Emergency", emergencySchema);

export default Emergency;

<!-- Original message ID: c13c099a-7143-4b35-a438-6a37a7737dab -->

### 3. ChatGPT response — 2026-12-18 22:32:33 BDT

চমৎকার। `emergency.model.ts`-ও দেখে নিলাম। আমাদের Execution Service-এর জন্য প্রয়োজনীয় field আছে:

- `status`
- `resolvedAt`
- `resolutionNotes`
- `affectedTrucks`
- `shipmentId`

**একটি গুরুত্বপূর্ণ সিদ্ধান্ত:** শুধু database allocation পরিবর্তন হলেই বাস্তবে cargo transfer সম্পন্ন হয়েছে—এমন ধরে নেব না। এই assignment-এ আমরা execution-কে সফল reallocation হিসেবে গণ্য করব, তবে physical transfer-এর বিষয়টি `executionNotes` ও `resolutionNotes`-এ পরিষ্কার রাখব।

### Step 4.4: পরবর্তী ফাইল

এখন পাঠাও:

`apps/api/src/modules/trucks/truck.model.ts`

এটি দেখে replacement truck-এর capacity reserve এবং affected truck-এর capacity release—দুটোর atomic database update তৈরি করব। সব update একই transaction-এ থাকবে।

<!-- Original message ID: 5567210d-d41c-412d-a530-2efba46fc1a3 -->

### 4. User prompt / input — 2026-12-18 22:33:02 BDT

import mongoose, { Schema, Model } from "mongoose";

import {
  ITruck,
  TruckStatus,
} from "./truck.interface";

const temperatureRangeSchema = new Schema(
  {
    minCelsius: {
      type: Number,
      required: true,
    },
    maxCelsius: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

const truckSchema = new Schema<ITruck>(
  {
    truckNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },

    totalCapacity: {
      type: Number,
      required: true,
      min: 1,
    },

    availableCapacity: {
      type: Number,
      required: true,
      min: 0,
    },

    reservedCapacity: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    temperatureRange: {
      type: temperatureRangeSchema,
      required: true,
    },

    currentTemperature: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: Object.values(TruckStatus),
      default: TruckStatus.AVAILABLE,
    },

    currentLocation: {
      hubId: {
        type: String,
        required: true,
      },
      latitude: Number,
      longitude: Number,
    },

    routeHubIds: {
      type: [String],
      default: [],
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: "__v",
  }
);

// Capacity validation
truckSchema.pre("validate", function () {
  if (
    this.availableCapacity + this.reservedCapacity >
    this.totalCapacity
  ) {
    this.invalidate(
      "availableCapacity",
      "Total capacity cannot be exceeded"
    );
  }

  if (
    this.temperatureRange.minCelsius >
    this.temperatureRange.maxCelsius
  ) {
    this.invalidate(
      "temperatureRange",
      "Invalid temperature range"
    );
  }
});

// Indexes
truckSchema.index({ status: 1, isActive: 1 });
truckSchema.index({ "currentLocation.hubId": 1 });
truckSchema.index({ routeHubIds: 1 });

const Truck: Model<ITruck> =
  mongoose.models.Truck ||
  mongoose.model<ITruck>("Truck", truckSchema);

export default Truck;

<!-- Original message ID: e0c5f89f-8dd1-4bd1-8cea-0edc4e288631 -->

### 5. ChatGPT response — 2026-12-18 22:33:03 BDT

চমৎকার। `truck.model.ts` দেখে capacity management-এর প্রয়োজনীয় field নিশ্চিত হল।

Execution-এর সময় আমরা `findOneAndUpdate` / `updateOne`-এর conditional atomic update ব্যবহার করব। এতে একই capacity একাধিক shipment-এ reserve হওয়ার ঝুঁকি কমবে।

### Step 4.5: আরেকটি গুরুত্বপূর্ণ ফাইল

এখন পাঠাও:

`apps/api/src/modules/audit-logs/audit-log.interface.ts`

আমি দেখতে চাই `AuditAction` enum-এ নিচের action-গুলো আছে কি না:

- `SHIPMENT_REASSIGNED`
- `TRUCK_CAPACITY_RESERVED`
- `TRUCK_CAPACITY_RELEASED`
- `DISPATCHER_OVERRIDE`

এরপর Rescue Execution Service তৈরি শুরু করব—একটি ফাইল করে, তোমার existing code structure অনুযায়ী।

<!-- Original message ID: 65a11a5d-25f9-4348-8e45-350020278c38 -->

### 6. User prompt / input — 2026-12-18 22:33:34 BDT

import { Document, Types } from "mongoose";

export enum AuditAction {
  SHIPMENT_CREATED = "SHIPMENT_CREATED",
  SHIPMENT_ALLOCATED = "SHIPMENT_ALLOCATED",
  SHIPMENT_DISRUPTED = "SHIPMENT_DISRUPTED",
  SHIPMENT_REASSIGNED = "SHIPMENT_REASSIGNED",
  SHIPMENT_CANCELLED = "SHIPMENT_CANCELLED",

  TRUCK_CREATED = "TRUCK_CREATED",
  TRUCK_UPDATED = "TRUCK_UPDATED",
  TRUCK_CAPACITY_RESERVED = "TRUCK_CAPACITY_RESERVED",
  TRUCK_CAPACITY_RELEASED = "TRUCK_CAPACITY_RELEASED",

  DISPATCHER_OVERRIDE = "DISPATCHER_OVERRIDE",
}

export interface IAuditLog extends Document {
  action: AuditAction;

  resourceType: string;
  resourceId: Types.ObjectId;

  actor: string;

  description: string;

  metadata?: Record<string, unknown>;

  createdAt: Date;
  updatedAt: Date;
}

<!-- Original message ID: 780f7c73-8078-4f67-bd73-5513394b3402 -->

### 7. ChatGPT response — 2026-12-18 22:33:35 BDT

চমৎকার! প্রয়োজনীয় সব Audit Action ইতোমধ্যে আছে। নতুন enum যোগ করার দরকার নেই।

এখন পর্যন্ত আমাদের কাছে Execution-এর জন্য প্রয়োজনীয় interface ও model information সম্পূর্ণ।

### Step 4.6 — Rescue Execution Service

আমরা এই ফাইলটি তৈরি করব:

`apps/api/src/modules/rescue/rescue-execution.service.ts`

এখানে থাকবে:

1. শুধু `APPROVED` Rescue Plan execute করা যাবে।
2. Emergency ও Shipment-এর বর্তমান অবস্থা যাচাই।
3. Replacement truck-এর capacity পুনরায় যাচাই ও reserve।
4. Affected truck-এর capacity release।
5. Shipment allocations update।
6. Rescue Plan `EXECUTED` করা।
7. Emergency `RESOLVED` করা।
8. একই transaction-এ Audit Logs তৈরি।
9. Duplicate execution আটকানো।

**একটি সতর্কতা:** Transaction-এর মধ্যে কোনো একটি operation ব্যর্থ হলে সব পরিবর্তন rollback হবে।

শুরু করার আগে তোমার `rescue-plan.service.ts`-এর বর্তমান সম্পূর্ণ code পাঠাও। সেটির existing conventions অনুসরণ করে নতুন Execution Service তৈরি করব।

<!-- Original message ID: 563ebcee-f8f6-4b51-90e4-0440766bda4b -->

### 8. User prompt / input — 2026-12-18 22:34:06 BDT

import mongoose from "mongoose";

import RescuePlan from "./rescue.model";
import RescuePlannerService from "./rescue-planner.service";

import { RescuePlanStatus } from "./rescue.interface";

import AppError from "../../utils/AppError";

import AuditLogService from "../audit-logs/audit-log.service";
import { AuditAction } from "../audit-logs/audit-log.interface";

class RescuePlanService {
  // Generate recommendation and save rescue plan
  async generateRescuePlan(emergencyId: string) {
    const recommendation =
      await RescuePlannerService.generateRescueRecommendation(
        emergencyId
      );

    const status =
      recommendation.unallocatedPallets === 0
        ? RescuePlanStatus.PROPOSED
        : RescuePlanStatus.FAILED;

    const [rescuePlan] = await RescuePlan.create([
      {
        emergencyId: recommendation.emergencyId,
        shipmentId: recommendation.shipmentId,
        status,
        affectedTrucks: recommendation.affectedTrucks,
        requiredPallets: recommendation.requiredPallets,
        allocatedPallets: recommendation.allocatedPallets,
        unallocatedPallets: recommendation.unallocatedPallets,
        assignments: recommendation.assignments,
        plannerVersion: recommendation.plannerVersion,
        generatedAt: recommendation.generatedAt,
      },
    ]);

    return {
      rescuePlan,
      message: recommendation.message,
    };
  }

  // Approve rescue plan
  async approveRescuePlan(
    rescuePlanId: string,
    approvedBy: string
  ) {
    if (!mongoose.Types.ObjectId.isValid(rescuePlanId)) {
      throw new AppError("Invalid rescue plan ID", 400);
    }

    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      const rescuePlan = await RescuePlan.findOneAndUpdate(
        {
          _id: rescuePlanId,
          status: RescuePlanStatus.PROPOSED,
          allocatedPallets: { $gt: 0 },
          $expr: {
            $eq: ["$allocatedPallets", "$requiredPallets"],
          },
        },
        {
          $set: {
            status: RescuePlanStatus.APPROVED,
            approvedBy,
            approvedAt: new Date(),
          },
        },
        {
          new: true,
          runValidators: true,
          session,
        }
      );

      if (!rescuePlan) {
        throw new AppError(
          "Rescue plan not found, already processed, or incomplete",
          409
        );
      }

      await AuditLogService.createAuditLog(
        {
          action: AuditAction.DISPATCHER_OVERRIDE,
          resourceType: "RESCUE_PLAN",
          resourceId: rescuePlan._id.toString(),
          actor: approvedBy,
          description: "Rescue plan approved by dispatcher",
          metadata: {
            emergencyId: rescuePlan.emergencyId.toString(),
            shipmentId: rescuePlan.shipmentId.toString(),
            approvedBy,
          },
        },
        session
      );

      await session.commitTransaction();

      return rescuePlan;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      await session.endSession();
    }
  }

  // Reject rescue plan
  async rejectRescuePlan(
    rescuePlanId: string,
    rejectedBy: string,
    rejectionReason: string
  ) {
    if (!mongoose.Types.ObjectId.isValid(rescuePlanId)) {
      throw new AppError("Invalid rescue plan ID", 400);
    }

    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      const rescuePlan = await RescuePlan.findOneAndUpdate(
        {
          _id: rescuePlanId,
          status: RescuePlanStatus.PROPOSED,
        },
        {
          $set: {
            status: RescuePlanStatus.REJECTED,
            rejectedBy,
            rejectedAt: new Date(),
            rejectionReason,
          },
        },
        {
          new: true,
          runValidators: true,
          session,
        }
      );

      if (!rescuePlan) {
        throw new AppError(
          "Rescue plan not found or already processed",
          409
        );
      }

      await AuditLogService.createAuditLog(
        {
          action: AuditAction.DISPATCHER_OVERRIDE,
          resourceType: "RESCUE_PLAN",
          resourceId: rescuePlan._id.toString(),
          actor: rejectedBy,
          description: "Rescue plan rejected by dispatcher",
          metadata: {
            emergencyId: rescuePlan.emergencyId.toString(),
            shipmentId: rescuePlan.shipmentId.toString(),
            rejectedBy,
            rejectionReason,
          },
        },
        session
      );

      await session.commitTransaction();

      return rescuePlan;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      await session.endSession();
    }
  }

  // Get all rescue plans
  async getAllRescuePlans() {
    return RescuePlan.find()
      .populate("emergencyId", "reason severity status description")
      .populate("shipmentId", "shipmentNumber customerName status priority")
      .populate("assignments.truckId", "truckNumber status currentLocation")
      .sort({ createdAt: -1 });
  }

  // Get rescue plan by ID
  async getRescuePlanById(rescuePlanId: string) {
    if (!mongoose.Types.ObjectId.isValid(rescuePlanId)) {
      throw new AppError("Invalid rescue plan ID", 400);
    }

    const rescuePlan = await RescuePlan.findById(rescuePlanId)
      .populate("emergencyId", "reason severity status description")
      .populate("shipmentId", "shipmentNumber customerName status priority")
      .populate("assignments.truckId", "truckNumber status currentLocation");

    if (!rescuePlan) {
      throw new AppError("Rescue plan not found", 404);
    }

    return rescuePlan;
  }

  // Get rescue plans for a specific emergency
  async getRescuePlansByEmergency(emergencyId: string) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    return RescuePlan.find({ emergencyId })
      .populate("assignments.truckId", "truckNumber status currentLocation")
      .sort({ createdAt: -1 });
  }
}

export default new RescuePlanService();

<!-- Original message ID: fa03d83c-add7-476d-8414-50afd212f844 -->

### 9. ChatGPT response — 2026-12-18 22:34:06 BDT

তোমার `rescue-plan.service.ts` দেখে নিলাম। Existing transaction ও audit-log pattern অনুসরণ করব।

এখন Execution Service তৈরি শুরু করি।

## Step 4.6.1 — Create Rescue Execution Service

**ফাইল তৈরি করো:**

`apps/api/src/modules/rescue/rescue-execution.service.ts`

প্রথমে নিচের সম্পূর্ণ code বসাও:

<CodeBlock language="typescript" editable>
import mongoose from "mongoose";

import RescuePlan from "./rescue.model";
import Emergency from "../emergencies/emergency.model";
import Shipment from "../shipments/shipment.model";
import Truck from "../trucks/truck.model";

import {
  RescuePlanStatus,
} from "./rescue.interface";

import {
  EmergencyStatus,
} from "../emergencies/emergency.interface";

import {
  ShipmentStatus,
} from "../shipments/shipment.interface";

import {
  TruckStatus,
} from "../trucks/truck.interface";

import AppError from "../../utils/AppError";

import AuditLogService from "../audit-logs/audit-log.service";
import { AuditAction } from "../audit-logs/audit-log.interface";

class RescueExecutionService {
  // Execute an approved rescue plan
  async executeRescuePlan(
    rescuePlanId: string,
    executedBy: string
  ) {
    if (!mongoose.Types.ObjectId.isValid(rescuePlanId)) {
      throw new AppError("Invalid rescue plan ID", 400);
    }

    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      // 1. Atomically claim the approved rescue plan.
      const rescuePlan = await RescuePlan.findOneAndUpdate(
        {
          _id: rescuePlanId,
          status: RescuePlanStatus.APPROVED,
          allocatedPallets: { $gt: 0 },
          $expr: {
            $eq: ["$allocatedPallets", "$requiredPallets"],
          },
        },
        {
          $set: {
            status: RescuePlanStatus.EXECUTED,
            executedAt: new Date(),
            executionNotes: `Executed by ${executedBy}`,
          },
        },
        {
          new: true,
          session,
          runValidators: true,
        }
      );

      if (!rescuePlan) {
        throw new AppError(
          "Rescue plan not found, not approved, or already executed",
          409
        );
      }

      // More execution logic will be added in the next step.

      await session.commitTransaction();

      return rescuePlan;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      await session.endSession();
    }
  }
}

export default new RescueExecutionService();
</CodeBlock>

**এখন শুধু এই কাজটি করো।** ফাইল save করে TypeScript check চালাও:

```bash
npx tsc --noEmit
```

এখনও এই service-কে route-এ connect করবে না। পরবর্তী ধাপে Emergency, Shipment এবং Truck-এর transactional validation ও capacity transfer যোগ করব।

`done` লিখে জানাও।

<!-- Original message ID: 3193ad69-694f-4dcb-9454-7b4869331e6c -->

### 10. User prompt / input — 2026-12-18 22:35:26 BDT

done

<!-- Original message ID: 83b40ea3-1714-4146-83b5-a4c0b4e52d7b -->

### 11. ChatGPT response — 2026-12-18 22:35:26 BDT

চমৎকার। এবার Execution Service-এর মূল কাজ শুরু করব।

## Step 4.6.2 — Emergency ও Shipment validation

`rescue-execution.service.ts`-এ এই comment খুঁজে বের করো:

```ts
// More execution logic will be added in the next step.
```

এটির জায়গায় নিচের code বসাও:

<CodeBlock language="typescript" editable>
      // 2. Verify emergency is still eligible.
      const emergency = await Emergency.findOne({
        _id: rescuePlan.emergencyId,
        shipmentId: rescuePlan.shipmentId,
        status: {
          $in: [
            EmergencyStatus.REPORTED,
            EmergencyStatus.INVESTIGATING,
            EmergencyStatus.ACTION_REQUIRED,
          ],
        },
      }).session(session);

      if (!emergency) {
        throw new AppError(
          "Emergency not found or is no longer active",
          409
        );
      }

      // 3. Verify shipment is still disrupted.
      const shipment = await Shipment.findOne({
        _id: rescuePlan.shipmentId,
        status: ShipmentStatus.DISRUPTED,
      }).session(session);

      if (!shipment) {
        throw new AppError(
          "Shipment not found or is not disrupted",
          409
        );
      }

      // 4. Validate affected truck allocations.
      for (const affected of rescuePlan.affectedTrucks) {
        const currentAllocation = shipment.allocations.find(
          (allocation) =>
            allocation.truckId.toString() ===
            affected.truckId.toString()
        );

        if (
          !currentAllocation ||
          currentAllocation.palletCount < affected.palletCount
        ) {
          throw new AppError(
            `Affected truck allocation changed: ${affected.truckNumber}`,
            409
          );
        }
      }

      // 5. Verify total rescue assignment.
      const assignedPallets = rescuePlan.assignments.reduce(
        (total, assignment) => total + assignment.palletCount,
        0
      );

      if (
        assignedPallets !== rescuePlan.requiredPallets ||
        assignedPallets !== rescuePlan.allocatedPallets
      ) {
        throw new AppError(
          "Rescue assignments are incomplete or inconsistent",
          409
        );
      }
</CodeBlock>

এখানে আমরা নিশ্চিত করছি:

- Emergency এখনো active।
- Shipment এখনো `DISRUPTED`।
- Affected truck-এর allocation পরিবর্তিত হয়নি।
- Rescue assignment-এর মোট pallet সংখ্যা সঠিক।

তারপর চালাও:

```bash
npx tsc --noEmit
```

সব ঠিক থাকলে `done` লিখো।

<!-- Original message ID: 28fcea3b-f9f0-467c-a7b9-deae5d171c45 -->

### 12. User prompt / input — 2026-12-18 22:37:56 BDT

import mongoose from "mongoose";

import RescuePlan from "./rescue.model";
import Emergency from "../emergencies/emergency.model";
import Shipment from "../shipments/shipment.model";
import Truck from "../trucks/truck.model";

import {
  RescuePlanStatus,
} from "./rescue.interface";

import {
  EmergencyStatus,
} from "../emergencies/emergency.interface";

import {
  ShipmentStatus,
} from "../shipments/shipment.interface";

import {
  TruckStatus,
} from "../trucks/truck.interface";

import AppError from "../../utils/AppError";

import AuditLogService from "../audit-logs/audit-log.service";
import { AuditAction } from "../audit-logs/audit-log.interface";

class RescueExecutionService {
  // Execute an approved rescue plan
  async executeRescuePlan(
    rescuePlanId: string,
    executedBy: string
  ) {
    if (!mongoose.Types.ObjectId.isValid(rescuePlanId)) {
      throw new AppError("Invalid rescue plan ID", 400);
    }

    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      // 1. Atomically claim the approved rescue plan.
      const rescuePlan = await RescuePlan.findOneAndUpdate(
        {
          _id: rescuePlanId,
          status: RescuePlanStatus.APPROVED,
          allocatedPallets: { $gt: 0 },
          $expr: {
            $eq: ["$allocatedPallets", "$requiredPallets"],
          },
        },
        {
          $set: {
            status: RescuePlanStatus.EXECUTED,
            executedAt: new Date(),
            executionNotes: `Executed by ${executedBy}`,
          },
        },
        {
          new: true,
          session,
          runValidators: true,
        }
      );

      if (!rescuePlan) {
        throw new AppError(
          "Rescue plan not found, not approved, or already executed",
          409
        );
      }

      // More execution logic will be added in the next step.

      await session.commitTransaction();

      return rescuePlan;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      await session.endSession();
    }
  }
}

export default new RescueExecutionService();

full code daow

<!-- Original message ID: cfd6e1fa-555e-4093-9c91-09e04fa577eb -->

### 13. ChatGPT response — 2026-12-18 22:37:59 BDT

ঠিক আছে। এবার সম্পূর্ণ `rescue-execution.service.ts` দিচ্ছি। আগের code-এর পরিবর্তে পুরো ফাইলটি replace করবে।

এই version-এ থাকবে:

- Approved Rescue Plan validation
- Emergency ও Shipment validation
- Replacement truck-এর capacity atomic reserve
- Affected truck-এর capacity release
- Shipment allocation update
- Emergency `RESOLVED`
- Rescue Plan `EXECUTED`
- Transactional Audit Logs
- Duplicate execution protection

## সম্পূর্ণ কোড

<CodeBlock language="typescript" editable>
import mongoose from "mongoose";

import RescuePlan from "./rescue.model";
import Emergency from "../emergencies/emergency.model";
import Shipment from "../shipments/shipment.model";
import Truck from "../trucks/truck.model";

import {
  RescuePlanStatus,
} from "./rescue.interface";

import {
  EmergencyStatus,
} from "../emergencies/emergency.interface";

import {
  ShipmentStatus,
} from "../shipments/shipment.interface";

import {
  TruckStatus,
} from "../trucks/truck.interface";

import AppError from "../../utils/AppError";

import AuditLogService from "../audit-logs/audit-log.service";

import {
  AuditAction,
} from "../audit-logs/audit-log.interface";

class RescueExecutionService {
  async executeRescuePlan(
    rescuePlanId: string,
    executedBy: string
  ) {
    if (!mongoose.Types.ObjectId.isValid(rescuePlanId)) {
      throw new AppError("Invalid rescue plan ID", 400);
    }

    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      // 1. Atomically claim the approved rescue plan.
      const rescuePlan = await RescuePlan.findOneAndUpdate(
        {
          _id: rescuePlanId,
          status: RescuePlanStatus.APPROVED,
          allocatedPallets: { $gt: 0 },
          $expr: {
            $eq: ["$allocatedPallets", "$requiredPallets"],
          },
        },
        {
          $set: {
            status: RescuePlanStatus.EXECUTED,
            executedAt: new Date(),
            executionNotes: `Executed by ${executedBy}`,
          },
        },
        {
          new: true,
          session,
          runValidators: true,
        }
      );

      if (!rescuePlan) {
        throw new AppError(
          "Rescue plan not found, not approved, or already executed",
          409
        );
      }

      // 2. Validate rescue assignment totals.
      const assignedPallets = rescuePlan.assignments.reduce(
        (total, assignment) =>
          total + assignment.palletCount,
        0
      );

      const affectedPallets = rescuePlan.affectedTrucks.reduce(
        (total, affected) =>
          total + affected.palletCount,
        0
      );

      if (
        assignedPallets !== rescuePlan.requiredPallets ||
        assignedPallets !== rescuePlan.allocatedPallets ||
        affectedPallets !== rescuePlan.requiredPallets
      ) {
        throw new AppError(
          "Rescue assignments are incomplete or inconsistent",
          409
        );
      }

      // 3. Validate emergency.
      const emergency = await Emergency.findOne({
        _id: rescuePlan.emergencyId,
        shipmentId: rescuePlan.shipmentId,
        status: {
          $in: [
            EmergencyStatus.REPORTED,
            EmergencyStatus.INVESTIGATING,
            EmergencyStatus.ACTION_REQUIRED,
          ],
        },
      }).session(session);

      if (!emergency) {
        throw new AppError(
          "Emergency not found or is no longer active",
          409
        );
      }

      // 4. Validate shipment.
      const shipment = await Shipment.findOne({
        _id: rescuePlan.shipmentId,
        status: ShipmentStatus.DISRUPTED,
      }).session(session);

      if (!shipment) {
        throw new AppError(
          "Shipment not found or is not disrupted",
          409
        );
      }

      // 5. Validate affected trucks against emergency.
      for (const affected of rescuePlan.affectedTrucks) {
        const emergencyTruck = emergency.affectedTrucks.find(
          (item) =>
            item.truckId.toString() ===
            affected.truckId.toString()
        );

        if (
          !emergencyTruck ||
          emergencyTruck.palletCount !== affected.palletCount
        ) {
          throw new AppError(
            `Emergency allocation changed: ${affected.truckNumber}`,
            409
          );
        }

        const currentAllocation = shipment.allocations.find(
          (allocation) =>
            allocation.truckId.toString() ===
            affected.truckId.toString()
        );

        if (
          !currentAllocation ||
          currentAllocation.palletCount < affected.palletCount
        ) {
          throw new AppError(
            `Shipment allocation changed: ${affected.truckNumber}`,
            409
          );
        }
      }

      // 6. Reserve replacement truck capacity.
      for (const assignment of rescuePlan.assignments) {
        const reserveResult = await Truck.updateOne(
          {
            _id: assignment.truckId,
            isActive: true,
            status: TruckStatus.AVAILABLE,

            availableCapacity: {
              $gte: assignment.palletCount,
            },

            "temperatureRange.minCelsius": {
              $lte: shipment.requiredTemperatureRange.minCelsius,
            },

            "temperatureRange.maxCelsius": {
              $gte: shipment.requiredTemperatureRange.maxCelsius,
            },

            currentTemperature: {
              $gte: shipment.requiredTemperatureRange.minCelsius,
              $lte: shipment.requiredTemperatureRange.maxCelsius,
            },

            routeHubIds: {
              $all: [
                shipment.originHubId,
                shipment.destinationHubId,
              ],
            },
          },
          {
            $inc: {
              availableCapacity: -assignment.palletCount,
              reservedCapacity: assignment.palletCount,
            },
          },
          {
            session,
            runValidators: true,
          }
        );

        if (reserveResult.modifiedCount !== 1) {
          throw new AppError(
            `Replacement truck is no longer eligible: ${assignment.truckNumber}`,
            409
          );
        }

        await AuditLogService.createAuditLog(
          {
            action: AuditAction.TRUCK_CAPACITY_RESERVED,
            resourceType: "TRUCK",
            resourceId: assignment.truckId.toString(),
            actor: executedBy,
            description: "Truck capacity reserved for rescue execution",
            metadata: {
              rescuePlanId: rescuePlan._id.toString(),
              shipmentId: shipment._id.toString(),
              truckNumber: assignment.truckNumber,
              palletCount: assignment.palletCount,
            },
          },
          session
        );
      }

      // 7. Release affected truck capacity.
      for (const affected of rescuePlan.affectedTrucks) {
        const releaseResult = await Truck.updateOne(
          {
            _id: affected.truckId,
            reservedCapacity: {
              $gte: affected.palletCount,
            },
          },
          {
            $inc: {
              availableCapacity: affected.palletCount,
              reservedCapacity: -affected.palletCount,
            },
          },
          {
            session,
            runValidators: true,
          }
        );

        if (releaseResult.modifiedCount !== 1) {
          throw new AppError(
            `Unable to release affected truck capacity: ${affected.truckNumber}`,
            409
          );
        }

        await AuditLogService.createAuditLog(
          {
            action: AuditAction.TRUCK_CAPACITY_RELEASED,
            resourceType: "TRUCK",
            resourceId: affected.truckId.toString(),
            actor: executedBy,
            description: "Affected truck capacity released during rescue",
            metadata: {
              rescuePlanId: rescuePlan._id.toString(),
              shipmentId: shipment._id.toString(),
              truckNumber: affected.truckNumber,
              palletCount: affected.palletCount,
            },
          },
          session
        );
      }

      // 8. Rebuild shipment allocations.
      const updatedAllocations = shipment.allocations.map(
        (allocation) => ({
          truckId: allocation.truckId,
          truckNumber: allocation.truckNumber,
          palletCount: allocation.palletCount,
        })
      );

      for (const affected of rescuePlan.affectedTrucks) {
        const allocationIndex = updatedAllocations.findIndex(
          (allocation) =>
            allocation.truckId.toString() ===
            affected.truckId.toString()
        );

        if (allocationIndex === -1) {
          throw new AppError(
            `Affected allocation not found: ${affected.truckNumber}`,
            409
          );
        }

        updatedAllocations[allocationIndex].palletCount -=
          affected.palletCount;

        if (
          updatedAllocations[allocationIndex].palletCount === 0
        ) {
          updatedAllocations.splice(allocationIndex, 1);
        }
      }

      // Add replacement truck allocations.
      for (const assignment of rescuePlan.assignments) {
        const existingIndex = updatedAllocations.findIndex(
          (allocation) =>
            allocation.truckId.toString() ===
            assignment.truckId.toString()
        );

        if (existingIndex !== -1) {
          updatedAllocations[existingIndex].palletCount +=
            assignment.palletCount;
        } else {
          updatedAllocations.push({
            truckId: assignment.truckId,
            truckNumber: assignment.truckNumber,
            palletCount: assignment.palletCount,
          });
        }
      }

      // 9. Verify allocation invariant.
      const finalAllocatedPallets = updatedAllocations.reduce(
        (total, allocation) =>
          total + allocation.palletCount,
        0
      );

      if (
        finalAllocatedPallets !== shipment.allocatedPallets
      ) {
        throw new AppError(
          "Shipment allocation total does not match allocated pallets",
          409
        );
      }

      shipment.allocations = updatedAllocations;

      // Keep shipment disrupted until dispatcher confirms
      // the physical cargo transfer.
      await shipment.save({ session });

      // 10. Resolve emergency after successful database reallocation.
      const emergencyUpdate = await Emergency.updateOne(
        {
          _id: emergency._id,
          status: {
            $in: [
              EmergencyStatus.REPORTED,
              EmergencyStatus.INVESTIGATING,
              EmergencyStatus.ACTION_REQUIRED,
            ],
          },
        },
        {
          $set: {
            status: EmergencyStatus.RESOLVED,
            resolvedAt: new Date(),
            resolutionNotes:
              `Cargo allocation reassigned through rescue plan ${rescuePlan._id}. Physical transfer confirmation is pending.`,
          },
        },
        {
          session,
          runValidators: true,
        }
      );

      if (emergencyUpdate.modifiedCount !== 1) {
        throw new AppError(
          "Emergency status changed during rescue execution",
          409
        );
      }

      // 11. Shipment reassignment audit.
      await AuditLogService.createAuditLog(
        {
          action: AuditAction.SHIPMENT_REASSIGNED,
          resourceType: "SHIPMENT",
          resourceId: shipment._id.toString(),
          actor: executedBy,
          description: "Shipment allocation reassigned through rescue execution",
          metadata: {
            rescuePlanId: rescuePlan._id.toString(),
            emergencyId: emergency._id.toString(),
            previousAffectedTrucks: rescuePlan.affectedTrucks.map(
              (item) => ({
                truckNumber: item.truckNumber,
                palletCount: item.palletCount,
              })
            ),
            replacementTrucks: rescuePlan.assignments.map(
              (item) => ({
                truckNumber: item.truckNumber,
                palletCount: item.palletCount,
              })
            ),
          },
        },
        session
      );

      // 12. Rescue execution audit.
      await AuditLogService.createAuditLog(
        {
          action: AuditAction.DISPATCHER_OVERRIDE,
          resourceType: "RESCUE_PLAN",
          resourceId: rescuePlan._id.toString(),
          actor: executedBy,
          description: "Rescue plan executed successfully",
          metadata: {
            emergencyId: emergency._id.toString(),
            shipmentId: shipment._id.toString(),
            requiredPallets: rescuePlan.requiredPallets,
            executedBy,
          },
        },
        session
      );

      // 13. Commit all changes.
      await session.commitTransaction();

      return {
        rescuePlan,
        shipment,
        emergency: {
          id: emergency._id,
          status: EmergencyStatus.RESOLVED,
        },
        message:
          "Rescue plan executed successfully. Physical cargo transfer confirmation is pending.",
      };
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      await session.endSession();
    }
  }
}

export default new RescueExecutionService();
</CodeBlock>

## গুরুত্বপূর্ণ দুটি বিষয়

1. Shipment-এর status ইচ্ছাকৃতভাবে `DISRUPTED` রাখা হয়েছে। কারণ database allocation পরিবর্তন মানেই বাস্তবে cargo transfer সম্পন্ন হয়েছে, তা নয়।
2. Emergency এখানে `RESOLVED` করা হয়েছে database reallocation সফল হওয়ার পর। Production workflow-তে physical transfer confirmation আলাদা ধাপ হিসেবে যোগ করা ভালো।

## এখন তোমার কাজ

প্রথমে ফাইলটি save করে চালাও:

```bash
npx tsc --noEmit
```

<badge color="warning">এখনই API দিয়ে execute করবে না</badge>

কারণ তোমার আগের test Rescue Plan ইতোমধ্যে `APPROVED`; code যাচাইয়ের পর নতুন করে execution test করার আগে সব capacity এবং allocation data পরীক্ষা করব।

TypeScript error এলে সম্পূর্ণ error পাঠাও।

<!-- Original message ID: 8532fb04-c06a-41bf-9651-e84d273db8e4 -->

### 14. User prompt / input — 2026-12-18 22:38:51 BDT

no error

<!-- Original message ID: b518bd58-777e-4957-bc69-8c6d8b6d24fb -->

### 15. ChatGPT response — 2026-12-18 22:38:52 BDT

দারুণ! <badge color="success">TypeScript check passed</badge>

এখন পরবর্তী ধাপ: **Rescue Execution Controller তৈরি করা।**

### Step 4.7.1

ফাইল পাঠাও:

`apps/api/src/modules/rescue/rescue.controller.ts`

তোমার বর্তমান controller দেখে `executeRescuePlan` handler যোগ করব। তারপর route, Postman testing এবং transaction verification করব।

এখনই execution API call করবে না।

<!-- Original message ID: c691bca5-92ec-4164-9e23-a3aea4ed38d0 -->

### 16. User prompt / input — 2026-12-18 22:39:15 BDT

import {
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from "express";

import RescuePlanService from "./rescue-plan.service";

class RescueController {
  // Generate rescue plan
  generateRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result = await RescuePlanService.generateRescuePlan(
        req.body.emergencyId
      );

      res.status(201).json({
        success: true,
        message: result.message,
        data: result.rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Approve rescue plan
  approveRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan = await RescuePlanService.approveRescuePlan(
        req.params.id as string,
        req.body.approvedBy
      );

      res.status(200).json({
        success: true,
        message: "Rescue plan approved successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Reject rescue plan
  rejectRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan = await RescuePlanService.rejectRescuePlan(
        req.params.id as string,
        req.body.rejectedBy,
        req.body.rejectionReason
      );

      res.status(200).json({
        success: true,
        message: "Rescue plan rejected successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get all rescue plans
  getAllRescuePlans: RequestHandler = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlans =
        await RescuePlanService.getAllRescuePlans();

      res.status(200).json({
        success: true,
        message: "Rescue plans retrieved successfully",
        data: rescuePlans,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get rescue plan by ID
  getRescuePlanById: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan =
        await RescuePlanService.getRescuePlanById(
          req.params.id as string
        );

      res.status(200).json({
        success: true,
        message: "Rescue plan retrieved successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get rescue plans by emergency ID
  getRescuePlansByEmergency: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlans =
        await RescuePlanService.getRescuePlansByEmergency(
          req.params.emergencyId as string
        );

      res.status(200).json({
        success: true,
        message: "Emergency rescue plans retrieved successfully",
        data: rescuePlans,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new RescueController();

<!-- Original message ID: a660d275-6972-4c93-b0b5-8a5375b49e0b -->

### 17. ChatGPT response — 2026-12-18 22:39:15 BDT

ঠিক আছে। এবার Controller-এ Execution handler যোগ করব।

## Step 4.7.2 — Update `rescue.controller.ts`

**সম্পূর্ণ ফাইল replace করো:**

`apps/api/src/modules/rescue/rescue.controller.ts`

<CodeBlock language="typescript" editable>
import {
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from "express";

import RescuePlanService from "./rescue-plan.service";
import RescueExecutionService from "./rescue-execution.service";

class RescueController {
  // Generate rescue plan
  generateRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result = await RescuePlanService.generateRescuePlan(
        req.body.emergencyId
      );

      res.status(201).json({
        success: true,
        message: result.message,
        data: result.rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Approve rescue plan
  approveRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan = await RescuePlanService.approveRescuePlan(
        req.params.id as string,
        req.body.approvedBy
      );

      res.status(200).json({
        success: true,
        message: "Rescue plan approved successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Reject rescue plan
  rejectRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan = await RescuePlanService.rejectRescuePlan(
        req.params.id as string,
        req.body.rejectedBy,
        req.body.rejectionReason
      );

      res.status(200).json({
        success: true,
        message: "Rescue plan rejected successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Execute approved rescue plan
  executeRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await RescueExecutionService.executeRescuePlan(
          req.params.id as string,
          req.body.executedBy
        );

      res.status(200).json({
        success: true,
        message: result.message,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get all rescue plans
  getAllRescuePlans: RequestHandler = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlans =
        await RescuePlanService.getAllRescuePlans();

      res.status(200).json({
        success: true,
        message: "Rescue plans retrieved successfully",
        data: rescuePlans,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get rescue plan by ID
  getRescuePlanById: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan =
        await RescuePlanService.getRescuePlanById(
          req.params.id as string
        );

      res.status(200).json({
        success: true,
        message: "Rescue plan retrieved successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get rescue plans by emergency ID
  getRescuePlansByEmergency: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlans =
        await RescuePlanService.getRescuePlansByEmergency(
          req.params.emergencyId as string
        );

      res.status(200).json({
        success: true,
        message: "Emergency rescue plans retrieved successfully",
        data: rescuePlans,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new RescueController();
</CodeBlock>

### এখন পরীক্ষা করো

```bash
npx tsc --noEmit
```

Error না থাকলে `done` লিখো। এরপর `rescue.routes.ts`-এ execution endpoint যুক্ত করব।

<!-- Original message ID: b5a41aa0-bec6-405e-bacf-f43d8d10fbce -->

### 18. User prompt / input — 2026-12-18 22:39:53 BDT

done

<!-- Original message ID: c2ffa173-8b58-4eb0-b454-3e4609a6ee90 -->

### 19. ChatGPT response — 2026-12-18 22:39:54 BDT

চমৎকার। এবার Execution API route যুক্ত করব।

## Step 4.7.3 — Update `rescue.routes.ts`

ফাইলটি পাঠাও:

`apps/api/src/modules/rescue/rescue.routes.ts`

তোমার existing validation middleware এবং route ordering ঠিক রেখে `POST /:id/execute` যুক্ত করব।

<!-- Original message ID: 9998827c-d35d-48ef-a996-ccf04c3fbcc4 -->

### 20. User prompt / input — 2026-12-18 22:40:31 BDT

import {
  Router,
  Request,
  Response,
  NextFunction,
} from "express";

import { z } from "zod";

import RescueController from "./rescue.controller";

import {
  createRescuePlanSchema,
  approveRescuePlanSchema,
  rejectRescuePlanSchema,
} from "./rescue.validation";

const router = Router();

// Zod validation middleware
const validateBody = (schema: z.ZodType) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues,
      });
      return;
    }

    req.body = result.data;
    next();
  };
};

// Generate rescue plan
router.post(
  "/generate",
  validateBody(createRescuePlanSchema),
  RescueController.generateRescuePlan
);

// Approve rescue plan
router.patch(
  "/:id/approve",
  validateBody(approveRescuePlanSchema),
  RescueController.approveRescuePlan
);

// Reject rescue plan
router.patch(
  "/:id/reject",
  validateBody(rejectRescuePlanSchema),
  RescueController.rejectRescuePlan
);

// Get all rescue plans
router.get(
  "/",
  RescueController.getAllRescuePlans
);

// Get rescue plans by emergency
router.get(
  "/emergency/:emergencyId",
  RescueController.getRescuePlansByEmergency
);

// Get rescue plan by ID
router.get(
  "/:id",
  RescueController.getRescuePlanById
);

export default router;

<!-- Original message ID: 041114af-7fc6-49f2-a1df-04ef4c399d53 -->

### 21. ChatGPT response — 2026-12-18 22:40:31 BDT

ঠিক আছে। Route যুক্ত করার আগে Execution-এর জন্য একটি Zod validation schema লাগবে।

## Step 4.7.3 — Add Execution Validation

ফাইল:

`apps/api/src/modules/rescue/rescue.validation.ts`

ফাইলের শেষে নিচের code যোগ করো:

```ts
export const executeRescuePlanSchema = z
  .object({
    executedBy: z
      .string()
      .trim()
      .min(2, "Executor name must be at least 2 characters")
      .max(100, "Executor name cannot exceed 100 characters"),
  })
  .strict();

export type ExecuteRescuePlanInput = z.infer<
  typeof executeRescuePlanSchema
>;
```

এটি `executedBy` ছাড়া অন্য কোনো অতিরিক্ত field গ্রহণ করবে না।

এখন চালাও:

```bash
npx tsc --noEmit
```

Error না থাকলে `done` বলো। এরপর সম্পূর্ণ `rescue.routes.ts` update করব।

<!-- Original message ID: 5b586462-f903-4ff8-8076-a8b0547528b0 -->

### 22. User prompt / input — 2026-12-18 22:41:15 BDT

done

<!-- Original message ID: 912ad09e-960e-4753-9556-0eacb5dd5a38 -->

### 23. ChatGPT response — 2026-12-18 22:41:14 BDT

চমৎকার। এবার route যুক্ত করি।

## Step 4.7.4 — সম্পূর্ণ `rescue.routes.ts`

ফাইলটি replace করো:

`apps/api/src/modules/rescue/rescue.routes.ts`

<CodeBlock language="typescript" editable>
import {
  Router,
  Request,
  Response,
  NextFunction,
} from "express";

import { z } from "zod";

import RescueController from "./rescue.controller";

import {
  createRescuePlanSchema,
  approveRescuePlanSchema,
  rejectRescuePlanSchema,
  executeRescuePlanSchema,
} from "./rescue.validation";

const router = Router();

// Zod validation middleware
const validateBody = (schema: z.ZodType) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues,
      });
      return;
    }

    req.body = result.data;
    next();
  };
};

// Generate rescue plan
router.post(
  "/generate",
  validateBody(createRescuePlanSchema),
  RescueController.generateRescuePlan
);

// Approve rescue plan
router.patch(
  "/:id/approve",
  validateBody(approveRescuePlanSchema),
  RescueController.approveRescuePlan
);

// Reject rescue plan
router.patch(
  "/:id/reject",
  validateBody(rejectRescuePlanSchema),
  RescueController.rejectRescuePlan
);

// Execute approved rescue plan
router.post(
  "/:id/execute",
  validateBody(executeRescuePlanSchema),
  RescueController.executeRescuePlan
);

// Get all rescue plans
router.get(
  "/",
  RescueController.getAllRescuePlans
);

// Get rescue plans by emergency
router.get(
  "/emergency/:emergencyId",
  RescueController.getRescuePlansByEmergency
);

// Get rescue plan by ID
router.get(
  "/:id",
  RescueController.getRescuePlanById
);

export default router;
</CodeBlock>

### API Endpoint

<badge color="success">New endpoint</badge>

`POST /api/rescue/:id/execute`

Body:

```json
{
  "executedBy": "DISPATCHER-001"
}
```

### এখন পরীক্ষা করো

```bash
npx tsc --noEmit
```

**এখনো Postman দিয়ে execute করবে না।** আগে execution-এর একটি গুরুত্বপূর্ণ consistency issue যাচাই করব: replacement truck যদি affected truck-ই হয়, অথবা একাধিক assignment-এ একই truck থাকে, তাহলে capacity update ও allocation handling সঠিক হচ্ছে কি না।

Error না থাকলে `done` লিখো।

<!-- Original message ID: 1d672ddf-98fc-4d1b-b591-e067d5588fb1 -->

### 24. User prompt / input — 2026-12-18 22:42:58 BDT

done

<!-- Original message ID: 0c76181f-120d-44ad-9b2f-ae2740f82128 -->

### 25. ChatGPT response — 2026-12-18 22:43:01 BDT

চমৎকার। Route এবং Controller-এর TypeScript check-ও ঠিক আছে।

Postman testing-এর আগে একটি গুরুত্বপূর্ণ business-logic correction করতে হবে।

### Step 4.8 — Emergency Status Correction

আমাদের Execution Service-এ বর্তমানে আছে:

```ts
status: EmergencyStatus.RESOLVED,
resolvedAt: new Date(),
```

কিন্তু physical cargo transfer এখনো confirm হয়নি। তাই Emergency-কে `RESOLVED` করা ঠিক হবে না।

`rescue-execution.service.ts`-এ Emergency update অংশটি খুঁজে এইভাবে পরিবর্তন করো:

```ts
{
  $set: {
    status: EmergencyStatus.ACTION_REQUIRED,
    resolutionNotes:
      `Cargo allocation reassigned through rescue plan ${rescuePlan._id}. Physical transfer confirmation is pending.`,
  },
}
```

`resolvedAt` আপাতত সেট করবে না।

Response-এও পরিবর্তন করো:

```ts
emergency: {
  id: emergency._id,
  status: EmergencyStatus.ACTION_REQUIRED,
},
```

এতে workflow হবে:

- Rescue Plan → `EXECUTED`
- Shipment → `DISRUPTED`
- Emergency → `ACTION_REQUIRED`

Physical transfer confirmation-এর পর Emergency `RESOLVED` এবং Shipment `IN_TRANSIT` করা যাবে।

পরিবর্তন করে `npx tsc --noEmit` চালাও। তারপর `done` বলো।

<!-- Original message ID: 2db008a6-2957-47d8-a88b-f61d5655912a -->

### 26. User prompt / input — 2026-12-18 22:44:16 BDT

ascha purota thik kore daow ja ja lage akbare

<!-- Original message ID: db39189d-819d-4ff0-a16a-3fe68a2927ef -->

### 27. ChatGPT response — 2026-12-18 22:44:22 BDT

তোমার সম্পূর্ণ `rescue-execution.service.ts` পরীক্ষা করেছি। আগের implementation-এ একটি গুরুত্বপূর্ণ ভুল ছিল: physical cargo transfer নিশ্চিত না করেই Emergency-কে `RESOLVED` করা হচ্ছিল।

এবার পুরো Execution workflow একসঙ্গে ঠিক করব। শুধু status নয়, capacity consistency, duplicate assignment, affected truck validation, transaction rollback এবং audit log-ও যাচাই করা হবে।

**সংশোধিত workflow হবে:**

| Resource | Execution-এর পর |
|---|---|
| Rescue Plan | `EXECUTED` |
| Shipment | `DISRUPTED` |
| Emergency | `ACTION_REQUIRED` |
| Replacement truck | Capacity reserved |
| Affected truck | Capacity released |
| Audit Log | একই transaction-এ তৈরি |

Physical cargo transfer নিশ্চিত হওয়ার আগে Shipment বা Emergency-কে সম্পূর্ণ resolved দেখানো হবে না।

## 1. সম্পূর্ণ `rescue-execution.service.ts`

এই ফাইলের আগের সব code মুছে নিচের code বসাও।

ফাইল: `apps/api/src/modules/rescue/rescue-execution.service.ts`

<CodeBlock language="typescript" editable>
import mongoose from "mongoose";

import RescuePlan from "./rescue.model";
import Emergency from "../emergencies/emergency.model";
import Shipment from "../shipments/shipment.model";
import Truck from "../trucks/truck.model";

import { RescuePlanStatus } from "./rescue.interface";
import { EmergencyStatus } from "../emergencies/emergency.interface";
import { ShipmentStatus } from "../shipments/shipment.interface";
import { TruckStatus } from "../trucks/truck.interface";

import AppError from "../../utils/AppError";

import AuditLogService from "../audit-logs/audit-log.service";
import { AuditAction } from "../audit-logs/audit-log.interface";

class RescueExecutionService {
  async executeRescuePlan(
    rescuePlanId: string,
    executedBy: string
  ) {
    if (!mongoose.Types.ObjectId.isValid(rescuePlanId)) {
      throw new AppError("Invalid rescue plan ID", 400);
    }

    if (!executedBy || executedBy.trim().length < 2) {
      throw new AppError("Invalid executor name", 400);
    }

    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      // 1. Claim the approved rescue plan.
      // A duplicate execution cannot claim an already executed plan.
      const rescuePlan = await RescuePlan.findOneAndUpdate(
        {
          _id: rescuePlanId,
          status: RescuePlanStatus.APPROVED,
          allocatedPallets: { $gt: 0 },
          $expr: {
            $eq: ["$allocatedPallets", "$requiredPallets"],
          },
        },
        {
          $set: {
            status: RescuePlanStatus.EXECUTED,
            executedAt: new Date(),
            executionNotes:
              `Allocation reassignments executed by ${executedBy.trim()}. Physical cargo transfer confirmation is pending.`,
          },
        },
        {
          new: true,
          session,
          runValidators: true,
        }
      );

      if (!rescuePlan) {
        throw new AppError(
          "Rescue plan not found, not approved, or already processed",
          409
        );
      }

      // 2. Validate affected trucks and assignments.
      if (
        !rescuePlan.affectedTrucks.length ||
        !rescuePlan.assignments.length
      ) {
        throw new AppError(
          "Rescue plan has no affected trucks or replacement assignments",
          409
        );
      }

      const isValidPalletCount = (value: number) =>
        Number.isSafeInteger(value) && value > 0;

      const affectedTruckIds = new Set<string>();
      const assignmentTruckIds = new Set<string>();

      let affectedPallets = 0;
      let assignedPallets = 0;

      for (const affected of rescuePlan.affectedTrucks) {
        const truckId = affected.truckId.toString();

        if (
          !isValidPalletCount(affected.palletCount) ||
          affectedTruckIds.has(truckId)
        ) {
          throw new AppError(
            "Invalid or duplicate affected truck allocation",
            409
          );
        }

        affectedTruckIds.add(truckId);
        affectedPallets += affected.palletCount;
      }

      for (const assignment of rescuePlan.assignments) {
        const truckId = assignment.truckId.toString();

        if (
          !isValidPalletCount(assignment.palletCount) ||
          assignmentTruckIds.has(truckId)
        ) {
          throw new AppError(
            "Invalid or duplicate replacement truck assignment",
            409
          );
        }

        // Affected trucks cannot be replacement trucks.
        if (affectedTruckIds.has(truckId)) {
          throw new AppError(
            "An affected truck cannot be used as a replacement truck",
            409
          );
        }

        if (
          !assignment.compatibility.temperatureCompatible ||
          !assignment.compatibility.routeCompatible
        ) {
          throw new AppError(
            `Incompatible replacement truck: ${assignment.truckNumber}`,
            409
          );
        }

        assignmentTruckIds.add(truckId);
        assignedPallets += assignment.palletCount;
      }

      if (
        affectedPallets !== rescuePlan.requiredPallets ||
        assignedPallets !== rescuePlan.requiredPallets ||
        assignedPallets !== rescuePlan.allocatedPallets
      ) {
        throw new AppError(
          "Rescue plan pallet allocation is inconsistent",
          409
        );
      }

      // 3. Validate emergency.
      const emergency = await Emergency.findOne({
        _id: rescuePlan.emergencyId,
        shipmentId: rescuePlan.shipmentId,
        status: {
          $in: [
            EmergencyStatus.REPORTED,
            EmergencyStatus.INVESTIGATING,
            EmergencyStatus.ACTION_REQUIRED,
          ],
        },
      }).session(session);

      if (!emergency) {
        throw new AppError(
          "Emergency not found or is no longer active",
          409
        );
      }

      // 4. Validate shipment.
      const shipment = await Shipment.findOne({
        _id: rescuePlan.shipmentId,
        status: ShipmentStatus.DISRUPTED,
      }).session(session);

      if (!shipment) {
        throw new AppError(
          "Shipment not found or is not disrupted",
          409
        );
      }

      // Verify the current allocation total before changing it.
      const currentAllocatedPallets = shipment.allocations.reduce(
        (total, allocation) => {
          if (!isValidPalletCount(allocation.palletCount)) {
            throw new AppError(
              "Shipment contains an invalid allocation",
              409
            );
          }

          return total + allocation.palletCount;
        },
        0
      );

      if (
        currentAllocatedPallets !== shipment.allocatedPallets
      ) {
        throw new AppError(
          "Shipment allocation total is inconsistent",
          409
        );
      }

      // 5. Validate affected trucks against emergency and shipment.
      if (
        emergency.affectedTrucks.length !==
        rescuePlan.affectedTrucks.length
      ) {
        throw new AppError(
          "Emergency affected truck list has changed",
          409
        );
      }

      for (const affected of rescuePlan.affectedTrucks) {
        const emergencyTruck = emergency.affectedTrucks.find(
          (item) =>
            item.truckId.toString() ===
            affected.truckId.toString()
        );

        if (
          !emergencyTruck ||
          emergencyTruck.palletCount !== affected.palletCount ||
          emergencyTruck.truckNumber !== affected.truckNumber
        ) {
          throw new AppError(
            `Emergency allocation changed: ${affected.truckNumber}`,
            409
          );
        }

        const currentAllocation = shipment.allocations.find(
          (allocation) =>
            allocation.truckId.toString() ===
            affected.truckId.toString()
        );

        if (
          !currentAllocation ||
          currentAllocation.palletCount < affected.palletCount ||
          currentAllocation.truckNumber !== affected.truckNumber
        ) {
          throw new AppError(
            `Shipment allocation changed: ${affected.truckNumber}`,
            409
          );
        }
      }

      // 6. Reserve replacement truck capacity atomically.
      for (const assignment of rescuePlan.assignments) {
        const reserveResult = await Truck.updateOne(
          {
            _id: assignment.truckId,
            truckNumber: assignment.truckNumber,
            isActive: true,
            status: TruckStatus.AVAILABLE,

            availableCapacity: {
              $gte: assignment.palletCount,
            },

            "temperatureRange.minCelsius": {
              $lte: shipment.requiredTemperatureRange.minCelsius,
            },

            "temperatureRange.maxCelsius": {
              $gte: shipment.requiredTemperatureRange.maxCelsius,
            },

            currentTemperature: {
              $gte: shipment.requiredTemperatureRange.minCelsius,
              $lte: shipment.requiredTemperatureRange.maxCelsius,
            },

            routeHubIds: {
              $all: [
                shipment.originHubId,
                shipment.destinationHubId,
              ],
            },
          },
          {
            $inc: {
              availableCapacity: -assignment.palletCount,
              reservedCapacity: assignment.palletCount,
            },
          },
          {
            session,
            runValidators: true,
          }
        );

        if (reserveResult.modifiedCount !== 1) {
          throw new AppError(
            `Replacement truck is no longer eligible: ${assignment.truckNumber}`,
            409
          );
        }

        await AuditLogService.createAuditLog(
          {
            action: AuditAction.TRUCK_CAPACITY_RESERVED,
            resourceType: "TRUCK",
            resourceId: assignment.truckId.toString(),
            actor: executedBy,
            description:
              "Replacement truck capacity reserved during rescue execution",
            metadata: {
              rescuePlanId: rescuePlan._id.toString(),
              shipmentId: shipment._id.toString(),
              truckNumber: assignment.truckNumber,
              palletCount: assignment.palletCount,
            },
          },
          session
        );
      }

      // 7. Release affected truck capacity atomically.
      for (const affected of rescuePlan.affectedTrucks) {
        const releaseResult = await Truck.updateOne(
          {
            _id: affected.truckId,
            truckNumber: affected.truckNumber,
            reservedCapacity: {
              $gte: affected.palletCount,
            },
            $expr: {
              $lte: [
                {
                  $add: [
                    "$availableCapacity",
                    affected.palletCount,
                  ],
                },
                "$totalCapacity",
              ],
            },
          },
          {
            $inc: {
              availableCapacity: affected.palletCount,
              reservedCapacity: -affected.palletCount,
            },
          },
          {
            session,
            runValidators: true,
          }
        );

        if (releaseResult.modifiedCount !== 1) {
          throw new AppError(
            `Unable to release affected truck capacity: ${affected.truckNumber}`,
            409
          );
        }

        await AuditLogService.createAuditLog(
          {
            action: AuditAction.TRUCK_CAPACITY_RELEASED,
            resourceType: "TRUCK",
            resourceId: affected.truckId.toString(),
            actor: executedBy,
            description:
              "Affected truck capacity released during rescue execution",
            metadata: {
              rescuePlanId: rescuePlan._id.toString(),
              shipmentId: shipment._id.toString(),
              truckNumber: affected.truckNumber,
              palletCount: affected.palletCount,
            },
          },
          session
        );
      }

      // 8. Rebuild shipment allocations.
      const updatedAllocations = shipment.allocations.map(
        (allocation) => ({
          truckId: allocation.truckId,
          truckNumber: allocation.truckNumber,
          palletCount: allocation.palletCount,
        })
      );

      for (const affected of rescuePlan.affectedTrucks) {
        const allocationIndex = updatedAllocations.findIndex(
          (allocation) =>
            allocation.truckId.toString() ===
            affected.truckId.toString()
        );

        if (allocationIndex === -1) {
          throw new AppError(
            `Affected allocation not found: ${affected.truckNumber}`,
            409
          );
        }

        updatedAllocations[allocationIndex].palletCount -=
          affected.palletCount;

        if (updatedAllocations[allocationIndex].palletCount === 0) {
          updatedAllocations.splice(allocationIndex, 1);
        }
      }

      // Add replacement allocations.
      for (const assignment of rescuePlan.assignments) {
        const existingIndex = updatedAllocations.findIndex(
          (allocation) =>
            allocation.truckId.toString() ===
            assignment.truckId.toString()
        );

        if (existingIndex !== -1) {
          updatedAllocations[existingIndex].palletCount +=
            assignment.palletCount;
        } else {
          updatedAllocations.push({
            truckId: assignment.truckId,
            truckNumber: assignment.truckNumber,
            palletCount: assignment.palletCount,
          });
        }
      }

      // 9. Verify final shipment allocation invariant.
      const finalAllocatedPallets = updatedAllocations.reduce(
        (total, allocation) =>
          total + allocation.palletCount,
        0
      );

      if (
        finalAllocatedPallets !== shipment.allocatedPallets
      ) {
        throw new AppError(
          "Shipment allocation total does not match allocated pallets",
          409
        );
      }

      shipment.allocations = updatedAllocations;

      // Keep shipment DISRUPTED until physical transfer is confirmed.
      await shipment.save({ session });

      // 10. Keep emergency ACTION_REQUIRED.
      // Database reassignment does not prove physical cargo transfer.
      const emergencyUpdate = await Emergency.updateOne(
        {
          _id: emergency._id,
          status: {
            $in: [
              EmergencyStatus.REPORTED,
              EmergencyStatus.INVESTIGATING,
              EmergencyStatus.ACTION_REQUIRED,
            ],
          },
        },
        {
          $set: {
            status: EmergencyStatus.ACTION_REQUIRED,
            resolutionNotes:
              `Cargo allocation reassigned through rescue plan ${rescuePlan._id}. Physical cargo transfer confirmation is pending.`,
          },
        },
        {
          session,
          runValidators: true,
        }
      );

      if (emergencyUpdate.modifiedCount !== 1) {
        throw new AppError(
          "Emergency status changed during rescue execution",
          409
        );
      }

      // 11. Shipment reassignment audit.
      await AuditLogService.createAuditLog(
        {
          action: AuditAction.SHIPMENT_REASSIGNED,
          resourceType: "SHIPMENT",
          resourceId: shipment._id.toString(),
          actor: executedBy,
          description:
            "Shipment allocation reassigned through rescue execution",
          metadata: {
            rescuePlanId: rescuePlan._id.toString(),
            emergencyId: emergency._id.toString(),
            previousAffectedTrucks: rescuePlan.affectedTrucks.map(
              (item) => ({
                truckNumber: item.truckNumber,
                palletCount: item.palletCount,
              })
            ),
            replacementTrucks: rescuePlan.assignments.map(
              (item) => ({
                truckNumber: item.truckNumber,
                palletCount: item.palletCount,
              })
            ),
          },
        },
        session
      );

      // 12. Rescue execution audit.
      await AuditLogService.createAuditLog(
        {
          action: AuditAction.DISPATCHER_OVERRIDE,
          resourceType: "RESCUE_PLAN",
          resourceId: rescuePlan._id.toString(),
          actor: executedBy,
          description: "Rescue plan executed successfully",
          metadata: {
            emergencyId: emergency._id.toString(),
            shipmentId: shipment._id.toString(),
            requiredPallets: rescuePlan.requiredPallets,
            executedBy,
            physicalTransferConfirmed: false,
          },
        },
        session
      );

      // 13. Commit all operations together.
      await session.commitTransaction();

      return {
        rescuePlan,
        shipment,
        emergency: {
          id: emergency._id,
          status: EmergencyStatus.ACTION_REQUIRED,
        },
        message:
          "Rescue plan executed successfully. Physical cargo transfer confirmation is pending.",
      };
    } catch (error) {
      if (session.inTransaction()) {
        await session.abortTransaction();
      }

      throw error;
    } finally {
      await session.endSession();
    }
  }
}

export default new RescueExecutionService();
</CodeBlock>

## 2. বাকি ফাইলগুলোতে যা নিশ্চিত করতে হবে

তোমার আগের Controller ও Routes implementation ঠিক থাকলে সেগুলো আবার replace করতে হবে না। নিচের বিষয়গুলো মিলিয়ে নাও।

**`rescue.validation.ts`**

```ts
export const executeRescuePlanSchema = z
  .object({
    executedBy: z
      .string()
      .trim()
      .min(2)
      .max(100),
  })
  .strict();

export type ExecuteRescuePlanInput = z.infer<
  typeof executeRescuePlanSchema
>;
```

**`rescue.controller.ts`**

Execution handler-এ থাকতে হবে:

```ts
executeRescuePlan: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result =
      await RescueExecutionService.executeRescuePlan(
        req.params.id as string,
        req.body.executedBy
      );

    res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
```

Import:

```ts
import RescueExecutionService from "./rescue-execution.service";
```

**`rescue.routes.ts`**

```ts
router.post(
  "/:id/execute",
  validateBody(executeRescuePlanSchema),
  RescueController.executeRescuePlan
);
```

## 3. Planner-এর সঙ্গে Execution-এর সামঞ্জস্য

তোমার Planner বর্তমানে `AVAILABLE` এবং `IN_TRANSIT` দুই ধরনের truck consider করে। কিন্তু Execution নিরাপদভাবে শুধু `AVAILABLE` truck গ্রহণ করছে।

তাই `rescue-planner.service.ts`-এ candidate query-তেও শুধু `AVAILABLE` truck রাখবে।

আগের:

```ts
status: {
  $in: [
    TruckStatus.AVAILABLE,
    TruckStatus.IN_TRANSIT,
  ],
},
```

পরিবর্তে:

```ts
status: TruckStatus.AVAILABLE,
```

এতে Planner এমন truck recommend করবে না যেটি Execution-এর সময় প্রত্যাখ্যাত হবে।

## 4. এখন TypeScript ও Build পরীক্ষা

টার্মিনালে চালাও:

```bash
npx tsc --noEmit
```

তারপর:

```bash
npm run build
```

দুটোতেই error না থাকলে পরবর্তী ধাপে Postman testing করব।

## 5. Execution-এর Postman Request

<badge color="success">Endpoint প্রস্তুত</badge>

<box border radius="lg" padding={3} gap={3}>
  **POST**

  `http://localhost:5000/api/rescue/6b255cc2dc70937acb8aae46/execute`

  **Body — JSON**

  ```json
  {
    "executedBy": "DISPATCHER-001"
  }
  ```

  <text color="secondary" size="xs">এটি তোমার আগের APPROVED Rescue Plan ID।</text>
</box>

এখনই request পাঠাবে না। আগে TypeScript এবং Build check সম্পন্ন করো।

**একটি গুরুত্বপূর্ণ বিষয়:** এই Execution workflow database allocation পরিবর্তন করে; বাস্তবে cargo transfer সম্পন্ন হয়েছে তা প্রমাণ করে না। সে জন্য পরবর্তীতে আলাদা transfer-confirmation workflow লাগবে।

প্রথমে দুইটি check-এর ফলাফল জানাও।

<!-- Original message ID: 9cc60773-e92a-46e6-bceb-5028781bf8da -->

### 28. User prompt / input — 2026-12-18 22:45:11 BDT

done

<!-- Original message ID: 8aef0436-ae64-4cbf-9672-9d0edc7e9cfb -->

### 29. ChatGPT response — 2026-12-18 22:45:13 BDT

চমৎকার! তাহলে এখন Execution-এর আগে database state যাচাই করব।

## Step 4.9 — Pre-execution verification

**এখনো Execute request পাঠাবে না।** প্রথমে নিশ্চিত হতে হবে আগের APPROVED Rescue Plan এবং truck capacity ঠিক আছে।

Postman-এ নিচের GET request পাঠাও।

**1. Rescue Plan**

```http
GET http://localhost:5000/api/rescue/6b255cc2dc70937acb8aae46
```

যাচাই করবে:
- status = `APPROVED`
- requiredPallets = 5
- allocatedPallets = 5
- unallocatedPallets = 0

**2. Emergency**

```http
GET http://localhost:5000/api/emergencies/6b2550578ddd9e4600512223
```

যাচাই করবে:
- status এখনো `REPORTED` অথবা `ACTION_REQUIRED`
- affected truck = `TRK-AUDIT-001`

**3. Shipment**

তোমার Shipment GET endpoint দিয়ে এই ID যাচাই করো:

```text
6b25320736f7057035794fcc
```

যাচাই করবে:
- status = `DISRUPTED`
- allocation মোট 5 pallets।

**4. Trucks**

দুইটি truck-এর capacity যাচাই করো:

| Truck | ID |
|---|---|
| Affected | `6b2534d536f7057035794fd2` |
| Replacement | `6b255c64dc70937acb8aae45` |

সব response আমাকে পাঠাও। তারপর Execution API চালিয়ে capacity, allocation এবং audit log—সবকিছু যাচাই করব।

<!-- Original message ID: 58fe3f61-7dde-4f3e-af40-1be59112b2e3 -->

### 30. User prompt / input — 2026-12-18 22:48:50 BDT

{
    "success": true,
    "message": "Emergency retrieved successfully",
    "data": {
        "_id": "6b2550578ddd9e4600512223",
        "shipmentId": {
            "_id": "6b25320736f7057035794fcc",
            "shipmentNumber": "SHP-AUDIT-001",
            "customerName": "Audit Test Customer",
            "priority": "HIGH",
            "status": "DISRUPTED"
        },
        "affectedTrucks": [
            {
                "truckId": {
                    "currentLocation": {
                        "hubId": "DHAKA"
                    },
                    "_id": "6b2534d536f7057035794fd2",
                    "truckNumber": "TRK-AUDIT-001",
                    "status": "AVAILABLE"
                },
                "truckNumber": "TRK-AUDIT-001",
                "palletCount": 5
            }
        ],
        "reason": "TRUCK_BREAKDOWN",
        "severity": "HIGH",
        "status": "ACTION_REQUIRED",
        "description": "Truck experienced a mechanical breakdown during cargo transportation.",
        "reportedBy": "DISPATCHER",
        "resolvedAt": null,
        "resolutionNotes": "Cargo allocation reassigned through rescue plan 6b255cc2dc70937acb8aae46. Physical cargo transfer confirmation is pending.",
        "createdAt": "2026-12-18T15:25:11.432Z",
        "updatedAt": "2026-12-18T16:47:06.625Z"
    }
}

<!-- Original message ID: 2a834f62-5adf-420b-ba4a-26b8f622e241 -->

### 31. ChatGPT response — 2026-12-18 22:48:50 BDT

ভালো! Emergency response অনুযায়ী গুরুত্বপূর্ণ বিষয়গুলো ঠিক আছে।

<badge color="success">Verified</badge> **Emergency status:** `ACTION_REQUIRED`

যাচাই করা তথ্য:

- Shipment: `SHP-AUDIT-001`
- Shipment status: `DISRUPTED`
- Affected truck: `TRK-AUDIT-001`
- Affected pallets: `5`
- Emergency status: `ACTION_REQUIRED`
- `resolvedAt`: `null`
- Physical cargo transfer: Pending

এটি সঠিক আচরণ—শুধু database allocation পরিবর্তন হলেই physical cargo transfer সম্পন্ন হয়েছে বলা যাবে না।

### পরবর্তী কাজ

এখনো দুটি response দরকার:

1. **Rescue Plan GET response** — status `APPROVED` কি না।
2. **দুইটি Truck-এর GET response** — বর্তমান capacity যাচাই।

এই দুটি পাঠাও। তারপর নিরাপদে Execution API পরীক্ষা করব।

<!-- Original message ID: 73814308-d62a-4b67-958e-b2845670dc4d -->

---

## Conversation 16: Greeting in Bengali (15)

- **Conversation ID:** `6b256596-b9a4-83e8-a487-d9bdd3508520`
- **Started:** 2026-12-18 22:55:51 BDT
- **Last included message:** 2026-12-19 11:29:49 BDT
- **Visible messages included:** 21

### 1. ChatGPT response — 2026-12-18 22:48:50 BDT

ভালো! Emergency response অনুযায়ী গুরুত্বপূর্ণ বিষয়গুলো ঠিক আছে।

<badge color="success">Verified</badge> **Emergency status:** `ACTION_REQUIRED`

যাচাই করা তথ্য:

- Shipment: `SHP-AUDIT-001`
- Shipment status: `DISRUPTED`
- Affected truck: `TRK-AUDIT-001`
- Affected pallets: `5`
- Emergency status: `ACTION_REQUIRED`
- `resolvedAt`: `null`
- Physical cargo transfer: Pending

এটি সঠিক আচরণ—শুধু database allocation পরিবর্তন হলেই physical cargo transfer সম্পন্ন হয়েছে বলা যাবে না।

### পরবর্তী কাজ

এখনো দুটি response দরকার:

1. **Rescue Plan GET response** — status `APPROVED` কি না।
2. **দুইটি Truck-এর GET response** — বর্তমান capacity যাচাই।

এই দুটি পাঠাও। তারপর নিরাপদে Execution API পরীক্ষা করব।

<!-- Original message ID: 73814308-d62a-4b67-958e-b2845670dc4d -->

### 2. User prompt / input — 2026-12-18 22:56:01 BDT

{
    "success": true,
    "message": "Rescue plans retrieved successfully",
    "data": [
        {
            "_id": "6b255cc2dc70937acb8aae46",
            "emergencyId": {
                "_id": "6b2550578ddd9e4600512223",
                "reason": "TRUCK_BREAKDOWN",
                "severity": "HIGH",
                "status": "ACTION_REQUIRED",
                "description": "Truck experienced a mechanical breakdown during cargo transportation."
            },
            "shipmentId": {
                "_id": "6b25320736f7057035794fcc",
                "shipmentNumber": "SHP-AUDIT-001",
                "customerName": "Audit Test Customer",
                "priority": "HIGH",
                "status": "DISRUPTED"
            },
            "status": "EXECUTED",
            "affectedTrucks": [
                {
                    "truckId": "6b2534d536f7057035794fd2",
                    "truckNumber": "TRK-AUDIT-001",
                    "palletCount": 5
                }
            ],
            "requiredPallets": 5,
            "allocatedPallets": 5,
            "unallocatedPallets": 0,
            "assignments": [
                {
                    "truckId": {
                        "currentLocation": {
                            "hubId": "DHAKA"
                        },
                        "_id": "6b255c64dc70937acb8aae45",
                        "truckNumber": "TRK-RESCUE-001",
                        "status": "AVAILABLE"
                    },
                    "truckNumber": "TRK-RESCUE-001",
                    "palletCount": 5,
                    "score": 100,
                    "compatibility": {
                        "temperatureCompatible": true,
                        "routeCompatible": true,
                        "capacityAvailable": 20
                    },
                    "reasons": [
                        "Truck temperature range supports cargo requirements",
                        "Current truck temperature is within cargo requirements",
                        "Truck route covers shipment origin and destination",
                        "Available capacity: 20 pallets",
                        "Current hub: DHAKA"
                    ]
                }
            ],
            "plannerVersion": "1.0.0",
            "generatedAt": "2026-12-18T16:18:10.496Z",
            "approvedBy": "DISPATCHER-001",
            "approvedAt": "2026-12-18T16:25:41.111Z",
            "rejectedBy": null,
            "rejectedAt": null,
            "rejectionReason": null,
            "executedAt": "2026-12-18T16:47:05.960Z",
            "executionNotes": "Allocation reassignments executed by DISPATCHER-001. Physical cargo transfer confirmation is pending.",
            "createdAt": "2026-12-18T16:18:10.521Z",
            "updatedAt": "2026-12-18T16:47:05.976Z",
            "__v": 0
        },
        {
            "_id": "6b255a23dc70937acb8aae44",
            "emergencyId": {
                "_id": "6b2550578ddd9e4600512223",
                "reason": "TRUCK_BREAKDOWN",
                "severity": "HIGH",
                "status": "ACTION_REQUIRED",
                "description": "Truck experienced a mechanical breakdown during cargo transportation."
            },
            "shipmentId": {
                "_id": "6b25320736f7057035794fcc",
                "shipmentNumber": "SHP-AUDIT-001",
                "customerName": "Audit Test Customer",
                "priority": "HIGH",
                "status": "DISRUPTED"
            },
            "status": "FAILED",
            "affectedTrucks": [
                {
                    "truckId": "6b2534d536f7057035794fd2",
                    "truckNumber": "TRK-AUDIT-001",
                    "palletCount": 5
                }
            ],
            "requiredPallets": 5,
            "allocatedPallets": 0,
            "unallocatedPallets": 5,
            "assignments": [],
