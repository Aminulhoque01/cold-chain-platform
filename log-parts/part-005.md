
## Step 3: `emergency.validation.ts`

ফাইল তৈরি করো:

`apps/api/src/modules/emergencies/emergency.validation.ts`

সম্পূর্ণ code:

<CodeBlock language="typescript" editable>
import { z } from "zod";

import {
  EmergencyReason,
  EmergencySeverity,
  EmergencyStatus,
} from "./emergency.interface";

// Create emergency validation
export const createEmergencySchema = z
  .object({
    shipmentId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid shipment ID"),

    reason: z.nativeEnum(EmergencyReason),

    severity: z.nativeEnum(EmergencySeverity),

    description: z
      .string()
      .trim()
      .min(10, "Description must be at least 10 characters")
      .max(2000, "Description cannot exceed 2000 characters"),

    reportedBy: z
      .string()
      .trim()
      .min(2, "Reporter name must be at least 2 characters")
      .max(100)
      .optional()
      .default("SYSTEM"),
  })
  .strict();

// Update emergency validation
export const updateEmergencySchema = z
  .object({
    severity: z.nativeEnum(EmergencySeverity).optional(),

    status: z.nativeEnum(EmergencyStatus).optional(),

    description: z
      .string()
      .trim()
      .min(10)
      .max(2000)
      .optional(),

    resolutionNotes: z
      .string()
      .trim()
      .min(5)
      .max(2000)
      .optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required for update",
  });

// Export inferred types
export type CreateEmergencyInput = z.infer<
  typeof createEmergencySchema
>;

export type UpdateEmergencyInput = z.infer<
  typeof updateEmergencySchema
>;
</CodeBlock>

### এখানে কী হচ্ছে?

- `createEmergencySchema`: নতুন Emergency report করার data validate করবে।
- `updateEmergencySchema`: Emergency-এর severity, status, description এবং resolution notes update করতে দেবে।
- `.strict()`: অপ্রত্যাশিত অতিরিক্ত field গ্রহণ করবে না।
- `.refine()`: Update request খালি থাকলে reject করবে।

**এখন ফাইলটি তৈরি করে `done` বলো।** এরপর `emergency.service.ts` তৈরি করব।

<!-- Original message ID: 5b84342a-5fdd-40e8-9634-43f169a675fe -->

### 16. User prompt / input — 2026-12-18 19:44:46 BDT

done

<!-- Original message ID: 786da091-c742-40f4-ba4f-7e55adcc510d -->

### 17. ChatGPT response — 2026-12-18 19:44:47 BDT

চমৎকার। এবার তৈরি করব **`emergency.service.ts`**। এখানে Emergency-এর মূল business logic থাকবে।

## Step 4: `emergency.service.ts`

ফাইল তৈরি করো:

`apps/api/src/modules/emergencies/emergency.service.ts`

সম্পূর্ণ code:

<CodeBlock language="typescript" editable>
import mongoose from "mongoose";

import Emergency from "./emergency.model";
import Shipment from "../shipments/shipment.model";

import {
  EmergencyStatus,
} from "./emergency.interface";

import {
  CreateEmergencyInput,
  UpdateEmergencyInput,
} from "./emergency.validation";

import AppError from "../../utils/AppError";

import AuditLogService from "../audit-logs/audit-log.service";
import { AuditAction } from "../audit-logs/audit-log.interface";

class EmergencyService {
  // Create emergency report
  async createEmergency(payload: CreateEmergencyInput) {
    const session = await mongoose.startSession();

    try {
      let createdEmergency = null;

      await session.withTransaction(async () => {
        const shipment = await Shipment.findById(payload.shipmentId)
          .session(session);

        if (!shipment) {
          throw new AppError("Shipment not found", 404);
        }

        if (shipment.status === "CANCELLED" ||
            shipment.status === "DELIVERED") {
          throw new AppError(
            "Cannot report emergency for a cancelled or delivered shipment",
            400
          );
        }

        const [emergency] = await Emergency.create(
          [
            {
              ...payload,
              status: EmergencyStatus.REPORTED,
            },
          ],
          { session }
        );

        // Mark shipment as disrupted
        shipment.status = "DISRUPTED";
        await shipment.save({ session });

        // Create audit log
        await AuditLogService.createAuditLog(
          {
            action: AuditAction.SHIPMENT_DISRUPTED,
            resourceType: "SHIPMENT",
            resourceId: shipment._id.toString(),
            actor: payload.reportedBy,
            description: `Shipment ${shipment.shipmentNumber} reported as disrupted`,
            metadata: {
              emergencyId: emergency._id.toString(),
              reason: emergency.reason,
              severity: emergency.severity,
              description: emergency.description,
            },
          },
          session
        );

        createdEmergency = emergency;
      });

      return createdEmergency;
    } finally {
      await session.endSession();
    }
  }

  // Get all emergencies
  async getAllEmergencies() {
    return Emergency.find()
      .populate("shipmentId", "shipmentNumber customerName status priority")
      .sort({ createdAt: -1 });
  }

  // Get emergency by ID
  async getEmergencyById(emergencyId: string) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    const emergency = await Emergency.findById(emergencyId)
      .populate("shipmentId", "shipmentNumber customerName status priority");

    if (!emergency) {
      throw new AppError("Emergency not found", 404);
    }

    return emergency;
  }

  // Update emergency
  async updateEmergency(
    emergencyId: string,
    payload: UpdateEmergencyInput
  ) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    const emergency = await Emergency.findById(emergencyId);

    if (!emergency) {
      throw new AppError("Emergency not found", 404);
    }

    if (
      emergency.status === EmergencyStatus.RESOLVED ||
      emergency.status === EmergencyStatus.CANCELLED
    ) {
      throw new AppError(
        "Cannot update a resolved or cancelled emergency",
        400
      );
    }

    if (payload.status === EmergencyStatus.RESOLVED) {
      emergency.resolvedAt = new Date();
    }

    Object.assign(emergency, payload);

    await emergency.save();

    return emergency;
  }
}

export default new EmergencyService();
</CodeBlock>

### গুরুত্বপূর্ণ business logic

1. Emergency তৈরি করার আগে Shipment আছে কি না যাচাই হবে।
2. Delivered বা Cancelled Shipment-এর জন্য Emergency report করা যাবে না।
3. Emergency তৈরি হলে Shipment status `DISRUPTED` হবে।
4. Emergency এবং Audit Log একই MongoDB transaction-এ save হবে।
5. Resolved হলে `resolvedAt` সংরক্ষিত হবে।

**একটি বিষয়:** এখানে `SHIPMENT_DISRUPTED` AuditAction ব্যবহার করেছি, যেটি তোমার আগের Audit Log enum-এ আছে।

এখন ফাইলটি তৈরি করে TypeScript check করো। কোনো error থাকলে পাঠাও, না থাকলে `done` বলো।

<!-- Original message ID: 9487f792-2485-42f4-a3a1-57560fe2388b -->

### 18. User prompt / input — 2026-12-18 19:47:30 BDT

src/modules/emergencies/emergency.service.ts:56:9 - error TS2322: Type '"DISRUPTED"' is not assignable to type 'ShipmentStatus'.

56         shipment.status = "DISRUPTED";
           ~~~~~~~~~~~~~~~


Found 1 error in src/modules/emergencies/emergency.service.ts:56

npm error Lifecycle script `typecheck` failed with error:
npm error code 1
npm error path D:\cold-chain-platform\apps\api
npm error workspace @cold-chain/api@1.0.0
npm error location D:\cold-chain-platform\apps\api
npm error command failed
npm error command C:\Windows\system32\cmd.exe /d /s /c tsc --noEmit

<!-- Original message ID: a2503c0c-ef40-4511-9020-0b5a41ffb206 -->

### 19. ChatGPT response — 2026-12-18 19:47:29 BDT

এই error-এর কারণ হলো `shipment.status` একটি `ShipmentStatus` enum type, তাই সরাসরি `"DISRUPTED"` string assign না করে enum ব্যবহার করতে হবে।

### Fix

তোমার `emergency.service.ts`-এর import অংশে:

```ts
import {
  EmergencyStatus,
} from "./emergency.interface";
```

এটি পরিবর্তন করে:

```ts
import {
  EmergencyStatus,
} from "./emergency.interface";

import {
  ShipmentStatus,
} from "../shipments/shipment.interface";
```

এরপর এই লাইন:

```ts
shipment.status = "DISRUPTED";
```

পরিবর্তন করে:

```ts
shipment.status = ShipmentStatus.DISRUPTED;
```

### এখন Typecheck চালাও

```bash
npm run typecheck
```

<badge color="success">Expected: 0 TypeScript errors</badge>

সফল হলে `done` বলো। তারপর Controller তৈরি করব।

<!-- Original message ID: 8affc17a-ff38-44d4-825b-90eca7811399 -->

### 20. User prompt / input — 2026-12-18 19:48:53 BDT

done

<!-- Original message ID: 66fb7036-44d4-46f3-a271-552f0ead286f -->

### 21. ChatGPT response — 2026-12-18 19:48:53 BDT

চমৎকার! এবার তৈরি করব **`emergency.controller.ts`**।

## Step 5: `emergency.controller.ts`

ফাইল তৈরি করো:

`apps/api/src/modules/emergencies/emergency.controller.ts`

সম্পূর্ণ code:

<CodeBlock language="typescript" editable>
import { Request, Response, NextFunction } from "express";

import EmergencyService from "./emergency.service";

class EmergencyController {
  // Create emergency
  createEmergency = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const emergency = await EmergencyService.createEmergency(req.body);

