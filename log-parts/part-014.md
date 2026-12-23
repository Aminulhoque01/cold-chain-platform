  const apiError =
    createState.error || updateState.error;

  const updateField = (name: string, value: string | boolean) => {
    setValidationError("");

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setValidationError("");

    const totalCapacity = Number(form.totalCapacity);
    const minCelsius = Number(form.minCelsius);
    const maxCelsius = Number(form.maxCelsius);
    const currentTemperature = Number(form.currentTemperature);

    if (
      !form.truckNumber.trim() ||
      form.truckNumber.trim().length < 2
    ) {
      setValidationError(
        "Truck number must contain at least 2 characters."
      );
      return;
    }

    if (
      !Number.isSafeInteger(totalCapacity) ||
      totalCapacity < 1
    ) {
      setValidationError(
        "Total capacity must be a positive whole number."
      );
      return;
    }

    if (
      !Number.isFinite(minCelsius) ||
      !Number.isFinite(maxCelsius) ||
      minCelsius > maxCelsius
    ) {
      setValidationError(
        "Minimum temperature cannot exceed maximum temperature."
      );
      return;
    }

    if (!Number.isFinite(currentTemperature)) {
      setValidationError(
        "Please enter a valid current temperature."
      );
      return;
    }

    if (!form.hubId.trim()) {
      setValidationError("Current hub is required.");
      return;
    }

    const routeHubIds = form.routeHubIds
      .split(",")
      .map((hub) => hub.trim())
      .filter(Boolean);

    if (
      routeHubIds.length === 0 ||
      !routeHubIds.includes(form.hubId.trim())
    ) {
      setValidationError(
        "Route must contain the truck's current hub."
      );
      return;
    }

    const hasLatitude = form.latitude.trim() !== "";
    const hasLongitude = form.longitude.trim() !== "";

    if (hasLatitude !== hasLongitude) {
      setValidationError(
        "Latitude and longitude must be provided together."
      );
      return;
    }

    let latitude: number | undefined;
    let longitude: number | undefined;

    if (hasLatitude && hasLongitude) {
      latitude = Number(form.latitude);
      longitude = Number(form.longitude);

      if (
        !Number.isFinite(latitude) ||
        latitude < -90 ||
        latitude > 90 ||
        !Number.isFinite(longitude) ||
        longitude < -180 ||
        longitude > 180
      ) {
        setValidationError(
          "Please provide valid latitude and longitude values."
        );
        return;
      }
    }

    const currentLocation = {
      hubId: form.hubId.trim(),
      ...(latitude !== undefined && longitude !== undefined
        ? { latitude, longitude }
        : {}),
    };

    const temperatureRange = {
      minCelsius,
      maxCelsius,
    };

    try {
      if (truck) {
        // Capacity fields are intentionally excluded.
        const payload: UpdateTruckRequest = {
          truckNumber: form.truckNumber.trim(),
          temperatureRange,
          currentTemperature,
          status: form.status,
          currentLocation,
          routeHubIds,
          isActive: form.isActive,
        };

        await updateTruck({
          id: truck._id,
          body: payload,
        }).unwrap();
      } else {
        const payload: CreateTruckRequest = {
          truckNumber: form.truckNumber.trim(),
          totalCapacity,
          availableCapacity: totalCapacity,
          reservedCapacity: 0,
          temperatureRange,
          currentTemperature,
          status: form.status,
          currentLocation,
          routeHubIds,
          isActive: true,
        };

        await createTruck(payload).unwrap();
      }

      onClose();
    } catch {
      // RTK Query error is displayed in the form.
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto p-3 sm:p-6">

      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        disabled={isLoading}
        className="fixed inset-0 bg-slate-950/55 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="truck-form-title"
        className="relative my-auto w-full max-w-2xl overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-50 p-3 text-cyan-700">
              <TruckIcon size={22} />
            </div>

            <div>
              <h2
                id="truck-form-title"
                className="text-lg font-bold text-slate-900"
              >
                {isEditing ? "Update truck" : "Register new truck"}
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {isEditing
                  ? "Update truck operational information."
                  : "Add a refrigerated truck to your fleet."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            aria-label="Close"
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="custom-scrollbar max-h-[65vh] space-y-6 overflow-y-auto px-6 py-6">

            {(validationError || apiError) && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
              >
                <AlertCircle size={17} className="mt-0.5 shrink-0" />

                <span>
                  {validationError || getApiErrorMessage(apiError)}
                </span>
              </div>
            )}

            {/* Basic information */}
            <section>
              <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                Truck information
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">

                <label className={labelClass}>
                  Truck number

                  <input
                    required
                    minLength={2}
                    maxLength={30}
                    value={form.truckNumber}
                    onChange={(e) =>
                      updateField("truckNumber", e.target.value)
                    }
                    placeholder="TRK-005"
                    className={fieldClass}
                  />
                </label>

                <label className={labelClass}>
                  Total capacity (pallets)

                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    disabled={isEditing}
                    value={form.totalCapacity}
                    onChange={(e) =>
                      updateField("totalCapacity", e.target.value)
                    }
                    className={`${fieldClass} ${
                      isEditing
                        ? "cursor-not-allowed bg-slate-100 text-slate-400"
                        : ""
                    }`}
                  />

                  {isEditing && (
                    <span className="mt-1 block text-[10px] text-amber-600">
                      Capacity cannot be changed through truck update.
                    </span>
                  )}
                </label>

              </div>
            </section>

            {/* Temperature */}
            <section>
              <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                Temperature configuration
              </h3>

              <div className="grid gap-4 sm:grid-cols-3">

                <label className={labelClass}>
                  Minimum °C

                  <input
                    type="number"
                    step="0.1"
                    required
                    value={form.minCelsius}
                    onChange={(e) =>
                      updateField("minCelsius", e.target.value)
                    }
                    className={fieldClass}
                  />
                </label>

                <label className={labelClass}>
                  Maximum °C

                  <input
                    type="number"
                    step="0.1"
                    required
                    value={form.maxCelsius}
                    onChange={(e) =>
                      updateField("maxCelsius", e.target.value)
                    }
                    className={fieldClass}
                  />
                </label>

                <label className={labelClass}>
                  Current °C

                  <input
                    type="number"
                    step="0.1"
                    required
                    value={form.currentTemperature}
                    onChange={(e) =>
                      updateField("currentTemperature", e.target.value)
                    }
                    className={fieldClass}
                  />
                </label>

              </div>
            </section>

            {/* Location */}
            <section>
              <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                Location and route
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">

                <label className={labelClass}>
                  Current hub

                  <input
                    required
                    value={form.hubId}
                    onChange={(e) =>
                      updateField("hubId", e.target.value)
                    }
                    placeholder="DHAKA"
                    className={fieldClass}
                  />
                </label>

                <label className={labelClass}>
                  Route hub IDs

                  <input
                    required
                    value={form.routeHubIds}
                    onChange={(e) =>
                      updateField("routeHubIds", e.target.value)
                    }
                    placeholder="DHAKA, CHITTAGONG"
                    className={fieldClass}
                  />

                  <span className="mt-1 block text-[10px] text-slate-400">
                    Separate hubs using commas.
                  </span>
                </label>

                <label className={labelClass}>
                  Latitude (optional)

                  <input
                    type="number"
                    step="any"
                    min="-90"
                    max="90"
                    value={form.latitude}
                    onChange={(e) =>
                      updateField("latitude", e.target.value)
                    }
                    placeholder="23.8103"
                    className={fieldClass}
                  />
                </label>

                <label className={labelClass}>
                  Longitude (optional)

                  <input
                    type="number"
                    step="any"
                    min="-180"
                    max="180"
                    value={form.longitude}
                    onChange={(e) =>
                      updateField("longitude", e.target.value)
                    }
                    placeholder="90.4125"
                    className={fieldClass}
                  />
                </label>

              </div>
            </section>

            {/* Status */}
            <section>
              <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                Operational status
              </h3>

              <label className={labelClass}>
                Truck status

                <select
                  value={form.status}
                  onChange={(e) =>
                    updateField(
                      "status",
                      e.target.value as TruckStatus
                    )
                  }
                  className={fieldClass}
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status.replace("_", " ")}
                    </option>
                  ))}
                </select>
              </label>
            </section>

            {!isEditing && (
              <div className="rounded-xl border border-cyan-100 bg-cyan-50 p-4">
                <p className="text-xs font-bold text-cyan-900">
                  Initial capacity reservation
                </p>

                <p className="mt-1 text-xs leading-5 text-cyan-800">
                  New trucks will start with 100% available capacity
                  and zero reserved pallets.
                </p>
              </div>
            )}

          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-5 sm:flex-row sm:justify-end">

            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0e7490] px-6 py-3 text-xs font-bold text-white shadow-lg shadow-cyan-900/10 transition hover:bg-[#155e75] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <LoaderCircle size={16} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} />
                  {isEditing ? "Save changes" : "Register truck"}
                </>
              )}
            </button>

          </div>
        </form>
      </div>
    </div>
  );
}

import { Request, Response, NextFunction } from "express";
import TruckService from "./truck.service";

