### 9. ChatGPT response — 2026-12-19 11:49:30 BDT

দুটি compatible truck পাওয়া গেছে। নতুন test Shipment-এর জন্য `TRK-AUDIT-001` ব্যবহার করতে পারি। এর available capacity ২০ pallets এবং temperature ও route দুটোই compatible।

### Step 3: Allocation request প্রস্তুত

তোমার allocation endpoint-এ `Idempotency-Key` বাধ্যতামূলক।

তবে সঠিক request body নিশ্চিত করতে `shipment.allocation.controller.ts` ফাইলটি পাঠাও। তোমার existing allocation API অনুযায়ী request তৈরি করব, যাতে ভুল payload না যায়।

<!-- Original message ID: eb94a35d-eb75-409e-8687-6b542fbac873 -->

### 10. User prompt / input — 2026-12-19 11:49:57 BDT

import { Request, Response, NextFunction } from "express";

import ShipmentAllocationService from "./shipment.allocation.service";

class ShipmentAllocationController {
  findCompatibleTrucks = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const trucks =
        await ShipmentAllocationService.findCompatibleTrucks(
          req.params.id as string
        );

      res.status(200).json({
        success: true,
        message: "Compatible trucks retrieved successfully",
        data: trucks,
      });
    } catch (error) {
      next(error);
    }
  };

  allocateShipment = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const idempotencyKey = res.locals.idempotencyKey as string;

      const result =
        await ShipmentAllocationService.allocateShipment(
          req.params.id as string,
          idempotencyKey
        );

      res.status(result.statusCode).json(result.body);
    } catch (error) {
      next(error);
    }
  };
}

export default new ShipmentAllocationController();

<!-- Original message ID: 3eec50d4-a67e-401a-ad82-625baca5b5eb -->

### 11. ChatGPT response — 2026-12-19 11:49:57 BDT

Controller দেখে নিশ্চিত হলাম, allocation service-টি request body থেকে কোনো data নেয় না। শুধু Shipment ID এবং `Idempotency-Key` ব্যবহার করে।

### Step 3: Shipment allocate করো

**Method:** `POST`

```http
/api/shipments/6b261a8541bdff388257a52c/allocate
```

**Headers:**

| Key | Value |
|---|---|
| Content-Type | application/json |
| Idempotency-Key | `alloc-concurrency-001` |

**Body:** `none` — কোনো JSON body লাগবে না।

এটি পাঠানোর পর expected result:

- Shipment status: `BOOKED`
- Allocated pallets: `5`
- Truck: `TRK-AUDIT-001`

Response-এর সম্পূর্ণ JSON পাঠাও। এরপর Emergency তৈরি করব।

<!-- Original message ID: a2b63a76-3e1b-424c-9709-841e2b71772a -->

### 12. User prompt / input — 2026-12-19 11:50:58 BDT

{
    "success": true,
    "message": "Shipment allocated successfully",
    "data": {
        "_id": "6b261a8541bdff388257a52c",
        "shipmentNumber": "SHP-CONCURRENCY-001",
        "customerName": "Concurrency Test Customer",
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
        "status": "BOOKED",
        "allocations": [
            {
                "truckId": "6b2534d536f7057035794fd2",
                "truckNumber": "TRK-AUDIT-001",
                "palletCount": 5
            }
        ],
        "createdAt": "2026-12-19T05:47:49.834Z",
        "updatedAt": "2026-12-19T05:50:49.869Z",
        "__v": 0
    }
}

<!-- Original message ID: fb409fd1-0ca9-450a-a4c9-2b67494f9b33 -->

### 13. ChatGPT response — 2026-12-19 11:50:58 BDT

চমৎকার! Shipment allocation সফল হয়েছে। <badge color="success">Allocated</badge>

এখন আমাদের test data:

- Shipment: `SHP-CONCURRENCY-001`
- Shipment ID: `6b261a8541bdff388257a52c`
- Allocated truck: `TRK-AUDIT-001`
- Allocated pallets: `5`
- Status: `BOOKED`

### Step 4: Emergency তৈরি করো

**Method:** `POST`

```http
/api/emergencies
```

**Body → raw → JSON:**

```json
{
  "shipmentId": "6b261a8541bdff388257a52c",
  "affectedTrucks": [
    {
      "truckId": "6b2534d536f7057035794fd2",
      "palletCount": 5
    }
  ],
  "reason": "TRUCK_BREAKDOWN",
  "severity": "HIGH",
  "description": "Concurrency testing: truck breakdown during shipment",
  "reportedBy": "DISPATCHER-TEST"
}
```

Emergency তৈরি হলে response পাঠাও। এরপর rescue plan generate এবং approve করে একই plan-এ concurrent execution test করব।

<!-- Original message ID: e3055bdc-49bc-4e30-b51c-b7595f5e861c -->

### 14. User prompt / input — 2026-12-19 11:51:38 BDT

{
    "success": true,
    "message": "Emergency reported successfully",
    "data": {
        "shipmentId": "6b261a8541bdff388257a52c",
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
        "description": "Concurrency testing: truck breakdown during shipment",
        "reportedBy": "DISPATCHER-TEST",
        "resolvedAt": null,
        "resolutionNotes": null,
        "physicalTransferConfirmedAt": null,
        "physicalTransferConfirmedBy": null,
        "physicalTransferReference": null,
        "physicalTransferNotes": null,
        "_id": "6b261b6141bdff388257a52f",
        "createdAt": "2026-12-19T05:51:29.810Z",
        "updatedAt": "2026-12-19T05:51:29.810Z"
    }
}

<!-- Original message ID: 3ad28461-66b5-4237-97a5-a57fb6c39957 -->

### 15. ChatGPT response — 2026-12-19 11:51:39 BDT

Emergency সফলভাবে তৈরি হয়েছে। <badge color="success">Reported</badge>

- Emergency ID: `6b261b6141bdff388257a52f`
- Shipment: `SHP-CONCURRENCY-001`
- Affected truck: `TRK-AUDIT-001`
- Affected pallets: `5`
- Status: `REPORTED`

### Step 5: Rescue Plan generate করো

**Method:** `POST`

```http
/api/rescue-plans/generate
```

**Body → raw → JSON:**

```json
{
  "emergencyId": "6b261b6141bdff388257a52f"
}
```

Expected: planner compatible replacement truck খুঁজে ৫ pallets-এর rescue recommendation তৈরি করবে।

Response-এর JSON পাঠাও। এরপর approve করে concurrency test-এর প্রস্তুতি নেব।

<!-- Original message ID: 8b712251-2974-4c50-bb2d-dc934cfd9a96 -->

### 16. User prompt / input — 2026-12-19 11:52:21 BDT

{
    "success": true,
    "message": "A complete rescue recommendation was generated",
    "data": {
        "emergencyId": "6b261b6141bdff388257a52f",
        "shipmentId": "6b261a8541bdff388257a52c",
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
                    "capacityAvailable": 15
                },
                "reasons": [
                    "Truck temperature range supports cargo requirements",
                    "Current truck temperature is within cargo requirements",
                    "Truck route covers shipment origin and destination",
                    "Available capacity: 15 pallets",
                    "Current hub: DHAKA"
                ]
            }
        ],
        "plannerVersion": "1.0.0",
        "generatedAt": "2026-12-19T05:52:14.161Z",
        "approvedBy": null,
        "approvedAt": null,
        "rejectedBy": null,
        "rejectedAt": null,
        "rejectionReason": null,
        "executedAt": null,
        "executionNotes": null,
        "_id": "6b261b8e41bdff388257a531",
        "createdAt": "2026-12-19T05:52:14.173Z",
        "updatedAt": "2026-12-19T05:52:14.173Z",
        "__v": 0
    }
}

<!-- Original message ID: 70c6a8c3-eb05-47fb-b587-ce158a5de6bd -->

### 17. ChatGPT response — 2026-12-19 11:52:22 BDT

দারুণ! Rescue Plan সফলভাবে generate হয়েছে। <badge color="success">PROPOSED</badge>

পরীক্ষার তথ্য:

- Rescue Plan ID: `6b261b8e41bdff388257a531`
- Required pallets: `5`
- Allocated pallets: `5`
- Unallocated pallets: `0`
- Replacement truck: `TRK-RESCUE-001`
- Available capacity: `15`
- Compatibility score: `100`

### Step 6: Rescue Plan approve করো

**Method:** `PATCH`

```http
/api/rescue-plans/6b261b8e41bdff388257a531/approve
```

**Body → raw → JSON:**

```json
{
  "approvedBy": "DISPATCHER-TEST"
}
```

Approve response পাঠাও। এরপর একই approved plan-এ দুটি concurrent execution request পাঠানোর পদ্ধতি দেখাব।

**মনে রেখো:** এখনো execution বা physical cargo transfer করিনি। এটি শুধু test environment-এর workflow।

<!-- Original message ID: 244c2e23-4b0b-4903-b5de-bb7b6e9ac1ce -->

### 18. User prompt / input — 2026-12-19 11:54:33 BDT

{
    "success": true,
    "message": "Rescue plan approved successfully",
    "data": {
        "_id": "6b261b8e41bdff388257a531",
        "emergencyId": "6b261b6141bdff388257a52f",
        "shipmentId": "6b261a8541bdff388257a52c",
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
                    "capacityAvailable": 15
                },
                "reasons": [
                    "Truck temperature range supports cargo requirements",
                    "Current truck temperature is within cargo requirements",
                    "Truck route covers shipment origin and destination",
                    "Available capacity: 15 pallets",
                    "Current hub: DHAKA"
                ]
            }
        ],
        "plannerVersion": "1.0.0",
        "generatedAt": "2026-12-19T05:52:14.161Z",
        "approvedBy": "DISPATCHER-TEST",
        "approvedAt": "2026-12-19T05:54:21.783Z",
        "rejectedBy": null,
        "rejectedAt": null,
        "rejectionReason": null,
        "executedAt": null,
        "executionNotes": null,
        "createdAt": "2026-12-19T05:52:14.173Z",
        "updatedAt": "2026-12-19T05:54:21.783Z",
        "__v": 0
    }
}

<!-- Original message ID: 2fe31f3f-bced-4fa3-aadf-8908bf2dca94 -->

### 19. ChatGPT response — 2026-12-19 11:54:35 BDT

Rescue Plan সফলভাবে approve হয়েছে। <badge color="success">APPROVED</badge>

এখন concurrency test-এর জন্য সব প্রস্তুত।

### Step 7: দুটি concurrent execution request পাঠাও

আমরা একই সময়ে একই Rescue Plan-এ দুটি request পাঠাব।

**Endpoint:**

```http
POST /api/rescue-plans/6b261b8e41bdff388257a531/execute
```

**Body:**

```json
{
  "executedBy": "DISPATCHER-TEST"
}
```

### Postman দিয়ে test করার পদ্ধতি

Postman-এর Collection Runner ব্যবহার করে একই request দুটি iteration-এ চালালে request দুটি ধারাবাহিকভাবে যেতে পারে। এটি প্রকৃত concurrency নিশ্চিত করে না।

তাই এবার Node.js দিয়ে একই সময়ে দুটি HTTP request পাঠাব।

তোমার project-এর `apps/api` folder-এ নতুন temporary file তৈরি করো:

`concurrency-test.js`

এরপর নিচের code বসাও:

```js
const url =
  "http://localhost:5000/api/rescue-plans/6b261b8e41bdff388257a531/execute";

const payload = {
  executedBy: "DISPATCHER-TEST",
};

async function executeRequest(requestNumber) {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    return {
      request: requestNumber,
      status: response.status,
      response: data,
    };
  } catch (error) {
    return {
      request: requestNumber,
      error: error.message,
    };
  }
}

async function runConcurrencyTest() {
  console.log("Starting concurrent execution test...");

  const results = await Promise.all([
    executeRequest(1),
    executeRequest(2),
  ]);

  console.log(
    JSON.stringify(results, null, 2)
  );
}

runConcurrencyTest();
```