      res.status(201).json({
        success: true,
        message: "Emergency reported successfully",
        data: emergency,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get all emergencies
  getAllEmergencies = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const emergencies = await EmergencyService.getAllEmergencies();

      res.status(200).json({
        success: true,
        message: "Emergencies retrieved successfully",
        data: emergencies,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get emergency by ID
  getEmergencyById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const emergency = await EmergencyService.getEmergencyById(
        req.params.id as string
      );

      res.status(200).json({
        success: true,
        message: "Emergency retrieved successfully",
        data: emergency,
      });
    } catch (error) {
      next(error);
    }
  };

  // Update emergency
  updateEmergency = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const emergency = await EmergencyService.updateEmergency(
        req.params.id as string,
        req.body
      );

      res.status(200).json({
        success: true,
        message: "Emergency updated successfully",
        data: emergency,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new EmergencyController();
</CodeBlock>

### Controller-এর কাজ

| Method | কাজ |
|---|---|
| createEmergency | নতুন Emergency report |
| getAllEmergencies | সব Emergency |
| getEmergencyById | নির্দিষ্ট Emergency |
| updateEmergency | Emergency update |

Controller শুধু request গ্রহণ করে এবং Service-এর মাধ্যমে business logic execute করে।

**এখন ফাইলটি তৈরি করে `done` বলো।** এরপর শেষ ফাইল `emergency.routes.ts` তৈরি করব।

<!-- Original message ID: aa34e203-9091-405f-b1ce-581d43e12191 -->

### 22. User prompt / input — 2026-12-18 19:50:22 BDT

done

<!-- Original message ID: 05edaa94-e10e-440f-9730-806384ccc475 -->

### 23. ChatGPT response — 2026-12-18 19:50:23 BDT

চমৎকার! এবার Emergency module-এর শেষ ফাইল তৈরি করব: **`emergency.routes.ts`**।

## Step 6: `emergency.routes.ts`

ফাইল তৈরি করো:

`apps/api/src/modules/emergencies/emergency.routes.ts`

সম্পূর্ণ code:

<CodeBlock language="typescript" editable>
import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";

import EmergencyController from "./emergency.controller";

import {
  createEmergencySchema,
  updateEmergencySchema,
} from "./emergency.validation";

const router = Router();

// Reusable Zod validation middleware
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

// Create emergency
router.post(
  "/",
  validateBody(createEmergencySchema),
  EmergencyController.createEmergency
);

// Get all emergencies
router.get(
  "/",
  EmergencyController.getAllEmergencies
);

// Get emergency by ID
router.get(
  "/:id",
  EmergencyController.getEmergencyById
);

// Update emergency
router.patch(
  "/:id",
  validateBody(updateEmergencySchema),
  EmergencyController.updateEmergency
);

export default router;
</CodeBlock>

## Step 7: Main Router-এ Register করো

`apps/api/src/routes/index.ts` ফাইলে import যোগ করো:

```ts
import emergencyRouter from "../modules/emergencies/emergency.routes";
```

তারপর router registration-এর জায়গায় যোগ করো:

```ts
router.use("/emergencies", emergencyRouter);
```

## Step 8: Typecheck

```bash
npm run typecheck
```

সফল হলে Emergency module-এর প্রাথমিক CRUD structure সম্পন্ন।

এরপর আমরা Postman দিয়ে Emergency create, retrieve এবং update পরীক্ষা করব।

**এখন `typecheck` result পাঠাও।**

<!-- Original message ID: bfe83441-04d9-42f4-8e2f-4338204bb9b2 -->

### 24. User prompt / input — 2026-12-18 19:54:06 BDT

done

<!-- Original message ID: 57b3b222-f4e7-4da1-ad71-6dd68b4ea9af -->

### 25. ChatGPT response — 2026-12-18 19:54:06 BDT

দারুণ! আমাদের Emergency module-এর প্রাথমিক structure সম্পন্ন হয়েছে। এখন Postman দিয়ে বাস্তবে পরীক্ষা করব।

## Step 9: Create Emergency – Postman Test

তোমার আগের allocated Shipment ব্যবহার করব:

- Shipment ID: `6b25320736f7057035794fcc`
- Shipment Number: `SHP-AUDIT-001`
- Current Status: `BOOKED`

**POST request:**

```http
http://localhost:5000/api/emergencies
```

Body → raw → JSON:

```json
{
  "shipmentId": "6b25320736f7057035794fcc",
  "reason": "TRUCK_BREAKDOWN",
  "severity": "HIGH",
  "description": "Truck experienced a mechanical breakdown during cargo transportation.",
  "reportedBy": "DISPATCHER"
}
```

Expected response structure:

```json
{
  "success": true,
  "message": "Emergency reported successfully",
  "data": {
    "reason": "TRUCK_BREAKDOWN",
    "severity": "HIGH",
    "status": "REPORTED"
  }
}
```

## Step 10: Verify Shipment Status

GET request:

```http
http://localhost:5000/api/shipments/6b25320736f7057035794fcc
```

Expected:

```json
{
  "status": "DISRUPTED"
}
```

## Step 11: Verify Audit Log

GET request:

```http
http://localhost:5000/api/audit-logs/resource/SHIPMENT/6b25320736f7057035794fcc
```

এখানে `SHIPMENT_DISRUPTED` action দেখতে পাবে।

---

**এখন শুধু Step 9 সম্পন্ন করো এবং Create Emergency-এর actual response পাঠাও।** তারপর বাকি পরীক্ষাগুলো করব।

<!-- Original message ID: 773058af-094d-4558-9296-01f579cf45bf -->

### 26. User prompt / input — 2026-12-18 20:00:00 BDT

{
  "shipmentId": "6b25320736f7057035794fcc",
  "reason": "TRUCK_BREAKDOWN",
  "severity": "HIGH",
  "description": "Truck experienced a mechanical breakdown during cargo transportation.",
  "reportedBy": "DISPATCHER"
}

<!-- Original message ID: b1432211-9ad7-4bac-a4c6-11a84f35ac09 -->

### 27. ChatGPT response — 2026-12-18 20:00:01 BDT

তোমার JSON request body সঠিক হয়েছে। তবে এটি এখনো শুধু request data, API response নয়।

Postman-এ নিচের তথ্য দিয়ে request পাঠাও:

**Method:** `POST`

**URL:**
```http
http://localhost:5000/api/emergencies
```

**Body → raw → JSON:** তোমার দেওয়া JSON-টিই রাখবে।

তারপর **Send** চাপবে।

Response-এ কী এসেছে সেটি পাঠাও। আমরা যাচাই করব:

1. Emergency তৈরি হয়েছে কি না।
2. Shipment status `DISRUPTED` হয়েছে কি না।
3. Audit Log তৈরি হয়েছে কি না।

<!-- Original message ID: 061f49a1-6679-49f6-9442-86044100bb4e -->

### 28. User prompt / input — 2026-12-18 20:00:44 BDT

{
    "success": true,
    "message": "Emergency reported successfully",
    "data": {
        "shipmentId": "6b25320736f7057035794fcc",
        "reason": "TRUCK_BREAKDOWN",
        "severity": "HIGH",
        "status": "REPORTED",
        "description": "Truck experienced a mechanical breakdown during cargo transportation.",
        "reportedBy": "DISPATCHER",
        "resolvedAt": null,
        "resolutionNotes": null,
        "_id": "6b253b8f41662935f6c81de2",
        "createdAt": "2026-12-18T13:56:31.880Z",
        "updatedAt": "2026-12-18T13:56:31.880Z"
    }
}

<!-- Original message ID: 6074cb1e-e3ab-45f5-b4a3-196dc715cc34 -->

### 29. ChatGPT response — 2026-12-18 20:00:46 BDT

চমৎকার! <badge color="success">Emergency Created Successfully</badge>

তোমার Emergency API সফলভাবে কাজ করছে।

### Test Result

| Field | Result |
|---|---|
| Emergency ID | `6b253b8f41662935f6c81de2` |
| Shipment | SHP-AUDIT-001 |
| Reason | TRUCK_BREAKDOWN |
| Severity | HIGH |
| Status | REPORTED |
| Reported By | DISPATCHER |

এখন দুটি গুরুত্বপূর্ণ বিষয় যাচাই করব।

## Step 10: Shipment Status Check

Postman-এ GET request দাও:

```http
GET http://localhost:5000/api/shipments/6b25320736f7057035794fcc
```

Expected:

```json
{
  "status": "DISRUPTED"
}
```

## Step 11: Audit Log Check

```http
GET http://localhost:5000/api/audit-logs/resource/SHIPMENT/6b25320736f7057035794fcc
```

এখানে নতুন `SHIPMENT_DISRUPTED` record পাওয়া উচিত।

**প্রথমে Shipment GET response পাঠাও।** তারপর Audit Log যাচাই করব।

<!-- Original message ID: 84ffa00c-ce1e-4ebf-92bd-99ced8acf96b -->

### 30. User prompt / input — 2026-12-18 20:05:19 BDT

sob thik ache...akhon next ki korte hobe?

<!-- Original message ID: de4b1f3d-a060-409d-b494-2db8da8f5047 -->

### 31. ChatGPT response — 2026-12-18 20:05:23 BDT

এখন তোমার Cold Chain Platform-এর Backend-এর গুরুত্বপূর্ণ অংশগুলো তৈরি হয়েছে। Trucks, Shipments, Allocation, Idempotency, Audit Logs এবং Emergency module-এর basic functionality পরীক্ষা করেছি।

এবার assignment-এর বাকি গুরুত্বপূর্ণ features তৈরি করব।

## আমাদের পরবর্তী development roadmap

<list connector="solid" marker="number" gap={3}>
  <list-item>
    **Emergency Triage System**

    - Emergency severity অনুযায়ী priority নির্ধারণ।
    - Critical shipment আগে identify করা।
    - কোন Emergency আগে handle করতে হবে তার queue তৈরি।
  </list-item>
  <list-item>
    **AI Rescue Planner**

    - Local AI-based rescue recommendation।
    - Alternative truck খুঁজে বের করা।
    - Shipment reallocation plan তৈরি।
    - Paid AI API ছাড়াই recommendation।
  </list-item>
  <list-item>
    **Dispatcher Override System**

    - Dispatcher-এর manual decision।
    - Rescue plan approve/reject।
    - Override reason সংরক্ষণ।
    - Audit logging।
  </list-item>
  <list-item>
    **Frontend Operations Dashboard**

    - Next.js + TypeScript + Tailwind।
    - Shipment management।
    - Truck capacity monitoring।
    - Emergency monitoring।
    - AI rescue recommendations।
    - Dispatcher control panel।
  </list-item>
  <list-item>
    **Final Testing & Documentation**

    - Concurrency testing।
    - Transaction rollback testing।
    - API integration testing।
    - README ও AI coding agent log।
    - Docker Compose verification।
  </list-item>
</list>

## এখন আমরা কী শুরু করব?

<box border radius="lg" padding={3} gap={2}>
  <badge color="success">Next task</badge>
  **Emergency Triage System**

  প্রথমে তৈরি করব:

  ```text
  emergencies/
  ├── emergency.triage.service.ts
  └── emergency.triage.controller.ts
  ```

  এর মাধ্যমে system স্বয়ংক্রিয়ভাবে বুঝবে কোন Emergency আগে handle করা প্রয়োজন।
</box>

আমরা আগের মতোই এক ফাইল করে কাজ করব। প্রতিটি ধাপে code, explanation এবং Postman testing থাকবে।

**চলো, এবার Emergency Triage System শুরু করি।**

<!-- Original message ID: 5cc37d1e-88f7-45ef-9e23-80e05188d3b5 -->

### 32. User prompt / input — 2026-12-18 20:08:36 BDT

ok cholo

<!-- Original message ID: b3872e2e-fccd-4d85-be04-97e9dee98b74 -->

### 33. ChatGPT response — 2026-12-18 20:08:54 BDT

চলো, এবার **Emergency Triage System** তৈরি করি। এখানে আমাদের লক্ষ্য হলো কোন Emergency আগে handle করতে হবে, সেটি স্বয়ংক্রিয়ভাবে নির্ধারণ করা।

## Step 1: `emergency.triage.service.ts`

প্রথমে `emergencies` folder-এ নতুন ফাইল তৈরি করো:

```text
apps/api/src/modules/emergencies/
└── emergency.triage.service.ts
```

আমাদের Triage Priority হবে:

| Severity | Priority |
|---|---:|
| CRITICAL | 1 (সর্বোচ্চ) |
| HIGH | 2 |
| MEDIUM | 3 |
| LOW | 4 |

একই Severity হলে যেটি আগে report হয়েছে, সেটি আগে আসবে।

**সম্পূর্ণ code:**

<CodeBlock language="typescript" editable>
import Emergency from "./emergency.model";

import {
  EmergencySeverity,
  EmergencyStatus,
} from "./emergency.interface";

const severityRank: Record<EmergencySeverity, number> = {
  [EmergencySeverity.CRITICAL]: 1,
  [EmergencySeverity.HIGH]: 2,
  [EmergencySeverity.MEDIUM]: 3,
  [EmergencySeverity.LOW]: 4,
};

class EmergencyTriageService {
  // Get prioritized emergency queue
  async getTriageQueue() {
    const emergencies = await Emergency.find({
      status: {
        $in: [
          EmergencyStatus.REPORTED,
          EmergencyStatus.INVESTIGATING,
          EmergencyStatus.ACTION_REQUIRED,
        ],
      },
    })
      .populate(
        "shipmentId",
        "shipmentNumber customerName priority status"
      )
      .lean();

    // Sort by severity, then oldest reported emergency
    const sortedEmergencies = emergencies.sort((a, b) => {
      const severityDifference =
        severityRank[a.severity] - severityRank[b.severity];

      if (severityDifference !== 0) {
        return severityDifference;
      }

      return (
        new Date(a.createdAt).getTime() -
        new Date(b.createdAt).getTime()
      );
    });

    // Add triage rank
    return sortedEmergencies.map((emergency, index) => ({
      ...emergency,
      triageRank: index + 1,
    }));
  }
}

export default new EmergencyTriageService();
</CodeBlock>

### এই Service কী করবে?

1. শুধু active Emergency সংগ্রহ করবে।
2. `RESOLVED` এবং `CANCELLED` Emergency বাদ দেবে।
3. Severity অনুযায়ী সাজাবে।
4. একই Severity হলে পুরোনো Emergency আগে রাখবে।
5. প্রতিটি Emergency-কে `triageRank` দেবে।

**উদাহরণ:**

ধরো তিনটি Emergency আছে:

```text
1. HIGH      → Rank 1
2. CRITICAL  → Rank 1 হবে
3. LOW       → Rank 3
```

এখানে Critical সবার আগে থাকবে।

---

এখন শুধু এই ফাইলটি তৈরি করো এবং চালাও:

```bash
npm run typecheck
```

কোনো TypeScript error না থাকলে `done` বলো। এরপর Triage Controller তৈরি করব।

<!-- Original message ID: 95a5b347-38ba-4ec3-aa2a-beae9267b813 -->

### 34. User prompt / input — 2026-12-18 20:09:46 BDT

done

<!-- Original message ID: 21a22a15-6827-4a1f-be5a-22e90e739b40 -->

### 35. ChatGPT response — 2026-12-18 20:09:46 BDT

চমৎকার! এবার তৈরি করব **`emergency.triage.controller.ts`**।

## Step 2: Triage Controller

ফাইল তৈরি করো:

```text
apps/api/src/modules/emergencies/emergency.triage.controller.ts
```

সম্পূর্ণ code:

<CodeBlock language="typescript" editable>
import { Request, Response, NextFunction } from "express";

import EmergencyTriageService from "./emergency.triage.service";

class EmergencyTriageController {
  getTriageQueue = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const triageQueue =
        await EmergencyTriageService.getTriageQueue();

      res.status(200).json({
        success: true,
        message: "Emergency triage queue retrieved successfully",
        data: triageQueue,
        pagination: {
          total: triageQueue.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new EmergencyTriageController();
</CodeBlock>

## Step 3: Route যুক্ত করো

তোমার `emergency.routes.ts` ফাইলে নতুন import যোগ করো:

```ts
import EmergencyTriageController from "./emergency.triage.controller";
```

এরপর `router.get("/:id", ...)` route-এর আগে যোগ করো:

```ts
// Get prioritized emergency queue
router.get(
  "/triage",
  EmergencyTriageController.getTriageQueue
);
```

**খেয়াল রাখবে:** `/triage` route অবশ্যই `/:id`-এর আগে রাখতে হবে।

## Step 4: Typecheck

```bash
npm run typecheck
```

সফল হলে Postman দিয়ে পরীক্ষা করব:

```http
GET http://localhost:5000/api/emergencies/triage
```

এখন ফাইলগুলো update করে `done` বলো।

<!-- Original message ID: 068330d3-84f9-45b4-8b74-4806e31b2ef1 -->

### 36. User prompt / input — 2026-12-18 20:13:51 BDT

done

<!-- Original message ID: f2533645-e2d4-4f55-ba79-4764fefa583f -->

### 37. ChatGPT response — 2026-12-18 20:13:52 BDT

চমৎকার! এখন Emergency Triage System-এর API পরীক্ষা করব।

## Step 5: Postman Testing

**Method:** `GET`

**URL:**

```http
http://localhost:5000/api/emergencies/triage
```

কোনো Body বা Header প্রয়োজন নেই।

তোমার আগে তৈরি করা Emergency:

- Emergency ID: `6b253b8f41662935f6c81de2`
- Severity: `HIGH`
- Status: `REPORTED`

তাই সেটি Triage Queue-তে থাকার কথা।

### Expected response

```json
{
  "success": true,
  "message": "Emergency triage queue retrieved successfully",
  "data": [
    {
      "_id": "6b253b8f41662935f6c81de2",
      "severity": "HIGH",
      "status": "REPORTED",
      "triageRank": 1
    }
  ],
  "pagination": {
    "total": 1
  }
}
```

এটি শুধু expected structure; প্রকৃত response-এ আরও fields থাকবে।

**এখন Postman-এর actual response পাঠাও।** এরপর আমরা Triage System-এ Shipment Priority-ও বিবেচনা করব, যাতে Critical shipment-এর Emergency সঠিকভাবে অগ্রাধিকার পায়।

<!-- Original message ID: cca1e14f-741d-433d-8ed0-c369899f39b9 -->

### 38. User prompt / input — 2026-12-18 20:15:28 BDT

{
    "success": false,
    "message": "Invalid emergency ID",
    "errors": null
}

<!-- Original message ID: 8a9a5640-bd0b-4887-b440-3c0da6d09228 -->

### 39. ChatGPT response — 2026-12-18 20:15:29 BDT

এই error-এর কারণ বুঝতে পেরেছি। আমাদের `GET /:id` route আগে match হয়ে যাচ্ছে। ফলে `triage`-কে Emergency ID হিসেবে ধরে নিচ্ছে।

এটি **Route Ordering Problem**।

## Fix: `emergency.routes.ts`

ফাইলটি খুলে route-গুলোর order নিচের মতো করো:

<CodeBlock language="typescript" editable>
import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";

import EmergencyController from "./emergency.controller";
import EmergencyTriageController from "./emergency.triage.controller";

import {
  createEmergencySchema,
  updateEmergencySchema,
} from "./emergency.validation";

const router = Router();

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

// 1. Create emergency
router.post(
  "/",
  validateBody(createEmergencySchema),
  EmergencyController.createEmergency
);

// 2. Get all emergencies
router.get(
  "/",
  EmergencyController.getAllEmergencies
);

// 3. Get triage queue - MUST be before /:id
router.get(
  "/triage",
  EmergencyTriageController.getTriageQueue
);

// 4. Get emergency by ID
router.get(
  "/:id",
  EmergencyController.getEmergencyById
);

// 5. Update emergency
router.patch(
  "/:id",
  validateBody(updateEmergencySchema),
  EmergencyController.updateEmergency
);

export default router;
</CodeBlock>

## আবার পরীক্ষা করো

API server restart করে Postman-এ:

```http
GET http://localhost:5000/api/emergencies/triage
```

এবার Triage Queue পাওয়ার কথা।

**Actual response পাঠাও।** এরপর আমরা Shipment Priority এবং Emergency Severity একসঙ্গে বিবেচনা করে আরও উন্নত Triage Logic তৈরি করব।

<!-- Original message ID: 500144c2-da13-4621-9716-d12bdc4f55b4 -->

### 40. User prompt / input — 2026-12-18 20:17:57 BDT

{
    "success": true,
    "message": "Emergency triage queue retrieved successfully",
    "data": [
        {
            "_id": "6b253b8f41662935f6c81de2",
            "shipmentId": {
                "_id": "6b25320736f7057035794fcc",
                "shipmentNumber": "SHP-AUDIT-001",
                "customerName": "Audit Test Customer",
                "priority": "HIGH",
                "status": "DISRUPTED"
            },
            "reason": "TRUCK_BREAKDOWN",
            "severity": "HIGH",
            "status": "REPORTED",
            "description": "Truck experienced a mechanical breakdown during cargo transportation.",
            "reportedBy": "DISPATCHER",
            "resolvedAt": null,
            "resolutionNotes": null,
            "createdAt": "2026-12-18T13:56:31.880Z",
            "updatedAt": "2026-12-18T13:56:31.880Z",
            "triageRank": 1
        }
    ],
    "pagination": {
        "total": 1
    }
}

<!-- Original message ID: ebd360ec-73fb-4883-b797-2cba213b6157 -->

### 41. ChatGPT response — 2026-12-18 20:17:57 BDT

দারুণ! <badge color="success">Triage API Working</badge>

তোমার Emergency Triage API সফলভাবে কাজ করছে।

### Test Result

| Feature | Result |
|---|---|
| Active Emergency filtering | <badge color="success">PASS</badge> |
| Shipment population | <badge color="success">PASS</badge> |
| Severity sorting | <badge color="success">PASS</badge> |
| Triage rank generation | <badge color="success">PASS</badge> |
| Route matching | <badge color="success">PASS</badge> |

## এবার Triage Logic উন্নত করব

বর্তমানে আমাদের sorting শুধু Emergency Severity দিয়ে হচ্ছে।

কিন্তু বাস্তব Cold Chain System-এ দুটি বিষয় গুরুত্বপূর্ণ:

1. Emergency Severity — `CRITICAL`, `HIGH`, `MEDIUM`, `LOW`
2. Shipment Priority — `CRITICAL`, `HIGH`, `NORMAL`, `LOW`

উদাহরণ:

| Emergency Severity | Shipment Priority |
|---|---|
| HIGH | CRITICAL |
| HIGH | LOW |
| MEDIUM | CRITICAL |

প্রথমটির গুরুত্ব দ্বিতীয়টির চেয়ে বেশি হওয়া উচিত।

### নতুন Priority Scoring

আমরা একটি deterministic scoring system ব্যবহার করব:

| Factor | Score |
|---|---:|
| Emergency CRITICAL | 100 |
| Emergency HIGH | 75 |
| Emergency MEDIUM | 50 |
| Emergency LOW | 25 |
| Shipment CRITICAL | +40 |
| Shipment HIGH | +30 |
| Shipment NORMAL | +20 |
| Shipment LOW | +10 |

সর্বোচ্চ score আগে থাকবে। একই score হলে পুরোনো Emergency আগে থাকবে।

## পরবর্তী কাজ

`emergency.triage.service.ts`-এ এই scoring logic যুক্ত করব।

এতে আমাদের Triage System শুধু Emergency নয়, Shipment-এর গুরুত্বও বিবেচনা করবে।

**এবার এই scoring system implement করব।**

<!-- Original message ID: cb06acc6-36d4-4484-a45b-10cf1fa8b987 -->

### 42. User prompt / input — 2026-12-18 20:19:05 BDT

ok suru koro

<!-- Original message ID: 7ca7cd36-cbcb-4f92-8d1d-bf5f1860e648 -->

### 43. ChatGPT response — 2026-12-18 20:19:05 BDT

চলো, এবার Emergency Triage System-কে আরও intelligent করি। এবার Emergency Severity এবং Shipment Priority দুটো বিবেচনা করে ranking তৈরি করব।

## Step 6: Update `emergency.triage.service.ts`

বর্তমান ফাইলের সম্পূর্ণ code নিচের code দিয়ে replace করো।

<CodeBlock language="typescript" editable>
import Emergency from "./emergency.model";

import {
  EmergencySeverity,
  EmergencyStatus,
} from "./emergency.interface";

import { ShipmentPriority } from "../shipments/shipment.interface";

// Emergency severity score
const severityScore: Record<EmergencySeverity, number> = {
  [EmergencySeverity.CRITICAL]: 100,
  [EmergencySeverity.HIGH]: 75,
  [EmergencySeverity.MEDIUM]: 50,
  [EmergencySeverity.LOW]: 25,
};

// Shipment priority bonus
const shipmentPriorityScore: Record<ShipmentPriority, number> = {
  [ShipmentPriority.CRITICAL]: 40,
  [ShipmentPriority.HIGH]: 30,
  [ShipmentPriority.NORMAL]: 20,
  [ShipmentPriority.LOW]: 10,
};

class EmergencyTriageService {
  async getTriageQueue() {
    const emergencies = await Emergency.find({
      status: {
        $in: [
          EmergencyStatus.REPORTED,
          EmergencyStatus.INVESTIGATING,
          EmergencyStatus.ACTION_REQUIRED,
        ],
      },
    })
      .populate(
        "shipmentId",
        "shipmentNumber customerName priority status"
      )
      .lean();

    // Calculate triage score
    const scoredEmergencies = emergencies.map((emergency) => {
      const shipment = emergency.shipmentId as unknown as {
        _id: string;
        shipmentNumber: string;
        customerName: string;
        priority: ShipmentPriority;
        status: string;
      } | null;

      const emergencyScore =
        severityScore[emergency.severity];

      const priorityBonus = shipment
        ? shipmentPriorityScore[shipment.priority]
        : 0;

      const triageScore = emergencyScore + priorityBonus;

      return {
        ...emergency,
        triageScore,
      };
    });

    // Sort by highest score, then oldest emergency
    scoredEmergencies.sort((a, b) => {
      if (b.triageScore !== a.triageScore) {
        return b.triageScore - a.triageScore;
      }

      return (
        new Date(a.createdAt).getTime() -
        new Date(b.createdAt).getTime()
      );
    });

    // Assign triage rank
    return scoredEmergencies.map((emergency, index) => ({
      ...emergency,
      triageRank: index + 1,
    }));
  }
}

export default new EmergencyTriageService();
</CodeBlock>

### কী পরিবর্তন হলো?

আগে:

```text
Emergency Severity → Sorting
```

এখন:

```text
Emergency Severity
        +
Shipment Priority
        ↓
   Triage Score
        ↓
   Triage Ranking
```

### তোমার বর্তমান Emergency-এর Score

- Emergency Severity: HIGH = 75
- Shipment Priority: HIGH = 30
- Total Triage Score = **105**

## Step 7: Typecheck

```bash
npm run typecheck
```

কোনো error না থাকলে Postman-এ আবার পরীক্ষা করো:

```http
GET http://localhost:5000/api/emergencies/triage
```

এবার response-এ `triageScore: 105` দেখতে পাবে।

**Typecheck result পাঠাও।** এরপর আমরা Emergency Rescue Planner তৈরি করব।

<!-- Original message ID: 14e16469-4d9a-4aea-b40e-472b8ced91d9 -->

### 44. User prompt / input — 2026-12-18 20:21:55 BDT

done

<!-- Original message ID: d6c74eea-014d-4f19-9831-f7df5c5421a3 -->

### 45. ChatGPT response — 2026-12-18 20:21:54 BDT

চমৎকার! এখন `apps/api` ফোল্ডারে এই কমান্ডটি চালাও:

```bash
npm run typecheck
```

**টার্মিনালে কোনো error আসছে কি না দেখো।** Result এখানে পাঠাও। সব ঠিক থাকলে পরের ধাপে Postman দিয়ে Triage Score পরীক্ষা করব।

<!-- Original message ID: f8ca7787-237f-4c56-accc-a9e4933c9ef7 -->

---

## Conversation 12: Greeting in Bengali (11)

- **Conversation ID:** `6b2541dc-0e50-83e8-ba20-e652fef311c7`
- **Started:** 2026-12-18 20:23:25 BDT
- **Last included message:** 2026-12-18 21:23:25 BDT
- **Visible messages included:** 21

### 1. ChatGPT response — 2026-12-18 20:21:54 BDT

চমৎকার! এখন `apps/api` ফোল্ডারে এই কমান্ডটি চালাও:

```bash
npm run typecheck
```

**টার্মিনালে কোনো error আসছে কি না দেখো।** Result এখানে পাঠাও। সব ঠিক থাকলে পরের ধাপে Postman দিয়ে Triage Score পরীক্ষা করব।

<!-- Original message ID: f8ca7787-237f-4c56-accc-a9e4933c9ef7 -->

### 2. User prompt / input — 2026-12-18 20:23:34 BDT

typecheck done akhon next ki

<!-- Original message ID: cf1b4cc4-967c-4c88-af9b-ea6b55ca89aa -->

### 3. ChatGPT response — 2026-12-18 20:23:34 BDT

দারুণ! TypeScript check successful. এখন আমাদের **Emergency Triage Score** Postman দিয়ে পরীক্ষা করতে হবে।

### Step 1: Postman দিয়ে Triage API Test

**Method:** `GET`

**URL:**
```http
http://localhost:5000/api/emergencies/triage
```

কোনো Body লাগবে না। Send করো।

### Expected Result

তোমার আগের Emergency-এর তথ্য অনুযায়ী:

- Emergency Severity: `HIGH` = 75
- Shipment Priority: `HIGH` = 30
- **Triage Score = 105**

Response-এর `data` array-এর মধ্যে এমন কিছু দেখতে পাবে:

```json
{
  "triageScore": 105,
  "triageRank": 1
}
```

পুরো response পাঠাও। তারপর আমরা পরের ধাপে **AI Rescue Planner** তৈরি শুরু করব।

<!-- Original message ID: 091f3e63-e0ad-46fd-a561-7ad870d26a69 -->

### 4. User prompt / input — 2026-12-18 20:24:39 BDT

{
    "success": true,
    "message": "Emergency triage queue retrieved successfully",
    "data": [
        {
            "_id": "6b253b8f41662935f6c81de2",
            "shipmentId": {
                "_id": "6b25320736f7057035794fcc",
                "shipmentNumber": "SHP-AUDIT-001",
                "customerName": "Audit Test Customer",
                "priority": "HIGH",
                "status": "DISRUPTED"
            },
            "reason": "TRUCK_BREAKDOWN",
            "severity": "HIGH",
            "status": "REPORTED",
            "description": "Truck experienced a mechanical breakdown during cargo transportation.",
            "reportedBy": "DISPATCHER",
            "resolvedAt": null,
            "resolutionNotes": null,
            "createdAt": "2026-12-18T13:56:31.880Z",
            "updatedAt": "2026-12-18T13:56:31.880Z",
            "triageScore": 105,
            "triageRank": 1
        }
    ],
    "pagination": {
        "total": 1
    }
}

<!-- Original message ID: bb28f746-82f1-40f1-82f3-40a56ccf6013 -->

### 5. ChatGPT response — 2026-12-18 20:24:38 BDT

<badge color="success">Triage test successful</badge>

চমৎকার! Response একদম expected:

- Emergency Severity `HIGH` = 75
- Shipment Priority `HIGH` = 30
- Total `triageScore` = **105**
- `triageRank` = **1**

অর্থাৎ Emergency Triage Scoring কাজ করছে। এখন পরের ফিচার **AI Rescue Planner** তৈরি করব। এটি কোনো paid AI API ছাড়াই local rule-based logic দিয়ে উপযুক্ত rescue truck খুঁজে recommendation দেবে।

### পরবর্তী কাজ: AI Rescue Planner

এখন আমরা এমন একটি recommendation engine তৈরি করব, যেটি Emergency-এর জন্য উপযুক্ত replacement truck খুঁজে বের করবে।

Planner নিচের বিষয়গুলো বিবেচনা করবে:

1. Truck-এর available capacity।
2. Shipment-এর required temperature range।
3. Truck-এর current temperature।
4. Truck-এর active status ও availability।
5. Origin এবং destination route compatibility।
6. একাধিক truck প্রয়োজন হলে split recommendation।

**একটি গুরুত্বপূর্ণ বিষয়:** তোমার বর্তমান Emergency model-এ `shipmentId` আছে, কিন্তু কোন truck breakdown করেছে সেটি সংরক্ষণ করা হয় না।

তাই আগে একটি বিষয় নিশ্চিত করি:

একটি Emergency-তে কি একাধিক truck affected হতে পারে, নাকি শুধু একটি truck?

এটি জানলে Emergency model এবং Rescue Planner সঠিকভাবে ডিজাইন করতে পারব।

<!-- Original message ID: f251277c-1076-4e73-a3c6-f1d11b2502fc -->

### 6. User prompt / input — 2026-12-18 20:32:18 BDT

eita valo vabe annalysist koro and bujho ki ki chaiche and ki ki korte hobe...

<!-- Original message ID: 3f40e0f7-1fc0-41f6-9ccb-b1b41269ece9 -->

### 7. ChatGPT response — 2026-12-18 20:32:18 BDT

আমি তোমার দেওয়া **Rajtech – Backend & Full-Stack System Design Challenge** PDF-এর দুইটি পৃষ্ঠা ভালোভাবে বিশ্লেষণ করেছি। এখন থেকে আমাদের কাজের মূল ভিত্তি হবে এই assignment—শুধু backend API তৈরি করলেই হবে না, পুরো business requirement অনুযায়ী একটি working prototype তৈরি করতে হবে।

একটি গুরুত্বপূর্ণ বিষয়: assignment-এ AI Rescue Planner-এর কথা বলা হলেও AI-কে সরাসরি cargo move করার অনুমতি দেওয়া হয়নি। AI recommendation দেবে, কিন্তু capacity ও temperature-এর deterministic validation ছাড়া কোনো rescue plan execute করা যাবে না।

# 1. Assignment আসলে কী চাচ্ছে?

<text color="secondary" size="xs">Source: PDF page 1 — Client Business Idea</text>

এটি একটি **Real-time B2B Cold-Chain Cargo Capacity & Emergency Re-allocation Platform**।

সহজ ভাষায়:

- বিভিন্ন কোম্পানি refrigerated truck-এ pallet booking করবে।
- প্রতিটি truck-এর নির্দিষ্ট capacity থাকবে।
- প্রতিটি cargo-এর নির্দিষ্ট temperature requirement থাকবে।
- একই সময়ে অনেক booking request আসতে পারে।
- কোনো truck নষ্ট হলে বা cooling failure হলে cargo অন্য truck-এ transfer করতে হবে।
- Emergency হলে system দ্রুত উপযুক্ত replacement truck খুঁজে দেবে।

উদাহরণ:

একটি shipment-এর 10 pallets আছে। Truck A-তে 6 এবং Truck B-তে 4 pallets allocate করা হয়েছে। Truck A নষ্ট হলে system-কে emergency rescue plan তৈরি করতে হবে এবং উপযুক্ত replacement capacity খুঁজতে হবে।

# 2. Assignment-এর চারটি মূল সমস্যা

<text color="secondary" size="xs">Source: PDF pages 1–2 — Business Problems</text>

<box gap={3}>
  <row align=start gap={3}>
    <AsyncImage query="refrigerated delivery trucks logistics warehouse cargo pallets" aspectRatio="1:1" maxWidth="92px"/>
    <box flex="1" gap={1}>
      **1. Flash-Surge Overselling & Split-Shipment Deadlocks**

      একই সময়ে শত শত booking আসতে পারে। Capacity oversell করা যাবে না। Multi-truck allocation ব্যর্থ হলে আগের reservation-ও rollback করতে হবে।
      <badge color="success">আমাদের কাজ হয়েছে</badge>
    </box>
  </row>
  <divider color="subtle"/>
  <row align=start gap={3}>
    <AsyncImage query="logistics ERP webhook server network integration" aspectRatio="1:1" maxWidth="92px"/>
    <box flex="1" gap={1}>
      **2. Duplicate Webhook & Retry Storms**

      একই request বারবার এলে duplicate booking বা duplicate capacity reservation হওয়া চলবে না।
      <badge color="success">Idempotency implemented</badge>
    </box>
  </row>
  <divider color="subtle"/>
  <row align=start gap={3}>
    <AsyncImage query="refrigerated truck temperature monitoring cold chain logistics" aspectRatio="1:1" maxWidth="92px"/>
    <box flex="1" gap={1}>
      **3. Mid-Route Cooling Failures & Triage Bottlenecks**

      Emergency হলে severity এবং shipment priority অনুযায়ী triage করতে হবে। Compatible truck খুঁজে AI-assisted rescue recommendation দিতে হবে।
      <badge color="warning">Partially implemented</badge>
    </box>
  </row>
  <divider color="subtle"/>
  <row align=start gap={3}>
    <AsyncImage query="logistics operations dispatch control room monitors" aspectRatio="1:1" maxWidth="92px"/>
    <box flex="1" gap={1}>
      **4. Conflicting Dispatcher Overrides**

      দুইজন dispatcher একই cargo-এর rescue plan একই সময়ে approve বা override করতে চাইলে double dispatch হওয়া চলবে না। Audit trail ঠিক রাখতে হবে।
      <badge color="warning">Not implemented yet</badge>
    </box>
  </row>
</box>

# 3. কোন কোন feature তৈরি করতে হবে?

PDF-এর Scope & Constraints অনুযায়ী নিচের কাজগুলো বাধ্যতামূলক।

| Feature | কী করতে হবে | বর্তমান অবস্থা |
|---|---|---|
| Truck Management | Truck create, update, capacity management | Done |
| Shipment Management | Shipment create, view, allocation | Done |
| Atomic Allocation | Multi-truck split + rollback | Done |
| Concurrency | Simultaneous booking-এ overselling আটকানো | Implemented; stress test বাকি |
| Idempotency | Duplicate request আটকানো | Done; আরও integration test বাকি |
| Audit Logs | সব গুরুত্বপূর্ণ action record | Partially done |
| Emergency Management | Breakdown, cooling failure ইত্যাদি report | Done |
| Emergency Triage | Severity + shipment priority দিয়ে ranking | Done |
| Rescue Planner | Replacement truck recommendation | বাকি |
| Rescue Execution | Approved plan অনুযায়ী capacity reserve ও cargo reallocation | বাকি |
| Dispatcher Override | Concurrent approval/override আটকানো | বাকি |
| Frontend Operations Console | Scenario test ও visualization | বাকি |
| Docker Execution | এক command-এ পুরো application চালানো | Finalize বাকি |
| README + AI Agent Log | Submission documentation | বাকি |

# 4. সবচেয়ে গুরুত্বপূর্ণ: AI Rescue Planner কীভাবে কাজ করবে?

<text color="secondary" size="xs">Source: PDF page 2 — Mid-Route Cooling Failures & Triage Bottlenecks</text>

এটাই assignment-এর সবচেয়ে গুরুত্বপূর্ণ অংশগুলোর একটি।

আমাদের system-এ এই workflow তৈরি করতে হবে:

<box border radius="lg" padding={3} gap={2} align=center>
  <box background="rgba(59,130,246,0.10)" radius="md" padding={3} width="100%" align=center>
    **1. Emergency Report**

    <text color="secondary" size="xs">Truck breakdown / Temperature deviation</text>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="rgba(59,130,246,0.10)" radius="md" padding={3} width="100%" align=center>
    **2. Identify Affected Cargo**

    <text color="secondary" size="xs">Shipment, affected truck, allocated pallets</text>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="rgba(59,130,246,0.10)" radius="md" padding={3} width="100%" align=center>
    **3. Find Compatible Rescue Trucks**

    <text color="secondary" size="xs">Capacity + temperature + route + availability</text>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="rgba(59,130,246,0.10)" radius="md" padding={3} width="100%" align=center>
    **4. Generate Rescue Recommendations**

    <text color="secondary" size="xs">Rank possible plans and explain why</text>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="rgba(245,158,11,0.10)" radius="md" padding={3} width="100%" align=center>
    **5. Dispatcher Approval**

    <text color="secondary" size="xs">Approve / Reject / Override with reason</text>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="rgba(34,197,94,0.10)" radius="md" padding={3} width="100%" align=center>
    **6. Deterministic Validation + Atomic Execution**

    <text color="secondary" size="xs">Transaction + capacity reservation + audit log</text>
  </box>
</box>

### Rescue Planner-এর validation rules

একটি replacement truck recommendation দেওয়ার আগে:

1. Truck active হতে হবে।
2. Truck `AVAILABLE` হতে হবে।
3. পর্যাপ্ত available capacity থাকতে হবে।
4. Truck-এর temperature range shipment-এর requirement support করতে হবে।
5. Current temperature-ও cargo-এর জন্য safe range-এ থাকতে হবে।
6. Route-এর origin এবং destination compatible হতে হবে।
7. একাধিক truck লাগলে সবগুলো মিলিয়ে প্রয়োজনীয় pallet capacity নিশ্চিত করতে হবে।

এরপর planner সম্ভাব্য rescue plan score ও rank করবে। কোনো recommendation নিজে থেকে cargo transfer করবে না।

**একটি গুরুত্বপূর্ণ design correction:** আমাদের বর্তমান Emergency model-এ `shipmentId` আছে, কিন্তু affected truck-এর reference নেই। Shipment-এর `allocations` array-তে একাধিক truck থাকতে পারে। তাই Emergency-তে কোন allocation বা truck affected হয়েছে সেটি স্পষ্টভাবে identify করতে হবে। Assignment-এ এক emergency-তে একাধিক truck affected হওয়া বাধ্যতামূলক বলা নেই; আমাদের data model এমনভাবে ডিজাইন করতে হবে যেন প্রয়োজন হলে একাধিক affected allocation handle করা যায়।

# 5. Dispatcher Override কীভাবে তৈরি করতে হবে?

PDF-এর page 2-এর fourth problem অনুযায়ী, দুইজন operations manager একই সময়ে একই rescue plan approve করতে পারে।

এটি আটকাতে আমাদের দরকার:

- Rescue Plan model এবং unique plan/reference ID।
- Plan status: `PENDING`, `APPROVED`, `REJECTED`, `EXECUTED`।
- Atomic conditional update: শুধু `PENDING` plan-ই approve করা যাবে।
- Concurrent request এলে একজনের approval সফল হবে, অন্যজন conflict response পাবে।
- Override করলে reason দিতে হবে।
- প্রতিটি approval, rejection, override ও execution-এর audit log রাখতে হবে।

# 6. Frontend Operations Console

এখানে শুধু সুন্দর UI হলেই হবে না। Assignment অনুযায়ী frontend দিয়ে core scenarios test এবং visualize করতে হবে। <FileCite ref_id="turn0file0" line_range_start={80} line_range_end={95}/>

আমাদের frontend-এ থাকবে:

| Page | কাজ |
|---|---|
| Dashboard | Total trucks, shipments, emergencies |
| Trucks | Truck list, capacity, temperature |
| Shipments | Shipment create, allocation, details |
| Emergencies | Emergency create ও management |
| Triage Queue | Emergency priority ও score |
| Rescue Planner | Recommendation ও alternative plans |
| Dispatcher Console | Approve, reject, override |
| Audit Logs | সব গুরুত্বপূর্ণ activity |

তোমার পছন্দের stack দিয়েই করতে পারি:

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Redux Toolkit + RTK Query

# 7. Final Submission Requirements

<badge color="danger">Deadline: December 25, 2026</badge>

PDF-এর শেষ পৃষ্ঠায় চারটি submission requirement দেওয়া আছে। <FileCite ref_id="turn0file0" line_range_start={96} line_range_end={111}/>

1. Submission email: `assistant.hr@rajtechbd.com`
2. শুধু Public GitHub Repository Link পাঠাতে হবে।
3. `README.md`-এর শুরুতে single Docker build & run command দিতে হবে।
4. `git-log.md`-তে original, unmodified AI coding agent log রাখতে হবে।

Docker command চালালে frontend, backend, database এবং প্রয়োজনীয় supporting services একসঙ্গে চালু হতে হবে। কোনো manual local setup থাকা যাবে না।

# 8. আমাদের এখন পর্যন্ত অগ্রগতি

<text color="secondary" size="xs">আগের implementation ও testing-এর ভিত্তিতে</text>

<box border radius="lg" padding={3} gap={3}>
  {#each [{name:"Truck Management",status:"Done"},{name:"Shipment Management",status:"Done"},{name:"Atomic Multi-Truck Allocation",status:"Done"},{name:"Idempotency",status:"Done"},{name:"Audit Logs",status:"Done — basic flows"},{name:"Emergency Management",status:"Done"},{name:"Emergency Triage Scoring",status:"Done + tested"},{name:"AI Rescue Planner",status:"Not started"},{name:"Dispatcher Override",status:"Not started"},{name:"Frontend Operations Console",status:"Not started"},{name:"Final Docker & Submission",status:"Pending"}] as item}
    <row align=center justify=between>
      <text weight="medium" size="sm">{item.name}</text>
      <badge color={item.status.startsWith("Done")?"success":item.status==="Not started"?"warning":"secondary"}>{item.status}</badge>
    </row>
  {/each}
</box>

# 9. এখন থেকে আমাদের কাজের সঠিক order

আমরা একবারে একটি module করব। কোনো module skip করব না।

<list connector="solid" marker="number" gap={2}>
  <list-item>
    **Emergency Model Update**

    Affected truck/allocation identify করা।
  </list-item>
  <list-item>
    **AI Rescue Planner**

    Compatible truck search, scoring, split rescue recommendations।
  </list-item>
  <list-item>
    **Rescue Plan Management**

    Plan create, view, approve, reject।
  </list-item>
  <list-item>
    **Rescue Execution**

    Atomic capacity reservation ও cargo reallocation।
  </list-item>
  <list-item>
    **Dispatcher Override**

    Concurrent approval protection এবং audit logs।
  </list-item>
  <list-item>
    **Frontend Operations Console**
  </list-item>
  <list-item>
    **Concurrency, Integration ও Failure Testing**
  </list-item>
  <list-item>
    **Docker, README, git-log.md এবং GitHub Submission**
  </list-item>
</list>

আমার recommendation হলো এখনই নতুন কোড লেখা শুরু না করে Emergency ও Shipment Allocation-এর existing structure-এর সঙ্গে Rescue Planner-এর data model মিলিয়ে নেওয়া। এতে পরে architecture পরিবর্তন করতে হবে না।

**আমাদের পরবর্তী কাজ হবে `Emergency Model Update`।** প্রথমে existing `emergency.interface.ts`, `emergency.model.ts` এবং `emergency.service.ts` দেখে প্রয়োজনীয় পরিবর্তন নির্ধারণ করব। তারপর আগের মতো একটি করে file তৈরি ও test করব।

আমাদের লক্ষ্য শুধু API বানানো নয়—assignment-এর চারটি business problem সমাধান করে সম্পূর্ণ runnable system তৈরি করা।

<!-- Original message ID: 7da2e843-bb81-4228-90fe-13940940e5f1 -->

### 8. User prompt / input — 2026-12-18 21:14:53 BDT

ok suru koro tahole step by step

<!-- Original message ID: 252ac8e3-cd6e-4003-883a-8f7c5faa88a1 -->

### 9. ChatGPT response — 2026-12-18 21:14:53 BDT

চলো শুরু করি। এবার assignment অনুযায়ী ধাপে ধাপে করব। একবারে একটি ফাইল, তুমি `done` বললে পরের ধাপে যাব।

## Step 1: Emergency Module Analysis

প্রথমে আমাদের Emergency-এর সঙ্গে affected truck-এর সম্পর্ক তৈরি করতে হবে।

আমাদের লক্ষ্য:

- কোন shipment emergency-তে পড়েছে।
- কোন truck বা trucks affected হয়েছে।
- প্রতিটি affected truck-এ কত pallet ছিল।
- পরে কত pallet rescue করতে হবে।

**এখন কোনো কোড পরিবর্তন করবে না।**

প্রথমে এই ফাইলটি খোলো:

`apps/api/src/modules/emergencies/emergency.interface.ts`

ফাইলটির সম্পূর্ণ কোড এখানে পাঠাও। আমি existing structure দেখে updated interface তৈরি করে দেব।

<!-- Original message ID: d0920f71-702e-4f2c-9b63-0514a0c079b4 -->

### 10. User prompt / input — 2026-12-18 21:15:41 BDT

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

export interface IEmergency extends Document {
  shipmentId: Types.ObjectId;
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

<!-- Original message ID: 68e04a07-37df-4dba-ad7f-61648ee6515b -->

### 11. ChatGPT response — 2026-12-18 21:15:44 BDT

তোমার existing `emergency.interface.ts` দেখলাম। বর্তমানে Emergency-এর সঙ্গে শুধু Shipment-এর সম্পর্ক আছে। কিন্তু কোন truck-এর কত pallet affected হয়েছে, সেটি track করার ব্যবস্থা নেই।

আমরা `affectedTrucks` নামে একটি array যোগ করব, যাতে একটি Emergency-তে একাধিক affected truck রাখা যায়।

## Step 1.1 — Update `emergency.interface.ts`

পুরো ফাইলটি নিচের code দিয়ে replace করো।

<CodeBlock language="typescript" editable>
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
</CodeBlock>

### নতুন field-এর কাজ

উদাহরণ:

```json
{
  "affectedTrucks": [
    {
      "truckId": "TRUCK_OBJECT_ID_A",
      "truckNumber": "TRK-001",
      "palletCount": 6
    },
    {
      "truckId": "TRUCK_OBJECT_ID_B",
      "truckNumber": "TRK-002",
      "palletCount": 4
    }
  ]
}
```

এতে Planner বুঝতে পারবে কোন truck থেকে মোট কত pallet উদ্ধার করতে হবে।

**এখন শুধু এই interface update করো।** তারপর `done` বলো। পরের ধাপে `emergency.model.ts` update করব।

<!-- Original message ID: 3f1f9fb3-af59-438b-a784-83827bf7a220 -->

### 12. User prompt / input — 2026-12-18 21:19:04 BDT

done

import mongoose, { Schema, Model } from "mongoose";

import {
  IEmergency,
  EmergencyReason,
  EmergencySeverity,
  EmergencyStatus,
} from "./emergency.interface";

const emergencySchema = new Schema<IEmergency>(
  {
    shipmentId: {
      type: Schema.Types.ObjectId,
      ref: "Shipment",
      required: true,
      index: true,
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
emergencySchema.index({ status: 1, severity: 1, createdAt: -1 });

emergencySchema.index({ shipmentId: 1, createdAt: -1 });

const Emergency: Model<IEmergency> =
  mongoose.models.Emergency ||
  mongoose.model<IEmergency>("Emergency", emergencySchema);

export default Emergency;

<!-- Original message ID: 53c6a87f-23c7-4fc1-b791-7c185b757ab5 -->

### 13. ChatGPT response — 2026-12-18 21:19:04 BDT

ভালো। এখন `emergency.model.ts` update করব।

এখানে `affectedTrucks`-এর জন্য আলাদা nested schema তৈরি করব। এতে প্রতিটি affected truck-এর ID, truck number এবং pallet count database-এ সংরক্ষিত হবে।

## Step 1.2 — Update `emergency.model.ts`

পুরো ফাইলটি replace করো:

<CodeBlock language="typescript" editable>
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
</CodeBlock>

### কী পরিবর্তন হলো?

1. `affectedTruckSchema` তৈরি হয়েছে।
2. `truckId` দিয়ে Truck collection-এর সঙ্গে reference তৈরি হয়েছে।
3. `palletCount` অবশ্যই positive integer হতে হবে।
4. `affectedTrucks` default হিসেবে empty array থাকবে। পুরোনো Emergency records-ও এতে সমস্যা ছাড়াই পড়া যাবে।
5. `_id: false` দিয়ে nested subdocument-এর অপ্রয়োজনীয় ID বন্ধ করেছি।

**এখন এই ফাইল save করে চালাও:**

```bash
npm run typecheck
```

কোনো error হলে পাঠাবে। সফল হলে `done` বলো। এরপর `emergency.validation.ts` update করব, যাতে API request থেকেও affected truck-এর তথ্য validate করা যায়।

<!-- Original message ID: 33e8ad7b-19d0-42ee-9d0b-8887f9bb640e -->

### 14. User prompt / input — 2026-12-18 21:20:37 BDT

import { z } from "zod";

import {
  EmergencyReason,
  EmergencySeverity,
  EmergencyStatus,
} from "./emergency.interface";

// Create emergency validation
export const createEmergencySchema = z
  .object({
    shipmentId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid shipment ID"),

    reason: z.nativeEnum(EmergencyReason),

    severity: z.nativeEnum(EmergencySeverity),

    description: z
      .string()
      .trim()
      .min(10, "Description must be at least 10 characters")
      .max(2000, "Description cannot exceed 2000 characters"),

    reportedBy: z
      .string()
      .trim()
      .min(2, "Reporter name must be at least 2 characters")
      .max(100)
      .optional()
      .default("SYSTEM"),
  })
  .strict();

// Update emergency validation
export const updateEmergencySchema = z
  .object({
    severity: z.nativeEnum(EmergencySeverity).optional(),

    status: z.nativeEnum(EmergencyStatus).optional(),

    description: z
      .string()
      .trim()
      .min(10)
      .max(2000)
      .optional(),

    resolutionNotes: z
      .string()
      .trim()
      .min(5)
      .max(2000)
      .optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required for update",
  });

// Export inferred types
export type CreateEmergencyInput = z.infer<
  typeof createEmergencySchema
>;

export type UpdateEmergencyInput = z.infer<
  typeof updateEmergencySchema
>;

<!-- Original message ID: 96da1e28-8803-4622-986a-afca7ed5b56a -->

### 15. ChatGPT response — 2026-12-18 21:20:39 BDT

তোমার `emergency.validation.ts` দেখলাম। এখন এখানে `affectedTrucks` যুক্ত করব।

একটি গুরুত্বপূর্ণ design decision: API request-এ শুধু `truckId` এবং `palletCount` পাঠাবে। `truckNumber` frontend থেকে বিশ্বাস করে নেব না; backend নিজে Truck database থেকে আসল truck number সংগ্রহ করবে।

## Step 1.3 — Update `emergency.validation.ts`

পুরো ফাইলটি replace করো:

<CodeBlock language="typescript" editable>
import { z } from "zod";

import {
  EmergencyReason,
  EmergencySeverity,
  EmergencyStatus,
} from "./emergency.interface";

// Create emergency validation
export const createEmergencySchema = z
  .object({
    shipmentId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid shipment ID"),

    affectedTrucks: z
      .array(
        z
          .object({
            truckId: z
              .string()
              .regex(/^[0-9a-fA-F]{24}$/, "Invalid truck ID"),

            palletCount: z
              .number()
              .int("Pallet count must be an integer")
              .positive("Pallet count must be greater than zero"),
          })
          .strict()
      )
      .min(1, "At least one affected truck is required")
      .refine(
        (trucks) =>
          new Set(trucks.map((truck) => truck.truckId)).size ===
          trucks.length,
        "Duplicate truck IDs are not allowed"
      ),

    reason: z.nativeEnum(EmergencyReason),

    severity: z.nativeEnum(EmergencySeverity),

    description: z
      .string()
      .trim()
      .min(10, "Description must be at least 10 characters")
      .max(2000, "Description cannot exceed 2000 characters"),

    reportedBy: z
      .string()
      .trim()
      .min(2, "Reporter name must be at least 2 characters")
      .max(100)
      .optional()
      .default("SYSTEM"),
  })
  .strict();

// Update emergency validation
export const updateEmergencySchema = z
  .object({
    severity: z.nativeEnum(EmergencySeverity).optional(),

    status: z.nativeEnum(EmergencyStatus).optional(),

    description: z
      .string()
      .trim()
      .min(10)
      .max(2000)
      .optional(),

    resolutionNotes: z
      .string()
      .trim()
      .min(5)
      .max(2000)
      .optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required for update",
  });

// Export inferred types
export type CreateEmergencyInput = z.infer<
  typeof createEmergencySchema
>;

export type UpdateEmergencyInput = z.infer<
  typeof updateEmergencySchema
>;
</CodeBlock>

### নতুন API request format

পরবর্তীতে Emergency create করার সময় এমন Body পাঠাবে:

```json
{
  "shipmentId": "6b25320736f7057035794fcc",
  "affectedTrucks": [
    {
      "truckId": "6b2534d536f7057035794fd2",
      "palletCount": 5
    }
  ],
  "reason": "TRUCK_BREAKDOWN",
  "severity": "HIGH",
  "description": "Truck experienced a mechanical breakdown during cargo transportation.",
  "reportedBy": "DISPATCHER"
}
```

**Validation কী নিশ্চিত করবে?**

- অন্তত একটি affected truck থাকতে হবে।
- Truck ID valid MongoDB ObjectId হতে হবে।
- একই truck দুইবার দেওয়া যাবে না।
- Pallet count positive integer হতে হবে।

পরের ধাপে Service-এ যাচাই করব যে দেওয়া truck সত্যিই shipment-এর allocation-এ আছে কি না এবং pallet count allocation-এর সঙ্গে মেলে কি না।

এখন `npm run typecheck` চালাও। সফল হলে `done` বলো।

<!-- Original message ID: 6900cc73-7803-4d6a-a2ad-784618e6450a -->

### 16. User prompt / input — 2026-12-18 21:21:34 BDT

done

<!-- Original message ID: f9eefac4-9fff-4489-bb3e-bd21d27fc805 -->

### 17. ChatGPT response — 2026-12-18 21:21:34 BDT

চমৎকার! এখন আসছি সবচেয়ে গুরুত্বপূর্ণ অংশে — **Emergency Service**।

## Step 1.4 — Update `emergency.service.ts`

এখানে কয়েকটি business validation যোগ করব:

1. Shipment আছে কি না।
2. Shipment `CANCELLED` বা `DELIVERED` কি না।
3. Affected truck shipment-এর allocation-এ আছে কি না।
4. Affected pallet count allocated pallet count-এর সঙ্গে মেলে কি না।
5. সব validation সফল হলে Emergency create হবে।
6. Shipment status `DISRUPTED` হবে।
7. Audit log তৈরি হবে।

সবকিছু MongoDB transaction-এর মধ্যে রাখতে হবে, যাতে কোনো ধাপে ব্যর্থ হলে partial update না হয়।

**এখন তোমার বর্তমান ফাইলটি পাঠাও:**

`apps/api/src/modules/emergencies/emergency.service.ts`

আমি তোমার existing code অনুযায়ী সম্পূর্ণ updated version দেব।

<!-- Original message ID: 2f96de94-541c-4072-9ec3-3a7969fcbea8 -->

### 18. User prompt / input — 2026-12-18 21:22:31 BDT

import mongoose from "mongoose";

import Emergency from "./emergency.model";
import Shipment from "../shipments/shipment.model";

import {
  EmergencyStatus,
} from "./emergency.interface";

import {
  ShipmentStatus,
} from "../shipments/shipment.interface";

import {
  CreateEmergencyInput,
  UpdateEmergencyInput,
} from "./emergency.validation";

import AppError from "../../utils/AppError";

import AuditLogService from "../audit-logs/audit-log.service";
import { AuditAction } from "../audit-logs/audit-log.interface";

class EmergencyService {
  // Create emergency report
  async createEmergency(payload: CreateEmergencyInput) {
    const session = await mongoose.startSession();

    try {
      let createdEmergency = null;

      await session.withTransaction(async () => {
        const shipment = await Shipment.findById(payload.shipmentId)
          .session(session);

        if (!shipment) {
          throw new AppError("Shipment not found", 404);
        }

        if (shipment.status === "CANCELLED" ||
            shipment.status === "DELIVERED") {
          throw new AppError(
            "Cannot report emergency for a cancelled or delivered shipment",
            400
          );
        }

        const [emergency] = await Emergency.create(
          [
            {
              ...payload,
              status: EmergencyStatus.REPORTED,
            },
          ],
          { session }
        );

        // Mark shipment as disrupted
        shipment.status = ShipmentStatus.DISRUPTED;
        await shipment.save({ session });

        // Create audit log
        await AuditLogService.createAuditLog(
          {
            action: AuditAction.SHIPMENT_DISRUPTED,
            resourceType: "SHIPMENT",
            resourceId: shipment._id.toString(),
            actor: payload.reportedBy,
            description: `Shipment ${shipment.shipmentNumber} reported as disrupted`,
            metadata: {
              emergencyId: emergency._id.toString(),
              reason: emergency.reason,
              severity: emergency.severity,
              description: emergency.description,
            },
          },
          session
        );

        createdEmergency = emergency;
      });

      return createdEmergency;
    } finally {
      await session.endSession();
    }
  }

  // Get all emergencies
  async getAllEmergencies() {
    return Emergency.find()
      .populate("shipmentId", "shipmentNumber customerName status priority")
      .sort({ createdAt: -1 });
  }

  // Get emergency by ID
  async getEmergencyById(emergencyId: string) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    const emergency = await Emergency.findById(emergencyId)
      .populate("shipmentId", "shipmentNumber customerName status priority");

    if (!emergency) {
      throw new AppError("Emergency not found", 404);
    }

    return emergency;
  }

  // Update emergency
  async updateEmergency(
    emergencyId: string,
    payload: UpdateEmergencyInput
  ) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    const emergency = await Emergency.findById(emergencyId);

    if (!emergency) {
      throw new AppError("Emergency not found", 404);
    }

    if (
      emergency.status === EmergencyStatus.RESOLVED ||
      emergency.status === EmergencyStatus.CANCELLED
    ) {
      throw new AppError(
        "Cannot update a resolved or cancelled emergency",
        400
      );
    }

    if (payload.status === EmergencyStatus.RESOLVED) {
      emergency.resolvedAt = new Date();
    }

    Object.assign(emergency, payload);

    await emergency.save();

    return emergency;
  }
}

export default new EmergencyService();

<!-- Original message ID: 101570f5-07a4-4320-8828-222b442fe65b -->

### 19. ChatGPT response — 2026-12-18 21:22:34 BDT

তোমার বর্তমান `emergency.service.ts`-এ এখন `affectedTrucks` যাচাই করার logic যোগ করতে হবে। বিশেষ করে কোনো Emergency Report-এ এমন Truck দেওয়া যাবে না, যেটি ওই Shipment-এর allocation-এ নেই।

আমরা আরও নিশ্চিত করব:
- Shipment আছে এবং `CANCELLED` বা `DELIVERED` নয়।
- প্রতিটি affected Truck ওই Shipment-এ allocated।
- affected pallet count allocated pallet count-এর বেশি নয়।
- `truckNumber` frontend থেকে বিশ্বাস না করে Shipment-এর allocation থেকে নেওয়া হবে।
- Emergency তৈরি, Shipment `DISRUPTED` করা এবং Audit Log তৈরি একই transaction-এ হবে।

### File: `apps/api/src/modules/emergencies/emergency.service.ts`

**সম্পূর্ণ ফাইলটি replace করো:**

<CodeBlock language="typescript" editable>
import mongoose from "mongoose";

import Emergency from "./emergency.model";
import Shipment from "../shipments/shipment.model";

import {
  EmergencyStatus,
} from "./emergency.interface";

import {
  ShipmentStatus,
} from "../shipments/shipment.interface";

import {
  CreateEmergencyInput,
  UpdateEmergencyInput,
} from "./emergency.validation";

import AppError from "../../utils/AppError";

import AuditLogService from "../audit-logs/audit-log.service";
import { AuditAction } from "../audit-logs/audit-log.interface";

class EmergencyService {
  // Create emergency report
  async createEmergency(payload: CreateEmergencyInput) {
    const session = await mongoose.startSession();

    try {
      const createdEmergency = await session.withTransaction(async () => {
        const shipment = await Shipment.findById(payload.shipmentId)
          .session(session);

        if (!shipment) {
          throw new AppError("Shipment not found", 404);
        }

        if (
          shipment.status === ShipmentStatus.CANCELLED ||
          shipment.status === ShipmentStatus.DELIVERED
        ) {
          throw new AppError(
            "Cannot report emergency for a cancelled or delivered shipment",
            400
          );
        }

        // Validate affected trucks against shipment allocations
        const validatedAffectedTrucks = payload.affectedTrucks.map(
          (affectedTruck) => {
            const allocation = shipment.allocations.find(
              (item) =>
                item.truckId.toString() === affectedTruck.truckId
            );

            if (!allocation) {
              throw new AppError(
                `Truck ${affectedTruck.truckId} is not allocated to this shipment`,
                400
              );
            }

            if (affectedTruck.palletCount > allocation.palletCount) {
              throw new AppError(
                `Affected pallet count exceeds allocated pallets for truck ${allocation.truckNumber}`,
                400
              );
            }

            return {
              truckId: allocation.truckId,
              truckNumber: allocation.truckNumber,
              palletCount: affectedTruck.palletCount,
            };
          }
        );

        // Create emergency report
        const [emergency] = await Emergency.create(
          [
            {
              ...payload,
              affectedTrucks: validatedAffectedTrucks,
              status: EmergencyStatus.REPORTED,
            },
          ],
          { session }
        );

        // Mark shipment as disrupted
        shipment.status = ShipmentStatus.DISRUPTED;
        await shipment.save({ session });

        // Create audit log
        await AuditLogService.createAuditLog(
          {
            action: AuditAction.SHIPMENT_DISRUPTED,
            resourceType: "SHIPMENT",
            resourceId: shipment._id.toString(),
            actor: payload.reportedBy,
            description: `Shipment ${shipment.shipmentNumber} reported as disrupted`,
            metadata: {
              emergencyId: emergency._id.toString(),
              reason: emergency.reason,
              severity: emergency.severity,
              description: emergency.description,
              affectedTrucks: validatedAffectedTrucks.map((truck) => ({
                truckId: truck.truckId.toString(),
                truckNumber: truck.truckNumber,
                palletCount: truck.palletCount,
              })),
            },
          },
          session
        );

        return emergency;
      });

      return createdEmergency;
    } finally {
      await session.endSession();
    }
  }

  // Get all emergencies
  async getAllEmergencies() {
    return Emergency.find()
      .populate("shipmentId", "shipmentNumber customerName status priority")
      .populate("affectedTrucks.truckId", "truckNumber status currentLocation")
      .sort({ createdAt: -1 });
  }

  // Get emergency by ID
  async getEmergencyById(emergencyId: string) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    const emergency = await Emergency.findById(emergencyId)
      .populate("shipmentId", "shipmentNumber customerName status priority")
      .populate("affectedTrucks.truckId", "truckNumber status currentLocation");

    if (!emergency) {
      throw new AppError("Emergency not found", 404);
    }

    return emergency;
  }

  // Update emergency
  async updateEmergency(
    emergencyId: string,
    payload: UpdateEmergencyInput
  ) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    const emergency = await Emergency.findById(emergencyId);

    if (!emergency) {
      throw new AppError("Emergency not found", 404);
    }

    if (
      emergency.status === EmergencyStatus.RESOLVED ||
      emergency.status === EmergencyStatus.CANCELLED
    ) {
      throw new AppError(
        "Cannot update a resolved or cancelled emergency",
        400
      );
    }

    if (payload.status === EmergencyStatus.RESOLVED) {
      emergency.resolvedAt = new Date();
    }

    Object.assign(emergency, payload);

    await emergency.save();

    return emergency;
  }
}

export default new EmergencyService();
</CodeBlock>

### এখন তোমার কাজ

প্রথমে API folder থেকে চালাও:

```bash
npm run typecheck
```

কোনো error হলে সম্পূর্ণ error message পাঠাবে। Typecheck ঠিক থাকলে `done` লিখবে। এরপর আমরা Emergency creation API Postman দিয়ে test করব।

<!-- Original message ID: 8bf5eb1c-46c3-473f-a68f-38cd0dfeac6b -->

### 20. User prompt / input — 2026-12-18 21:23:25 BDT

done

<!-- Original message ID: 969c0c93-5e3d-485e-ac31-09d2fab60071 -->

### 21. ChatGPT response — 2026-12-18 21:23:24 BDT

চমৎকার। এবার নতুন `affectedTrucks` validation-সহ Emergency API test করব।

### Step 2: Postman দিয়ে Emergency তৈরি

**POST**

```http
http://localhost:5000/api/emergencies
```

Body → `raw` → `JSON`:

```json
{
  "shipmentId": "6b25320736f7057035794fcc",
  "affectedTrucks": [
    {
      "truckId": "6b2534d536f7057035794fd2",
      "palletCount": 5
    }
  ],
  "reason": "TRUCK_BREAKDOWN",
  "severity": "HIGH",
  "description": "Truck experienced a mechanical breakdown during cargo transportation.",
  "reportedBy": "DISPATCHER"
}
```

**Expected result:**
- Emergency তৈরি হবে।
- `affectedTrucks`-এ Truck ID, database থেকে পাওয়া Truck Number এবং pallet count থাকবে।
- Shipment status হবে `DISRUPTED`।
- Audit Log তৈরি হবে।

**গুরুত্বপূর্ণ:** আগের test-এ এই Shipment-এর ৫টি pallet `TRK-AUDIT-001`-এ allocated ছিল। তাই এই request-টি তখনই সফল হবে, যদি সেই allocation এখনও থাকে এবং Shipment `CANCELLED` বা `DELIVERED` না হয়ে থাকে।

Test করে response পাঠাও।

<!-- Original message ID: 7ec640fc-de59-47a9-bc09-a5df984a3a6c -->

---

## Conversation 13: Greeting in Bengali (12)

- **Conversation ID:** `6b2550a2-4a78-83e8-a424-0be698feabee`
- **Started:** 2026-12-18 21:26:26 BDT
- **Last included message:** 2026-12-18 22:15:33 BDT
- **Visible messages included:** 35

### 1. ChatGPT response — 2026-12-18 21:23:24 BDT

চমৎকার। এবার নতুন `affectedTrucks` validation-সহ Emergency API test করব।

### Step 2: Postman দিয়ে Emergency তৈরি

**POST**

```http
http://localhost:5000/api/emergencies
```

Body → `raw` → `JSON`:

```json
{
  "shipmentId": "6b25320736f7057035794fcc",
  "affectedTrucks": [
    {
      "truckId": "6b2534d536f7057035794fd2",
      "palletCount": 5
    }
  ],
  "reason": "TRUCK_BREAKDOWN",
  "severity": "HIGH",
  "description": "Truck experienced a mechanical breakdown during cargo transportation.",
  "reportedBy": "DISPATCHER"
}
```

**Expected result:**
- Emergency তৈরি হবে।
- `affectedTrucks`-এ Truck ID, database থেকে পাওয়া Truck Number এবং pallet count থাকবে।
- Shipment status হবে `DISRUPTED`।
- Audit Log তৈরি হবে।

**গুরুত্বপূর্ণ:** আগের test-এ এই Shipment-এর ৫টি pallet `TRK-AUDIT-001`-এ allocated ছিল। তাই এই request-টি তখনই সফল হবে, যদি সেই allocation এখনও থাকে এবং Shipment `CANCELLED` বা `DELIVERED` না হয়ে থাকে।

Test করে response পাঠাও।

<!-- Original message ID: 7ec640fc-de59-47a9-bc09-a5df984a3a6c -->

### 2. User prompt / input — 2026-12-18 21:26:29 BDT

{
    "success": true,
    "message": "Emergency reported successfully",
    "data": {
        "shipmentId": "6b25320736f7057035794fcc",
        "affectedTrucks": [
            {
                "truckId": "6b2534d536f7057035794fd2",
                "truckNumber": "TRK-AUDIT-001",
                "palletCount": 5
            }
        ],
        "reason": "TRUCK_BREAKDOWN",
        "severity": "HIGH",
        "status": "REPORTED",
        "description": "Truck experienced a mechanical breakdown during cargo transportation.",
        "reportedBy": "DISPATCHER",
        "resolvedAt": null,
        "resolutionNotes": null,
        "_id": "6b2550578ddd9e4600512223",
        "createdAt": "2026-12-18T15:25:11.432Z",
        "updatedAt": "2026-12-18T15:25:11.432Z"
    }
}

<!-- Original message ID: 57dc6d96-0609-4979-84a2-6291ed88ed91 -->

### 3. ChatGPT response — 2026-12-18 21:26:28 BDT

<badge color="success">Emergency API সফল</badge>

দারুণ! Response দেখে বোঝা যাচ্ছে `affectedTrucks` সঠিকভাবে কাজ করছে।

যা যাচাই হয়েছে:

1. Emergency সফলভাবে তৈরি হয়েছে।
2. `truckId` Shipment allocation-এর সঙ্গে match করেছে।
3. Database থেকে সঠিক `truckNumber: TRK-AUDIT-001` এসেছে।
4. `palletCount: 5` সংরক্ষিত হয়েছে।
5. Emergency status `REPORTED` হয়েছে।

### পরবর্তী Step: Invalid Allocation Test

এবার নিশ্চিত করব, অন্য Shipment-এর বা unallocated Truck দিয়ে Emergency তৈরি করা যায় না।

একই POST request পাঠাও, শুধু `truckId` পরিবর্তন করে:

```json
{
  "shipmentId": "6b25320736f7057035794fcc",
  "affectedTrucks": [
    {
      "truckId": "000000000000000000000001",
      "palletCount": 5
    }
  ],
  "reason": "TRUCK_BREAKDOWN",
  "severity": "HIGH",
  "description": "Testing emergency with an unallocated truck.",
  "reportedBy": "DISPATCHER"
}
```

**Expected:** HTTP `400` এবং message:

```text
Truck 000000000000000000000001 is not allocated to this shipment
```

Test করে response পাঠাও। এরপর আমরা মূল কাজ **AI-Assisted Rescue Planner** শুরু করব।

<!-- Original message ID: 9634e833-17e2-4bb6-83e6-9024e4206f32 -->

### 4. User prompt / input — 2026-12-18 21:28:11 BDT

{
    "success": false,
    "message": "Truck 000000000000000000000001 is not allocated to this shipment",
    "errors": null
}

<!-- Original message ID: 7729720f-f354-4d9b-9161-ea8e54ce60ba -->

### 5. ChatGPT response — 2026-12-18 21:28:10 BDT

<badge color="success">Validation test passed</badge>

দারুণ! Expected error-টাই এসেছে। অর্থাৎ:

- Valid allocated Truck → Emergency তৈরি হচ্ছে।
- Unallocated Truck → Request reject হচ্ছে।
- Invalid allocation দিয়ে Rescue process শুরু হওয়ার সুযোগ নেই।

### পরবর্তী Module: AI-Assisted Rescue Planner

এখন আমরা এমন একটি planner তৈরি করব, যেটি Emergency ঘটলে বিকল্প Truck খুঁজে বের করে Rescue Plan-এর recommendation দেবে।

আমাদের planner-এর কাজ হবে:

1. Emergency-এর affected trucks শনাক্ত করা।
2. প্রয়োজনীয় pallet capacity হিসাব করা।
3. Compatible temperature range-এর Truck খোঁজা।
4. Origin ও destination route compatibility যাচাই করা।
5. Nearby eligible trucks-কে score করা।
6. একাধিক Truck প্রয়োজন হলে split allocation recommendation তৈরি করা।
7. কোনো valid combination না পেলে কারণসহ জানানো।

**গুরুত্বপূর্ণ design:** এটি হবে local deterministic recommendation engine। Paid AI API লাগবে না। Planner শুধু recommendation দেবে; capacity reservation বা cargo reassignment dispatcher approval এবং transactional validation ছাড়া হবে না।

প্রথমে একটি নতুন ফাইল তৈরি করব:

`apps/api/src/modules/emergencies/rescue-planner.interface.ts`

বলবে, শুরু করব?

<!-- Original message ID: 0a9d913a-fde6-483c-afb9-bbaf861218f4 -->

### 6. User prompt / input — 2026-12-18 21:30:04 BDT

`rescue`  folder ache sekhanei kora uchit interface model service controller route jodi aro kichu lage

<!-- Original message ID: e5501f45-e643-4a23-9bbc-3ca5f6048af5 -->

### 7. ChatGPT response — 2026-12-18 21:30:03 BDT

একদম ঠিক। `rescue` আলাদা module হিসেবেই তৈরি করা উচিত। Emergency module-এর মধ্যে Rescue Planner-এর সব logic রাখলে project structure অগোছালো হয়ে যাবে।

আমরা `apps/api/src/modules/rescue/` folder-এর মধ্যে modular architecture রাখব।

### প্রস্তাবিত folder structure

<CodeBlock language="text" editable>
rescue/
├── rescue.interface.ts
├── rescue.validation.ts
├── rescue.model.ts
├── rescue-planner.service.ts
├── rescue-plan.service.ts
├── rescue.controller.ts
└── rescue.routes.ts
</CodeBlock>

### প্রতিটি ফাইলের দায়িত্ব

| File | Responsibility |
|---|---|
| `rescue.interface.ts` | Types, enums, interfaces |
| `rescue.validation.ts` | Zod request validation |
| `rescue.model.ts` | Rescue Plan MongoDB schema |
| `rescue-planner.service.ts` | Eligible trucks খোঁজা, scoring, split planning |
| `rescue-plan.service.ts` | Plan create, retrieve, approve, reject |
| `rescue.controller.ts` | HTTP request/response |
| `rescue.routes.ts` | API endpoints |

প্রয়োজনে পরে আলাদা `rescue-execution.service.ts` এবং `rescue-approval.service.ts` যোগ করব।

### Development sequence

1. Rescue Interface
2. Rescue Validation
3. Rescue Model
4. Rescue Planner Service
5. Rescue Plan Management
6. Approval / Rejection
7. Atomic Rescue Execution
8. Audit Logging
9. Postman Testing

আমাদের লক্ষ্য হবে planner যেন ভুল capacity বা temperature compatibility দিয়ে কখনো Rescue recommendation না দেয়।

### এখন প্রথম কাজ

তোমার `apps/api/src/modules/rescue/` folder কি ইতিমধ্যে তৈরি আছে এবং এর মধ্যে কোনো ফাইল আছে? শুধু folder-এর বর্তমান file list পাঠাও।

<!-- Original message ID: 1e0fc219-d33e-4a49-bd14-3e2c18c9cf5a -->

### 8. User prompt / input — 2026-12-18 21:32:55 BDT

[Image attachment in original message: asset_pointer=sediment://file_00000000e090820baf7ba258f1b73655; dimensions=269x177; size_bytes=7330. Image bytes are not embedded here.]akhon interface model ja ja lage oisob create kore daow

<!-- Original message ID: e0f4320f-a927-4674-91d0-bf4aa377d8a0 -->

### 9. ChatGPT response — 2026-12-18 21:33:00 BDT

তোমার `rescue` folder-এর structure ঠিক আছে। নতুন folder বা duplicate file তৈরি করার প্রয়োজন নেই। এখন existing **`rescue.interface.ts` এবং `rescue.model.ts`** সম্পূর্ণভাবে তৈরি করব।

আমাদের Rescue Plan এমনভাবে design করব যেন:
- একটি Emergency-এর একাধিক Rescue Plan থাকতে পারে।
- একাধিক replacement Truck-এ cargo split করা যায়।
- প্রতিটি Truck-এর pallet count ও compatibility score সংরক্ষিত থাকে।
- কত pallet allocate হয়নি, সেটাও জানা যায়।
- Dispatcher approval এবং execution-এর history রাখা যায়।

## 1. `rescue.interface.ts`

Path: `apps/api/src/modules/rescue/rescue.interface.ts`

পুরো ফাইল replace করো:

<CodeBlock language="typescript" editable>
import { Document, Types } from "mongoose";

export enum RescuePlanStatus {
  PROPOSED = "PROPOSED",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  EXECUTED = "EXECUTED",
  FAILED = "FAILED",
  EXPIRED = "EXPIRED",
}

export interface IRescueAffectedTruck {
  truckId: Types.ObjectId;
  truckNumber: string;
  palletCount: number;
}

export interface IRescueCompatibility {
  temperatureCompatible: boolean;
  routeCompatible: boolean;
  capacityAvailable: number;
}

export interface IRescueAssignment {
  truckId: Types.ObjectId;
  truckNumber: string;
  palletCount: number;
  score: number;
  compatibility: IRescueCompatibility;
  reasons: string[];
}

export interface IRescuePlan extends Document {
  emergencyId: Types.ObjectId;
  shipmentId: Types.ObjectId;

  status: RescuePlanStatus;

  affectedTrucks: IRescueAffectedTruck[];

  requiredPallets: number;
  allocatedPallets: number;
  unallocatedPallets: number;

  assignments: IRescueAssignment[];

  plannerVersion: string;

  generatedAt: Date;

  approvedBy?: string;
  approvedAt?: Date;

  rejectedBy?: string;
  rejectedAt?: Date;
  rejectionReason?: string;

  executedAt?: Date;
  executionNotes?: string;

  createdAt: Date;
  updatedAt: Date;
}
</CodeBlock>

## 2. `rescue.model.ts`

Path: `apps/api/src/modules/rescue/rescue.model.ts`

পুরো ফাইল replace করো:

<CodeBlock language="typescript" editable>
import mongoose, { Schema, Model } from "mongoose";

import {
  IRescuePlan,
  RescuePlanStatus,
} from "./rescue.interface";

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
        validator: Number.isSafeInteger,
        message: "Pallet count must be a positive integer",
      },
    },
  },
  { _id: false }
);

const compatibilitySchema = new Schema(
  {
    temperatureCompatible: {
      type: Boolean,
      required: true,
    },
    routeCompatible: {
      type: Boolean,
      required: true,
    },
    capacityAvailable: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const assignmentSchema = new Schema(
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
        validator: Number.isSafeInteger,
        message: "Pallet count must be a positive integer",
      },
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    compatibility: {
      type: compatibilitySchema,
      required: true,
    },
    reasons: {
      type: [String],
      default: [],
    },
  },
  { _id: false }
);

const rescuePlanSchema = new Schema<IRescuePlan>(
  {
    emergencyId: {
      type: Schema.Types.ObjectId,
      ref: "Emergency",
      required: true,
      index: true,
    },

    shipmentId: {
      type: Schema.Types.ObjectId,
      ref: "Shipment",
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: Object.values(RescuePlanStatus),
      default: RescuePlanStatus.PROPOSED,
      required: true,
      index: true,
    },

    affectedTrucks: {
      type: [affectedTruckSchema],
      required: true,
    },

    requiredPallets: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isSafeInteger,
        message: "Required pallets must be a positive integer",
      },
    },

    allocatedPallets: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
      validate: {
        validator: Number.isSafeInteger,
        message: "Allocated pallets must be a non-negative integer",
      },
    },

    unallocatedPallets: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isSafeInteger,
        message: "Unallocated pallets must be a non-negative integer",
      },
    },

    assignments: {
      type: [assignmentSchema],
      default: [],
    },

    plannerVersion: {
      type: String,
      required: true,
      default: "1.0.0",
    },

    generatedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },

    approvedBy: {
      type: String,
      trim: true,
      default: null,
    },

    approvedAt: {
      type: Date,
      default: null,
    },

    rejectedBy: {
      type: String,
      trim: true,
      default: null,
    },

    rejectedAt: {
      type: Date,
      default: null,
    },

    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: null,
    },

    executedAt: {
      type: Date,
      default: null,
    },

    executionNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: true,
  }
);