// Create truck
const createTruck = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await TruckService.createTruck(req.body);

    res.status(201).json({
      success: true,
      message: "Truck created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get all trucks
const getAllTrucks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await TruckService.getAllTrucks({
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 10,
      status: req.query.status as string | undefined,
      hubId: req.query.hubId as string | undefined,
    });

    res.status(200).json({
      success: true,
      message: "Trucks retrieved successfully",
      data: result.trucks,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

// Get truck by ID
const getTruckById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await TruckService.getTruckById(
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      message: "Truck retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Update truck
const updateTruck = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await TruckService.updateTruck(
      req.params.id as string,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Truck updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Delete truck
const deleteTruck = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await TruckService.deleteTruck(
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

const TruckController = {
  createTruck,
  getAllTrucks,
  getTruckById,
  updateTruck,
  deleteTruck,
};

export default TruckController;

import { Types } from "mongoose";

import Truck from "./truck.model";
import { CreateTruckInput, UpdateTruckInput } from "./truck.validation";

import TruckCapacityReservation from "./truck-capacity-reservation.model";

import AppError from "../../utils/AppError";

// Check whether a truck has active shipment-owned reservations
const hasActiveReservations = async (
  truckId: Types.ObjectId
): Promise<boolean> => {
  const reservation = await TruckCapacityReservation.exists({
    truckId,
    reservedPallets: { $gt: 0 },
  });

  return reservation !== null;
};

// Create Truck
const createTruck = async (payload: CreateTruckInput) => {
  const existingTruck = await Truck.findOne({
    truckNumber: payload.truckNumber,
  });

  if (existingTruck) {
    throw new AppError("Truck number already exists", 409);
  }

  // Defense in depth: a new truck cannot start with reservations.
  if (
    payload.availableCapacity !== payload.totalCapacity ||
    (payload.reservedCapacity ?? 0) !== 0
  ) {
    throw new AppError(
      "A new truck must start with full available capacity and zero reserved capacity",
      400
    );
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

  if (query.status) {
    filter.status = query.status;
  }

  if (query.hubId) {
    filter["currentLocation.hubId"] = query.hubId;
  }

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

  // Defense in depth: capacity must never be changed through
  // the general truck update service.
  const rawPayload = payload as Record<string, unknown>;

  const forbiddenCapacityFields = [
    "totalCapacity",
    "availableCapacity",
    "reservedCapacity",
  ];

  const attemptedCapacityUpdate =
    forbiddenCapacityFields.some((field) =>
      Object.prototype.hasOwnProperty.call(rawPayload, field)
    );

  if (attemptedCapacityUpdate) {
    throw new AppError(
      "Truck capacity cannot be modified through the general update endpoint. Use the capacity reservation service.",
      400
    );
  }

  // Prevent empty updates.
  if (Object.keys(rawPayload).length === 0) {
    throw new AppError(
      "At least one truck field must be provided",
      400
    );
  }

  const hasReservations = await hasActiveReservations(
    truck._id as Types.ObjectId
  );

  // Prevent deactivation while shipment capacity is reserved.
  if (payload.isActive === false) {
    if (
      truck.reservedCapacity > 0 ||
      hasReservations
    ) {
      throw new AppError(
        "Cannot deactivate a truck with active shipment reservations",
        409
      );
    }
  }

  // Prevent truck number changes while allocations refer to it.
  if (
    payload.truckNumber &&
    payload.truckNumber.trim().toUpperCase() !==
      truck.truckNumber.toUpperCase()
  ) {
    if (
      truck.reservedCapacity > 0 ||
      hasReservations
    ) {
      throw new AppError(
        "Cannot change truck number while shipment reservations exist",
        409
      );
    }

    const duplicate = await Truck.findOne({
      truckNumber: payload.truckNumber,
      _id: { $ne: id },
    });

    if (duplicate) {
      throw new AppError("Truck number already exists", 409);
    }
  }

  // Prevent route changes while shipments are allocated.
  if (
    payload.routeHubIds !== undefined &&
    truck.reservedCapacity > 0
  ) {
    const routeChanged =
      JSON.stringify(payload.routeHubIds) !==
      JSON.stringify(truck.routeHubIds);

    if (routeChanged) {
      throw new AppError(
        "Cannot change truck route while reserved cargo exists",
        409
      );
    }
  }

  // Also protect route changes using ledger ownership.
  if (
    payload.routeHubIds !== undefined &&
    hasReservations
  ) {
    const routeChanged =
      JSON.stringify(payload.routeHubIds) !==
      JSON.stringify(truck.routeHubIds);

    if (routeChanged) {
      throw new AppError(
        "Cannot change truck route while shipment reservations exist",
        409
      );
    }
  }

  // Prevent changing temperature capability while cargo is reserved.
  if (
    payload.temperatureRange !== undefined
  ) {
    const temperatureRangeChanged =
      payload.temperatureRange.minCelsius !==
        truck.temperatureRange.minCelsius ||
      payload.temperatureRange.maxCelsius !==
        truck.temperatureRange.maxCelsius;

    if (
      temperatureRangeChanged &&
      (truck.reservedCapacity > 0 || hasReservations)
    ) {
      throw new AppError(
        "Cannot change truck temperature range while reserved cargo exists",
        409
      );
    }
  }

  // Current hub must remain part of the configured route.
  if (
    payload.currentLocation !== undefined
  ) {
    const effectiveRoute =
      payload.routeHubIds ?? truck.routeHubIds;

    if (
      !effectiveRoute.includes(
        payload.currentLocation.hubId
      )
    ) {
      throw new AppError(
        "Current location must exist in the truck route",
        400
      );
    }
  }

  // Sensor temperature updates remain allowed.
  // Operational status updates also remain available.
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

  const hasReservations = await hasActiveReservations(
    truck._id as Types.ObjectId
  );

  if (
    truck.reservedCapacity > 0 ||
    hasReservations
  ) {
    throw new AppError(
      "Cannot delete a truck with active shipment capacity reservations",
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

<!-- Original message ID: 15cba156-7173-4caa-be64-d71664486676 -->

### 9. ChatGPT response — 2026-12-20 17:16:23 BDT

তোমার দেওয়া কোডগুলো দেখে দুটি সমস্যার কারণ পরিষ্কার হয়েছে।

- **Search:** Backend এখন শুধু `hubId` filter গ্রহণ করছে। Truck Number বা Route Hub দিয়ে search করার কোনো logic নেই। তাই সাধারণ search কাজ করছে না।
- **Hub filter:** Backend-এর `currentLocation.hubId` exact match করে। যেমন database-এ `DHAKA` থাকলে `dhaka` লিখে খুঁজলে match নাও হতে পারে।

এগুলো backend ও frontend—দুই জায়গায় ঠিক করতে হবে। আর Create Truck-এর ক্ষেত্রে payload-এর গঠন আপাতদৃষ্টিতে ঠিক আছে; কিন্তু route validation ও model না দেখে নির্দিষ্ট failure-এর কারণ বলা যাবে না।

## 1. Backend search ঠিক করো

**ফাইল:** `apps/api/src/app/modules/trucks/truck.service.ts`

`getAllTrucks` function-টি নিচের code দিয়ে replace করো। এতে case-insensitive search হবে:

- Truck Number
- Current Hub ID
- Route Hub IDs

Pagination আগের মতোই সর্বোচ্চ ১০টি করে data দেবে।

<CodeBlock language="typescript" editable>
const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Get All Trucks
const getAllTrucks = async (query: {
  page?: number;
  limit?: number;
  status?: string;
  hubId?: string;
  search?: string;
}) => {
  const page = Math.max(1, query.page || 1);
  const limit = Math.min(100, Math.max(1, query.limit || 10));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {
    isActive: true,
  };

  if (query.status) {
    filter.status = query.status;
  }

  if (query.hubId?.trim()) {
    filter["currentLocation.hubId"] = new RegExp(
      `^${escapeRegex(query.hubId.trim())}$`,
      "i"
    );
  }

  if (query.search?.trim()) {
    const searchRegex = new RegExp(
      escapeRegex(query.search.trim()),
      "i"
    );

    filter.$or = [
      { truckNumber: searchRegex },
      { "currentLocation.hubId": searchRegex },
      { routeHubIds: searchRegex },
    ];
  }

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
</CodeBlock>

**ফাইল:** `apps/api/src/app/modules/trucks/truck.controller.ts`

`getAllTrucks`-এর service call-এ `search` যোগ করো:

```typescript
const result = await TruckService.getAllTrucks({
  page: Number(req.query.page) || 1,
  limit: Number(req.query.limit) || 10,
  status: req.query.status as string | undefined,
  hubId: req.query.hubId as string | undefined,
  search: req.query.search as string | undefined,
});
```

## 2. Frontend query type update

**ফাইল:** `apps/web/src/redux/types/truck.types.ts`

`GetTrucksParams` interface-এ `search` যোগ করো:

```typescript
export interface GetTrucksParams {
  page?: number;
  limit?: number;
  status?: TruckStatus;
  hubId?: string;
  search?: string;
}
```

`truckApi.ts`-এ আর কোনো পরিবর্তন লাগবে না। এটি `params` object স্বয়ংক্রিয়ভাবে URL query string-এ পাঠাচ্ছে।

## 3. TruckPage-এর search logic update

**ফাইল:** `apps/web/src/pages/trucks/TruckPage.tsx`

আগের এই দুটি state:

```tsx
const [hubInput, setHubInput] = useState("");
const [appliedHub, setAppliedHub] = useState("");
```

এগুলো replace করো:

```tsx
const [searchInput, setSearchInput] = useState("");
const [appliedSearch, setAppliedSearch] = useState("");
```

`queryParams` replace করো:

```tsx
const queryParams = {
  page: currentPage,
  limit: PAGE_SIZE,
  ...(statusFilter !== "ALL"
    ? { status: statusFilter as TruckStatus }
    : {}),
  ...(appliedSearch
    ? { search: appliedSearch }
    : {}),
};
```

আগের `handleHubSearch` replace করো:

```tsx
const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  setAppliedSearch(searchInput.trim());
  setCurrentPage(1);
};
```

`handleResetFilters` replace করো:

```tsx
const handleResetFilters = () => {
  setStatusFilter("ALL");
  setSearchInput("");
  setAppliedSearch("");
  setCurrentPage(1);
};
```

এবার Filters section-এর পুরোনো input এবং Apply Hub button-এর অংশটি replace করো:

<CodeBlock language="tsx" editable>
<form
  onSubmit={handleSearch}
  className="flex flex-1 flex-col gap-3 sm:flex-row"
>
  <div className="relative flex-1">
    <Search
      size={17}
      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
    />

    <input
      type="search"
      value={searchInput}
      onChange={(event) => setSearchInput(event.target.value)}
      placeholder="Search truck number, hub or route..."
      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
    />
  </div>

  <button
    type="submit"
    className="rounded-xl bg-cyan-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-800"
  >
    Search
  </button>
</form>
</CodeBlock>

Active filters section-এ `appliedHub`-এর পরিবর্তে ব্যবহার করো:

```tsx
{appliedSearch && (
  <span className="rounded-full bg-cyan-50 px-3 py-1 font-medium text-cyan-700">
    Search: {appliedSearch}
  </span>
)}
```

এখন search করলে backend-এ `?search=TRK-001&page=1&limit=10` যাবে।

## 4. Backend rebuild করো

Search backend code পরিবর্তন করার পর project root থেকে:

```bash
cd D:\cold-chain-platform

docker-compose up -d --build api
```

Frontend dev server চালু থাকলে browser refresh করো।

## 5. Create Truck-এর সমস্যা নিশ্চিতভাবে ঠিক করতে আরও ৩টি জিনিস প্রয়োজন

তোমার দেওয়া `TruckService.createTruck()` এবং frontend payload-এর মধ্যে সরাসরি কোনো obvious mismatch দেখছি না। তাই বাকি validation অনুমান করে পরিবর্তন করতে চাই না।

এই তিনটি ফাইল পাঠাও:

1. `apps/api/src/app/modules/trucks/truck.routes.ts`
2. `apps/api/src/app/modules/trucks/truck.validation.ts`
3. `apps/api/src/app/modules/trucks/truck.model.ts`

আর Create Truck submit করার পর Network tab-এর `POST /api/trucks` response-এর `status code` ও `message` পাঠাও।

এগুলো দেখে Create Truck-এর প্রকৃত failure ঠিক করব। Search-এর পরিবর্তনগুলো আগে apply করে build করো।

<!-- Original message ID: 14a2ec35-d3a6-4762-9b4e-cd9ab6eec4ff -->

### 10. User prompt / input — 2026-12-20 17:22:53 BDT

ascha ja ja thik korte ta ta full codes thik kore amak step by step full codes daow...ami sudu copy korbo r bosabo

<!-- Original message ID: 3ef5c444-15d8-40b3-a9c5-ea8f30b33cc1 -->

### 11. ChatGPT response — 2026-12-20 17:22:53 BDT

ঠিক আছে। এখন থেকে আমরা এভাবেই করব—**আমি প্রতিটি ফাইলের সম্পূর্ণ corrected code দেব, তুমি শুধু copy করে VS Code-এ বসাবে।** ছোট ছোট patch বা আলাদা আলাদা লাইন পরিবর্তন করতে হবে না।

আমরা Truck Management-এর সমস্যাগুলো এই ক্রমে ঠিক করব:

1. Truck Create কাজ না করার সমস্যা।
2. Truck Number, Hub ও Route দিয়ে Search।
3. Hub Filter এবং Apply button।
4. ১০টি করে data ও Pagination ঠিক রাখা।
5. সবশেষে TypeScript check ও Docker rebuild।

### Step 1 — Backend-এর ৩টি ফাইল দাও

প্রথমে এই তিনটি ফাইলের বর্তমান সম্পূর্ণ code পাঠাও:

- `apps/api/src/app/modules/trucks/truck.routes.ts`
- `apps/api/src/app/modules/trucks/truck.validation.ts`
- `apps/api/src/app/modules/trucks/truck.model.ts`

এই ফাইলগুলো না দেখে Create Truck-এর সমস্যার কারণ অনুমান করে code দিতে চাই না।

**এরপর আমি প্রথম ফাইলটির সম্পূর্ণ corrected code দেব।** তুমি বসিয়ে `done` বলবে, তারপর পরের ফাইল দেব। এভাবে এক এক করে পুরো সমস্যাগুলো ঠিক করব।

<!-- Original message ID: 512fb7b2-8a94-4df9-87b9-747d5a043c5e -->

### 12. User prompt / input — 2026-12-20 17:23:49 BDT

import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";

import TruckController from "./truck.controller";
import {
  createTruckSchema,
  updateTruckSchema,
} from "./truck.validation";

import TruckCapacityController from "./truck.capacity.controller";
import { capacitySchema } from "./truck.capacity.validation";

const router = Router();

// Generic request body validation middleware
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
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
      return;
    }

    req.body = result.data;
    next();
  };
};

// POST /api/trucks
router.post(
  "/",
  validateBody(createTruckSchema),
  TruckController.createTruck
);

// GET /api/trucks
router.get("/", TruckController.getAllTrucks);

// GET /api/trucks/:id
router.get("/:id", TruckController.getTruckById);

// PATCH /api/trucks/:id
router.patch(
  "/:id",
  validateBody(updateTruckSchema),
  TruckController.updateTruck
);

// DELETE /api/trucks/:id
router.delete("/:id", TruckController.deleteTruck);


// POST /api/trucks/:id/reserve
router.post(
  "/:id/reserve",
  validateBody(capacitySchema),
  TruckCapacityController.reserveCapacity
);

// POST /api/trucks/:id/release
router.post(
  "/:id/release",
  validateBody(capacitySchema),
  TruckCapacityController.releaseCapacity
);

export default router;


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

    // New trucks must start with their full capacity available.
    availableCapacity: z.number().int().min(0),

    // New trucks cannot start with existing reservations.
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
      data.availableCapacity === data.totalCapacity &&
      data.reservedCapacity === 0,
    {
      message:
        "A new truck must start with full available capacity and zero reserved capacity",
      path: ["availableCapacity"],
    }
  );

// Update truck validation
// Capacity fields are intentionally excluded.
// Capacity must be managed through the reservation service.
export const updateTruckSchema = z
  .object({
    truckNumber: z.string().trim().min(2).max(30),

    temperatureRange: temperatureRangeSchema,

    currentTemperature: z.number(),

    status: z.nativeEnum(TruckStatus),

    currentLocation: currentLocationSchema,

    routeHubIds: z.array(z.string().trim().min(1)),

    isActive: z.boolean(),
  })
  .strict()
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one truck field must be provided",
    }
  );

// Export inferred TypeScript types
export type CreateTruckInput = z.infer<
  typeof createTruckSchema
>;

export type UpdateTruckInput = z.infer<
  typeof updateTruckSchema
>;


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

<!-- Original message ID: 6d473c38-13fc-4b0b-a569-5dcedfddc656 -->

### 13. ChatGPT response — 2026-12-20 17:23:58 BDT

তোমার দেওয়া তিনটি ফাইল—`truck.routes.ts`, `truck.validation.ts` এবং `truck.model.ts`—আমি পরীক্ষা করেছি।

**এই তিনটি ফাইলে Truck Create ব্যর্থ হওয়ার মতো নিশ্চিত কোনো সমস্যা দেখতে পাচ্ছি না।** তাই অপ্রয়োজনীয়ভাবে এগুলো পরিবর্তন করব না। বিশেষ করে:

- Route-এ Create ও Update validation middleware ঠিকভাবে যুক্ত আছে।
- Zod schema-তে capacity ও temperature validation আছে।
- Model-এ `truckNumber` unique এবং capacity validation আছে।

এখন আমাদের পরবর্তী ধাপে যেতে হবে।

### Step 2 — Controller ও Service

এই দুটি ফাইলের সম্পূর্ণ বর্তমান code পাঠাও:

1. `apps/api/src/app/modules/trucks/truck.controller.ts`
2. `apps/api/src/app/modules/trucks/truck.service.ts`

এছাড়া Create Truck চাপার পর Network tab-এ `POST /api/trucks` request-এর **Status Code ও Response Message** পেলে সেটিও পাঠাবে।

এরপর আমি প্রয়োজনীয় ফাইলগুলোর সম্পূর্ণ corrected code দেব—একটি করে, যাতে তুমি শুধু copy-paste করতে পারো। <MemoryCite />

<!-- Original message ID: 0c856710-92bd-4664-87af-70141b47b7b2 -->

### 14. User prompt / input — 2026-12-20 17:25:01 BDT

import { Types } from "mongoose";

import Truck from "./truck.model";
import { CreateTruckInput, UpdateTruckInput } from "./truck.validation";

import TruckCapacityReservation from "./truck-capacity-reservation.model";

import AppError from "../../utils/AppError";

// Check whether a truck has active shipment-owned reservations
const hasActiveReservations = async (
  truckId: Types.ObjectId
): Promise<boolean> => {
  const reservation = await TruckCapacityReservation.exists({
    truckId,
    reservedPallets: { $gt: 0 },
  });

  return reservation !== null;
};

// Create Truck
const createTruck = async (payload: CreateTruckInput) => {
  const existingTruck = await Truck.findOne({
    truckNumber: payload.truckNumber,
  });

  if (existingTruck) {
    throw new AppError("Truck number already exists", 409);
  }

  // Defense in depth: a new truck cannot start with reservations.
  if (
    payload.availableCapacity !== payload.totalCapacity ||
    (payload.reservedCapacity ?? 0) !== 0
  ) {
    throw new AppError(
      "A new truck must start with full available capacity and zero reserved capacity",
      400
    );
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

  if (query.status) {
    filter.status = query.status;
  }

  if (query.hubId) {
    filter["currentLocation.hubId"] = query.hubId;
  }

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

  // Defense in depth: capacity must never be changed through
  // the general truck update service.
  const rawPayload = payload as Record<string, unknown>;

  const forbiddenCapacityFields = [
    "totalCapacity",
    "availableCapacity",
    "reservedCapacity",
  ];

  const attemptedCapacityUpdate =
    forbiddenCapacityFields.some((field) =>
      Object.prototype.hasOwnProperty.call(rawPayload, field)
    );

  if (attemptedCapacityUpdate) {
    throw new AppError(
      "Truck capacity cannot be modified through the general update endpoint. Use the capacity reservation service.",
      400
    );
  }

  // Prevent empty updates.
  if (Object.keys(rawPayload).length === 0) {
    throw new AppError(
      "At least one truck field must be provided",
      400
    );
  }

  const hasReservations = await hasActiveReservations(
    truck._id as Types.ObjectId
  );

  // Prevent deactivation while shipment capacity is reserved.
  if (payload.isActive === false) {
    if (
      truck.reservedCapacity > 0 ||
      hasReservations
    ) {
      throw new AppError(
        "Cannot deactivate a truck with active shipment reservations",
        409
      );
    }
  }

  // Prevent truck number changes while allocations refer to it.
  if (
    payload.truckNumber &&
    payload.truckNumber.trim().toUpperCase() !==
      truck.truckNumber.toUpperCase()
  ) {
    if (
      truck.reservedCapacity > 0 ||
      hasReservations
    ) {
      throw new AppError(
        "Cannot change truck number while shipment reservations exist",
        409
      );
    }

    const duplicate = await Truck.findOne({
      truckNumber: payload.truckNumber,
      _id: { $ne: id },
    });

    if (duplicate) {
      throw new AppError("Truck number already exists", 409);
    }
  }

  // Prevent route changes while shipments are allocated.
  if (
    payload.routeHubIds !== undefined &&
    truck.reservedCapacity > 0
  ) {
    const routeChanged =
      JSON.stringify(payload.routeHubIds) !==
      JSON.stringify(truck.routeHubIds);

    if (routeChanged) {
      throw new AppError(
        "Cannot change truck route while reserved cargo exists",
        409
      );
    }
  }

  // Also protect route changes using ledger ownership.
  if (
    payload.routeHubIds !== undefined &&
    hasReservations
  ) {
    const routeChanged =
      JSON.stringify(payload.routeHubIds) !==
      JSON.stringify(truck.routeHubIds);

    if (routeChanged) {
      throw new AppError(
        "Cannot change truck route while shipment reservations exist",
        409
      );
    }
  }

  // Prevent changing temperature capability while cargo is reserved.
  if (
    payload.temperatureRange !== undefined
  ) {
    const temperatureRangeChanged =
      payload.temperatureRange.minCelsius !==
        truck.temperatureRange.minCelsius ||
      payload.temperatureRange.maxCelsius !==
        truck.temperatureRange.maxCelsius;

    if (
      temperatureRangeChanged &&
      (truck.reservedCapacity > 0 || hasReservations)
    ) {
      throw new AppError(
        "Cannot change truck temperature range while reserved cargo exists",
        409
      );
    }
  }

  // Current hub must remain part of the configured route.
  if (
    payload.currentLocation !== undefined
  ) {
    const effectiveRoute =
      payload.routeHubIds ?? truck.routeHubIds;

    if (
      !effectiveRoute.includes(
        payload.currentLocation.hubId
      )
    ) {
      throw new AppError(
        "Current location must exist in the truck route",
        400
      );
    }
  }

  // Sensor temperature updates remain allowed.
  // Operational status updates also remain available.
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

  const hasReservations = await hasActiveReservations(
    truck._id as Types.ObjectId
  );

  if (
    truck.reservedCapacity > 0 ||
    hasReservations
  ) {
    throw new AppError(
      "Cannot delete a truck with active shipment capacity reservations",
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

import { Request, Response, NextFunction } from "express";
import TruckService from "./truck.service";

// Create truck
const createTruck = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await TruckService.createTruck(req.body);

    res.status(201).json({
      success: true,
      message: "Truck created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get all trucks
const getAllTrucks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await TruckService.getAllTrucks({
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 10,
      status: req.query.status as string | undefined,
      hubId: req.query.hubId as string | undefined,
    });

    res.status(200).json({
      success: true,
      message: "Trucks retrieved successfully",
      data: result.trucks,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

// Get truck by ID
const getTruckById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await TruckService.getTruckById(
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      message: "Truck retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Update truck
const updateTruck = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await TruckService.updateTruck(
      req.params.id as string,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Truck updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Delete truck
const deleteTruck = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await TruckService.deleteTruck(
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

const TruckController = {
  createTruck,
  getAllTrucks,
  getTruckById,
  updateTruck,
  deleteTruck,
};

export default TruckController;

<!-- Original message ID: 4e519b45-bbd1-4be6-bb15-9b7db3083c59 -->

### 15. ChatGPT response — 2026-12-20 17:25:03 BDT

ধন্যবাদ। এবার `truck.service.ts` এবং `truck.controller.ts` দুটোই পেয়েছি।

কোডে কয়েকটি উন্নতির জায়গা পেয়েছি:

1. Truck Number case-insensitive duplicate check হবে।
2. Create করার সময় Current Hub অবশ্যই Route-এর মধ্যে থাকতে হবে।
3. Search দিয়ে Truck Number, Current Hub এবং Route Hub খোঁজা যাবে।
4. Hub search case-insensitive হবে।
5. Route পরিবর্তন করলেও Current Hub বাদ দেওয়া যাবে না।
6. Pagination আগের মতো সর্বোচ্চ ১০০ এবং default ১০টি থাকবে।

আমরা একবারে একটি ফাইল ঠিক করব।

## Step 3 — `truck.service.ts` সম্পূর্ণ Replace করো

ফাইলের পুরোনো সব code মুছে নিচের সম্পূর্ণ code বসাও।

<CodeBlock language="typescript" id="truck-service-fixed">
import { Types } from "mongoose";

import Truck from "./truck.model";
import {
  CreateTruckInput,
  UpdateTruckInput,
} from "./truck.validation";

import TruckCapacityReservation from "./truck-capacity-reservation.model";

import AppError from "../../utils/AppError";

// Escape special regex characters
const escapeRegex = (value: string): string => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Check whether a truck has active shipment-owned reservations
const hasActiveReservations = async (
  truckId: Types.ObjectId
): Promise<boolean> => {
  const reservation = await TruckCapacityReservation.exists({
    truckId,
    reservedPallets: { $gt: 0 },
  });

  return reservation !== null;
};

// Create Truck
const createTruck = async (payload: CreateTruckInput) => {
  const normalizedTruckNumber = payload.truckNumber
    .trim()
    .toUpperCase();

  // Case-insensitive duplicate check
  const existingTruck = await Truck.findOne({
    truckNumber: normalizedTruckNumber,
  });

  if (existingTruck) {
    throw new AppError("Truck number already exists", 409);
  }

  // A new truck must start with full available capacity.
  if (
    payload.availableCapacity !== payload.totalCapacity ||
    (payload.reservedCapacity ?? 0) !== 0
  ) {
    throw new AppError(
      "A new truck must start with full available capacity and zero reserved capacity",
      400
    );
  }

  // Current hub must be included in its configured route.
  if (
    !payload.routeHubIds.includes(
      payload.currentLocation.hubId
    )
  ) {
    throw new AppError(
      "Current location must exist in the truck route",
      400
    );
  }

  try {
    const truck = await Truck.create({
      ...payload,
      truckNumber: normalizedTruckNumber,
      currentLocation: {
        ...payload.currentLocation,
        hubId: payload.currentLocation.hubId
          .trim()
          .toUpperCase(),
      },
      routeHubIds: payload.routeHubIds.map((hubId) =>
        hubId.trim().toUpperCase()
      ),
    });

    return truck;
  } catch (error) {
    // Handle duplicate-key race conditions.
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
  search?: string;
}) => {
  const page = Math.max(1, query.page || 1);

  const limit = Math.min(
    100,
    Math.max(1, query.limit || 10)
  );

  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {
    isActive: true,
  };

  if (query.status) {
    filter.status = query.status;
  }

  // Exact current hub filter (case-insensitive)
  if (query.hubId?.trim()) {
    const hubRegex = new RegExp(
      `^${escapeRegex(query.hubId.trim())}$`,
      "i"
    );

    filter["currentLocation.hubId"] = hubRegex;
  }

  // General search: truck number, current hub or route hub
  if (query.search?.trim()) {
    const searchRegex = new RegExp(
      escapeRegex(query.search.trim()),
      "i"
    );

    filter.$or = [
      { truckNumber: searchRegex },
      { "currentLocation.hubId": searchRegex },
      { routeHubIds: searchRegex },
    ];
  }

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

  const rawPayload = payload as Record<string, unknown>;

  // Capacity fields cannot be changed through this endpoint.
  const forbiddenCapacityFields = [
    "totalCapacity",
    "availableCapacity",
    "reservedCapacity",
  ];

  const attemptedCapacityUpdate =
    forbiddenCapacityFields.some((field) =>
      Object.prototype.hasOwnProperty.call(
        rawPayload,
        field
      )
    );

  if (attemptedCapacityUpdate) {
    throw new AppError(
      "Truck capacity cannot be modified through the general update endpoint. Use the capacity reservation service.",
      400
    );
  }

  if (Object.keys(rawPayload).length === 0) {
    throw new AppError(
      "At least one truck field must be provided",
      400
    );
  }

  const hasReservations = await hasActiveReservations(
    truck._id as Types.ObjectId
  );

  // Prevent deactivation while reservations exist.
  if (payload.isActive === false) {
    if (
      truck.reservedCapacity > 0 ||
      hasReservations
    ) {
      throw new AppError(
        "Cannot deactivate a truck with active shipment reservations",
        409
      );
    }
  }

  // Normalize truck number.
  if (payload.truckNumber) {
    payload.truckNumber = payload.truckNumber
      .trim()
      .toUpperCase();

    if (
      payload.truckNumber !== truck.truckNumber.toUpperCase()
    ) {
      if (
        truck.reservedCapacity > 0 ||
        hasReservations
      ) {
        throw new AppError(
          "Cannot change truck number while shipment reservations exist",
          409
        );
      }

      const duplicate = await Truck.findOne({
        truckNumber: payload.truckNumber,
        _id: { $ne: id },
      });

      if (duplicate) {
        throw new AppError(
          "Truck number already exists",
          409
        );
      }
    }
  }

  // Normalize location and route hub IDs.
  if (payload.currentLocation) {
    payload.currentLocation.hubId =
      payload.currentLocation.hubId
        .trim()
        .toUpperCase();
  }

  if (payload.routeHubIds) {
    payload.routeHubIds = payload.routeHubIds.map(
      (hubId) => hubId.trim().toUpperCase()
    );
  }

  const effectiveRoute =
    payload.routeHubIds ?? truck.routeHubIds;

  const effectiveCurrentHub =
    payload.currentLocation?.hubId ??
    truck.currentLocation.hubId;

  // Current hub must remain part of the route.
  if (!effectiveRoute.includes(effectiveCurrentHub)) {
    throw new AppError(
      "Current location must exist in the truck route",
      400
    );
  }

  // Prevent route changes while reservations exist.
  if (payload.routeHubIds !== undefined) {
    const routeChanged =
      JSON.stringify(payload.routeHubIds) !==
      JSON.stringify(truck.routeHubIds);

    if (
      routeChanged &&
      (truck.reservedCapacity > 0 || hasReservations)
    ) {
      throw new AppError(
        "Cannot change truck route while shipment reservations exist",
        409
      );
    }
  }

  // Prevent changing temperature capability while cargo is reserved.
  if (payload.temperatureRange !== undefined) {
    const temperatureRangeChanged =
      payload.temperatureRange.minCelsius !==
        truck.temperatureRange.minCelsius ||
      payload.temperatureRange.maxCelsius !==
        truck.temperatureRange.maxCelsius;

    if (
      temperatureRangeChanged &&
      (truck.reservedCapacity > 0 || hasReservations)
    ) {
      throw new AppError(
        "Cannot change truck temperature range while reserved cargo exists",
        409
      );
    }
  }

  // Apply update and validate through Mongoose.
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

  const hasReservations = await hasActiveReservations(
    truck._id as Types.ObjectId
  );

  if (
    truck.reservedCapacity > 0 ||
    hasReservations
  ) {
    throw new AppError(
      "Cannot delete a truck with active shipment capacity reservations",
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
</CodeBlock>

**এখন শুধু এই ফাইলটি Replace করে আমাকে `done` বলো।**

পরের ধাপে আমি তোমাকে `truck.controller.ts`-এর সম্পূর্ণ corrected code দেব। তারপর Frontend-এর Search এবং Create সমস্যাগুলো ঠিক করব।

<!-- Original message ID: 91d6ffc0-05e0-4fc6-b0c5-3b626741ccdd -->

### 16. User prompt / input — 2026-12-20 17:25:49 BDT

done

<!-- Original message ID: 1084f151-464f-4eae-b008-f43efa3dcbf1 -->

### 17. ChatGPT response — 2026-12-20 17:25:49 BDT

চমৎকার। এবার Controller ঠিক করি।

## Step 4 — `truck.controller.ts` সম্পূর্ণ Replace করো

ফাইলের পুরোনো সব code মুছে নিচের code বসাও।

<CodeBlock language="typescript" id="truck-controller-fixed">
import {
  Request,
  Response,
  NextFunction,
} from "express";

import TruckService from "./truck.service";

// Create Truck
const createTruck = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await TruckService.createTruck(
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Truck created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get All Trucks
const getAllTrucks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await TruckService.getAllTrucks({
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 10,
      status: req.query.status as string | undefined,
      hubId: req.query.hubId as string | undefined,
      search: req.query.search as string | undefined,
    });

    res.status(200).json({
      success: true,
      message: "Trucks retrieved successfully",
      data: result.trucks,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

// Get Truck By ID
const getTruckById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await TruckService.getTruckById(
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      message: "Truck retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Update Truck
const updateTruck = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await TruckService.updateTruck(
      req.params.id as string,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Truck updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Delete Truck
const deleteTruck = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await TruckService.deleteTruck(
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

const TruckController = {
  createTruck,
  getAllTrucks,
  getTruckById,
  updateTruck,
  deleteTruck,
};

export default TruckController;
</CodeBlock>

এখানে গুরুত্বপূর্ণ পরিবর্তন:
- `search` query parameter এখন Controller থেকে Service-এ যাবে।
- আগের Create, Update, Delete এবং Details API response structure অপরিবর্তিত থাকবে।

এটি বসিয়ে `done` বলো। এরপর Frontend-এর `truck.types.ts` এবং `TruckPage.tsx` ঠিক করব।

<!-- Original message ID: 63001386-e340-4d4e-a4a1-4faec9ae59f9 -->

### 18. User prompt / input — 2026-12-20 17:26:44 BDT

done

<!-- Original message ID: 9630a243-b94a-4423-96df-68a1a135862c -->

### 19. ChatGPT response — 2026-12-20 17:26:44 BDT

চমৎকার। এবার Frontend-এর TypeScript type ঠিক করি।

## Step 5 — `src/redux/types/truck.types.ts`

ফাইলের সম্পূর্ণ পুরোনো code Replace করে এটি বসাও।

<CodeBlock language="typescript" id="truck-types-fixed">
export type TruckStatus =
  | "AVAILABLE"
  | "IN_TRANSIT"
  | "MAINTENANCE"
  | "DISABLED";

export interface TemperatureRange {
  minCelsius: number;
  maxCelsius: number;
}

export interface TruckLocation {
  hubId: string;
  latitude?: number;
  longitude?: number;
}

export interface Truck {
  _id: string;
  truckNumber: string;

  totalCapacity: number;
  availableCapacity: number;
  reservedCapacity: number;

  temperatureRange: TemperatureRange;
  currentTemperature: number;

  status: TruckStatus;

  currentLocation: TruckLocation;
  routeHubIds: string[];

  isActive: boolean;

  createdAt?: string;
  updatedAt?: string;
}

export interface CreateTruckRequest {
  truckNumber: string;

  totalCapacity: number;
  availableCapacity: number;
  reservedCapacity?: number;

  temperatureRange: TemperatureRange;
  currentTemperature: number;

  status?: TruckStatus;

  currentLocation: TruckLocation;
  routeHubIds?: string[];

  isActive?: boolean;
}

export interface UpdateTruckRequest {
  truckNumber?: string;

  temperatureRange?: TemperatureRange;
  currentTemperature?: number;

  status?: TruckStatus;

  currentLocation?: TruckLocation;
  routeHubIds?: string[];

  isActive?: boolean;
}

export interface GetTrucksParams {
  page?: number;
  limit?: number;
  status?: TruckStatus;
  hubId?: string;
  search?: string;
}

export interface TruckPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface TruckListResult {
  trucks: Truck[];
  pagination: TruckPagination;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedTruckResponse {
  success: boolean;
  message: string;
  data: Truck[];
  pagination: TruckPagination;
}

export interface DeleteTruckResponse {
  success: boolean;
  message: string;
}
</CodeBlock>

এখন `GetTrucksParams`-এ `search` যোগ হয়েছে। ফলে Frontend থেকে Truck Number, Hub ID ও Route Hub দিয়ে Search পাঠানো যাবে।

এটি Replace করে `done` বলো।

<!-- Original message ID: 9782f6bf-0230-402e-890a-172879bacee4 -->

### 20. User prompt / input — 2026-12-20 17:27:21 BDT

done

<!-- Original message ID: 88ad371f-6f02-4842-9494-57231cb1d384 -->

### 21. ChatGPT response — 2026-12-20 17:27:22 BDT

ভালো। Backend Service, Controller এবং Frontend TypeScript types আপডেট হয়েছে।

## Step 6 — `src/redux/api/truckApi.ts`

এবার নিশ্চিত করি RTK Query নতুন `search` parameter-টি API-তে পাঠাচ্ছে।

তোমার বর্তমান `truckApi.ts` ফাইলের সম্পূর্ণ code আমাকে পাঠাও।

আমি সেটি দেখে সম্পূর্ণ corrected version দেব। এরপর `TruckPage.tsx`-এর সম্পূর্ণ code দেব, যেখানে থাকবে:

- Truck Number, Hub ও Route Search
- Apply Search button
- Status filter
- প্রতি পেজে সর্বোচ্চ ১০টি Truck
- Previous / Next এবং page number pagination
- Add Truck ও Details integration

একটি বিষয়: Create Truck-এর failure এখনো নিশ্চিতভাবে শনাক্ত হয়নি। সেটি ঠিক করার আগে প্রকৃত API error-ও যাচাই করব।

<!-- Original message ID: d6ef89b7-f0cf-4100-bdf3-7d6ba966db00 -->

---

## Conversation 21: Greeting in Bengali (20)

- **Conversation ID:** `6b27bbd7-4efc-83ee-8862-a3c8cbcfcafa`
- **Started:** 2026-12-20 17:28:25 BDT
- **Last included message:** 2026-12-20 22:50:22 BDT
- **Visible messages included:** 115

### 1. ChatGPT response — 2026-12-20 17:27:22 BDT

ভালো। Backend Service, Controller এবং Frontend TypeScript types আপডেট হয়েছে।

## Step 6 — `src/redux/api/truckApi.ts`

এবার নিশ্চিত করি RTK Query নতুন `search` parameter-টি API-তে পাঠাচ্ছে।

তোমার বর্তমান `truckApi.ts` ফাইলের সম্পূর্ণ code আমাকে পাঠাও।

আমি সেটি দেখে সম্পূর্ণ corrected version দেব। এরপর `TruckPage.tsx`-এর সম্পূর্ণ code দেব, যেখানে থাকবে:

- Truck Number, Hub ও Route Search
- Apply Search button
- Status filter
- প্রতি পেজে সর্বোচ্চ ১০টি Truck
- Previous / Next এবং page number pagination
- Add Truck ও Details integration

একটি বিষয়: Create Truck-এর failure এখনো নিশ্চিতভাবে শনাক্ত হয়নি। সেটি ঠিক করার আগে প্রকৃত API error-ও যাচাই করব।

<!-- Original message ID: d6ef89b7-f0cf-4100-bdf3-7d6ba966db00 -->

### 2. User prompt / input — 2026-12-20 17:28:25 BDT

import { baseApi } from "./baseApi";

import type {
  ApiResponse,
  CreateTruckRequest,
  DeleteTruckResponse,
  GetTrucksParams,
  PaginatedTruckResponse,
  Truck,
  TruckListResult,
  UpdateTruckRequest,
} from "../types/truck.types";

export const truckApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET: All trucks with pagination and filters
    getTrucks: builder.query<TruckListResult, GetTrucksParams | void>({
      query: (params) => ({
        url: "/trucks",
        method: "GET",
        params: params ?? {},
      }),

      transformResponse: (
        response: PaginatedTruckResponse
      ): TruckListResult => ({
        trucks: response.data,
        pagination: response.pagination,
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.trucks.map((truck) => ({
                type: "Trucks" as const,
                id: truck._id,
              })),
              {
                type: "Trucks" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "Trucks" as const,
                id: "LIST",
              },
            ],
    }),

    // GET: Single truck
    getTruckById: builder.query<Truck, string>({
      query: (id) => `/trucks/${id}`,

      transformResponse: (
        response: ApiResponse<Truck>
      ) => response.data,

      providesTags: (_result, _error, id) => [
        {
          type: "Trucks",
          id,
        },
      ],
    }),

    // POST: Create truck
    createTruck: builder.mutation<
      Truck,
      CreateTruckRequest
    >({
      query: (body) => ({
        url: "/trucks",
        method: "POST",
        body,
      }),

      transformResponse: (
        response: ApiResponse<Truck>
      ) => response.data,

      invalidatesTags: [
        {
          type: "Trucks",
          id: "LIST",
        },
        "Dashboard",
      ],
    }),

    // PATCH: Update truck
    updateTruck: builder.mutation<
      Truck,
      {
        id: string;
        body: UpdateTruckRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/trucks/${id}`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: ApiResponse<Truck>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "Trucks",
          id: arg.id,
        },
        {
          type: "Trucks",
          id: "LIST",
        },
        "Dashboard",
      ],
    }),

    // DELETE: Soft delete truck
    deleteTruck: builder.mutation<
      DeleteTruckResponse,
      string
    >({
      query: (id) => ({
        url: `/trucks/${id}`,
        method: "DELETE",
      }),

      invalidatesTags: (_result, _error, id) => [
        {
          type: "Trucks",
          id,
        },
        {
          type: "Trucks",
          id: "LIST",
        },
        "Dashboard",
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetTrucksQuery,
  useGetTruckByIdQuery,
  useCreateTruckMutation,
  useUpdateTruckMutation,
  useDeleteTruckMutation,
} = truckApi;

<!-- Original message ID: cc9ebc48-7726-40d4-a754-ac6b953c97c7 -->

### 3. ChatGPT response — 2026-12-20 17:28:27 BDT

তোমার `truckApi.ts` পরীক্ষা করেছি। ভালো খবর হলো, এখানে `search` parameter পাঠানোর জন্য আলাদা কোনো বড় পরিবর্তন প্রয়োজন নেই। `params: params ?? {}` ইতিমধ্যেই নতুন `search` parameter-সহ সব query parameter পাঠাতে পারে।

তবুও নিচের সম্পূর্ণ code দিয়ে ফাইলটি Replace করো। এতে response transformation ও cache invalidation-ও রাখা হয়েছে।

## Step 7 — `src/redux/api/truckApi.ts`

<CodeBlock language="typescript" id="truck-api-fixed">
import { baseApi } from "./baseApi";

import type {
  ApiResponse,
  CreateTruckRequest,
  DeleteTruckResponse,
  GetTrucksParams,
  PaginatedTruckResponse,
  Truck,
  TruckListResult,
  UpdateTruckRequest,
} from "../types/truck.types";

export const truckApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET: Trucks with pagination, status, hub and search filters
    getTrucks: builder.query<
      TruckListResult,
      GetTrucksParams | void
    >({
      query: (params) => ({
        url: "/trucks",
        method: "GET",
        params: params ?? {},
      }),

      transformResponse: (
        response: PaginatedTruckResponse
      ): TruckListResult => ({
        trucks: response.data,
        pagination: response.pagination,
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.trucks.map((truck) => ({
                type: "Trucks" as const,
                id: truck._id,
              })),
              {
                type: "Trucks" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "Trucks" as const,
                id: "LIST",
              },
            ],
    }),

    // GET: Single truck
    getTruckById: builder.query<Truck, string>({
      query: (id) => ({
        url: `/trucks/${id}`,
        method: "GET",
      }),

      transformResponse: (
        response: ApiResponse<Truck>
      ) => response.data,

      providesTags: (_result, _error, id) => [
        {
          type: "Trucks",
          id,
        },
      ],
    }),

    // POST: Create truck
    createTruck: builder.mutation<
      Truck,
      CreateTruckRequest
    >({
      query: (body) => ({
        url: "/trucks",
        method: "POST",
        body,
      }),

      transformResponse: (
        response: ApiResponse<Truck>
      ) => response.data,

      invalidatesTags: [
        {
          type: "Trucks",
          id: "LIST",
        },
        "Dashboard",
      ],
    }),

    // PATCH: Update truck
    updateTruck: builder.mutation<
      Truck,
      {
        id: string;
        body: UpdateTruckRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/trucks/${id}`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: ApiResponse<Truck>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "Trucks",
          id: arg.id,
        },
        {
          type: "Trucks",
          id: "LIST",
        },
        "Dashboard",
      ],
    }),

    // DELETE: Soft delete truck
    deleteTruck: builder.mutation<
      DeleteTruckResponse,
      string
    >({
      query: (id) => ({
        url: `/trucks/${id}`,
        method: "DELETE",
      }),

      invalidatesTags: (_result, _error, id) => [
        {
          type: "Trucks",
          id,
        },
        {
          type: "Trucks",
          id: "LIST",
        },
        "Dashboard",
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetTrucksQuery,
  useGetTruckByIdQuery,
  useCreateTruckMutation,
  useUpdateTruckMutation,
  useDeleteTruckMutation,
} = truckApi;
</CodeBlock>

এখন Replace করে `done` বলো।

এরপর তোমার বর্তমান `src/pages/trucks/TruckPage.tsx`-এর সম্পূর্ণ code পাঠাবে। আমি সেটির সম্পূর্ণ corrected version দেব—Search, Hub Filter, Status Filter এবং ১০টি করে Pagination-সহ।

<!-- Original message ID: 7dad3bbb-466f-49d0-bdfc-50395c663140 -->

### 4. User prompt / input — 2026-12-20 17:41:18 BDT

import { useState } from "react";
import {
  Truck as TruckIcon,
  Plus,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  MapPin,
  Thermometer,
  Package,
  Eye,
  Pencil,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import type { Truck, TruckStatus } from "../redux/types/truck.types";
import { useGetTrucksQuery } from "../redux/api/truckApi";
import TruckFormModal from "../components/trucks/TruckFormModal";
import TruckDetailsDrawer from "../components/trucks/TruckDetailsDrawer";

 
const PAGE_SIZE = 10;

const statusStyles: Record<TruckStatus, string> = {
  AVAILABLE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  IN_TRANSIT: "bg-blue-50 text-blue-700 ring-blue-200",
  MAINTENANCE: "bg-amber-50 text-amber-700 ring-amber-200",
  DISABLED: "bg-red-50 text-red-700 ring-red-200",
};

const TruckPage = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [hubInput, setHubInput] = useState("");
  const [appliedHub, setAppliedHub] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTruck, setSelectedTruck] = useState<Truck | null>(null);
  const [detailsTruckId, setDetailsTruckId] = useState<string | null>(null);

  const queryParams = {
    page: currentPage,
    limit: PAGE_SIZE,
    ...(statusFilter !== "ALL"
      ? { status: statusFilter as TruckStatus }
      : {}),
    ...(appliedHub ? { hubId: appliedHub } : {}),
  };

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetTrucksQuery(queryParams);

  const trucks = data?.trucks ?? [];
  const pagination = data?.pagination;

  const totalTrucks = pagination?.total ?? 0;
  const totalPages = pagination?.totalPages ?? 0;
  const startItem =
    totalTrucks === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(currentPage * PAGE_SIZE, totalTrucks);

  const availableCount = trucks.filter(
    (truck) => truck.status === "AVAILABLE"
  ).length;

  const inTransitCount = trucks.filter(
    (truck) => truck.status === "IN_TRANSIT"
  ).length;

  const maintenanceCount = trucks.filter(
    (truck) => truck.status === "MAINTENANCE"
  ).length;

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  const handleHubSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAppliedHub(hubInput.trim());
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setStatusFilter("ALL");
    setHubInput("");
    setAppliedHub("");
    setCurrentPage(1);
  };

  const handleEditTruck = (truck: Truck) => {
    setDetailsTruckId(null);
    setSelectedTruck(truck);
    setIsFormOpen(true);
  };

  const handleCreateTruck = () => {
    setSelectedTruck(null);
    setIsFormOpen(true);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setSelectedTruck(null);
  };

  const handlePageChange = (page: number) => {
    if (
      page < 1 ||
      page > totalPages ||
      page === currentPage ||
      isFetching
    ) {
      return;
    }

    setCurrentPage(page);
  };

  const getPageNumbers = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, start + 4);

    if (end - start < 4) {
      start = Math.max(1, end - 4);
    }

    return Array.from(
      { length: end - start + 1 },
      (_, index) => start + index
    );
  };

  const getErrorMessage = (err: unknown): string => {
    if (
      typeof err === "object" &&
      err !== null &&
      "data" in err
    ) {
      const response = err.data;

      if (
        typeof response === "object" &&
        response !== null &&
        "message" in response &&
        typeof response.message === "string"
      ) {
        return response.message;
      }
    }

    return "Unable to retrieve truck information. Please check your API connection.";
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-cyan-700">
            <TruckIcon size={17} />
            Fleet operations
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Truck Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor fleet capacity, temperature, routes and availability.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={isFetching ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleCreateTruck}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
          >
            <Plus size={17} />
            Add truck
          </button>
        </div>
      </section>

      {/* Summary cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total trucks
            </p>
            <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700">
              <TruckIcon size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isLoading ? "—" : totalTrucks}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Matching current filters
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Available
            </p>
            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
              <CheckCircle2 size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isLoading ? "—" : availableCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            On this page
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              In transit
            </p>
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
              <TruckIcon size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isLoading ? "—" : inTransitCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            On this page
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Maintenance
            </p>
            <div className="rounded-xl bg-amber-50 p-2.5 text-amber-700">
              <AlertCircle size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isLoading ? "—" : maintenanceCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            On this page
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4">
          <h2 className="font-semibold text-slate-900">
            Fleet directory
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Filter trucks by operational status or current hub.
          </p>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={hubInput}
              onChange={(event) => setHubInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  setAppliedHub(hubInput.trim());
                  setCurrentPage(1);
                }
              }}
              placeholder="Filter by current hub ID..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
            />
          </div>

          <form onSubmit={handleHubSearch}>
            <button
              type="submit"
              className="w-full rounded-xl bg-cyan-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-800 lg:w-auto"
            >
              Apply hub
            </button>
          </form>

          <select
            value={statusFilter}
            onChange={(event) => handleStatusChange(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
          >
            <option value="ALL">All statuses</option>
            <option value="AVAILABLE">Available</option>
            <option value="IN_TRANSIT">In transit</option>
            <option value="MAINTENANCE">Maintenance</option>
            <option value="DISABLED">Disabled</option>
          </select>

          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <XCircle size={16} />
            Reset
          </button>
        </div>

        {(appliedHub || statusFilter !== "ALL") && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Active filters:</span>

            {appliedHub && (
              <span className="rounded-full bg-cyan-50 px-3 py-1 font-medium text-cyan-700">
                Hub: {appliedHub}
              </span>
            )}

            {statusFilter !== "ALL" && (
              <span className="rounded-full bg-blue-50 px-3 py-1 font-medium text-blue-700">
                Status: {statusFilter.replaceAll("_", " ")}
              </span>
            )}
          </div>
        )}
      </section>

      {/* Truck table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-slate-900">
              Registered trucks
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Showing up to {PAGE_SIZE} trucks per page
            </p>
          </div>

          {isFetching && !isLoading && (
            <span className="inline-flex items-center gap-2 text-xs font-medium text-cyan-700">
              <LoaderCircle size={14} className="animate-spin" />
              Updating records...
            </span>
          )}
        </div>

        {isLoading && (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <LoaderCircle
              size={32}
              className="animate-spin text-cyan-600"
            />
            <p className="text-sm text-slate-500">
              Loading fleet information...
            </p>
          </div>
        )}

        {isError && !isLoading && (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <AlertCircle size={36} className="text-red-500" />
            <h3 className="mt-3 font-semibold text-slate-900">
              Failed to load trucks
            </h3>
            <p className="mt-2 max-w-md text-sm text-slate-500">
              {getErrorMessage(error)}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
            >
              Retry
            </button>
          </div>
        )}

        {!isLoading && !isError && trucks.length === 0 && (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="rounded-2xl bg-slate-100 p-4 text-slate-400">
              <TruckIcon size={30} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-900">
              No trucks found
            </h3>

            <p className="mt-1 max-w-sm text-sm text-slate-500">
              No trucks match the current filters. Try changing your filters
              or register a new truck.
            </p>

            <button
              type="button"
              onClick={handleCreateTruck}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cyan-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-800"
            >
              <Plus size={16} />
              Add first truck
            </button>
          </div>
        )}

        {!isLoading && !isError && trucks.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-4">Truck</th>
                    <th className="px-5 py-4">Location & route</th>
                    <th className="px-5 py-4">Temperature</th>
                    <th className="px-5 py-4">Capacity</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Active</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {trucks.map((truck) => {
                    const utilization =
                      truck.totalCapacity > 0
                        ? Math.min(
                            100,
                            Math.max(
                              0,
                              (truck.reservedCapacity /
                                truck.totalCapacity) *
                                100
                            )
                          )
                        : 0;

                    const temperatureInRange =
                      truck.currentTemperature >=
                        truck.temperatureRange.minCelsius &&
                      truck.currentTemperature <=
                        truck.temperatureRange.maxCelsius;

                    return (
                      <tr
                        key={truck._id}
                        className="transition hover:bg-slate-50/80"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
                              <TruckIcon size={19} />
                            </div>

                            <div>
                              <p className="font-semibold text-slate-900">
                                {truck.truckNumber}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-400">
                                ID: {truck._id.slice(-8)}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5 text-sm font-medium text-slate-800">
                            <MapPin size={14} className="text-cyan-600" />
                            {truck.currentLocation?.hubId || "N/A"}
                          </div>

                          <p className="mt-1 max-w-48 truncate text-xs text-slate-400">
                            {truck.routeHubIds?.join(" → ") || "No route"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5">
                            <Thermometer
                              size={15}
                              className={
                                temperatureInRange
                                  ? "text-emerald-600"
                                  : "text-red-600"
                              }
                            />

                            <span className="text-sm font-semibold text-slate-800">
                              {truck.currentTemperature}°C
                            </span>
                          </div>

                          <p className="mt-1 text-xs text-slate-400">
                            {truck.temperatureRange.minCelsius}°C to{" "}
                            {truck.temperatureRange.maxCelsius}°C
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                            <Package size={15} className="text-slate-400" />
                            {truck.availableCapacity} / {truck.totalCapacity}
                          </div>

                          <div className="mt-2 h-1.5 w-28 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-amber-400"
                              style={{ width: `${utilization}%` }}
                            />
                          </div>

                          <p className="mt-1 text-[11px] text-slate-400">
                            {truck.reservedCapacity} reserved
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                              statusStyles[truck.status]
                            }`}
                          >
                            {truck.status.replaceAll("_", " ")}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          {truck.isActive ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 size={15} />
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                              <XCircle size={15} />
                              Inactive
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              title="View details"
                              onClick={() =>
                                setDetailsTruckId(truck._id)
                              }
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-cyan-50 hover:text-cyan-700"
                            >
                              <Eye size={17} />
                            </button>

                            <button
                              type="button"
                              title="Edit truck"
                              onClick={() => handleEditTruck(truck)}
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-700"
                            >
                              <Pencil size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col justify-between gap-4 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-sm text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-800">
                  {startItem}–{endItem}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-800">
                  {totalTrucks}
                </span>{" "}
                trucks
              </p>

              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  title="First page"
                  disabled={currentPage === 1 || isFetching}
                  onClick={() => handlePageChange(1)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronsLeft size={16} />
                </button>

                <button
                  type="button"
                  title="Previous page"
                  disabled={currentPage === 1 || isFetching}
                  onClick={() => handlePageChange(currentPage - 1)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                </button>

                {getPageNumbers().map((page) => (
                  <button
                    key={page}
                    type="button"
                    disabled={isFetching}
                    onClick={() => handlePageChange(page)}
                    className={`min-w-9 rounded-lg px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      currentPage === page
                        ? "bg-cyan-700 text-white shadow-sm"
                        : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  title="Next page"
                  disabled={
                    currentPage >= totalPages || isFetching
                  }
                  onClick={() => handlePageChange(currentPage + 1)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={16} />
                </button>

                <button
                  type="button"
                  title="Last page"
                  disabled={
                    currentPage >= totalPages || isFetching
                  }
                  onClick={() => handlePageChange(totalPages)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronsRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Create / Edit modal */}
      {isFormOpen && (
        <TruckFormModal
          key={selectedTruck?._id ?? "create"}
          truck={selectedTruck}
          onClose={handleFormClose}
        />
      )}

      {/* Details drawer */}
      {detailsTruckId && (
        <TruckDetailsDrawer
          truckId={detailsTruckId}
          onClose={() => setDetailsTruckId(null)}
          onEdit={handleEditTruck}
          onDeleted={() => {
            refetch();

            if (trucks.length === 1 && currentPage > 1) {
              setCurrentPage((previous) => previous - 1);
            }
          }}
        />
      )}
    </div>
  );
};

export default TruckPage;

<!-- Original message ID: dc8a5b32-eff8-48b5-835e-cfd913e66ba8 -->

### 5. ChatGPT response — 2026-12-20 17:41:26 BDT

তোমার বর্তমান `TruckPage.tsx`-এ সমস্যাটি পাওয়া গেছে। Search input শুধু `hubId` পাঠাচ্ছিল, তাই Truck Number বা Route Hub দিয়ে খোঁজা যাচ্ছিল না। আর Search input ও Apply button একই form-এর মধ্যে ছিল না।

তোমার `truckApi.ts`-এর `params` logic ঠিক আছে। সেটি নতুন `search` parameter-ও পাঠাতে পারবে।

## Step 8 — `src/pages/trucks/TruckPage.tsx`

পুরোনো code সম্পূর্ণ মুছে নিচের code বসাও।

<CodeBlock language="tsx" id="truck-page-fixed">
import { useState } from "react";
import type { FormEvent } from "react";

import {
  Truck as TruckIcon,
  Plus,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  MapPin,
  Thermometer,
  Package,
  Eye,
  Pencil,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import type {
  Truck,
  TruckStatus,
} from "../redux/types/truck.types";

import { useGetTrucksQuery } from "../redux/api/truckApi";

import TruckFormModal from "../components/trucks/TruckFormModal";
import TruckDetailsDrawer from "../components/trucks/TruckDetailsDrawer";

const PAGE_SIZE = 10;

const statusStyles: Record<TruckStatus, string> = {
  AVAILABLE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  IN_TRANSIT: "bg-blue-50 text-blue-700 ring-blue-200",
  MAINTENANCE: "bg-amber-50 text-amber-700 ring-amber-200",
  DISABLED: "bg-red-50 text-red-700 ring-red-200",
};

const TruckPage = () => {
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);

  // Filters
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  // Modal and drawer
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTruck, setSelectedTruck] = useState<Truck | null>(null);
  const [detailsTruckId, setDetailsTruckId] = useState<string | null>(null);

  // API query parameters
  const queryParams = {
    page: currentPage,
    limit: PAGE_SIZE,

    ...(statusFilter !== "ALL"
      ? { status: statusFilter as TruckStatus }
      : {}),

    ...(appliedSearch
      ? { search: appliedSearch }
      : {}),
  };

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetTrucksQuery(queryParams);

  const trucks = data?.trucks ?? [];
  const pagination = data?.pagination;

  const totalTrucks = pagination?.total ?? 0;
  const totalPages = pagination?.totalPages ?? 0;

  const startItem =
    totalTrucks === 0
      ? 0
      : (currentPage - 1) * PAGE_SIZE + 1;

  const endItem = Math.min(
    currentPage * PAGE_SIZE,
    totalTrucks
  );

  // Current page summary counts
  const availableCount = trucks.filter(
    (truck) => truck.status === "AVAILABLE"
  ).length;

  const inTransitCount = trucks.filter(
    (truck) => truck.status === "IN_TRANSIT"
  ).length;

  const maintenanceCount = trucks.filter(
    (truck) => truck.status === "MAINTENANCE"
  ).length;

  // Search submission
  const handleSearch = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setAppliedSearch(searchInput.trim());
    setCurrentPage(1);
  };

  // Status filter
  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  // Reset all filters
  const handleResetFilters = () => {
    setStatusFilter("ALL");
    setSearchInput("");
    setAppliedSearch("");
    setCurrentPage(1);
  };

  // Open edit modal
  const handleEditTruck = (truck: Truck) => {
    setDetailsTruckId(null);
    setSelectedTruck(truck);
    setIsFormOpen(true);
  };

  // Open create modal
  const handleCreateTruck = () => {
    setSelectedTruck(null);
    setIsFormOpen(true);
  };

  // Close create/edit modal
  const handleFormClose = () => {
    setIsFormOpen(false);
    setSelectedTruck(null);
  };

  // Pagination
  const handlePageChange = (page: number) => {
    if (
      page < 1 ||
      page > totalPages ||
      page === currentPage ||
      isFetching
    ) {
      return;
    }

    setCurrentPage(page);
  };

  const getPageNumbers = () => {
    if (totalPages <= 5) {
      return Array.from(
        { length: totalPages },
        (_, index) => index + 1
      );
    }

    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, start + 4);

    if (end - start < 4) {
      start = Math.max(1, end - 4);
    }

    return Array.from(
      { length: end - start + 1 },
      (_, index) => start + index
    );
  };

  // API error message
  const getErrorMessage = (err: unknown): string => {
    if (
      typeof err === "object" &&
      err !== null &&
      "data" in err
    ) {
      const response = err.data;

      if (
        typeof response === "object" &&
        response !== null &&
        "message" in response &&
        typeof response.message === "string"
      ) {
        return response.message;
      }
    }

    return "Unable to retrieve truck information. Please check your API connection.";
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-cyan-700">
            <TruckIcon size={17} />
            Fleet operations
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Truck Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor fleet capacity, temperature, routes and availability.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={isFetching ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleCreateTruck}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
          >
            <Plus size={17} />
            Add truck
          </button>
        </div>
      </section>

      {/* Summary cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total trucks
            </p>

            <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700">
              <TruckIcon size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isLoading ? "—" : totalTrucks}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Matching current filters
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Available
            </p>

            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
              <CheckCircle2 size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isLoading ? "—" : availableCount}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            On this page
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              In transit
            </p>

            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
              <TruckIcon size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isLoading ? "—" : inTransitCount}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            On this page
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Maintenance
            </p>

            <div className="rounded-xl bg-amber-50 p-2.5 text-amber-700">
              <AlertCircle size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isLoading ? "—" : maintenanceCount}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            On this page
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4">
          <h2 className="font-semibold text-slate-900">
            Fleet directory
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Search by truck number, current hub or route hub.
          </p>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          {/* Search form */}
          <form
            onSubmit={handleSearch}
            className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row"
          >
            <div className="relative min-w-0 flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={searchInput}
                onChange={(event) =>
                  setSearchInput(event.target.value)
                }
                placeholder="Truck number, hub ID or route..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              />
            </div>

            <button
              type="submit"
              disabled={isFetching}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Search size={16} />
              Search
            </button>
          </form>

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(event) =>
              handleStatusChange(event.target.value)
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
          >
            <option value="ALL">All statuses</option>
            <option value="AVAILABLE">Available</option>
            <option value="IN_TRANSIT">In transit</option>
            <option value="MAINTENANCE">Maintenance</option>
            <option value="DISABLED">Disabled</option>
          </select>

          {/* Reset filters */}
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <XCircle size={16} />
            Reset
          </button>
        </div>

        {/* Active filters */}
        {(appliedSearch || statusFilter !== "ALL") && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Active filters:</span>

            {appliedSearch && (
              <span className="rounded-full bg-cyan-50 px-3 py-1 font-medium text-cyan-700">
                Search: {appliedSearch}
              </span>
            )}

            {statusFilter !== "ALL" && (
              <span className="rounded-full bg-blue-50 px-3 py-1 font-medium text-blue-700">
                Status: {statusFilter.replaceAll("_", " ")}
              </span>
            )}
          </div>
        )}
      </section>

      {/* Truck table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-slate-900">
              Registered trucks
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Showing up to {PAGE_SIZE} trucks per page
            </p>
          </div>

          {isFetching && !isLoading && (
            <span className="inline-flex items-center gap-2 text-xs font-medium text-cyan-700">
              <LoaderCircle
                size={14}
                className="animate-spin"
              />
              Updating records...
            </span>
          )}
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <LoaderCircle
              size={32}
              className="animate-spin text-cyan-600"
            />

            <p className="text-sm text-slate-500">
              Loading fleet information...
            </p>
          </div>
        )}

        {/* Error */}
        {isError && !isLoading && (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <AlertCircle
              size={36}
              className="text-red-500"
            />

            <h3 className="mt-3 font-semibold text-slate-900">
              Failed to load trucks
            </h3>

            <p className="mt-2 max-w-md text-sm text-slate-500">
              {getErrorMessage(error)}
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !isError && trucks.length === 0 && (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="rounded-2xl bg-slate-100 p-4 text-slate-400">
              <TruckIcon size={30} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-900">
              No trucks found
            </h3>

            <p className="mt-1 max-w-sm text-sm text-slate-500">
              No trucks match the current filters. Try another search
              or register a new truck.
            </p>

            <button
              type="button"
              onClick={handleCreateTruck}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cyan-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-800"
            >
              <Plus size={16} />
              Add first truck
            </button>
          </div>
        )}

        {/* Truck list */}
        {!isLoading && !isError && trucks.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-4">Truck</th>
                    <th className="px-5 py-4">Location & route</th>
                    <th className="px-5 py-4">Temperature</th>
                    <th className="px-5 py-4">Capacity</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Active</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {trucks.map((truck) => {
                    const utilization =
                      truck.totalCapacity > 0
                        ? Math.min(
                            100,
                            Math.max(
                              0,
                              (truck.reservedCapacity /
                                truck.totalCapacity) *
                                100
                            )
                          )
                        : 0;

                    const temperatureInRange =
                      truck.currentTemperature >=
                        truck.temperatureRange.minCelsius &&
                      truck.currentTemperature <=
                        truck.temperatureRange.maxCelsius;

                    return (
                      <tr
                        key={truck._id}
                        className="transition hover:bg-slate-50/80"
                      >
                        {/* Truck number */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
                              <TruckIcon size={19} />
                            </div>

                            <div>
                              <p className="font-semibold text-slate-900">
                                {truck.truckNumber}
                              </p>

                              <p className="mt-0.5 text-xs text-slate-400">
                                ID: {truck._id.slice(-8)}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Location and route */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5 text-sm font-medium text-slate-800">
                            <MapPin
                              size={14}
                              className="text-cyan-600"
                            />

                            {truck.currentLocation?.hubId || "N/A"}
                          </div>

                          <p className="mt-1 max-w-48 truncate text-xs text-slate-400">
                            {truck.routeHubIds?.join(" → ") ||
                              "No route"}
                          </p>
                        </td>

                        {/* Temperature */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5">
                            <Thermometer
                              size={15}
                              className={
                                temperatureInRange
                                  ? "text-emerald-600"
                                  : "text-red-600"
                              }
                            />

                            <span className="text-sm font-semibold text-slate-800">
                              {truck.currentTemperature}°C
                            </span>
                          </div>

                          <p className="mt-1 text-xs text-slate-400">
                            {truck.temperatureRange.minCelsius}°C to{" "}
                            {truck.temperatureRange.maxCelsius}°C
                          </p>
                        </td>

                        {/* Capacity */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                            <Package
                              size={15}
                              className="text-slate-400"
                            />

                            {truck.availableCapacity} /{" "}
                            {truck.totalCapacity}
                          </div>

                          <div className="mt-2 h-1.5 w-28 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-amber-400"
                              style={{
                                width: `${utilization}%`,
                              }}
                            />
                          </div>

                          <p className="mt-1 text-[11px] text-slate-400">
                            {truck.reservedCapacity} reserved
                          </p>
                        </td>

                        {/* Status */}
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                              statusStyles[truck.status]
                            }`}
                          >
                            {truck.status.replaceAll("_", " ")}
                          </span>
                        </td>

                        {/* Active status */}
                        <td className="px-5 py-4">
                          {truck.isActive ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 size={15} />
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                              <XCircle size={15} />
                              Inactive
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              title="View details"
                              onClick={() =>
                                setDetailsTruckId(truck._id)
                              }
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-cyan-50 hover:text-cyan-700"
                            >
                              <Eye size={17} />
                            </button>

                            <button
                              type="button"
                              title="Edit truck"
                              onClick={() =>
                                handleEditTruck(truck)
                              }
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-700"
                            >
                              <Pencil size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col justify-between gap-4 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-sm text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-800">
                  {startItem}–{endItem}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-800">
                  {totalTrucks}
                </span>{" "}
                trucks
              </p>

              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  title="First page"
                  disabled={currentPage === 1 || isFetching}
                  onClick={() => handlePageChange(1)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronsLeft size={16} />
                </button>

                <button
                  type="button"
                  title="Previous page"
                  disabled={currentPage === 1 || isFetching}
                  onClick={() =>
                    handlePageChange(currentPage - 1)
                  }
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                </button>

                {getPageNumbers().map((page) => (
                  <button
                    key={page}
                    type="button"
                    disabled={isFetching}
                    onClick={() => handlePageChange(page)}
                    className={`min-w-9 rounded-lg px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      currentPage === page
                        ? "bg-cyan-700 text-white shadow-sm"
                        : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  title="Next page"
                  disabled={
                    currentPage >= totalPages || isFetching
                  }
                  onClick={() =>
                    handlePageChange(currentPage + 1)
                  }
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={16} />
                </button>

                <button
                  type="button"
                  title="Last page"
                  disabled={
                    currentPage >= totalPages || isFetching
                  }
                  onClick={() => handlePageChange(totalPages)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronsRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Create / Edit modal */}
      {isFormOpen && (
        <TruckFormModal
          key={selectedTruck?._id ?? "create"}
          truck={selectedTruck}
          onClose={handleFormClose}
        />
      )}

      {/* Details drawer */}
      {detailsTruckId && (
        <TruckDetailsDrawer
          truckId={detailsTruckId}
          onClose={() => setDetailsTruckId(null)}
          onEdit={handleEditTruck}
          onDeleted={() => {
            refetch();

            if (
              trucks.length === 1 &&
              currentPage > 1
            ) {
              setCurrentPage((previous) => previous - 1);
            }
          }}
        />
      )}
    </div>
  );
};

export default TruckPage;
</CodeBlock>

এখন এই ফাইলটি বসিয়ে `done` বলো।

তারপর আমরা **Truck Create সমস্যাটি আলাদাভাবে ঠিক করব**। তার জন্য তোমার `TruckFormModal.tsx`-এর সম্পূর্ণ বর্তমান code দেখব এবং API error যাচাই করব। সবশেষে TypeScript build ও Docker API rebuild করব।

<!-- Original message ID: 79f8f8e4-34c3-4d05-82c0-820401cdaa37 -->

### 6. User prompt / input — 2026-12-20 17:52:15 BDT

done

<!-- Original message ID: 8a1f7120-9040-467d-a280-99d0748fdb44 -->

### 7. ChatGPT response — 2026-12-20 17:52:15 BDT

ভালো। Search, Hub/Route filtering, Status filter এবং ১০টি করে Pagination-এর Frontend update সম্পন্ন।

## Step 9 — Truck Create সমস্যা

এবার `src/components/trucks/TruckFormModal.tsx` ফাইলটির সম্পূর্ণ বর্তমান code পাঠাও।

আমি বিশেষভাবে যাচাই করব:

- Create API-তে সঠিক payload যাচ্ছে কি না।
- Current Hub ও Route Hub validation ঠিক আছে কি না।
- Backend-এর Zod schema-এর সঙ্গে payload মিলছে কি না।
- API error হলে Modal-এ প্রকৃত error message দেখাচ্ছে কি না।
- সফলভাবে Create হলে Modal বন্ধ হয়ে Truck List refresh হচ্ছে কি না।

এরপর তোমাকে সম্পূর্ণ corrected `TruckFormModal.tsx` দেব।

<!-- Original message ID: 68678c39-5329-4ad7-902b-653dbb421647 -->

### 8. User prompt / input — 2026-12-20 17:53:38 BDT

import { useState, type FormEvent } from "react";

import {
  AlertCircle,
  LoaderCircle,
  Save,
  Truck as TruckIcon,
  X,
} from "lucide-react";

import {
  useCreateTruckMutation,
  useUpdateTruckMutation,
} from "../../redux/api/truckApi";

import { getApiErrorMessage } from "../../utils/shipment.utils";

import type {
  CreateTruckRequest,
  Truck,
  TruckStatus,
  UpdateTruckRequest,
} from "../../redux/types/truck.types";

interface TruckFormModalProps {
  truck?: Truck | null;
  onClose: () => void;
}

const fieldClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10";

const labelClass = "text-xs font-semibold text-slate-700";

const statusOptions: TruckStatus[] = [
  "AVAILABLE",
  "IN_TRANSIT",
  "MAINTENANCE",
  "DISABLED",
];

export default function TruckFormModal({
  truck,
  onClose,
}: TruckFormModalProps) {
  const isEditing = Boolean(truck);

  const [form, setForm] = useState({
    truckNumber: truck?.truckNumber ?? "",
    totalCapacity: String(truck?.totalCapacity ?? 20),

    minCelsius: String(
      truck?.temperatureRange.minCelsius ?? -25
    ),

    maxCelsius: String(
      truck?.temperatureRange.maxCelsius ?? -15
    ),

    currentTemperature: String(
      truck?.currentTemperature ?? -20
    ),

    status: truck?.status ?? "AVAILABLE" as TruckStatus,

    hubId: truck?.currentLocation.hubId ?? "",

    latitude:
      truck?.currentLocation.latitude !== undefined
        ? String(truck.currentLocation.latitude)
        : "",

    longitude:
      truck?.currentLocation.longitude !== undefined
        ? String(truck.currentLocation.longitude)
        : "",

    routeHubIds: truck?.routeHubIds.join(", ") ?? "",

    isActive: truck?.isActive ?? true,
  });

  const [validationError, setValidationError] = useState("");

  const [createTruck, createState] =
    useCreateTruckMutation();

  const [updateTruck, updateState] =
    useUpdateTruckMutation();

  const isLoading =
    createState.isLoading || updateState.isLoading;

  const apiError =
    createState.error || updateState.error;

  const updateField = (name: string, value: string | boolean) => {
    setValidationError("");

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setValidationError("");

    const totalCapacity = Number(form.totalCapacity);
    const minCelsius = Number(form.minCelsius);
    const maxCelsius = Number(form.maxCelsius);
    const currentTemperature = Number(form.currentTemperature);

    if (
      !form.truckNumber.trim() ||
      form.truckNumber.trim().length < 2
    ) {
      setValidationError(
        "Truck number must contain at least 2 characters."
      );
      return;
    }

    if (
      !Number.isSafeInteger(totalCapacity) ||
      totalCapacity < 1
    ) {
      setValidationError(
        "Total capacity must be a positive whole number."
      );
      return;
    }

    if (
      !Number.isFinite(minCelsius) ||
      !Number.isFinite(maxCelsius) ||
      minCelsius > maxCelsius
    ) {
      setValidationError(
        "Minimum temperature cannot exceed maximum temperature."
      );
      return;
    }

    if (!Number.isFinite(currentTemperature)) {
      setValidationError(
        "Please enter a valid current temperature."
      );
      return;
    }

    if (!form.hubId.trim()) {
      setValidationError("Current hub is required.");
      return;
    }

    const routeHubIds = form.routeHubIds
      .split(",")
      .map((hub) => hub.trim())
      .filter(Boolean);

    if (
      routeHubIds.length === 0 ||
      !routeHubIds.includes(form.hubId.trim())
    ) {
      setValidationError(
        "Route must contain the truck's current hub."
      );
      return;
    }

    const hasLatitude = form.latitude.trim() !== "";
    const hasLongitude = form.longitude.trim() !== "";

    if (hasLatitude !== hasLongitude) {
      setValidationError(
        "Latitude and longitude must be provided together."
      );
      return;
    }

    let latitude: number | undefined;
    let longitude: number | undefined;

    if (hasLatitude && hasLongitude) {
      latitude = Number(form.latitude);
      longitude = Number(form.longitude);

      if (
        !Number.isFinite(latitude) ||
        latitude < -90 ||
        latitude > 90 ||
        !Number.isFinite(longitude) ||
        longitude < -180 ||
        longitude > 180
      ) {
        setValidationError(
          "Please provide valid latitude and longitude values."
        );
        return;
      }
    }

    const currentLocation = {
      hubId: form.hubId.trim(),
      ...(latitude !== undefined && longitude !== undefined
        ? { latitude, longitude }
        : {}),
    };

    const temperatureRange = {
      minCelsius,
      maxCelsius,
    };

    try {
      if (truck) {
        // Capacity fields are intentionally excluded.
        const payload: UpdateTruckRequest = {
          truckNumber: form.truckNumber.trim(),
          temperatureRange,
          currentTemperature,
          status: form.status,
          currentLocation,
          routeHubIds,