Run:

```bash
node concurrency-test.js
```

<text color="warning" weight="medium" size="sm">সতর্কতা</text>

এটি বাস্তব database পরিবর্তন করবে। তোমার local test database-এই চালাবে, production-এ নয়।

**Expected behavior:** একটি request সফল হবে এবং অন্যটি conflict বা transaction-related error পেতে পারে। ঠিক কোন response আসবে, সেটি actual result দেখে যাচাই করব।

Output এখানে পাঠাও।

<!-- Original message ID: 9f54d893-f82d-4bc6-b6d1-4571c892b627 -->

### 20. User prompt / input — 2026-12-19 11:55:34 BDT

{
    "success": true,
    "message": "Rescue plan executed successfully. Physical cargo transfer confirmation is pending.",
    "data": {
        "rescuePlan": {
            "_id": "6b261b8e41bdff388257a531",
            "emergencyId": "6b261b6141bdff388257a52f",
            "shipmentId": "6b261a8541bdff388257a52c",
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
                    "truckId": "6b255c64dc70937acb8aae45",
                    "truckNumber": "TRK-RESCUE-001",
                    "palletCount": 5,
                    "score": 100,
                    "compatibility": {
                        "temperatureCompatible": true,
                        "routeCompatible": true,
                        "capacityAvailable": 15
                    },
                    "reasons": [
                        "Truck temperature range supports cargo requirements",
                        "Current truck temperature is within cargo requirements",
                        "Truck route covers shipment origin and destination",
                        "Available capacity: 15 pallets",
                        "Current hub: DHAKA"
                    ]
                }
            ],
            "plannerVersion": "1.0.0",
            "generatedAt": "2026-12-19T05:52:14.161Z",
            "approvedBy": "DISPATCHER-TEST",
            "approvedAt": "2026-12-19T05:54:21.783Z",
            "rejectedBy": null,
            "rejectedAt": null,
            "rejectionReason": null,
            "executedAt": "2026-12-19T05:55:19.086Z",
            "executionNotes": "Database allocation reassignment executed by DISPATCHER-TEST. Physical cargo transfer confirmation is pending.",
            "createdAt": "2026-12-19T05:52:14.173Z",
            "updatedAt": "2026-12-19T05:55:19.087Z",
            "__v": 0
        },
        "shipment": {
            "_id": "6b261a8541bdff388257a52c",
            "shipmentNumber": "SHP-CONCURRENCY-001",
            "customerName": "Concurrency Test Customer",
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
                    "truckId": "6b255c64dc70937acb8aae45",
                    "truckNumber": "TRK-RESCUE-001",
                    "palletCount": 5
                }
            ],
            "createdAt": "2026-12-19T05:47:49.834Z",
            "updatedAt": "2026-12-19T05:55:19.202Z",
            "__v": 1
        },
        "emergency": {
            "id": "6b261b6141bdff388257a52f",
            "status": "ACTION_REQUIRED"
        },
        "message": "Rescue plan executed successfully. Physical cargo transfer confirmation is pending."
    }
}

<!-- Original message ID: 523d9f36-eee2-4397-9257-d1313842044c -->

### 21. ChatGPT response — 2026-12-19 11:55:34 BDT

প্রথম execution সফল হয়েছে! <badge color="success">EXECUTED</badge>

Response অনুযায়ী database reassignment সম্পন্ন হয়েছে:

- Rescue Plan: `EXECUTED`
- Shipment allocation: `TRK-RESCUE-001` — ৫ pallets
- Shipment status: `DISRUPTED`
- Emergency status: `ACTION_REQUIRED`
- Physical transfer: এখনো pending

এটি সঠিক workflow: database allocation পরিবর্তন হয়েছে, কিন্তু বাস্তবে cargo transfer নিশ্চিত না হওয়া পর্যন্ত shipment `IN_TRANSIT` হবে না।

### এখন concurrency result যাচাই করতে হবে

তুমি যে JSON পাঠিয়েছ, সেটি একটি successful response। কিন্তু concurrency test-এর আসল ফলাফল জানতে `Promise.all()`-এর সম্পূর্ণ output প্রয়োজন।

`concurrency-test.js` চালানোর পর terminal-এ দুটি result থাকার কথা:

1. Request 1 — status ও response
2. Request 2 — status ও response

**দুটো result-সহ সম্পূর্ণ terminal output পাঠাও।**

বিশেষ করে যাচাই করব:
- একটি request সফল হয়েছে কি না।
- দ্বিতীয় request প্রত্যাখ্যাত হয়েছে কি না।
- capacity একবারের বেশি পরিবর্তিত হয়েছে কি না।
- duplicate audit log তৈরি হয়েছে কি না।

এখন `confirm-transfer` endpoint ব্যবহার কোরো না। বাস্তবে cargo transfer না হলে confirmation দেওয়া যাবে না।

<!-- Original message ID: aa5f34e7-31e9-46e3-8079-cba9e8d5dc67 -->

### 22. User prompt / input — 2026-12-19 11:57:14 BDT

(node:6576) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
PATCH /api/rescue/6b255cc2dc70937acb8aae46/approve 409 104.565 ms - 99
(node:6576) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
PATCH /api/rescue/6b261b8e41bdff388257a531/approve 200 96.463 ms - 1132
(node:6576) [MONGOOSE] Warning: mongoose: the `new` option for `findOneAndUpdate()` and `findOneAndReplace()` is deprecated. Use `returnDocument: 'after'` instead.
POST /api/rescue/6b261b8e41bdff388257a531/execute 200 182.739 ms - 2031

<!-- Original message ID: d0e52978-ba37-4c2c-bc7b-352b2db40d37 -->

### 23. ChatGPT response — 2026-12-19 11:57:14 BDT

তোমার terminal log দেখে একটি বিষয় নিশ্চিত: নতুন Rescue Plan-এর approval এবং execution সফল হয়েছে।

তবে **এখনো concurrency test-এর ফলাফল নিশ্চিত হয়নি।**

### Terminal log analysis

| Request | HTTP status | Result |
|---|---:|---|
| পুরোনো Rescue Plan approve | 409 | প্রত্যাশিত rejection |
| নতুন Rescue Plan approve | 200 | সফল |
| নতুন Rescue Plan execute | 200 | সফল |

এখানে নতুন plan-এর জন্য মাত্র একটি `POST /execute` request দেখা যাচ্ছে। দ্বিতীয় request-এর log নেই।

### Mongoose warning

এই warning-টিও ঠিক করা উচিত:

```text
The `new` option is deprecated.
Use `returnDocument: 'after'` instead.
```

যেসব `findOneAndUpdate()`-এ আছে:

```ts
{ new: true, runValidators: true }
```

সেগুলো পরিবর্তন করে:

```ts
{ returnDocument: "after", runValidators: true }
```

করতে হবে। তবে এটি concurrency failure নয়; এটি deprecation warning।

### এখন একটি কাজ করো

`concurrency-test.js`-এর সম্পূর্ণ terminal output পাঠাও—বিশেষ করে `Promise.all()`-এর দুটি result।

আমাদের লক্ষ্য:

- Request 1: `200`
- Request 2: `409` বা transaction conflict
- Truck capacity পরিবর্তন: একবার
- Shipment reassignment: একবার
- Execution audit event: একবার

**দুটি response না দেখা পর্যন্ত concurrency protection সফল হয়েছে বলে সিদ্ধান্ত দেব না।**

<!-- Original message ID: 5b75cb4a-4b8c-48d4-a2b9-c21ab2e112da -->

### 24. User prompt / input — 2026-12-19 11:58:05 BDT

`concurrency-test.js`  kothai theke kivabe bujhsi na to

<!-- Original message ID: f7200d6c-d400-4cd7-a078-f0e074d0b5ef -->

### 25. ChatGPT response — 2026-12-19 11:58:06 BDT

সমস্যা নেই। ধাপে ধাপে দেখাচ্ছি। `concurrency-test.js` হলো আমাদের তৈরি করা একটি temporary JavaScript file, যেটি দিয়ে একই সময়ে দুটি API request পাঠাব।

### Step 1: VS Code-এ file তৈরি করো

তোমার project-এর এই folder-এ যাও:

```text
D:\cold-chain-platform\apps\api
```

VS Code-এর Explorer থেকে `apps/api` folder-এর উপর Right Click → **New File** নির্বাচন করো।

ফাইলের নাম দাও:

`concurrency-test.js`

<AsyncImage query="Visual Studio Code Explorer create new file context menu New File" aspectRatio="16:9" width="100%" />

### Step 2: এই সম্পূর্ণ code paste করো

<CodeBlock language="javascript" editable>
const url =
  "http://localhost:5000/api/rescue-plans/6b261b8e41bdff388257a531/execute";

const payload = {
  executedBy: "DISPATCHER-TEST",
};

async function executeRequest(requestNumber) {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    return {
      request: requestNumber,
      status: response.status,
      response: data,
    };
  } catch (error) {
    return {
      request: requestNumber,
      error: error.message,
    };
  }
}

async function runConcurrencyTest() {
  console.log("Starting concurrent execution test...");

  const results = await Promise.all([
    executeRequest(1),
    executeRequest(2),
  ]);

  console.log(JSON.stringify(results, null, 2));
}

runConcurrencyTest();
</CodeBlock>

Save করো: `Ctrl + S`

### Step 3: Terminal থেকে run করো

VS Code Terminal খুলে:

```bash
cd apps/api
```

যদি আগে থেকেই `apps/api` folder-এ থাকো, তাহলে শুধু:

```bash
node concurrency-test.js
```

<text color="warning" weight="medium" size="sm">সতর্কতা</text>

আগের test-এ ব্যবহৃত Rescue Plan ইতিমধ্যে `EXECUTED` হয়েছে। তাই এই script চালালে দুটি request-ই reject হওয়ার কথা। প্রকৃত concurrency test-এর জন্য নতুন `APPROVED` Rescue Plan লাগবে।

**এখন শুধু file তৈরি করে code paste করো।** তারপর `done` বলো।

<!-- Original message ID: 273d8349-fcd7-4d45-a31c-9da4c9a6b082 -->

### 26. User prompt / input — 2026-12-19 12:00:57 BDT