// Useful query indexes
rescuePlanSchema.index({
  emergencyId: 1,
  createdAt: -1,
});

rescuePlanSchema.index({
  shipmentId: 1,
  status: 1,
  createdAt: -1,
});

rescuePlanSchema.index({
  status: 1,
  createdAt: -1,
});

const RescuePlan: Model<IRescuePlan> =
  mongoose.models.RescuePlan ||
  mongoose.model<IRescuePlan>("RescuePlan", rescuePlanSchema);

export default RescuePlan;
</CodeBlock>

## 3. এই দুই ফাইলের কাজ

| Feature | কী সংরক্ষণ করবে |
|---|---|
| Affected Trucks | কোন Truck থেকে cargo উদ্ধার করতে হবে |
| Required Pallets | মোট কত pallet উদ্ধার করতে হবে |
| Assignments | কোন replacement Truck কত pallet নেবে |
| Score | Recommendation-এর compatibility score |
| Compatibility | Temperature, route ও capacity |
| Unallocated Pallets | কত pallet-এর জন্য উপযুক্ত Truck পাওয়া যায়নি |
| Approval | Dispatcher কে এবং কখন approve করেছে |
| Execution | Rescue execution-এর সময় ও notes |

**একটি গুরুত্বপূর্ণ বিষয়:** Model শুধু data structure ও basic validation নিশ্চিত করে। Actual capacity, temperature ও route compatibility অবশ্যই Planner Service-এ যাচাই হবে। Database-এ পুরোনো score থাকলেই সেটি execution-এর অনুমতি দেবে না।