[Image attachment in original message: asset_pointer=sediment://file_00000000d6b48211816a6a6ea7f9f649; dimensions=278x242; size_bytes=6028. Image bytes are not embedded here.]node concurrency-test.js
Starting concurrent execution test...
[
  {
    "request": 1,
    "error": "Unexpected token '<', \"<!DOCTYPE \"... is not valid JSON"
  },
  {
    "request": 2,
    "error": "Unexpected token '<', \"<!DOCTYPE \"... is not valid JSON"
  }
]

<!-- Original message ID: 88caac47-add7-41aa-a66a-43e1aeec4b38 -->

### 27. ChatGPT response — 2026-12-19 12:00:59 BDT

তোমার screenshot এবং terminal output দেখে সমস্যাটা বুঝতে পেরেছি। `concurrency-test.js` ঠিকভাবে run হয়েছে। কিন্তু API URL-এ route-এর নাম ভুল দেওয়া হয়েছে।

তোমার terminal log-এ আগে দেখা গেছে:

```text
PATCH /api/rescue/.../approve
POST /api/rescue/.../execute
```

কিন্তু আমাদের script-এ ছিল `/api/rescue-plans/`।

### Step 1: URL ঠিক করো

`apps/api/concurrency-test.js` ফাইল খোলো।

এই অংশটি:

```js
const url =
  "http://localhost:5000/api/rescue-plans/6b261b8e41bdff388257a531/execute";
```

পরিবর্তন করে লেখো:

```js
const url =
  "http://localhost:5000/api/rescue/6b261b8e41bdff388257a531/execute";
```

### Step 2: Save করে run করো

```bash
node concurrency-test.js
```

আগের Rescue Plan ইতিমধ্যে `EXECUTED`, তাই এই plan দিয়ে শুধু rejection যাচাই হবে। প্রকৃত concurrency test-এর জন্য নতুন approved plan লাগবে।

**এখন URL পরিবর্তন করে run করো এবং সম্পূর্ণ output পাঠাও।**

<!-- Original message ID: cc6361b5-398b-4959-8fd7-7c4e7b1c9176 -->

### 28. User prompt / input — 2026-12-19 12:02:04 BDT

node concurrency-test.js
Starting concurrent execution test...
[
  {
    "request": 1,
    "status": 409,
    "response": {
      "success": false,
      "message": "Rescue plan not found, not approved, incomplete, or already processed",
      "errors": null
    }
  },
  {
    "request": 2,
    "status": 409,
    "response": {
      "success": false,
      "message": "Rescue plan not found, not approved, incomplete, or already processed",
      "errors": null
    }
  }
]

<!-- Original message ID: 8eb8c435-7b91-4b7a-a0be-6f9da9ec9d80 -->

### 29. ChatGPT response — 2026-12-19 12:02:06 BDT

এবার script সঠিকভাবে কাজ করেছে! দুটি request-ই API-তে পৌঁছেছে এবং দুটিই `409 Conflict` পেয়েছে।

<badge color="success">API rejection verified</badge>

### কেন দুটি request-ই 409 পেল?

কারণ আমরা যে Rescue Plan ID ব্যবহার করেছি:

`6b261b8e41bdff388257a531`

এটি আগেই `EXECUTED` হয়ে গেছে।

তাই দুটি request-ই execution service-এর conditional status check-এ প্রত্যাখ্যাত হয়েছে।

**তবে এটি এখনো প্রকৃত concurrency protection test নয়।** কারণ plan আগেই execute করা ছিল।

### এবার প্রকৃত concurrency test

আমাদের নতুন Shipment → Emergency → Rescue Plan → Approval তৈরি করতে হবে। তারপর approved plan-এ একসঙ্গে দুটি execution request পাঠাব।

প্রথমে নতুন Shipment তৈরি করো।

**POST** `/api/shipments`

```json
{
  "shipmentNumber": "SHP-CONCURRENCY-002",
  "customerName": "Concurrency Test Customer 2",
  "cargoType": "Frozen Food",
  "palletCount": 5,
  "requiredTemperatureRange": {
    "minCelsius": -25,
    "maxCelsius": -15
  },
  "originHubId": "DHAKA",
  "destinationHubId": "CHITTAGONG",
  "priority": "HIGH"
}
```

আগের মতোই response পাঠাও।

এবার নতুন plan-এর ক্ষেত্রে প্রত্যাশা হলো: একটি execution সফল হবে, অন্যটি conflict পাবে। বাস্তব output দিয়ে সেটি যাচাই করব।

<!-- Original message ID: 549327cf-91e7-408e-a1a5-e9d0bc0f0afb -->

### 30. User prompt / input — 2026-12-19 12:03:48 BDT

{
    "success": true,
    "message": "Shipment created successfully",
    "data": {
        "shipmentNumber": "SHP-CONCURRENCY-002",
        "customerName": "Concurrency Test Customer 2",
        "cargoType": "Frozen Food",
        "palletCount": 5,
        "allocatedPallets": 0,
        "requiredTemperatureRange": {
            "minCelsius": -25,
            "maxCelsius": -15
        },
        "originHubId": "DHAKA",
        "destinationHubId": "CHITTAGONG",
        "priority": "HIGH",
        "status": "PENDING",
        "allocations": [],
        "_id": "6b261e1b41bdff388257a537",
        "createdAt": "2026-12-19T06:03:07.115Z",
        "updatedAt": "2026-12-19T06:03:07.115Z",
        "__v": 0
    }
}

<!-- Original message ID: 0ac4e351-fa81-4088-a434-c9e0c7259cff -->

### 31. ChatGPT response — 2026-12-19 12:03:49 BDT

নতুন Shipment সফলভাবে তৈরি হয়েছে। <badge color="success">Created</badge>

- Shipment: `SHP-CONCURRENCY-002`
- Shipment ID: `6b261e1b41bdff388257a537`
- Required pallets: `5`
- Status: `PENDING`

### Step 2: Compatible trucks check

**GET**

```http
/api/shipments/6b261e1b41bdff388257a537/compatible-trucks
```

আগের test-এর পর truck capacity পরিবর্তিত হয়েছে, তাই আবার check করছি।

Response-এর JSON পাঠাও। এরপর allocation করব।

<!-- Original message ID: e76c454e-647a-4d33-b581-aefb9e1ac712 -->

### 32. User prompt / input — 2026-12-19 12:04:29 BDT

{
    "success": true,
    "message": "Compatible trucks retrieved successfully",
    "data": [
        {
            "currentLocation": {
                "hubId": "DHAKA"
            },
            "_id": "6b2534d536f7057035794fd2",
            "truckNumber": "TRK-AUDIT-001",
            "totalCapacity": 20,
            "availableCapacity": 20,
            "reservedCapacity": 0,
            "temperatureRange": {
                "minCelsius": -30,
                "maxCelsius": -15
            },
            "currentTemperature": -20,
            "status": "AVAILABLE",
            "routeHubIds": [
                "DHAKA",
                "CHITTAGONG"
            ],
            "isActive": true,
            "createdAt": "2026-12-18T13:27:49.326Z",
            "updatedAt": "2026-12-19T05:55:19.177Z",
            "__v": 0
        },
        {
            "currentLocation": {
                "hubId": "DHAKA"
            },
            "_id": "6b255c64dc70937acb8aae45",
            "truckNumber": "TRK-RESCUE-001",
            "totalCapacity": 20,
            "availableCapacity": 10,
            "reservedCapacity": 10,
            "temperatureRange": {
                "minCelsius": -30,
                "maxCelsius": -10
            },
            "currentTemperature": -20,
            "status": "AVAILABLE",
            "routeHubIds": [
                "DHAKA",
                "CHITTAGONG"
            ],
            "isActive": true,
            "createdAt": "2026-12-18T16:16:36.100Z",
            "updatedAt": "2026-12-19T05:55:19.146Z",
            "__v": 0
        }
    ]
}

<!-- Original message ID: 30e0aefc-4802-4832-8aee-823d75c5bf1b -->

### 33. ChatGPT response — 2026-12-19 12:04:30 BDT

দুটি compatible truck পাওয়া গেছে। `TRK-AUDIT-001`-এর available capacity ২০ pallets, তাই এটিই ব্যবহার করব।

### Step 3: Shipment allocate করো

**POST**

```http
/api/shipments/6b261e1b41bdff388257a537/allocate
```

**Headers:**

| Key | Value |
|---|---|
| Content-Type | application/json |
| Idempotency-Key | `alloc-concurrency-002` |

**Body:** `none`

Request পাঠিয়ে response দাও। এরপর Emergency তৈরি করব।

<!-- Original message ID: d5b6758a-2995-4667-aadd-fd68eeda9f64 -->

### 34. User prompt / input — 2026-12-19 12:05:48 BDT

{
    "success": true,
    "message": "Shipment allocated successfully",
    "data": {
        "_id": "6b261e1b41bdff388257a537",
        "shipmentNumber": "SHP-CONCURRENCY-002",
        "customerName": "Concurrency Test Customer 2",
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
        "status": "BOOKED",
        "allocations": [
            {
                "truckId": "6b2534d536f7057035794fd2",
                "truckNumber": "TRK-AUDIT-001",
                "palletCount": 5
            }
        ],
        "createdAt": "2026-12-19T06:03:07.115Z",
        "updatedAt": "2026-12-19T06:05:36.473Z",
        "__v": 0
    }
}

<!-- Original message ID: 9d7a5e5e-385d-4de4-b619-a785d5e9d584 -->

### 35. ChatGPT response — 2026-12-19 12:05:48 BDT

Shipment allocation সফল হয়েছে। <badge color="success">BOOKED</badge>

- Shipment ID: `6b261e1b41bdff388257a537`
- Truck: `TRK-AUDIT-001`
- Allocated pallets: `5`

### Step 4: নতুন Emergency তৈরি করো

**POST** `/api/emergencies`

Body → raw → JSON:

```json
{
  "shipmentId": "6b261e1b41bdff388257a537",
  "affectedTrucks": [
    {
      "truckId": "6b2534d536f7057035794fd2",
      "palletCount": 5
    }
  ],
  "reason": "TRUCK_BREAKDOWN",
  "severity": "HIGH",
  "description": "Second concurrency test: truck breakdown",
  "reportedBy": "DISPATCHER-TEST"
}
```

Emergency তৈরি হলে response পাঠাও। এরপর Rescue Plan generate ও approve করব।

<!-- Original message ID: 4228190e-46dd-4d8a-85ae-8c5956251d2e -->

### 36. User prompt / input — 2026-12-19 12:06:30 BDT

{
    "success": true,
    "message": "Emergency reported successfully",
    "data": {
        "shipmentId": "6b261e1b41bdff388257a537",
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
        "description": "Second concurrency test: truck breakdown",
        "reportedBy": "DISPATCHER-TEST",
        "resolvedAt": null,
        "resolutionNotes": null,
        "physicalTransferConfirmedAt": null,
        "physicalTransferConfirmedBy": null,
        "physicalTransferReference": null,
        "physicalTransferNotes": null,
        "_id": "6b261edc41bdff388257a53a",
        "createdAt": "2026-12-19T06:06:20.643Z",
        "updatedAt": "2026-12-19T06:06:20.643Z"
    }
}

<!-- Original message ID: 97a90b3e-93be-4e08-a538-7a90ab1572f1 -->

### 37. ChatGPT response — 2026-12-19 12:06:35 BDT

নতুন Emergency সফলভাবে তৈরি হয়েছে। <badge color="success">REPORTED</badge>

- Emergency ID: `6b261edc41bdff388257a53a`
- Shipment ID: `6b261e1b41bdff388257a537`
- Affected truck: `TRK-AUDIT-001`
- Affected pallets: `5`

### Step 5: Rescue Plan generate করো

**Method:** `POST`

```http
/api/rescue/generate
```

**Body → raw → JSON:**

```json
{
  "emergencyId": "6b261edc41bdff388257a53a"
}
```

Response পাঠাও। এরপর নতুন Rescue Plan approve করে প্রকৃত concurrency test চালাব।

<!-- Original message ID: bb3c9842-e4b6-491d-ba85-1718f2150040 -->

### 38. User prompt / input — 2026-12-19 12:07:04 BDT

{
    "success": true,
    "message": "A complete rescue recommendation was generated",
    "data": {
        "emergencyId": "6b261edc41bdff388257a53a",
        "shipmentId": "6b261e1b41bdff388257a537",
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
                    "capacityAvailable": 10
                },
                "reasons": [
                    "Truck temperature range supports cargo requirements",
                    "Current truck temperature is within cargo requirements",
                    "Truck route covers shipment origin and destination",
                    "Available capacity: 10 pallets",
                    "Current hub: DHAKA"
                ]
            }
        ],
        "plannerVersion": "1.0.0",
        "generatedAt": "2026-12-19T06:06:56.374Z",
        "approvedBy": null,
        "approvedAt": null,
        "rejectedBy": null,
        "rejectedAt": null,
        "rejectionReason": null,
        "executedAt": null,
        "executionNotes": null,
        "_id": "6b261f0041bdff388257a53c",
        "createdAt": "2026-12-19T06:06:56.383Z",
        "updatedAt": "2026-12-19T06:06:56.383Z",
        "__v": 0
    }
}

<!-- Original message ID: 88bd511d-3087-4f90-9e92-6c1c302112c6 -->

### 39. ChatGPT response — 2026-12-19 12:07:05 BDT

নতুন Rescue Plan সফলভাবে generate হয়েছে। <badge color="success">PROPOSED</badge>

Test details:

- Rescue Plan ID: `6b261f0041bdff388257a53c`
- Required pallets: `5`
- Allocated pallets: `5`
- Unallocated pallets: `0`
- Replacement truck: `TRK-RESCUE-001`
- Available capacity: `10`
- Compatibility score: `100`

### Step 6: Rescue Plan approve করো

**Method:** `PATCH`

```http
/api/rescue/6b261f0041bdff388257a53c/approve
```

**Body → raw → JSON:**

```json
{
  "approvedBy": "DISPATCHER-TEST"
}
```

Approval successful হলে response পাঠাও। এরপর একই approved plan-এ দুটি request একসঙ্গে পাঠিয়ে concurrency test করব।

<!-- Original message ID: 8c56b2d4-7aa7-4ebd-8ee1-9e5dead075ea -->

### 40. User prompt / input — 2026-12-19 12:07:41 BDT

{
    "success": true,
    "message": "Rescue plan approved successfully",
    "data": {
        "_id": "6b261f0041bdff388257a53c",
        "emergencyId": "6b261edc41bdff388257a53a",
        "shipmentId": "6b261e1b41bdff388257a537",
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
                    "capacityAvailable": 10
                },
                "reasons": [
                    "Truck temperature range supports cargo requirements",
                    "Current truck temperature is within cargo requirements",
                    "Truck route covers shipment origin and destination",
                    "Available capacity: 10 pallets",
                    "Current hub: DHAKA"
                ]
            }
        ],
        "plannerVersion": "1.0.0",
        "generatedAt": "2026-12-19T06:06:56.374Z",
        "approvedBy": "DISPATCHER-TEST",
        "approvedAt": "2026-12-19T06:07:34.560Z",
        "rejectedBy": null,
        "rejectedAt": null,
        "rejectionReason": null,
        "executedAt": null,
        "executionNotes": null,
        "createdAt": "2026-12-19T06:06:56.383Z",
        "updatedAt": "2026-12-19T06:07:34.561Z",
        "__v": 0
    }
}

<!-- Original message ID: 367efa86-e7d1-49eb-80f1-079d03131db7 -->

### 41. ChatGPT response — 2026-12-19 12:07:44 BDT

নতুন Rescue Plan সফলভাবে approve হয়েছে। <badge color="success">APPROVED</badge>

এবার আমরা প্রকৃত concurrency test চালানোর জন্য প্রস্তুত।

### Step 7: `concurrency-test.js` আপডেট করো

আগের file-এ URL পরিবর্তন করে নতুন Rescue Plan ID বসাও:

```js
const url =
  "http://localhost:5000/api/rescue/6b261f0041bdff388257a53c/execute";
```

অন্য কোনো code পরিবর্তন করতে হবে না।

### Step 8: দুটি request একই সময়ে পাঠাও

প্রথমে নিশ্চিত করো backend server চালু আছে। তারপর `apps/api` terminal-এ চালাও:

```bash
node concurrency-test.js
```

আমাদের প্রত্যাশিত ফলাফল:

| Request | Expected HTTP status |
|---|---:|
| Request 1 | 200 |
| Request 2 | 409 |

একটি request সফল হয়ে Rescue Plan `EXECUTED` করবে। অন্যটি একই plan দ্বিতীয়বার execute করতে পারবে না।

**গুরুত্বপূর্ণ:** ফলাফল এখনো নিশ্চিত নয়। প্রকৃত output দেখে concurrency protection যাচাই করব।

সম্পূর্ণ terminal output পাঠাও।

<!-- Original message ID: 94699fe5-3233-4868-9168-627049115ff7 -->

### 42. User prompt / input — 2026-12-19 12:08:45 BDT

$ node concurrency-test.js
Starting concurrent execution test...
[
  {
    "request": 1,
    "status": 200,
    "response": {
      "success": true,
      "message": "Rescue plan executed successfully. Physical cargo transfer confirmation is pending.",
      "data": {
        "rescuePlan": {
          "_id": "6b261f0041bdff388257a53c",
          "emergencyId": "6b261edc41bdff388257a53a",
          "shipmentId": "6b261e1b41bdff388257a537",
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
              "truckId": "6b255c64dc70937acb8aae45",
              "truckNumber": "TRK-RESCUE-001",
              "palletCount": 5,
              "score": 100,
              "compatibility": {
                "temperatureCompatible": true,
                "routeCompatible": true,
                "capacityAvailable": 10
              },
              "reasons": [
                "Truck temperature range supports cargo requirements",
                "Current truck temperature is within cargo requirements",
                "Truck route covers shipment origin and destination",
                "Available capacity: 10 pallets",
                "Current hub: DHAKA"
              ]
            }
          ],
          "plannerVersion": "1.0.0",
          "generatedAt": "2026-12-19T06:06:56.374Z",
          "approvedBy": "DISPATCHER-TEST",
          "approvedAt": "2026-12-19T06:07:34.560Z",
          "rejectedBy": null,
          "rejectedAt": null,
          "rejectionReason": null,
          "executedAt": "2026-12-19T06:08:20.933Z",
          "executionNotes": "Database allocation reassignment executed by DISPATCHER-TEST. Physical cargo transfer confirmation is pending.",
          "createdAt": "2026-12-19T06:06:56.383Z",
          "updatedAt": "2026-12-19T06:08:20.941Z",
          "__v": 0
        },
        "shipment": {
          "_id": "6b261e1b41bdff388257a537",
          "shipmentNumber": "SHP-CONCURRENCY-002",
          "customerName": "Concurrency Test Customer 2",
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
              "truckId": "6b255c64dc70937acb8aae45",
              "truckNumber": "TRK-RESCUE-001",
              "palletCount": 5
            }
          ],
          "createdAt": "2026-12-19T06:03:07.115Z",
          "updatedAt": "2026-12-19T06:08:21.209Z",
          "__v": 1
        },
        "emergency": {
          "id": "6b261edc41bdff388257a53a",
          "status": "ACTION_REQUIRED"
        },
        "message": "Rescue plan executed successfully. Physical cargo transfer confirmation is pending."
      }
    }
  },
  {
    "request": 2,
    "status": 409,
    "response": {
      "success": false,
      "message": "Rescue plan not found, not approved, incomplete, or already processed",
      "errors": null
    }
  }
]

<!-- Original message ID: 601456cb-3681-4d74-bc20-7912b6d65238 -->

### 43. ChatGPT response — 2026-12-19 12:08:51 BDT

অসাধারণ! আমাদের প্রকৃত concurrency test **সফল হয়েছে।** <badge color="success">PASSED</badge>

তোমার দেওয়া output-এ ঠিক প্রত্যাশিত ফলাফল পাওয়া গেছে।

## Concurrency test result

<box border radius="lg" gap={3} padding={3}>
  <row align="center" justify="between">
    **Request 1**
    <badge color="success">200 — SUCCESS</badge>
  </row>
  Rescue Plan সফলভাবে `EXECUTED` হয়েছে।
  <divider color="subtle"/>
  <row align="center" justify="between">
    **Request 2**
    <badge color="success">409 — CONFLICT</badge>
  </row>
  একই Rescue Plan দ্বিতীয়বার execute করতে পারেনি।
</box>

### কী কী প্রমাণিত হলো?

1. একই সময়ে দুটি execution request পাঠানো হয়েছে।
2. একটি request সফল হয়েছে।
3. অন্য request conditional status check-এ প্রত্যাখ্যাত হয়েছে।
4. Rescue Plan-এর status `EXECUTED` হয়েছে মাত্র একবার।

এটি আমাদের atomic plan-claim mechanism-এর concurrency protection সফলভাবে কাজ করার প্রমাণ।

## Step 9: Database consistency যাচাই

এবার নিশ্চিত করব যে capacity এবং shipment allocation-ও একবারই পরিবর্তিত হয়েছে।

**Postman request:**

```http
GET /api/trucks
```

Response-এ এই দুটি truck-এর তথ্য খুঁজে দেখো:

| Truck | Expected available | Expected reserved |
|---|---:|---:|
| TRK-AUDIT-001 | 20 | 0 |
| TRK-RESCUE-001 | 5 | 15 |

এগুলো আগের test-গুলোর capacity পরিবর্তন হিসাব করে পাওয়া প্রত্যাশিত মান।

**এখন `GET /api/trucks` response পাঠাও।** এরপর audit logs যাচাই করে এই concurrency test-এর চূড়ান্ত ফলাফল নির্ধারণ করব।

মনে রেখো, Shipment এখনো `DISRUPTED` থাকবে। বাস্তবে cargo transfer নিশ্চিত না হওয়া পর্যন্ত physical transfer confirmation দেবে না।

<!-- Original message ID: 2e6d60ab-ed56-42e3-900e-5cc113cb0d0c -->

### 44. User prompt / input — 2026-12-19 12:10:56 BDT