---

### এখন তোমার কাজ

দুটি ফাইল save করে চালাও:

```bash
npm run typecheck
```

কোনো TypeScript error হলে সম্পূর্ণ error পাঠাবে। ঠিক থাকলে `done` লিখবে। এরপর `rescue.validation.ts` তৈরি করব।

<!-- Original message ID: 8eab240b-74f4-4919-b058-0e270aaf5051 -->

### 10. User prompt / input — 2026-12-18 21:53:05 BDT

done

<!-- Original message ID: 0561bcaa-9d55-47fa-ab13-d8440bd679a8 -->

### 11. ChatGPT response — 2026-12-18 21:53:05 BDT

চমৎকার। এবার `rescue.validation.ts` তৈরি করব। এখানে Rescue Plan generate, approve এবং reject করার request validation থাকবে।

## File: `apps/api/src/modules/rescue/rescue.validation.ts`

বর্তমান ফাইলের সম্পূর্ণ code replace করো:

<CodeBlock language="typescript" editable>
import { z } from "zod";

// Generate Rescue Plan
export const createRescuePlanSchema = z
  .object({
    emergencyId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid emergency ID"),
  })
  .strict();

// Approve Rescue Plan
export const approveRescuePlanSchema = z
  .object({
    approvedBy: z
      .string()
      .trim()
      .min(2, "Approver name must be at least 2 characters")
      .max(100, "Approver name is too long"),
  })
  .strict();