{
    "success": true,
    "message": "Trucks retrieved successfully",
    "data": [
        {
            "_id": "6b255c64dc70937acb8aae45",
            "truckNumber": "TRK-RESCUE-001",
            "totalCapacity": 20,
            "availableCapacity": 5,
            "reservedCapacity": 15,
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
            "createdAt": "2026-12-18T16:16:36.100Z",
            "updatedAt": "2026-12-19T06:08:21.152Z",
            "__v": 0
        },
        {
            "_id": "6b2534d536f7057035794fd2",
            "truckNumber": "TRK-AUDIT-001",
            "totalCapacity": 20,
            "availableCapacity": 20,
            "reservedCapacity": 0,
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
            "updatedAt": "2026-12-19T06:08:21.192Z",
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
        "total": 5,
        "page": 1,
        "limit": 10,
        "totalPages": 1
    }
}

<!-- Original message ID: af4f4319-91d6-4485-9799-b20ce5a2253f -->

### 45. ChatGPT response — 2026-12-19 12:11:06 BDT

চমৎকার! Truck capacity-র ফলাফলও আমাদের প্রত্যাশার সঙ্গে মিলেছে। <badge color="success">Capacity verification passed</badge>

## Step 9: Capacity verification result

| Truck | Available | Reserved | Result |
|---|---:|---:|---|
| TRK-AUDIT-001 | 20 | 0 | <badge color="success">Correct</badge> |
| TRK-RESCUE-001 | 5 | 15 | <badge color="success">Correct</badge> |

বিশেষভাবে দেখো, এই concurrency test-এর আগে `TRK-RESCUE-001`-এর capacity ছিল:

- Available: 10
- Reserved: 10

এখন হয়েছে:

- Available: 5
- Reserved: 15

অর্থাৎ নতুন test-এ ঠিক ৫ pallets একবারই reserve হয়েছে। দ্বিতীয় request capacity আবার পরিবর্তন করতে পারেনি।

## Step 10: Audit log verification

এবার নিশ্চিত করব একই Rescue Plan-এর জন্য duplicate execution audit তৈরি হয়নি।

Postman-এ পাঠাও:

**Method:** `GET`

```http
/api/audit-logs/resource/RESCUE_PLAN/6b261f0041bdff388257a53c
```

Expected audit events:

| Action | Expected |
|---|---|
| DISPATCHER_OVERRIDE — Approved | 1 |
| DISPATCHER_OVERRIDE — Executed | 1 |

Execution event-এর metadata-তে `physicalTransferConfirmed: false` থাকার কথা।

Response পাঠাও। এরপর concurrency test-এর final result এবং কোনো বাকি correctness issue থাকলে সেগুলো একসঙ্গে পর্যালোচনা করব।

<!-- Original message ID: ef2ef117-3e58-4fe1-b2d5-58cac3124e9f -->

### 46. User prompt / input — 2026-12-19 12:13:06 BDT

{
    "success": true,
    "message": "Resource audit logs retrieved successfully",
    "data": [
        {
            "_id": "6b261f5541bdff388257a541",
            "action": "DISPATCHER_OVERRIDE",
            "resourceType": "RESCUE_PLAN",
            "resourceId": "6b261f0041bdff388257a53c",
            "actor": "DISPATCHER-TEST",
            "description": "Rescue plan executed successfully",
            "metadata": {
                "emergencyId": "6b261edc41bdff388257a53a",
                "shipmentId": "6b261e1b41bdff388257a537",
                "requiredPallets": 5,
                "executedBy": "DISPATCHER-TEST",
                "physicalTransferConfirmed": false
            },
            "createdAt": "2026-12-19T06:08:21.230Z",
            "updatedAt": "2026-12-19T06:08:21.230Z"
        },
        {
            "_id": "6b261f2641bdff388257a53d",
            "action": "DISPATCHER_OVERRIDE",
            "resourceType": "RESCUE_PLAN",
            "resourceId": "6b261f0041bdff388257a53c",
            "actor": "DISPATCHER-TEST",
            "description": "Rescue plan approved by dispatcher",
            "metadata": {
                "emergencyId": "6b261edc41bdff388257a53a",
                "shipmentId": "6b261e1b41bdff388257a537",
                "approvedBy": "DISPATCHER-TEST"
            },
            "createdAt": "2026-12-19T06:07:34.641Z",
            "updatedAt": "2026-12-19T06:07:34.641Z"
        }
    ]
}

<!-- Original message ID: 2bff4548-4432-4479-8d2b-2d01418bd9bf -->

### 47. ChatGPT response — 2026-12-19 12:13:09 BDT

চমৎকার! আমাদের **Rescue Execution Concurrency Test সফলভাবে সম্পন্ন হয়েছে।** <badge color="success">PASSED</badge>

তিনটি আলাদা জায়গায় যাচাই করে সঠিক ফলাফল পেয়েছি।

## 1. Concurrency result

| Request | HTTP status | Result |
|---|---:|---|
| Request 1 | 200 | Execution successful |
| Request 2 | 409 | Duplicate execution rejected |

একই Rescue Plan-এ দুটি request পাঠানো হয়েছিল। একটি execute হয়েছে, অন্যটি প্রত্যাখ্যাত হয়েছে।

## 2. Truck capacity verification

| Truck | Available | Reserved |
|---|---:|---:|
| TRK-AUDIT-001 | 20 | 0 |
| TRK-RESCUE-001 | 5 | 15 |

Replacement truck-এর capacity ঠিক একবার ৫ pallets reserve হয়েছে।

## 3. Audit log verification

তোমার response-এ মোট দুটি audit event পাওয়া গেছে।

| Audit action | Count |
|---|---:|
| Rescue plan approved | 1 |
| Rescue plan executed | 1 |

Execution event-এ:

```json
{
  "physicalTransferConfirmed": false
}
```

এটিও সঠিক। কারণ database reassignment সম্পন্ন হলেও physical cargo transfer এখনো নিশ্চিত করা হয়নি।

## Final test report

<box border radius="lg" padding={3} gap={2}>
  <title size="xl" color="success">3 / 3 Verified</title>
  <text color="secondary" size="xs">এই concurrency test run-এর ফলাফল</text>
  <divider color="subtle"/>
  <row justify="between">
    Concurrency protection <badge color="success">PASS</badge>
  </row>
  <row justify="between">
    Capacity consistency <badge color="success">PASS</badge>
  </row>
  <row justify="between">
    Audit log consistency <badge color="success">PASS</badge>
  </row>
</box>

**একটি গুরুত্বপূর্ণ সীমাবদ্ধতা:** এই পরীক্ষা একটি একই সময়ে পাঠানো request pair-এর ক্ষেত্রে সফল হয়েছে। এটিকে বড় load বা বহু server instance-এর concurrency testing-এর বিকল্প বলা যাবে না।

### পরবর্তী কাজ

এখন আমাদের দুটি cleanup কাজ বাকি:

1. Mongoose-এর deprecated `new: true` option পরিবর্তন করে `returnDocument: "after"` করা।
2. Rescue execution service-এর capacity reservation ownership এবং route-order validation আরও শক্তিশালী করা।

পরবর্তী ধাপে প্রথমে Mongoose warning ঠিক করব।

<!-- Original message ID: 6543d0c0-c9f9-4c87-9275-c5dde59a5059 -->

### 48. User prompt / input — 2026-12-19 14:13:03 BDT

ok suru koro

<!-- Original message ID: fdfa9637-c7c4-4c22-9f95-47f9dbd54647 -->

### 49. ChatGPT response — 2026-12-19 14:13:09 BDT

চলো, প্রথমে Mongoose deprecation warning ঠিক করি। এটি ঠিক করতে কোনো নতুন file তৈরি করতে হবে না।

### Step 1: VS Code-এ deprecated option খুঁজে বের করো

তোমার project folder `D:\cold-chain-platform` VS Code-এ খোলো।

1. `Ctrl + Shift + F` চাপো।
2. Search box-এ লেখো:

```ts
new: true
```

3. Search results-এ কোন কোন file-এ এটি আছে দেখো।

### Step 2: Mongoose query-এর option পরিবর্তন করো

যেখানে `findOneAndUpdate()` বা `findByIdAndUpdate()` ব্যবহার করে এমন option পাওয়া যাবে:

আগের code:

```ts
{
  new: true,
  runValidators: true,
}
```

নতুন code:

```ts
{
  returnDocument: "after",
  runValidators: true,
}
```

আর যদি এমন থাকে:

```ts
{ new: true }
```

তাহলে পরিবর্তন করবে:

```ts
{ returnDocument: "after" }
```

**সতর্কতা:** শুধু Mongoose update query-এর options-এ পরিবর্তন করবে। অন্য কোনো unrelated `new: true` থাকলে সেটি পরিবর্তন করবে না।

### Step 3: TypeScript check

সব পরিবর্তন শেষ হলে `apps/api` terminal-এ চালাও:

```bash
npx tsc --noEmit
```

তারপর:

```bash
npm run build
```

**এখন প্রথমে `Ctrl + Shift + F` দিয়ে `new: true` search করো।**

কয়টি result পেয়েছ এবং কোন কোন file-এ পেয়েছ, সেটি পাঠাও। আমরা একসঙ্গে সঠিকভাবে পরিবর্তন করব।

<!-- Original message ID: c7e93ffe-a30a-4498-9d72-364f66df223a -->

### 50. User prompt / input — 2026-12-19 14:17:29 BDT

import mongoose from "mongoose";

import Emergency from "./emergency.model";
import Shipment from "../shipments/shipment.model";
import RescuePlan from "../rescue/rescue.model";

import {
  EmergencyStatus,
} from "./emergency.interface";

import {
  ShipmentStatus,
} from "../shipments/shipment.interface";

import {
  RescuePlanStatus,
} from "../rescue/rescue.interface";

import {
  CreateEmergencyInput,
  UpdateEmergencyInput,
  ConfirmPhysicalTransferInput,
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

        shipment.status = ShipmentStatus.DISRUPTED;
        await shipment.save({ session });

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

    // Emergency cannot be resolved without physical transfer confirmation
    if (payload.status === EmergencyStatus.RESOLVED) {
      throw new AppError(
        "Use physical transfer confirmation to resolve this emergency",
        400
      );
    }

    Object.assign(emergency, payload);

    await emergency.save();

    return emergency;
  }

  // Confirm physical cargo transfer
  async confirmPhysicalTransfer(
    emergencyId: string,
    payload: ConfirmPhysicalTransferInput
  ) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    const session = await mongoose.startSession();

    try {
      const result = await session.withTransaction(async () => {
        // 1. Find emergency
        const emergency = await Emergency.findById(emergencyId)
          .session(session);

        if (!emergency) {
          throw new AppError("Emergency not found", 404);
        }

        if (emergency.status !== EmergencyStatus.ACTION_REQUIRED) {
          throw new AppError(
            "Emergency must be in ACTION_REQUIRED status",
            400
          );
        }

        if (emergency.physicalTransferConfirmedAt) {
          throw new AppError(
            "Physical transfer has already been confirmed",
            409
          );
        }

        // 2. Find shipment
        const shipment = await Shipment.findById(emergency.shipmentId)
          .session(session);

        if (!shipment) {
          throw new AppError("Shipment not found", 404);
        }

        if (shipment.status !== ShipmentStatus.DISRUPTED) {
          throw new AppError(
            "Shipment must be DISRUPTED before transfer confirmation",
            400
          );
        }

        // 3. Find executed rescue plan
        const rescuePlan = await RescuePlan.findOne({
          emergencyId: emergency._id,
          shipmentId: shipment._id,
          status: RescuePlanStatus.EXECUTED,
        }).session(session);

        if (!rescuePlan) {
          throw new AppError(
            "An executed rescue plan is required before transfer confirmation",
            400
          );
        }

        // 4. Validate rescue plan pallet totals
        const assignedPallets = rescuePlan.assignments.reduce(
          (total, assignment) =>
            total + assignment.palletCount,
          0
        );

        if (
          assignedPallets !== rescuePlan.requiredPallets ||
          rescuePlan.allocatedPallets !== rescuePlan.requiredPallets ||
          rescuePlan.unallocatedPallets !== 0
        ) {
          throw new AppError(
            "Rescue plan allocation is incomplete or inconsistent",
            400
          );
        }

        // 5. Verify replacement truck allocations still exist
        for (const assignment of rescuePlan.assignments) {
          const allocation = shipment.allocations.find(
            (item) =>
              item.truckId.toString() === assignment.truckId.toString() &&
              item.truckNumber === assignment.truckNumber
          );

          if (
            !allocation ||
            allocation.palletCount < assignment.palletCount
          ) {
            throw new AppError(
              `Replacement allocation verification failed for ${assignment.truckNumber}`,
              409
            );
          }
        }

        // 6. Verify shipment allocation total
        const totalAllocated = shipment.allocations.reduce(
          (total, allocation) =>
            total + allocation.palletCount,
          0
        );

        if (
          totalAllocated !== shipment.allocatedPallets ||
          totalAllocated !== shipment.palletCount
        ) {
          throw new AppError(
            "Shipment allocation is inconsistent",
            409
          );
        }

        // 7. Atomically confirm emergency
        const confirmedEmergency = await Emergency.findOneAndUpdate(
          {
            _id: emergency._id,
            status: EmergencyStatus.ACTION_REQUIRED,
            physicalTransferConfirmedAt: null,
          },
          {
            $set: {
              status: EmergencyStatus.RESOLVED,
              resolvedAt: new Date(),
              resolutionNotes: payload.notes,
              physicalTransferConfirmedAt: new Date(),
              physicalTransferConfirmedBy: payload.confirmedBy,
              physicalTransferReference: payload.transferReference,
              physicalTransferNotes: payload.notes,
            },
          },
          {
            new: true,
            runValidators: true,
            session,
          }
        );

        if (!confirmedEmergency) {
          throw new AppError(
            "Emergency was already processed or confirmed",
            409
          );
        }

        // 8. Update shipment status
        shipment.status = ShipmentStatus.IN_TRANSIT;

        await shipment.save({ session });

        // 9. Create emergency audit log
        await AuditLogService.createAuditLog(
          {
            action: AuditAction.DISPATCHER_OVERRIDE,
            resourceType: "EMERGENCY",
            resourceId: emergency._id.toString(),
            actor: payload.confirmedBy,
            description: "Physical cargo transfer confirmed and emergency resolved",
            metadata: {
              emergencyId: emergency._id.toString(),
              rescuePlanId: rescuePlan._id.toString(),
              shipmentId: shipment._id.toString(),
              shipmentNumber: shipment.shipmentNumber,
              confirmedBy: payload.confirmedBy,
              transferReference: payload.transferReference,
              physicalTransferConfirmed: true,
              confirmedAt:
                confirmedEmergency.physicalTransferConfirmedAt,
              assignments: rescuePlan.assignments.map((assignment) => ({
                truckId: assignment.truckId.toString(),
                truckNumber: assignment.truckNumber,
                palletCount: assignment.palletCount,
              })),
            },
          },
          session
        );

        return {
          emergency: confirmedEmergency,
          shipment,
          message: "Physical transfer confirmed and emergency resolved successfully",
        };
      });

      return result;
    } finally {
      await session.endSession();
    }
  }
}

export default new EmergencyService();


import { createHash } from "crypto";
import { ClientSession } from "mongoose";

import Idempotency from "./idempotency.model";
import { IdempotencyStatus } from "./idempotency.interface";

interface ICreateIdempotencyPayload {
  key: string;
  scope: string;
  resourceId: string;
  requestHash: string;
}

interface ICompleteIdempotencyPayload {
  key: string;
  scope: string;
  responseStatus: number;
  responseBody: Record<string, unknown>;
}

class IdempotencyService {
  // Generate SHA-256 request hash
  generateRequestHash(payload: unknown): string {
    const requestData = JSON.stringify(payload);

    return createHash("sha256")
      .update(requestData)
      .digest("hex");
  }

  // Find existing idempotency record
  async findByKey(
    key: string,
    scope: string,
    session?: ClientSession
  ) {
    const query = Idempotency.findOne({
      key,
      scope,
      expiresAt: { $gt: new Date() },
    });

    if (session) {
      query.session(session);
    }

    return query;
  }

  // Create a new processing record
  async createProcessingRecord(
    payload: ICreateIdempotencyPayload,
    session?: ClientSession
  ) {
    const record = {
      key: payload.key,
      scope: payload.scope,
      resourceId: payload.resourceId,
      requestHash: payload.requestHash,
      status: IdempotencyStatus.PROCESSING,
      expiresAt: new Date(
        Date.now() + 24 * 60 * 60 * 1000
      ),
    };

    const [createdRecord] = await Idempotency.create(
      [record],
      session ? { session } : {}
    );

    return createdRecord;
  }

  // Mark request as completed and save response
  async completeRequest(
    payload: ICompleteIdempotencyPayload,
    session?: ClientSession
  ) {
    const query = Idempotency.findOneAndUpdate(
      {
        key: payload.key,
        scope: payload.scope,
        status: IdempotencyStatus.PROCESSING,
      },
      {
        $set: {
          status: IdempotencyStatus.COMPLETED,
          responseStatus: payload.responseStatus,
          responseBody: payload.responseBody,
        },
      },
      {
        new: true,
        runValidators: true,
        ...(session ? { session } : {}),
      }
    );

    const updatedRecord = await query;

    if (!updatedRecord) {
      throw new Error(
        "Idempotency record not found or already completed"
      );
    }

    return updatedRecord;
  }
}

export default new IdempotencyService();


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
    // 1. Validate input
    if (!mongoose.Types.ObjectId.isValid(rescuePlanId)) {
      throw new AppError("Invalid rescue plan ID", 400);
    }

    if (
      typeof executedBy !== "string" ||
      executedBy.trim().length < 2 ||
      executedBy.trim().length > 100
    ) {
      throw new AppError("Invalid executor name", 400);
    }

    const actor = executedBy.trim();
    const session = await mongoose.startSession();

    try {
      let executionResult:
        | {
            rescuePlan: any;
            shipment: any;
            emergency: {
              id: mongoose.Types.ObjectId;
              status: EmergencyStatus;
            };
            message: string;
          }
        | undefined;

      // withTransaction provides transaction retry handling
      await session.withTransaction(async () => {
        // 2. Atomically claim the approved rescue plan.
        // Only one execution can transition APPROVED -> EXECUTED.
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
                `Database allocation reassignment executed by ${actor}. Physical cargo transfer confirmation is pending.`,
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
            "Rescue plan not found, not approved, incomplete, or already processed",
            409
          );
        }

        // 3. Validate rescue plan structure.
        if (
          !Array.isArray(rescuePlan.affectedTrucks) ||
          !Array.isArray(rescuePlan.assignments) ||
          rescuePlan.affectedTrucks.length === 0 ||
          rescuePlan.assignments.length === 0
        ) {
          throw new AppError(
            "Rescue plan has no affected trucks or replacement assignments",
            409
          );
        }

        const isValidPalletCount = (value: number): boolean =>
          Number.isSafeInteger(value) && value > 0;

        const affectedTruckIds = new Set<string>();
        const assignmentTruckIds = new Set<string>();

        let affectedPallets = 0;
        let assignedPallets = 0;

        for (const affected of rescuePlan.affectedTrucks) {
          const truckId = affected.truckId.toString();

          if (
            !isValidPalletCount(affected.palletCount) ||
            affectedTruckIds.has(truckId) ||
            !affected.truckNumber
          ) {
            throw new AppError(
              "Invalid or duplicate affected truck allocation",
              409
            );
          }

          affectedTruckIds.add(truckId);
          affectedPallets += affected.palletCount;

          if (!Number.isSafeInteger(affectedPallets)) {
            throw new AppError(
              "Affected pallet total exceeds the safe integer limit",
              409
            );
          }
        }

        for (const assignment of rescuePlan.assignments) {
          const truckId = assignment.truckId.toString();

          if (
            !isValidPalletCount(assignment.palletCount) ||
            assignmentTruckIds.has(truckId) ||
            !assignment.truckNumber
          ) {
            throw new AppError(
              "Invalid or duplicate replacement truck assignment",
              409
            );
          }

          if (affectedTruckIds.has(truckId)) {
            throw new AppError(
              "An affected truck cannot be used as a replacement truck",
              409
            );
          }

          if (
            !assignment.compatibility?.temperatureCompatible ||
            !assignment.compatibility?.routeCompatible
          ) {
            throw new AppError(
              `Incompatible replacement truck: ${assignment.truckNumber}`,
              409
            );
          }

          assignmentTruckIds.add(truckId);
          assignedPallets += assignment.palletCount;

          if (!Number.isSafeInteger(assignedPallets)) {
            throw new AppError(
              "Assigned pallet total exceeds the safe integer limit",
              409
            );
          }
        }

        if (
          !isValidPalletCount(rescuePlan.requiredPallets) ||
          !isValidPalletCount(rescuePlan.allocatedPallets) ||
          rescuePlan.unallocatedPallets !== 0 ||
          affectedPallets !== rescuePlan.requiredPallets ||
          assignedPallets !== rescuePlan.requiredPallets ||
          assignedPallets !== rescuePlan.allocatedPallets
        ) {
          throw new AppError(
            "Rescue plan pallet allocation is inconsistent",
            409
          );
        }

        // 4. Validate active emergency.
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

        // 5. Validate disrupted shipment.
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

        // 6. Verify shipment allocation invariants.
        if (
          !isValidPalletCount(shipment.palletCount) ||
          !isValidPalletCount(shipment.allocatedPallets) ||
          shipment.allocatedPallets !== shipment.palletCount
        ) {
          throw new AppError(
            "Shipment must have a complete and valid allocation before rescue execution",
            409
          );
        }

        const currentAllocationTruckIds = new Set<string>();

        const currentAllocatedPallets = shipment.allocations.reduce(
          (total, allocation) => {
            const truckId = allocation.truckId.toString();

            if (
              !isValidPalletCount(allocation.palletCount) ||
              currentAllocationTruckIds.has(truckId)
            ) {
              throw new AppError(
                "Shipment contains an invalid or duplicate truck allocation",
                409
              );
            }

            currentAllocationTruckIds.add(truckId);

            return total + allocation.palletCount;
          },
          0
        );

        if (
          !Number.isSafeInteger(currentAllocatedPallets) ||
          currentAllocatedPallets !== shipment.allocatedPallets
        ) {
          throw new AppError(
            "Shipment allocation total is inconsistent",
            409
          );
        }

        // 7. Validate emergency affected trucks.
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

        // 8. Recheck and reserve replacement truck capacity atomically.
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
              actor,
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

        // 9. Release affected truck capacity atomically.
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
              actor,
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

        // 10. Rebuild shipment allocations.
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

          if (updatedAllocations[allocationIndex].palletCount < 0) {
            throw new AppError(
              `Affected allocation cannot become negative: ${affected.truckNumber}`,
              409
            );
          }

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

        // 11. Verify final allocation invariants.
        const finalAllocatedPallets = updatedAllocations.reduce(
          (total, allocation) => {
            if (!isValidPalletCount(allocation.palletCount)) {
              throw new AppError(
                "Final shipment allocation contains an invalid pallet count",
                409
              );
            }

            return total + allocation.palletCount;
          },
          0
        );

        const finalTruckIds = updatedAllocations.map(
          (allocation) => allocation.truckId.toString()
        );

        if (
          !Number.isSafeInteger(finalAllocatedPallets) ||
          finalAllocatedPallets !== shipment.palletCount ||
          finalAllocatedPallets !== shipment.allocatedPallets ||
          new Set(finalTruckIds).size !== finalTruckIds.length
        ) {
          throw new AppError(
            "Final shipment allocation invariant failed",
            409
          );
        }

        shipment.allocations = updatedAllocations;

        // Keep shipment DISRUPTED until physical transfer is confirmed.
        await shipment.save({ session });

        // 12. Keep emergency ACTION_REQUIRED.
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

        // 13. Shipment reassignment audit.
        await AuditLogService.createAuditLog(
          {
            action: AuditAction.SHIPMENT_REASSIGNED,
            resourceType: "SHIPMENT",
            resourceId: shipment._id.toString(),
            actor,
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

        // 14. Rescue execution audit.
        await AuditLogService.createAuditLog(
          {
            action: AuditAction.DISPATCHER_OVERRIDE,
            resourceType: "RESCUE_PLAN",
            resourceId: rescuePlan._id.toString(),
            actor,
            description: "Rescue plan executed successfully",
            metadata: {
              emergencyId: emergency._id.toString(),
              shipmentId: shipment._id.toString(),
              requiredPallets: rescuePlan.requiredPallets,
              executedBy: actor,
              physicalTransferConfirmed: false,
            },
          },
          session
        );

        executionResult = {
          rescuePlan,
          shipment,
          emergency: {
            id: emergency._id,
            status: EmergencyStatus.ACTION_REQUIRED,
          },
          message:
            "Rescue plan executed successfully. Physical cargo transfer confirmation is pending.",
        };
      });

      if (!executionResult) {
        throw new AppError(
          "Rescue execution did not produce a result",
          500
        );
      }

      return executionResult;
    } catch (error) {
      throw error;
    } finally {
      await session.endSession();
    }
  }
}

export default new RescueExecutionService();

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

import { Types } from "mongoose";

import Truck from "./truck.model";
import { TruckStatus } from "./truck.interface";
import AppError from "../../utils/AppError";
 

interface IReserveCapacityPayload {
  truckId: string;
  quantity: number;
}

interface IReleaseCapacityPayload {
  truckId: string;
  quantity: number;
}

// Validate common capacity request data
const validateCapacityPayload = (
  truckId: string,
  quantity: number
): void => {
  if (!Types.ObjectId.isValid(truckId)) {
    throw new AppError("Invalid truck ID", 400);
  }

  if (!Number.isSafeInteger(quantity) || quantity <= 0) {
    throw new AppError(
      "Quantity must be a positive safe integer",
      400
    );
  }
};