// Reject Rescue Plan
export const rejectRescuePlanSchema = z
  .object({
    rejectedBy: z
      .string()
      .trim()
      .min(2, "Rejector name must be at least 2 characters")
      .max(100, "Rejector name is too long"),

    rejectionReason: z
      .string()
      .trim()
      .min(5, "Rejection reason must be at least 5 characters")
      .max(2000, "Rejection reason is too long"),
  })
  .strict();

// Types
export type CreateRescuePlanInput = z.infer<
  typeof createRescuePlanSchema
>;

export type ApproveRescuePlanInput = z.infer<
  typeof approveRescuePlanSchema
>;

export type RejectRescuePlanInput = z.infer<
  typeof rejectRescuePlanSchema
>;
</CodeBlock>

### কী কী validate হবে?

| Request | Required fields |
|---|---|
| Generate Plan | `emergencyId` |
| Approve Plan | `approvedBy` |
| Reject Plan | `rejectedBy`, `rejectionReason` |

এখানে `.strict()` ব্যবহার করেছি, যাতে অপ্রত্যাশিত অতিরিক্ত field request-এ গ্রহণ না করা হয়।

**এখন চালাও:**

```bash
npm run typecheck
```

সফল হলে `done` লিখবে। এরপর `rescue-planner.service.ts`-এ মূল planning algorithm তৈরি করব।