// Atomically reserve truck capacity
const reserveCapacity = async ({
  truckId,
  quantity,
}: IReserveCapacityPayload) => {
  validateCapacityPayload(truckId, quantity);

  const truck = await Truck.findOneAndUpdate(
    {
      _id: new Types.ObjectId(truckId),
      isActive: true,
      status: TruckStatus.AVAILABLE,
      availableCapacity: { $gte: quantity },
    },
    {
      $inc: {
        availableCapacity: -quantity,
        reservedCapacity: quantity,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!truck) {
    throw new AppError(
      "Truck not found, inactive, unavailable, or insufficient capacity",
      409
    );
  }

  return truck;
};

// Atomically release reserved truck capacity
const releaseCapacity = async ({
  truckId,
  quantity,
}: IReleaseCapacityPayload) => {
  validateCapacityPayload(truckId, quantity);

  const truck = await Truck.findOneAndUpdate(
    {
      _id: new Types.ObjectId(truckId),
      isActive: true,
      reservedCapacity: { $gte: quantity },
    },
    {
      $inc: {
        availableCapacity: quantity,
        reservedCapacity: -quantity,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!truck) {
    throw new AppError(
      "Truck not found, inactive, or insufficient reserved capacity",
      409
    );
  }

  return truck;
};

const TruckCapacityService = {
  reserveCapacity,
  releaseCapacity,
};

export default TruckCapacityService;
sob gula file thik kore full codes dio

<!-- Original message ID: ca8787bb-a6f9-4ebb-9b98-ba9d19c17c55 -->

### 51. ChatGPT response — 2026-12-19 14:17:35 BDT

তুমি মোট **৫টি TypeScript ফাইল** পাঠিয়েছ। সবগুলোতে Mongoose-এর deprecated `new: true` option পরিবর্তন করে `returnDocument: "after"` করেছি।

প্রতিটি ফাইলের সম্পূর্ণ code নিচে দিলাম। VS Code-এ সংশ্লিষ্ট ফাইল খুলে আগের code সম্পূর্ণ replace করবে।

## 1. `emergency.service.ts`

**Path:** `src/modules/emergencies/emergency.service.ts`

<CodeBlock language="typescript" editable>
import mongoose from "mongoose";

import Emergency from "./emergency.model";
import Shipment from "../shipments/shipment.model";
import RescuePlan from "../rescue/rescue.model";

import {
  EmergencyStatus,
} from "./emergency.interface";

import {
  ShipmentStatus,
} from "../shipments/shipment.interface";

import {
  RescuePlanStatus,
} from "../rescue/rescue.interface";

import {
  CreateEmergencyInput,
  UpdateEmergencyInput,
  ConfirmPhysicalTransferInput,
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

        shipment.status = ShipmentStatus.DISRUPTED;
        await shipment.save({ session });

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

    // Emergency cannot be resolved without physical transfer confirmation
    if (payload.status === EmergencyStatus.RESOLVED) {
      throw new AppError(
        "Use physical transfer confirmation to resolve this emergency",
        400
      );
    }

    Object.assign(emergency, payload);

    await emergency.save();

    return emergency;
  }

  // Confirm physical cargo transfer
  async confirmPhysicalTransfer(
    emergencyId: string,
    payload: ConfirmPhysicalTransferInput
  ) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    const session = await mongoose.startSession();

    try {
      const result = await session.withTransaction(async () => {
        // 1. Find emergency
        const emergency = await Emergency.findById(emergencyId)
          .session(session);

        if (!emergency) {
          throw new AppError("Emergency not found", 404);
        }

        if (emergency.status !== EmergencyStatus.ACTION_REQUIRED) {
          throw new AppError(
            "Emergency must be in ACTION_REQUIRED status",
            400
          );
        }

        if (emergency.physicalTransferConfirmedAt) {
          throw new AppError(
            "Physical transfer has already been confirmed",
            409
          );
        }

        // 2. Find shipment
        const shipment = await Shipment.findById(emergency.shipmentId)
          .session(session);

        if (!shipment) {
          throw new AppError("Shipment not found", 404);
        }

        if (shipment.status !== ShipmentStatus.DISRUPTED) {
          throw new AppError(
            "Shipment must be DISRUPTED before transfer confirmation",
            400
          );
        }

        // 3. Find executed rescue plan
        const rescuePlan = await RescuePlan.findOne({
          emergencyId: emergency._id,
          shipmentId: shipment._id,
          status: RescuePlanStatus.EXECUTED,
        }).session(session);

        if (!rescuePlan) {
          throw new AppError(
            "An executed rescue plan is required before transfer confirmation",
            400
          );
        }

        // 4. Validate rescue plan pallet totals
        const assignedPallets = rescuePlan.assignments.reduce(
          (total, assignment) =>
            total + assignment.palletCount,
          0
        );

        if (
          assignedPallets !== rescuePlan.requiredPallets ||
          rescuePlan.allocatedPallets !== rescuePlan.requiredPallets ||
          rescuePlan.unallocatedPallets !== 0
        ) {
          throw new AppError(
            "Rescue plan allocation is incomplete or inconsistent",
            400
          );
        }

        // 5. Verify replacement truck allocations still exist
        for (const assignment of rescuePlan.assignments) {
          const allocation = shipment.allocations.find(
            (item) =>
              item.truckId.toString() === assignment.truckId.toString() &&
              item.truckNumber === assignment.truckNumber
          );

          if (
            !allocation ||
            allocation.palletCount < assignment.palletCount
          ) {
            throw new AppError(
              `Replacement allocation verification failed for ${assignment.truckNumber}`,
              409
            );
          }
        }

        // 6. Verify shipment allocation total
        const totalAllocated = shipment.allocations.reduce(
          (total, allocation) =>
            total + allocation.palletCount,
          0
        );

        if (
          totalAllocated !== shipment.allocatedPallets ||
          totalAllocated !== shipment.palletCount
        ) {
          throw new AppError(
            "Shipment allocation is inconsistent",
            409
          );
        }

        // 7. Atomically confirm emergency
        const confirmedEmergency = await Emergency.findOneAndUpdate(
          {
            _id: emergency._id,
            status: EmergencyStatus.ACTION_REQUIRED,
            physicalTransferConfirmedAt: null,
          },
          {
            $set: {
              status: EmergencyStatus.RESOLVED,
              resolvedAt: new Date(),
              resolutionNotes: payload.notes,
              physicalTransferConfirmedAt: new Date(),
              physicalTransferConfirmedBy: payload.confirmedBy,
              physicalTransferReference: payload.transferReference,
              physicalTransferNotes: payload.notes,
            },
          },
          {
            returnDocument: "after",
            runValidators: true,
            session,
          }
        );

        if (!confirmedEmergency) {
          throw new AppError(
            "Emergency was already processed or confirmed",
            409
          );
        }

        // 8. Update shipment status
        shipment.status = ShipmentStatus.IN_TRANSIT;

        await shipment.save({ session });

        // 9. Create emergency audit log
        await AuditLogService.createAuditLog(
          {
            action: AuditAction.DISPATCHER_OVERRIDE,
            resourceType: "EMERGENCY",
            resourceId: emergency._id.toString(),
            actor: payload.confirmedBy,
            description: "Physical cargo transfer confirmed and emergency resolved",
            metadata: {
              emergencyId: emergency._id.toString(),
              rescuePlanId: rescuePlan._id.toString(),
              shipmentId: shipment._id.toString(),
              shipmentNumber: shipment.shipmentNumber,
              confirmedBy: payload.confirmedBy,
              transferReference: payload.transferReference,
              physicalTransferConfirmed: true,
              confirmedAt:
                confirmedEmergency.physicalTransferConfirmedAt,
              assignments: rescuePlan.assignments.map((assignment) => ({
                truckId: assignment.truckId.toString(),
                truckNumber: assignment.truckNumber,
                palletCount: assignment.palletCount,
              })),
            },
          },
          session
        );

        return {
          emergency: confirmedEmergency,
          shipment,
          message: "Physical transfer confirmed and emergency resolved successfully",
        };
      });

      return result;
    } finally {
      await session.endSession();
    }
  }
}

export default new EmergencyService();
</CodeBlock>

<text color="success" size="sm" weight="medium">পরিবর্তন: `confirmPhysicalTransfer()`-এর `findOneAndUpdate()` option ঠিক করা হয়েছে।</text>

---

## 2. `idempotency.service.ts`

**Path:** `src/modules/idempotency/idempotency.service.ts`

<CodeBlock language="typescript" editable>
import { createHash } from "crypto";
import { ClientSession } from "mongoose";

import Idempotency from "./idempotency.model";
import { IdempotencyStatus } from "./idempotency.interface";

interface ICreateIdempotencyPayload {
  key: string;
  scope: string;
  resourceId: string;
  requestHash: string;
}

interface ICompleteIdempotencyPayload {
  key: string;
  scope: string;
  responseStatus: number;
  responseBody: Record<string, unknown>;
}

class IdempotencyService {
  // Generate SHA-256 request hash
  generateRequestHash(payload: unknown): string {
    const requestData = JSON.stringify(payload);

    return createHash("sha256")
      .update(requestData)
      .digest("hex");
  }

  // Find existing idempotency record
  async findByKey(
    key: string,
    scope: string,
    session?: ClientSession
  ) {
    const query = Idempotency.findOne({
      key,
      scope,
      expiresAt: { $gt: new Date() },
    });

    if (session) {
      query.session(session);
    }

    return query;
  }

  // Create a new processing record
  async createProcessingRecord(
    payload: ICreateIdempotencyPayload,
    session?: ClientSession
  ) {
    const record = {
      key: payload.key,
      scope: payload.scope,
      resourceId: payload.resourceId,
      requestHash: payload.requestHash,
      status: IdempotencyStatus.PROCESSING,
      expiresAt: new Date(
        Date.now() + 24 * 60 * 60 * 1000
      ),
    };

    const [createdRecord] = await Idempotency.create(
      [record],
      session ? { session } : {}
    );

    return createdRecord;
  }

  // Mark request as completed and save response
  async completeRequest(
    payload: ICompleteIdempotencyPayload,
    session?: ClientSession
  ) {
    const query = Idempotency.findOneAndUpdate(
      {
        key: payload.key,
        scope: payload.scope,
        status: IdempotencyStatus.PROCESSING,
      },
      {
        $set: {
          status: IdempotencyStatus.COMPLETED,
          responseStatus: payload.responseStatus,
          responseBody: payload.responseBody,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
        ...(session ? { session } : {}),
      }
    );

    const updatedRecord = await query;

    if (!updatedRecord) {
      throw new Error(
        "Idempotency record not found or already completed"
      );
    }

    return updatedRecord;
  }
}

export default new IdempotencyService();
</CodeBlock>

<text color="success" size="sm" weight="medium">পরিবর্তন: `completeRequest()`-এর Mongoose option ঠিক করা হয়েছে।</text>

---

## 3. `rescue-execution.service.ts`

**Path:** `src/modules/rescue/rescue-execution.service.ts`

এই ফাইলটি একটু বড়। আগের logic অপরিবর্তিত রেখে শুধু deprecated option পরিবর্তন করেছি।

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
    // 1. Validate input
    if (!mongoose.Types.ObjectId.isValid(rescuePlanId)) {
      throw new AppError("Invalid rescue plan ID", 400);
    }

    if (
      typeof executedBy !== "string" ||
      executedBy.trim().length < 2 ||
      executedBy.trim().length > 100
    ) {
      throw new AppError("Invalid executor name", 400);
    }

    const actor = executedBy.trim();
    const session = await mongoose.startSession();

    try {
      let executionResult:
        | {
            rescuePlan: any;
            shipment: any;
            emergency: {
              id: mongoose.Types.ObjectId;
              status: EmergencyStatus;
            };
            message: string;
          }
        | undefined;

      // withTransaction provides transaction retry handling
      await session.withTransaction(async () => {
        // 2. Atomically claim the approved rescue plan.
        // Only one execution can transition APPROVED -> EXECUTED.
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
                `Database allocation reassignment executed by ${actor}. Physical cargo transfer confirmation is pending.`,
            },
          },
          {
            returnDocument: "after",
            session,
            runValidators: true,
          }
        );

        if (!rescuePlan) {
          throw new AppError(
            "Rescue plan not found, not approved, incomplete, or already processed",
            409
          );
        }

        // 3. Validate rescue plan structure.
        if (
          !Array.isArray(rescuePlan.affectedTrucks) ||
          !Array.isArray(rescuePlan.assignments) ||
          rescuePlan.affectedTrucks.length === 0 ||
          rescuePlan.assignments.length === 0
        ) {
          throw new AppError(
            "Rescue plan has no affected trucks or replacement assignments",
            409
          );
        }

        const isValidPalletCount = (value: number): boolean =>
          Number.isSafeInteger(value) && value > 0;

        const affectedTruckIds = new Set<string>();
        const assignmentTruckIds = new Set<string>();

        let affectedPallets = 0;
        let assignedPallets = 0;

        for (const affected of rescuePlan.affectedTrucks) {
          const truckId = affected.truckId.toString();

          if (
            !isValidPalletCount(affected.palletCount) ||
            affectedTruckIds.has(truckId) ||
            !affected.truckNumber
          ) {
            throw new AppError(
              "Invalid or duplicate affected truck allocation",
              409
            );
          }

          affectedTruckIds.add(truckId);
          affectedPallets += affected.palletCount;

          if (!Number.isSafeInteger(affectedPallets)) {
            throw new AppError(
              "Affected pallet total exceeds the safe integer limit",
              409
            );
          }
        }

        for (const assignment of rescuePlan.assignments) {
          const truckId = assignment.truckId.toString();

          if (
            !isValidPalletCount(assignment.palletCount) ||
            assignmentTruckIds.has(truckId) ||
            !assignment.truckNumber
          ) {
            throw new AppError(
              "Invalid or duplicate replacement truck assignment",
              409
            );
          }

          if (affectedTruckIds.has(truckId)) {
            throw new AppError(
              "An affected truck cannot be used as a replacement truck",
              409
            );
          }

          if (
            !assignment.compatibility?.temperatureCompatible ||
            !assignment.compatibility?.routeCompatible
          ) {
            throw new AppError(
              `Incompatible replacement truck: ${assignment.truckNumber}`,
              409
            );
          }

          assignmentTruckIds.add(truckId);
          assignedPallets += assignment.palletCount;

          if (!Number.isSafeInteger(assignedPallets)) {
            throw new AppError(
              "Assigned pallet total exceeds the safe integer limit",
              409
            );
          }
        }

        if (
          !isValidPalletCount(rescuePlan.requiredPallets) ||
          !isValidPalletCount(rescuePlan.allocatedPallets) ||
          rescuePlan.unallocatedPallets !== 0 ||
          affectedPallets !== rescuePlan.requiredPallets ||
          assignedPallets !== rescuePlan.requiredPallets ||
          assignedPallets !== rescuePlan.allocatedPallets
        ) {
          throw new AppError(
            "Rescue plan pallet allocation is inconsistent",
            409
          );
        }

        // 4. Validate active emergency.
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

        // 5. Validate disrupted shipment.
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

        // 6. Verify shipment allocation invariants.
        if (
          !isValidPalletCount(shipment.palletCount) ||
          !isValidPalletCount(shipment.allocatedPallets) ||
          shipment.allocatedPallets !== shipment.palletCount
        ) {
          throw new AppError(
            "Shipment must have a complete and valid allocation before rescue execution",
            409
          );
        }

        const currentAllocationTruckIds = new Set<string>();

        const currentAllocatedPallets = shipment.allocations.reduce(
          (total, allocation) => {
            const truckId = allocation.truckId.toString();

            if (
              !isValidPalletCount(allocation.palletCount) ||
              currentAllocationTruckIds.has(truckId)
            ) {
              throw new AppError(
                "Shipment contains an invalid or duplicate truck allocation",
                409
              );
            }

            currentAllocationTruckIds.add(truckId);

            return total + allocation.palletCount;
          },
          0
        );

        if (
          !Number.isSafeInteger(currentAllocatedPallets) ||
          currentAllocatedPallets !== shipment.allocatedPallets
        ) {
          throw new AppError(
            "Shipment allocation total is inconsistent",
            409
          );
        }

        // 7. Validate emergency affected trucks.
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

        // 8. Recheck and reserve replacement truck capacity atomically.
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
              actor,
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

        // 9. Release affected truck capacity atomically.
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
              actor,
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

        // 10. Rebuild shipment allocations.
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

          if (updatedAllocations[allocationIndex].palletCount < 0) {
            throw new AppError(
              `Affected allocation cannot become negative: ${affected.truckNumber}`,
              409
            );
          }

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

        // 11. Verify final allocation invariants.
        const finalAllocatedPallets = updatedAllocations.reduce(
          (total, allocation) => {
            if (!isValidPalletCount(allocation.palletCount)) {
              throw new AppError(
                "Final shipment allocation contains an invalid pallet count",
                409
              );
            }

            return total + allocation.palletCount;
          },
          0
        );

        const finalTruckIds = updatedAllocations.map(
          (allocation) => allocation.truckId.toString()
        );

        if (
          !Number.isSafeInteger(finalAllocatedPallets) ||
          finalAllocatedPallets !== shipment.palletCount ||
          finalAllocatedPallets !== shipment.allocatedPallets ||
          new Set(finalTruckIds).size !== finalTruckIds.length
        ) {
          throw new AppError(
            "Final shipment allocation invariant failed",
            409
          );
        }

        shipment.allocations = updatedAllocations;

        // Keep shipment DISRUPTED until physical transfer is confirmed.
        await shipment.save({ session });

        // 12. Keep emergency ACTION_REQUIRED.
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

        // 13. Shipment reassignment audit.
        await AuditLogService.createAuditLog(
          {
            action: AuditAction.SHIPMENT_REASSIGNED,
            resourceType: "SHIPMENT",
            resourceId: shipment._id.toString(),
            actor,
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

        // 14. Rescue execution audit.
        await AuditLogService.createAuditLog(
          {
            action: AuditAction.DISPATCHER_OVERRIDE,
            resourceType: "RESCUE_PLAN",
            resourceId: rescuePlan._id.toString(),
            actor,
            description: "Rescue plan executed successfully",
            metadata: {
              emergencyId: emergency._id.toString(),
              shipmentId: shipment._id.toString(),
              requiredPallets: rescuePlan.requiredPallets,
              executedBy: actor,
              physicalTransferConfirmed: false,
            },
          },
          session
        );

        executionResult = {
          rescuePlan,
          shipment,
          emergency: {
            id: emergency._id,
            status: EmergencyStatus.ACTION_REQUIRED,
          },
          message:
            "Rescue plan executed successfully. Physical cargo transfer confirmation is pending.",
        };
      });

      if (!executionResult) {
        throw new AppError(
          "Rescue execution did not produce a result",
          500
        );
      }

      return executionResult;
    } catch (error) {
      throw error;
    } finally {
      await session.endSession();
    }
  }
}