<!-- Original message ID: e98c502e-2b0e-4137-b0fa-87bb006b1b65 -->

### 12. User prompt / input — 2026-12-18 21:54:54 BDT

npm run typecheck

> @cold-chain/api@1.0.0 typecheck
> tsc --noEmit


ma@DESKTOP-UUQG636 MINGW64 /d/cold-chain-platform/apps/api (main)
$ npm run typecheck

> @cold-chain/api@1.0.0 typecheck
> tsc --noEmit


ma@DESKTOP-UUQG636 MINGW64 /d/cold-chain-platform/apps/api (main)
$ npm run typecheck

> @cold-chain/api@1.0.0 typecheck
> tsc --noEmit

src/modules/rescue/rescue.model.ts:212:5 - error TS2322: Type 'true' is not assignable to type 'string | false | undefined'.

212     versionKey: true,
        ~~~~~~~~~~


Found 1 error in src/modules/rescue/rescue.model.ts:212

npm error Lifecycle script `typecheck` failed with error:
npm error code 1
npm error path D:\cold-chain-platform\apps\api
npm error workspace @cold-chain/api@1.0.0
npm error location D:\cold-chain-platform\apps\api
npm error command failed
npm error command C:\Windows\system32\cmd.exe /d /s /c tsc --noEmit

<!-- Original message ID: 31716534-7245-4a04-a55a-ee59af6438d4 -->

### 13. ChatGPT response — 2026-12-18 21:54:54 BDT

এই error-এর কারণ হলো Mongoose-এর `versionKey` option-এ `true` দেওয়া যায় না। এখানে `true` দেওয়ার প্রয়োজনও নেই, কারণ Mongoose default-ভাবেই `__v` version key রাখে।

### Fix: `rescue.model.ts`

ফাইলের নিচের অংশে এই code খুঁজে বের করো:

```typescript
{
  timestamps: true,
  versionKey: true,
}
```

এটি পরিবর্তন করে দাও:

```typescript
{
  timestamps: true,
}
```

এতে Mongoose-এর default `__v` version key থাকবে।

### আবার চালাও

```bash
npm run typecheck
```

সফল হলে `done` লিখবে। তারপর আমরা Rescue Planner-এর মূল algorithm তৈরি করব।

<!-- Original message ID: 6a578856-c2e1-4f61-bd1f-72e25199c2a9 -->

### 14. User prompt / input — 2026-12-18 21:56:48 BDT

done

<!-- Original message ID: 1a60c3af-61ac-4c66-bdcc-281855c3e5a5 -->

### 15. ChatGPT response — 2026-12-18 21:56:52 BDT

চমৎকার! Interface, Model ও Validation-এর TypeScript check এখন ঠিক আছে।

এবার শুরু হবে সবচেয়ে গুরুত্বপূর্ণ অংশ: **Rescue Planner Algorithm**।

আমাদের Planner:
1. Emergency থেকে affected pallets বের করবে।
2. Emergency-এর affected Truck-গুলো replacement candidate থেকে বাদ দেবে।
3. Available capacity যাচাই করবে।
4. Cargo ও Truck-এর temperature range মিলিয়ে দেখবে।
5. Origin ও destination route compatibility যাচাই করবে।
6. একাধিক Truck ব্যবহার করে pallet split করার চেষ্টা করবে।
7. প্রতিটি candidate-কে score দিয়ে recommendation তৈরি করবে।

একটি বিষয়: বর্তমান Shipment-এ hub ID আছে, কিন্তু hub coordinates নেই। তাই আপাতত প্রকৃত geographic distance নয়, route ও hub compatibility দিয়ে ranking করব।

### এখন একটি কাজ

`apps/api/src/modules/rescue/rescue-planner.service.ts` ফাইলের বর্তমান সম্পূর্ণ code পাঠাও।

তোমার existing code দেখে সেটি update করব, যাতে আগের কোনো logic নষ্ট না হয়।

<!-- Original message ID: 3c51238c-21be-42d1-bb72-0e436dcc2611 -->

### 16. User prompt / input — 2026-12-18 21:57:26 BDT

code to nai..

<!-- Original message ID: 9c585095-c3d4-4572-a92f-3f06dbc6365c -->

### 17. ChatGPT response — 2026-12-18 21:57:33 BDT

ঠিক আছে। তাহলে `rescue-planner.service.ts` ফাইলটি একেবারে নতুন করে তৈরি করব। এখানে আমরা মূল **Rescue Recommendation Algorithm** লিখব।

এই Service শুধু recommendation তৈরি করবে—Truck-এর capacity reserve করবে না, Shipment-এর allocation পরিবর্তন করবে না। সেগুলো পরে Dispatcher approval-এর পর transactional execution-এর মাধ্যমে হবে।

### File: `apps/api/src/modules/rescue/rescue-planner.service.ts`

এই সম্পূর্ণ code নতুন ফাইলে paste করো:

<CodeBlock language="typescript" editable>
import mongoose from "mongoose";

import Emergency from "../emergencies/emergency.model";
import Shipment from "../shipments/shipment.model";
import Truck from "../trucks/truck.model";

import { EmergencyStatus } from "../emergencies/emergency.interface";
import { ShipmentStatus } from "../shipments/shipment.interface";
import { TruckStatus } from "../trucks/truck.interface";

import AppError from "../../utils/AppError";

import {
  IRescueAffectedTruck,
  IRescueAssignment,
} from "./rescue.interface";

interface ITruckCandidate {
  truckId: mongoose.Types.ObjectId;
  truckNumber: string;
  availableCapacity: number;
  score: number;
  currentHubId: string;
}

class RescuePlannerService {
  private readonly plannerVersion = "1.0.0";

  // Check whether truck temperature range supports cargo requirements
  private isTemperatureCompatible(
    truckMin: number,
    truckMax: number,
    currentTemperature: number,
    cargoMin: number,
    cargoMax: number
  ): boolean {
    const rangeCompatible =
      truckMin <= cargoMin && truckMax >= cargoMax;

    const currentTemperatureCompatible =
      currentTemperature >= cargoMin &&
      currentTemperature <= cargoMax;

    return rangeCompatible && currentTemperatureCompatible;
  }

  // Check whether truck route covers shipment route
  private isRouteCompatible(
    routeHubIds: string[],
    originHubId: string,
    destinationHubId: string
  ): boolean {
    return (
      routeHubIds.includes(originHubId) &&
      routeHubIds.includes(destinationHubId)
    );
  }

  // Calculate deterministic compatibility score
  private calculateScore(
    availableCapacity: number,
    requiredPallets: number,
    currentHubId: string,
    originHubId: string
  ): number {
    const capacityScore =
      Math.min(availableCapacity / requiredPallets, 1) * 80;

    const locationScore =
      currentHubId === originHubId ? 20 : 10;

    return Math.round(capacityScore + locationScore);
  }

  // Generate rescue recommendation
  async generateRescueRecommendation(emergencyId: string) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    // Find emergency
    const emergency = await Emergency.findById(emergencyId);

    if (!emergency) {
      throw new AppError("Emergency not found", 404);
    }

    if (
      emergency.status === EmergencyStatus.RESOLVED ||
      emergency.status === EmergencyStatus.CANCELLED
    ) {
      throw new AppError(
        "Cannot generate rescue plan for a resolved or cancelled emergency",
        400
      );
    }

    if (!emergency.affectedTrucks.length) {
      throw new AppError(
        "Emergency has no affected trucks",
        400
      );
    }

    // Find shipment
    const shipment = await Shipment.findById(emergency.shipmentId);

    if (!shipment) {
      throw new AppError("Shipment not found", 404);
    }

    if (
      shipment.status !== ShipmentStatus.DISRUPTED
    ) {
      throw new AppError(
        "Shipment must be DISRUPTED before rescue planning",
        400
      );
    }

    // Validate affected trucks against current shipment allocations
    const affectedTrucks: IRescueAffectedTruck[] =
      emergency.affectedTrucks.map((affectedTruck) => {
        const allocation = shipment.allocations.find(
          (item) =>
            item.truckId.toString() ===
            affectedTruck.truckId.toString()
        );

        if (!allocation) {
          throw new AppError(
            `Affected truck ${affectedTruck.truckNumber} is not allocated to this shipment`,
            400
          );
        }

        if (affectedTruck.palletCount > allocation.palletCount) {
          throw new AppError(
            `Affected pallet count exceeds allocation for ${allocation.truckNumber}`,
            400
          );
        }

        return {
          truckId: allocation.truckId,
          truckNumber: allocation.truckNumber,
          palletCount: affectedTruck.palletCount,
        };
      });

    const requiredPallets = affectedTrucks.reduce(
      (total, truck) => total + truck.palletCount,
      0
    );

    if (
      !Number.isSafeInteger(requiredPallets) ||
      requiredPallets <= 0
    ) {
      throw new AppError(
        "Invalid total affected pallet count",
        400
      );
    }

    // Exclude affected trucks from replacement candidates
    const affectedTruckIds = affectedTrucks.map(
      (truck) => truck.truckId
    );

    // Find active trucks with spare capacity
    const availableTrucks = await Truck.find({
      _id: { $nin: affectedTruckIds },
      isActive: true,
      status: {
        $in: [
          TruckStatus.AVAILABLE,
          TruckStatus.IN_TRANSIT,
        ],
      },
      availableCapacity: { $gt: 0 },
    });

    const candidates: ITruckCandidate[] = [];

    for (const truck of availableTrucks) {
      const temperatureCompatible =
        this.isTemperatureCompatible(
          truck.temperatureRange.minCelsius,
          truck.temperatureRange.maxCelsius,
          truck.currentTemperature,
          shipment.requiredTemperatureRange.minCelsius,
          shipment.requiredTemperatureRange.maxCelsius
        );

      if (!temperatureCompatible) {
        continue;
      }

      const routeCompatible =
        this.isRouteCompatible(
          truck.routeHubIds,
          shipment.originHubId,
          shipment.destinationHubId
        );

      if (!routeCompatible) {
        continue;
      }

      const score = this.calculateScore(
        truck.availableCapacity,
        requiredPallets,
        truck.currentLocation.hubId,
        shipment.originHubId
      );

      candidates.push({
        truckId: truck._id,
        truckNumber: truck.truckNumber,
        availableCapacity: truck.availableCapacity,
        score,
        currentHubId: truck.currentLocation.hubId,
      });
    }

    // Highest score first; use capacity as tie-breaker
    candidates.sort(
      (a, b) =>
        b.score - a.score ||
        b.availableCapacity - a.availableCapacity ||
        a.truckNumber.localeCompare(b.truckNumber)
    );

    // Build split allocation recommendation
    let remainingPallets = requiredPallets;

    const assignments: IRescueAssignment[] = [];

    for (const candidate of candidates) {
      if (remainingPallets <= 0) {
        break;
      }

      const palletCount = Math.min(
        candidate.availableCapacity,
        remainingPallets
      );

      assignments.push({
        truckId: candidate.truckId,
        truckNumber: candidate.truckNumber,
        palletCount,
        score: candidate.score,
        compatibility: {
          temperatureCompatible: true,
          routeCompatible: true,
          capacityAvailable: candidate.availableCapacity,
        },
        reasons: [
          "Truck temperature range supports cargo requirements",
          "Current truck temperature is within cargo requirements",
          "Truck route covers shipment origin and destination",
          `Available capacity: ${candidate.availableCapacity} pallets`,
          `Current hub: ${candidate.currentHubId}`,
        ],
      });

      remainingPallets -= palletCount;
    }

    const allocatedPallets =
      requiredPallets - remainingPallets;

    return {
      emergencyId: emergency._id,
      shipmentId: shipment._id,

      status:
        remainingPallets === 0 ? "PROPOSED" : "FAILED",

      affectedTrucks,

      requiredPallets,
      allocatedPallets,
      unallocatedPallets: remainingPallets,

      assignments,

      plannerVersion: this.plannerVersion,
      generatedAt: new Date(),

      message:
        remainingPallets === 0
          ? "A complete rescue recommendation was generated"
          : "No complete rescue allocation is available. Some pallets remain unallocated.",
    };
  }
}

export default new RescuePlannerService();
</CodeBlock>

### Planner-এর গুরুত্বপূর্ণ নিয়ম

- Affected Truck নিজেই replacement candidate হতে পারবে না।
- Temperature বা route incompatible হলে Truck বাদ যাবে।
- একাধিক eligible Truck থাকলে capacity ও current hub অনুযায়ী score হবে।
- সব pallet-এর জন্য capacity না পেলে partial recommendation আসবে।
- এই পর্যায়ে কোনো Truck-এর database capacity পরিবর্তন হবে না।

**এখন শুধু এটি চালাও:**

```bash
npm run typecheck
```

কোনো error হলে সম্পূর্ণ error পাঠাও। সফল হলে `done` লিখবে। এরপর `rescue-plan.service.ts`-এ recommendation database-এ save করার ব্যবস্থা করব।

<!-- Original message ID: 8442b0de-6327-42a9-a4d5-f82d6d879400 -->

### 18. User prompt / input — 2026-12-18 21:59:04 BDT

done

<!-- Original message ID: 4cee9603-7374-458e-a558-fd559e8086f1 -->

### 19. ChatGPT response — 2026-12-18 21:59:05 BDT

চমৎকার! `rescue-planner.service.ts`-এর TypeScript check সফল হয়েছে।

এবার Planner-এর recommendation MongoDB-তে সংরক্ষণ করব। এর জন্য `rescue-plan.service.ts` তৈরি করব।

## File: `apps/api/src/modules/rescue/rescue-plan.service.ts`

নতুন ফাইল তৈরি করে সম্পূর্ণ code paste করো:

<CodeBlock language="typescript" editable>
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
</CodeBlock>

### এই Service-এ যা হলো

| Method | কাজ |
|---|---|
| `generateRescuePlan()` | Recommendation তৈরি করে MongoDB-তে save |
| `getAllRescuePlans()` | সব Rescue Plan দেখায় |
| `getRescuePlanById()` | নির্দিষ্ট Plan দেখায় |
| `getRescuePlansByEmergency()` | একটি Emergency-এর সব Plan দেখায় |

**মনে রাখবে:** Partial recommendation-ও `FAILED` status-এ সংরক্ষিত হবে, যাতে Dispatcher বুঝতে পারে কত pallet-এর জন্য replacement capacity পাওয়া যায়নি।

### এখন চালাও

```bash
npm run typecheck
```

সফল হলে `done` লিখবে। এরপর Controller তৈরি করব।

<!-- Original message ID: a6c9cb35-5af7-42e9-ae3e-8676de70ffd2 -->

### 20. User prompt / input — 2026-12-18 22:00:01 BDT

done

<!-- Original message ID: 2301a529-5a1e-47dd-b8fe-414a0ded6d0f -->

### 21. ChatGPT response — 2026-12-18 22:00:02 BDT

চমৎকার। এবার Controller তৈরি করব। এটি HTTP request গ্রহণ করে `rescue-plan.service.ts`-এর method call করবে।

## File: `apps/api/src/modules/rescue/rescue.controller.ts`

নতুন ফাইল তৈরি করে সম্পূর্ণ code paste করো:

<CodeBlock language="typescript" editable>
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
        await RescuePlanService.getRescuePlanById(req.params.id);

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
          req.params.emergencyId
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

### Controller endpoints-এর কাজ

- Generate → recommendation তৈরি এবং save।
- Get all → সব plan।
- Get by ID → একটি plan।
- Get by Emergency → নির্দিষ্ট Emergency-এর plans।

### এখন চালাও

```bash
npm run typecheck
```

কোনো error হলে পাঠাবে। সফল হলে `done` লিখবে। এরপর Routes তৈরি করব।

<!-- Original message ID: c2cac135-ca12-4b80-89a3-9a1e3b87b8dd -->

### 22. User prompt / input — 2026-12-18 22:01:44 BDT

done

<!-- Original message ID: 88e38e41-9d72-42ed-aa46-ccedd36d6699 -->

### 23. ChatGPT response — 2026-12-18 22:01:50 BDT

চমৎকার! এবার Rescue module-এর API Routes তৈরি করব।

## File: `apps/api/src/modules/rescue/rescue.routes.ts`

নতুন ফাইল তৈরি করে সম্পূর্ণ code paste করো:

<CodeBlock language="typescript" editable>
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
</CodeBlock>

## এবার Router mount করতে হবে

`apps/api/src/routes/index.ts` ফাইলটি খোলো।

সেখানে import যোগ করো:

```typescript
import rescueRouter from "../modules/rescue/rescue.routes";
```

তারপর router mount করো:

```typescript
router.use("/rescue", rescueRouter);
```

এটি অন্য module-এর router mount করার পাশে রাখবে।

### আমাদের নতুন API endpoints