export default new RescueExecutionService();
</CodeBlock>

<text color="success" size="sm" weight="medium">পরিবর্তন: Rescue plan claim করার `findOneAndUpdate()`-এ deprecated option পরিবর্তন করা হয়েছে।</text>

---

## 4. `rescue-plan.service.ts`

**Path:** `src/modules/rescue/rescue-plan.service.ts`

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
          returnDocument: "after",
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
          returnDocument: "after",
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

<text color="success" size="sm" weight="medium">পরিবর্তন: Approve ও Reject—দুইটি `findOneAndUpdate()`-তেই option পরিবর্তন করা হয়েছে।</text>

---

## 5. `truck-capacity.service.ts`

**Path:** `src/modules/trucks/truck-capacity.service.ts`

<CodeBlock language="typescript" editable>
import { Types } from "mongoose";

import Truck from "./truck.model";
import { TruckStatus } from "./truck.interface";
import AppError from "../../utils/AppError";

interface IReserveCapacityPayload {
  truckId: string;
  quantity: number;
}

interface IReleaseCapacityPayload {
  truckId: string;
  quantity: number;
}

// Validate common capacity request data
const validateCapacityPayload = (
  truckId: string,
  quantity: number
): void => {
  if (!Types.ObjectId.isValid(truckId)) {
    throw new AppError("Invalid truck ID", 400);
  }

  if (!Number.isSafeInteger(quantity) || quantity <= 0) {
    throw new AppError(
      "Quantity must be a positive safe integer",
      400
    );
  }
};

// Atomically reserve truck capacity
const reserveCapacity = async ({
  truckId,
  quantity,
}: IReserveCapacityPayload) => {
  validateCapacityPayload(truckId, quantity);

  const truck = await Truck.findOneAndUpdate(
    {
      _id: new Types.ObjectId(truckId),
      isActive: true,
      status: TruckStatus.AVAILABLE,
      availableCapacity: { $gte: quantity },
    },
    {
      $inc: {
        availableCapacity: -quantity,
        reservedCapacity: quantity,
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );

  if (!truck) {
    throw new AppError(
      "Truck not found, inactive, unavailable, or insufficient capacity",
      409
    );
  }

  return truck;
};

// Atomically release reserved truck capacity
const releaseCapacity = async ({
  truckId,
  quantity,
}: IReleaseCapacityPayload) => {
  validateCapacityPayload(truckId, quantity);

  const truck = await Truck.findOneAndUpdate(
    {
      _id: new Types.ObjectId(truckId),
      isActive: true,
      reservedCapacity: { $gte: quantity },
    },
    {
      $inc: {
        availableCapacity: quantity,
        reservedCapacity: -quantity,
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );

  if (!truck) {
    throw new AppError(
      "Truck not found, inactive, or insufficient reserved capacity",
      409
    );
  }

  return truck;
};

const TruckCapacityService = {
  reserveCapacity,
  releaseCapacity,
};

export default TruckCapacityService;
</CodeBlock>

<text color="success" size="sm" weight="medium">পরিবর্তন: Reserve এবং Release—দুইটি query-তেই deprecated option পরিবর্তন করা হয়েছে।</text>

---

## Step 6: পুরো project-এ warning search করো

উপরের ৫টি ফাইল save করার পর VS Code-এ:

`Ctrl + Shift + F`

Search করো:

```ts
new: true
```

যদি অন্য কোনো ফাইলে result পাওয়া যায়, সেটিও যাচাই করতে হবে। শুধু Mongoose-এর `findOneAndUpdate()` বা `findOneAndReplace()` option থেকে পরিবর্তন করবে।

## Step 7: TypeScript ও Build পরীক্ষা

`apps/api` terminal-এ চালাও:

```bash
npx tsc --noEmit
```

তারপর:

```bash
npm run build
```

সব ঠিক থাকলে development server পুনরায় চালিয়ে test করবে। Mongoose warning আর দেখা যাচ্ছে কি না সেটিও লক্ষ্য করবে।

**একটি গুরুত্বপূর্ণ বিষয়:** এই পরিবর্তন শুধু deprecated option ঠিক করে। Rescue execution-এর আগের concurrency logic পরিবর্তন করা হয়নি। Capacity reservation ownership এবং route-এর সঠিক ক্রম যাচাই—এই দুটি আলাদা correctness improvement, পরের ধাপে সেগুলো দেখব।

প্রথমে `npx tsc --noEmit` ও `npm run build` চালিয়ে ফলাফল পাঠাও।