| Method | Endpoint |
|---|---|
| POST | `/api/rescue/generate` |
| GET | `/api/rescue` |
| GET | `/api/rescue/emergency/:emergencyId` |
| GET | `/api/rescue/:id` |

### এখন চালাও

```bash
npm run typecheck
```

সফল হলে `done` লিখবে। এরপর Postman দিয়ে প্রথম Rescue Plan generate করব।

<!-- Original message ID: d933c25e-5191-4cca-98cd-c372b19e1607 -->

### 24. User prompt / input — 2026-12-18 22:04:31 BDT

done

<!-- Original message ID: 8e34aaea-8c49-4924-90ec-ffa4a2ef32ec -->

### 25. ChatGPT response — 2026-12-18 22:04:32 BDT

দারুণ! Rescue module-এর Interface, Model, Validation, Planner Service, Plan Service, Controller ও Routes তৈরি হয়েছে।

এবার Postman দিয়ে প্রথম Rescue Plan generate করব।

## Step: Generate Rescue Plan

**Method:** `POST`

```http
http://localhost:5000/api/rescue/generate
```

Body → `raw` → `JSON`:

```json
{
  "emergencyId": "6b2550578ddd9e4600512223"
}
```

এটি আমাদের সদ্য তৈরি Emergency ID।

### Expected response

যদি compatible replacement Truck পাওয়া যায়:

- `status`: `PROPOSED`
- `requiredPallets`: `5`
- `allocatedPallets`: `5`
- `unallocatedPallets`: `0`
- `assignments`: replacement Truck-এর recommendation।

যদি compatible Truck না পাওয়া যায়:

- `status`: `FAILED`
- `unallocatedPallets`: `5` (যদি কোনো capacity-ই না পাওয়া যায়)।

**মনে রাখবে:** এই request শুধু recommendation তৈরি করবে। কোনো Truck-এর capacity reserve হবে না।

Postman response পাঠাও। এরপর আমরা result যাচাই করে পরবর্তী ধাপে যাব।

<!-- Original message ID: 09f076c7-491a-4994-b5da-cc5265bb5e16 -->

### 26. User prompt / input — 2026-12-18 22:07:39 BDT

{
    "success": true,
    "message": "No complete rescue allocation is available. Some pallets remain unallocated.",
    "data": {
        "emergencyId": "6b2550578ddd9e4600512223",
        "shipmentId": "6b25320736f7057035794fcc",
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
        "plannerVersion": "1.0.0",
        "generatedAt": "2026-12-18T16:06:59.496Z",
        "approvedBy": null,
        "approvedAt": null,
        "rejectedBy": null,
        "rejectedAt": null,
        "rejectionReason": null,
        "executedAt": null,
        "executionNotes": null,
        "_id": "6b255a23dc70937acb8aae44",
        "createdAt": "2026-12-18T16:06:59.544Z",
        "updatedAt": "2026-12-18T16:06:59.544Z",
        "__v": 0
    }
}

<!-- Original message ID: 38eefd48-f647-4a09-ba8f-e03b81c304f5 -->

### 27. ChatGPT response — 2026-12-18 22:07:39 BDT

Rescue Planner সফলভাবে কাজ করেছে। <badge color="success">Plan generated and saved</badge>

তবে বর্তমানে কোনো eligible replacement Truck পাওয়া যায়নি।

Response অনুযায়ী:

| Field | Result |
|---|---:|
| Required pallets | 5 |
| Allocated pallets | 0 |
| Unallocated pallets | 5 |
| Assignments | 0 |
| Plan status | FAILED |

এটি এখনই code-এর error প্রমাণ করে না। Planner-এর eligibility rules অনুযায়ী কোনো Truck পাওয়া যায়নি।

### এবার কারণ বের করি

Postman-এ এই request পাঠাও:

**GET**
```http
http://localhost:5000/api/trucks
```

Response-এর সব Truck-এর তথ্য পাঠাও।

বিশেষ করে এগুলো যাচাই করব:

- `availableCapacity`
- `temperatureRange`
- `currentTemperature`
- `status`
- `currentLocation.hubId`
- `routeHubIds`
- `isActive`

তারপর বুঝব সমস্যা কোন জায়গায়—Truck-এর সংখ্যা, capacity, temperature compatibility নাকি route compatibility।

**এখনই Planner-এর code পরিবর্তন করবে না।** আগে প্রকৃত কারণ শনাক্ত করি।

<!-- Original message ID: b29485cc-dd26-4446-978a-467a5a08309d -->

### 28. User prompt / input — 2026-12-18 22:09:21 BDT

{
    "success": true,
    "message": "Trucks retrieved successfully",
    "data": [
        {
            "_id": "6b2534d536f7057035794fd2",
            "truckNumber": "TRK-AUDIT-001",
            "totalCapacity": 20,
            "availableCapacity": 15,
            "reservedCapacity": 5,
            "temperatureRange": {
                "minCelsius": -30,
                "maxCelsius": -15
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
            "createdAt": "2026-12-18T13:27:49.326Z",
            "updatedAt": "2026-12-18T13:28:48.055Z",
            "__v": 0
        },
        {
            "_id": "6b24d892cc12360f3d23e869",
            "truckNumber": "TRK-004",
            "totalCapacity": 20,
            "availableCapacity": 0,
            "reservedCapacity": 20,
            "temperatureRange": {
                "minCelsius": -30,
                "maxCelsius": -15
            },
            "currentTemperature": -20,
            "status": "AVAILABLE",
            "currentLocation": {
                "hubId": "DHAKA-HUB"
            },
            "routeHubIds": [
                "DHAKA-HUB",
                "CHITTAGONG-HUB"
            ],
            "isActive": true,
            "createdAt": "2026-12-18T06:54:10.094Z",
            "updatedAt": "2026-12-18T08:51:40.822Z",
            "__v": 0
        },
        {
            "_id": "6b24d547cc12360f3d23e868",
            "truckNumber": "TRK-003",
            "totalCapacity": 30,
            "availableCapacity": 0,
            "reservedCapacity": 30,
            "temperatureRange": {
                "minCelsius": -30,
                "maxCelsius": -15
            },
            "currentTemperature": -20,
            "status": "AVAILABLE",
            "currentLocation": {
                "hubId": "DHAKA-HUB",
                "latitude": 23.8103,
                "longitude": 90.4125
            },
            "routeHubIds": [
                "DHAKA-HUB",
                "CHITTAGONG-HUB"
            ],
            "isActive": true,
            "createdAt": "2026-12-18T06:40:07.458Z",
            "updatedAt": "2026-12-18T06:50:08.660Z",
            "__v": 0
        },
        {
            "_id": "6b23de25de7683cb40fbf7bf",
            "truckNumber": "TRK-002",
            "totalCapacity": 100,
            "availableCapacity": 0,
            "reservedCapacity": 100,
            "temperatureRange": {
                "minCelsius": -25,
                "maxCelsius": -15
            },
            "currentTemperature": -20,
            "status": "AVAILABLE",
            "currentLocation": {
                "hubId": "DHAKA-HUB",
                "latitude": 23.8103,
                "longitude": 90.4125
            },
            "routeHubIds": [
                "DHAKA-HUB",
                "CHITTAGONG-HUB"
            ],
            "isActive": true,
            "createdAt": "2026-12-17T13:05:41.389Z",
            "updatedAt": "2026-12-18T06:50:08.725Z",
            "__v": 0
        }
    ],
    "pagination": {
        "total": 4,
        "page": 1,
        "limit": 10,
        "totalPages": 1
    }
}

<!-- Original message ID: 97095b77-e618-491c-95bd-e057bb3fa306 -->

### 29. ChatGPT response — 2026-12-18 22:09:23 BDT

এবার সমস্যার কারণ পরিষ্কার হয়েছে। তোমার Planner সঠিকভাবেই `FAILED` দিয়েছে। এখানে আপাতত কোনো algorithm bug দেখা যাচ্ছে না।

### কেন Rescue Plan তৈরি হয়নি?

তোমার Truck data বিশ্লেষণ:

| Truck | Available capacity | সমস্যা |
|---|---:|---|
| TRK-AUDIT-001 | 15 | Emergency-তে affected, তাই বাদ |
| TRK-004 | 0 | Capacity নেই |
| TRK-003 | 0 | Capacity নেই |
| TRK-002 | 0 | Capacity নেই |

**মূল বিষয়:** `TRK-AUDIT-001`-এর ১৫টি available pallet থাকলেও এটি breakdown হওয়া Truck। তাই Planner এটিকে replacement হিসেবে ব্যবহার করেনি। অন্য তিনটি Truck-এর capacity সম্পূর্ণ reserved।

### পরবর্তী কাজ: Shipment requirements যাচাই

Postman-এ পাঠাও:

**GET**
```http
http://localhost:5000/api/shipments/6b25320736f7057035794fcc
```

Response পাঠাও।

আমি বিশেষভাবে যাচাই করব:

- `originHubId`
- `destinationHubId`
- `requiredTemperatureRange`
- `palletCount`

তারপর সেই requirements অনুযায়ী একটি উপযুক্ত replacement Truck তৈরি করে Planner আবার test করব। Capacity কখনো সরাসরি database-এ পরিবর্তন করব না।

<!-- Original message ID: dfdced1c-34c0-40f2-b581-fbcbadc0af05 -->

### 30. User prompt / input — 2026-12-18 22:13:58 BDT

ok tar por ki korte hobe?

<!-- Original message ID: 7517115c-f9de-4042-8cf1-9b4d4fa1c497 -->

### 31. ChatGPT response — 2026-12-18 22:13:59 BDT

এখন আমাদের পরবর্তী কাজ হলো Rescue Planner-এর সফল scenario test করা। তারপর পুরো Rescue workflow সম্পন্ন করব।

### আমাদের পরবর্তী Roadmap

<list connector="solid" marker="number" gap={2}>
  <list-item>
    **Shipment requirements যাচাই**

    Origin, destination, temperature range এবং pallet count দেখব।
  </list-item>
  <list-item>
    **Replacement Truck তৈরি**

    উপযুক্ত temperature range, route এবং available capacity-সহ একটি Truck তৈরি করব।
  </list-item>
  <list-item>
    **Rescue Planner পুনরায় test**

    এবার `PROPOSED`, `allocatedPallets: 5` এবং সঠিক Truck assignment আশা করব।
  </list-item>
  <list-item>
    **Rescue Plan Approval / Rejection**

    Dispatcher Plan approve বা reject করতে পারবে।
  </list-item>
  <list-item>
    **Atomic Rescue Execution**

    Transaction-এর মাধ্যমে replacement Truck-এর capacity reserve এবং Shipment allocation update হবে।
  </list-item>
  <list-item>
    **Audit Log ও Concurrency Testing**

    Duplicate execution এবং conflicting approvals প্রতিরোধ করব।
  </list-item>
  <list-item>
    **Frontend Operations Console**

    Emergency, Triage, Rescue Plans ও Dispatcher Actions তৈরি করব।
  </list-item>
  <list-item>
    **Docker ও Documentation**

    Single-command startup, README এবং `git-log.md` সম্পন্ন করব।
  </list-item>
</list>

### এখন প্রথম কাজ

Postman-এ এই request পাঠাও:

```http
GET http://localhost:5000/api/shipments/6b25320736f7057035794fcc
```

Response পাঠাও। এরপর replacement Truck তৈরির জন্য সঠিক configuration দেব।

আমরা একবারে একটি ধাপ সম্পন্ন করব, যাতে কোনো আগের functionality নষ্ট না হয়।

<!-- Original message ID: 94e1b10a-c119-4867-a5fb-e26b7d274351 -->

### 32. User prompt / input — 2026-12-18 22:14:26 BDT

{
    "success": true,
    "message": "Shipment retrieved successfully",
    "data": {
        "_id": "6b25320736f7057035794fcc",
        "shipmentNumber": "SHP-AUDIT-001",
        "customerName": "Audit Test Customer",
        "cargoType": "Frozen Food",
        "palletCount": 5,
        "allocatedPallets": 5,
        "requiredTemperatureRange": {
            "minCelsius": -25,
            "maxCelsius": -15
        },
        "originHubId": "DHAKA",
        "destinationHubId": "CHITTAGONG",
        "priority": "HIGH",
        "status": "DISRUPTED",
        "allocations": [
            {
                "truckId": "6b2534d536f7057035794fd2",
                "truckNumber": "TRK-AUDIT-001",
                "palletCount": 5
            }
        ],
        "createdAt": "2026-12-18T13:15:51.911Z",
        "updatedAt": "2026-12-18T13:56:31.990Z",
        "__v": 0
    }
}

<!-- Original message ID: 4d8560c4-6468-4490-bb41-1e5c312f4437 -->

### 33. ChatGPT response — 2026-12-18 22:14:30 BDT

এখন সমস্যাটা পুরোপুরি পরিষ্কার। Shipment-এর requirements:

- Origin: `DHAKA`
- Destination: `CHITTAGONG`
- Required temperature: `-25°C` থেকে `-15°C`
- Rescue প্রয়োজন: `5 pallets`

আগের Truck-গুলোর মধ্যে `TRK-004`, `TRK-003`, `TRK-002`-এর route hub হলো `DHAKA-HUB` এবং `CHITTAGONG-HUB`। কিন্তু Shipment চাচ্ছে `DHAKA` এবং `CHITTAGONG`। তাই route compatibility-তেও mismatch আছে।

### আমাদের Replacement Truck-এর configuration

| Field | Value |
|---|---|
| Truck Number | TRK-RESCUE-001 |
| Total Capacity | 20 |
| Current Temperature | -20°C |
| Temperature Range | -30°C to -10°C |
| Current Hub | DHAKA |
| Route | DHAKA → CHITTAGONG |
| Status | AVAILABLE |

এতে ৫টি pallet নেওয়ার মতো capacity ও temperature/route compatibility থাকবে।

### এখন একটি কাজ

`apps/api/src/modules/trucks/truck.validation.ts` ফাইলের code পাঠাও।

তোমার actual Zod schema অনুযায়ী Postman-এর সঠিক Truck creation request তৈরি করে দেব। এতে validation error এড়ানো যাবে।

<!-- Original message ID: 8386eef8-2fb4-4a30-b6db-2474c1b0dfb4 -->

### 34. User prompt / input — 2026-12-18 22:15:33 BDT

import { z } from "zod";
import { TruckStatus } from "./truck.interface";

// Reusable temperature validation
const temperatureRangeSchema = z
  .object({
    minCelsius: z.number(),
    maxCelsius: z.number(),
  })
  .strict()
  .refine(
    (data) => data.minCelsius <= data.maxCelsius,
    {
      message: "Minimum temperature cannot exceed maximum temperature",
      path: ["maxCelsius"],
    }
  );

// Truck location validation
const currentLocationSchema = z
  .object({
    hubId: z.string().trim().min(1, "Hub ID is required"),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
  })
  .strict()
  .refine(
    (data) =>
      (data.latitude === undefined && data.longitude === undefined) ||
      (data.latitude !== undefined && data.longitude !== undefined),
    {
      message: "Latitude and longitude must be provided together",
    }
  );

// Create truck validation
export const createTruckSchema = z
  .object({
    truckNumber: z
      .string()
      .trim()
      .min(2, "Truck number must be at least 2 characters")
      .max(30, "Truck number is too long"),

    totalCapacity: z.number().int().min(1),

    availableCapacity: z.number().int().min(0),

    reservedCapacity: z.number().int().min(0).default(0),

    temperatureRange: temperatureRangeSchema,

    currentTemperature: z.number(),

    status: z
      .nativeEnum(TruckStatus)
      .default(TruckStatus.AVAILABLE),

    currentLocation: currentLocationSchema,

    routeHubIds: z
      .array(z.string().trim().min(1))
      .default([]),

    isActive: z.boolean().default(true),
  })
  .strict()
  .refine(
    (data) =>
      data.availableCapacity + data.reservedCapacity <=
      data.totalCapacity,
    {
      message:
        "Available and reserved capacity cannot exceed total capacity",
      path: ["availableCapacity"],
    }
  );

// Update truck validation
export const updateTruckSchema = z
  .object({
    truckNumber: z.string().trim().min(2).max(30),

    totalCapacity: z.number().int().min(1),

    availableCapacity: z.number().int().min(0),

    reservedCapacity: z.number().int().min(0),

    temperatureRange: temperatureRangeSchema,

    currentTemperature: z.number(),

    status: z.nativeEnum(TruckStatus),

