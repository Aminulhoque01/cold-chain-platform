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

<!-- Original message ID: 84d1fc28-86c5-4f31-81dd-7a033a244327 -->

### 9. ChatGPT response — 2026-12-20 17:53:52 BDT

তোমার `TruckFormModal.tsx` দেখে একটি সম্ভাব্য সমস্যা পেয়েছি: Hub ID এবং Route Hub-এর তুলনা case-sensitive ছিল। যেমন `dhaka` এবং `DHAKA` একই Hub হলেও আগের validation-এ আলাদা হিসেবে গণ্য হতো।

আর API error handling আরও উন্নত করছি, যাতে Create ব্যর্থ হলে প্রকৃত error message দেখা যায়।

## Step 9 — `src/components/trucks/TruckFormModal.tsx`

পুরোনো code সম্পূর্ণ মুছে নিচের code বসাও।

<CodeBlock language="tsx" id="truck-form-modal-fixed">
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

interface TruckFormState {
  truckNumber: string;
  totalCapacity: string;
  minCelsius: string;
  maxCelsius: string;
  currentTemperature: string;
  status: TruckStatus;
  hubId: string;
  latitude: string;
  longitude: string;
  routeHubIds: string;
  isActive: boolean;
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

// Extract readable API error messages
const getErrorMessage = (error: unknown): string => {
  if (typeof error !== "object" || error === null) {
    return "Something went wrong. Please try again.";
  }

  if ("data" in error) {
    const response = error.data;

    if (typeof response === "object" && response !== null) {
      if (
        "message" in response &&
        typeof response.message === "string"
      ) {
        return response.message;
      }

      if (
        "errors" in response &&
        Array.isArray(response.errors)
      ) {
        return response.errors
          .map((item) => {
            if (
              typeof item === "object" &&
              item !== null &&
              "message" in item &&
              typeof item.message === "string"
            ) {
              return item.message;
            }

            return "";
          })
          .filter(Boolean)
          .join(", ");
      }
    }

    if (typeof response === "string" && response.trim()) {
      return response;
    }
  }

  if ("message" in error && typeof error.message === "string") {
    return error.message;
  }

  return "Something went wrong. Please try again.";
};

export default function TruckFormModal({
  truck,
  onClose,
}: TruckFormModalProps) {
  const isEditing = Boolean(truck);

  const [form, setForm] = useState<TruckFormState>({
    truckNumber: truck?.truckNumber ?? "",

    totalCapacity: String(
      truck?.totalCapacity ?? 20
    ),

    minCelsius: String(
      truck?.temperatureRange.minCelsius ?? -25
    ),

    maxCelsius: String(
      truck?.temperatureRange.maxCelsius ?? -15
    ),

    currentTemperature: String(
      truck?.currentTemperature ?? -20
    ),

    status: truck?.status ?? "AVAILABLE",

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
  const [submissionError, setSubmissionError] = useState("");

  const [createTruck, createState] =
    useCreateTruckMutation();

  const [updateTruck, updateState] =
    useUpdateTruckMutation();

  const isLoading =
    createState.isLoading || updateState.isLoading;

  // Update individual form fields
  const updateField = <K extends keyof TruckFormState,>(
    name: K,
    value: TruckFormState[K]
  ) => {
    setValidationError("");
    setSubmissionError("");

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Submit form
  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setValidationError("");
    setSubmissionError("");

    // Normalize basic values
    const truckNumber = form.truckNumber.trim().toUpperCase();
    const hubId = form.hubId.trim().toUpperCase();

    const totalCapacity = Number(form.totalCapacity);
    const minCelsius = Number(form.minCelsius);
    const maxCelsius = Number(form.maxCelsius);
    const currentTemperature = Number(form.currentTemperature);

    // Truck number validation
    if (
      truckNumber.length < 2 ||
      truckNumber.length > 30
    ) {
      setValidationError(
        "Truck number must contain between 2 and 30 characters."
      );
      return;
    }

    // Capacity validation
    if (
      !Number.isSafeInteger(totalCapacity) ||
      totalCapacity < 1
    ) {
      setValidationError(
        "Total capacity must be a positive whole number."
      );
      return;
    }

    // Temperature range validation
    if (
      form.minCelsius.trim() === "" ||
      form.maxCelsius.trim() === "" ||
      !Number.isFinite(minCelsius) ||
      !Number.isFinite(maxCelsius) ||
      minCelsius > maxCelsius
    ) {
      setValidationError(
        "Please provide a valid temperature range. Minimum temperature cannot exceed maximum temperature."
      );
      return;
    }

    // Current temperature validation
    if (
      form.currentTemperature.trim() === "" ||
      !Number.isFinite(currentTemperature)
    ) {
      setValidationError(
        "Please enter a valid current temperature."
      );
      return;
    }

    // Hub validation
    if (!hubId) {
      setValidationError("Current hub is required.");
      return;
    }

    // Normalize route hub IDs and remove duplicates
    const routeHubIds = [
      ...new Set(
        form.routeHubIds
          .split(",")
          .map((hub) => hub.trim().toUpperCase())
          .filter(Boolean)
      ),
    ];

    // Route must contain current hub
    if (
      routeHubIds.length === 0 ||
      !routeHubIds.includes(hubId)
    ) {
      setValidationError(
        "Route must contain the truck's current hub. Example: DHAKA, CHITTAGONG"
      );
      return;
    }

    // Coordinate validation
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
        latitude > 90
      ) {
        setValidationError(
          "Latitude must be between -90 and 90."
        );
        return;
      }

      if (
        !Number.isFinite(longitude) ||
        longitude < -180 ||
        longitude > 180
      ) {
        setValidationError(
          "Longitude must be between -180 and 180."
        );
        return;
      }
    }

    // Prepare location payload
    const currentLocation = {
      hubId,

      ...(latitude !== undefined && longitude !== undefined
        ? {
            latitude,
            longitude,
          }
        : {}),
    };

    // Prepare temperature payload
    const temperatureRange = {
      minCelsius,
      maxCelsius,
    };

    try {
      if (truck) {
        // Update existing truck
        const payload: UpdateTruckRequest = {
          truckNumber,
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
        // Create new truck
        const payload: CreateTruckRequest = {
          truckNumber,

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

      // Close after successful API response
      onClose();
    } catch (error: unknown) {
      setSubmissionError(getErrorMessage(error));
    }
  };

  const displayedError = validationError || submissionError;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto p-3 sm:p-6">
      {/* Backdrop */}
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
                {isEditing
                  ? "Update truck"
                  : "Register new truck"}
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
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="custom-scrollbar max-h-[65vh] space-y-6 overflow-y-auto px-6 py-6">
            {/* Error display */}
            {displayedError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
              >
                <AlertCircle
                  size={17}
                  className="mt-0.5 shrink-0"
                />

                <span>{displayedError}</span>
              </div>
            )}

            {/* Truck information */}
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
                    onChange={(event) =>
                      updateField(
                        "truckNumber",
                        event.target.value
                      )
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
                    onChange={(event) =>
                      updateField(
                        "totalCapacity",
                        event.target.value
                      )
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

            {/* Temperature configuration */}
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
                    onChange={(event) =>
                      updateField(
                        "minCelsius",
                        event.target.value
                      )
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
                    onChange={(event) =>
                      updateField(
                        "maxCelsius",
                        event.target.value
                      )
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
                    onChange={(event) =>
                      updateField(
                        "currentTemperature",
                        event.target.value
                      )
                    }
                    className={fieldClass}
                  />
                </label>
              </div>
            </section>

            {/* Location and route */}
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
                    onChange={(event) =>
                      updateField(
                        "hubId",
                        event.target.value
                      )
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
                    onChange={(event) =>
                      updateField(
                        "routeHubIds",
                        event.target.value
                      )
                    }
                    placeholder="DHAKA, CHITTAGONG"
                    className={fieldClass}
                  />

                  <span className="mt-1 block text-[10px] text-slate-400">
                    Separate hubs using commas. Current hub must be included.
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
                    onChange={(event) =>
                      updateField(
                        "latitude",
                        event.target.value
                      )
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
                    onChange={(event) =>
                      updateField(
                        "longitude",
                        event.target.value
                      )
                    }
                    placeholder="90.4125"
                    className={fieldClass}
                  />
                </label>
              </div>
            </section>

            {/* Operational status */}
            <section>
              <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                Operational status
              </h3>

              <label className={labelClass}>
                Truck status

                <select
                  value={form.status}
                  onChange={(event) =>
                    updateField(
                      "status",
                      event.target.value as TruckStatus
                    )
                  }
                  className={fieldClass}
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
              </label>
            </section>

            {/* Create information */}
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
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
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
                  <LoaderCircle
                    size={16}
                    className="animate-spin"
                  />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} />
                  {isEditing
                    ? "Save changes"
                    : "Register truck"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
</CodeBlock>

### এখন তোমার কাজ

এই ফাইলটি Replace করে `done` বলো।

তারপর আমরা একসঙ্গে নয়, ধাপে ধাপে:

1. TypeScript build check করব।
2. Docker API rebuild করব।
3. নতুন Truck Create পরীক্ষা করব।
4. Search ও Pagination পরীক্ষা করব।

**গুরুত্বপূর্ণ:** Create এখনো সফল হয়েছে বলে ধরে নিচ্ছি না। API যে response দিচ্ছে, সেটি দিয়ে চূড়ান্তভাবে যাচাই করব।

<!-- Original message ID: b77b691d-2634-4cbd-8411-01f3cc06603d -->

### 10. User prompt / input — 2026-12-20 18:00:07 BDT

Route must contain the truck's current hub. Example: DHAKA, CHITTAGONG
TOBUO TRK CREATE HOI NA KARON ki?

<!-- Original message ID: 5e7c25b5-9b09-4d17-87a3-12c29f0948b8 -->

### 11. ChatGPT response — 2026-12-20 18:00:16 BDT

সমস্যাটার কারণ এখন পরিষ্কার। তোমার বর্তমান কোডে এই validation-এর কারণে Truck Create বন্ধ হয়ে যাচ্ছে:

```ts
if (
  routeHubIds.length === 0 ||
  !routeHubIds.includes(hubId)
) {
  // Error
}
```

অর্থাৎ, **Route Hub-এর মধ্যে Current Hub না থাকলে Frontend API request পাঠানোর আগেই Create আটকে দিচ্ছে।**

এটা আমরা আরও ভালোভাবে ঠিক করব। তুমি Route Hub-এ অন্য Hub লিখলেও কোড নিজে থেকেই Current Hub-কে Route-এর প্রথমে যোগ করবে। আলাদাভাবে একই Hub লিখতে হবে না।

## Fix — `TruckFormModal.tsx`

পুরো ফাইল Replace করে নিচের code বসাও।

<CodeBlock language="tsx" id="truck-form-route-fix">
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

interface TruckFormState {
  truckNumber: string;
  totalCapacity: string;
  minCelsius: string;
  maxCelsius: string;
  currentTemperature: string;
  status: TruckStatus;
  hubId: string;
  latitude: string;
  longitude: string;
  routeHubIds: string;
  isActive: boolean;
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

const getErrorMessage = (error: unknown): string => {
  if (typeof error !== "object" || error === null) {
    return "Something went wrong. Please try again.";
  }

  if ("data" in error) {
    const response = error.data;

    if (typeof response === "object" && response !== null) {
      if (
        "message" in response &&
        typeof response.message === "string"
      ) {
        return response.message;
      }

      if (
        "errors" in response &&
        Array.isArray(response.errors)
      ) {
        return response.errors
          .map((item) => {
            if (
              typeof item === "object" &&
              item !== null &&
              "message" in item &&
              typeof item.message === "string"
            ) {
              return item.message;
            }

            return "";
          })
          .filter(Boolean)
          .join(", ");
      }
    }
  }

  if ("message" in error && typeof error.message === "string") {
    return error.message;
  }

  return "Something went wrong. Please try again.";
};

export default function TruckFormModal({
  truck,
  onClose,
}: TruckFormModalProps) {
  const isEditing = Boolean(truck);

  const [form, setForm] = useState<TruckFormState>({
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

    status: truck?.status ?? "AVAILABLE",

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
  const [submissionError, setSubmissionError] = useState("");

  const [createTruck, createState] = useCreateTruckMutation();
  const [updateTruck, updateState] = useUpdateTruckMutation();

  const isLoading =
    createState.isLoading || updateState.isLoading;

  const updateField = <K extends keyof TruckFormState,>(
    name: K,
    value: TruckFormState[K]
  ) => {
    setValidationError("");
    setSubmissionError("");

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
    setSubmissionError("");

    const truckNumber = form.truckNumber.trim().toUpperCase();
    const hubId = form.hubId.trim().toUpperCase();

    const totalCapacity = Number(form.totalCapacity);
    const minCelsius = Number(form.minCelsius);
    const maxCelsius = Number(form.maxCelsius);
    const currentTemperature = Number(form.currentTemperature);

    if (truckNumber.length < 2 || truckNumber.length > 30) {
      setValidationError(
        "Truck number must contain between 2 and 30 characters."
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
      form.minCelsius.trim() === "" ||
      form.maxCelsius.trim() === "" ||
      !Number.isFinite(minCelsius) ||
      !Number.isFinite(maxCelsius) ||
      minCelsius > maxCelsius
    ) {
      setValidationError("Please provide a valid temperature range.");
      return;
    }

    if (
      form.currentTemperature.trim() === "" ||
      !Number.isFinite(currentTemperature)
    ) {
      setValidationError(
        "Please enter a valid current temperature."
      );
      return;
    }

    if (!hubId) {
      setValidationError("Current hub is required.");
      return;
    }

    // Parse route IDs, normalize case and remove duplicates.
    const enteredRouteHubIds = form.routeHubIds
      .split(/[,\n]/)
      .map((hub) => hub.trim().toUpperCase())
      .filter(Boolean);

    // Automatically include the current hub.
    const routeHubIds = [
      ...new Set([hubId, ...enteredRouteHubIds]),
    ];

    // Validate coordinates.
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
        latitude > 90
      ) {
        setValidationError(
          "Latitude must be between -90 and 90."
        );
        return;
      }

      if (
        !Number.isFinite(longitude) ||
        longitude < -180 ||
        longitude > 180
      ) {
        setValidationError(
          "Longitude must be between -180 and 180."
        );
        return;
      }
    }

    const currentLocation = {
      hubId,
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
        const payload: UpdateTruckRequest = {
          truckNumber,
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
          truckNumber,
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
    } catch (error: unknown) {
      setSubmissionError(getErrorMessage(error));
    }
  };

  const displayedError = validationError || submissionError;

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
            {displayedError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
              >
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                <span>{displayedError}</span>
              </div>
            )}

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
                    value={form.routeHubIds}
                    onChange={(e) =>
                      updateField("routeHubIds", e.target.value)
                    }
                    placeholder="CHITTAGONG, KHULNA"
                    className={fieldClass}
                  />
                  <span className="mt-1 block text-[10px] text-slate-400">
                    Comma-separated hubs. Current hub is added automatically.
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
                      {status.replaceAll("_", " ")}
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
                  New trucks start with full available capacity and zero reserved pallets.
                </p>
              </div>
            )}
          </div>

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
</CodeBlock>

### এখন পরীক্ষা করো

উদাহরণ:

| Field | Value |
|---|---|
| Truck Number | TRK-TEST-001 |
| Capacity | 20 |
| Minimum °C | -25 |
| Maximum °C | -15 |
| Current °C | -20 |
| Current Hub | DHAKA |
| Route Hub IDs | CHITTAGONG, KHULNA |

এখানে `DHAKA` নিজে থেকেই Route-এর প্রথমে যোগ হবে।

**এবারও Create না হলে নতুন error message-টি হুবহু পাঠাবে।** তখন বুঝব Frontend validation পেরিয়ে Backend কোন জায়গায় request reject করছে।

<!-- Original message ID: 2a6271dc-f6ad-46ef-a754-296531ef969c -->

### 12. User prompt / input — 2026-12-20 18:52:40 BDT

akhon kaj korse thikmoto..next step e jete pari

<!-- Original message ID: 828e5b6f-b483-4f04-8bb0-a8464f5794e3 -->

### 13. ChatGPT response — 2026-12-20 18:52:46 BDT

অবশ্যই। Truck Create এখন ঠিকভাবে কাজ করছে। এবার Search, Pagination এবং Backend-এর নতুন পরিবর্তনগুলো ঠিকমতো কাজ করছে কি না যাচাই করব।

## Step 10 — Frontend Build Check

প্রথমে VS Code Terminal খুলে নিচের command চালাও:

```bash
cd D:\cold-chain-platform\apps\web
npm run build
```

এতে TypeScript ও Frontend production build-এর error আছে কি না বোঝা যাবে।

<text color="success" weight="medium" size="sm">Expected result:</text> `built successfully` অথবা `✓ built in ...`

কোনো error এলে সম্পূর্ণ error message পাঠাবে। Build সফল হলে শুধু `done` বলো।

তারপর Backend build এবং Docker rebuild করব।

<!-- Original message ID: 9b47edb0-2dfe-48eb-8007-b6e41cf2ce9b -->

### 14. User prompt / input — 2026-12-20 18:57:57 BDT

done

<!-- Original message ID: 9fd4702b-40e4-4ff4-ad6f-d508a0747e6f -->

### 15. ChatGPT response — 2026-12-20 18:57:59 BDT

চমৎকার! Frontend production build সফল হয়েছে।

## Step 11 — Backend Build Check

এবার Backend-এর TypeScript compilation পরীক্ষা করি।

VS Code Terminal-এ চালাও:

```bash
cd D:\cold-chain-platform\apps\api
npm run build
```

**Expected result:** Build সফল হবে এবং TypeScript compilation error থাকবে না।

কোনো error এলে সম্পূর্ণ error message পাঠাবে। সফল হলে `done` বলো।

এরপর Docker API rebuild করব, যাতে নতুন Search ও Truck Create-এর Backend changes চালু হয়।

<!-- Original message ID: 4986f1cd-8d08-4bfb-8207-299296f5e6ad -->

### 16. User prompt / input — 2026-12-20 18:59:38 BDT

done

<!-- Original message ID: 08789762-9f2b-4a93-b4c2-ad95375bb6bd -->

### 17. ChatGPT response — 2026-12-20 18:59:39 BDT

চমৎকার! Backend TypeScript build-ও সফল হয়েছে।

## Step 12 — Docker API Rebuild

এবার নতুন Backend changes Docker container-এ চালু করি।

Project root থেকে Terminal-এ চালাও:

```bash
cd D:\cold-chain-platform
docker-compose up -d --build api
```

এরপর container status যাচাই করো:

```bash
docker-compose ps
```

Expected:
- `cold-chain-api` → Up
- `cold-chain-mongo` → Healthy

**সতর্কতা:** `docker-compose down -v` চালাবে না। এতে Database volume মুছে যেতে পারে।

কাজ শেষ হলে `done` বলো। এরপর Search, Hub Filter ও Pagination API দিয়ে পরীক্ষা করব।

<!-- Original message ID: 833c97ac-bb3f-4fb9-bade-98d782f4ecb9 -->

### 18. User prompt / input — 2026-12-20 20:23:10 BDT

done

<!-- Original message ID: b138f934-800c-4c0d-896c-6eb7a73ea015 -->

### 19. ChatGPT response — 2026-12-20 20:23:18 BDT

দারুণ! Docker API rebuild সফল হয়েছে ধরে নিয়ে এবার বাস্তবে Search পরীক্ষা করি।

## Step 13 — Truck Search Test

Browser-এ তোমার Frontend খুলে **Truck Management** পেজে যাও।

এই তিনটি পরীক্ষা করো:

1. **Truck Number:** আগে তৈরি করা একটি Truck Number লিখে `Search` চাপো।
2. **Current Hub:** যেমন `DHAKA` লিখে Search করো।
3. **Route Hub:** কোনো Truck-এর Route-এ থাকা Hub ID লিখে Search করো।

প্রতিবার Search করার পর শুধু matching Truck-গুলো দেখা উচিত। `Reset` চাপলে সব Truck আবার দেখা যাবে।

<text color="secondary" size="xs">Search case-insensitive হওয়ার কথা। অর্থাৎ `dhaka` এবং `DHAKA`—দুটিই কাজ করবে।</text>

সবগুলো পরীক্ষা করে জানাও—`done` অথবা কোন Search-টি কাজ করছে না। এরপর Pagination পরীক্ষা করব।

<!-- Original message ID: 2ebc70c3-6467-4f5d-8ff9-bce87337e95d -->

### 20. User prompt / input — 2026-12-20 20:24:44 BDT

done

<!-- Original message ID: 5e91286a-2d5e-49bd-8b1f-ff162f9b5988 -->

### 21. ChatGPT response — 2026-12-20 20:24:47 BDT

চমৎকার! Search পরীক্ষা সফল হয়েছে। এবার Pagination যাচাই করি।

## Step 14 — Pagination Test

Truck Management পেজে নিচের বিষয়গুলো পরীক্ষা করো:

1. এক পেজে সর্বোচ্চ **১০টি Truck** দেখাচ্ছে কি না।
2. মোট Truck ১০টির বেশি হলে `Next` চাপলে পরের ১০টি আসছে কি না।
3. `Previous` চাপলে আগের পেজে ফিরছে কি না।
4. `First` ও `Last` button সঠিকভাবে কাজ করছে কি না।
5. Search বা Status Filter পরিবর্তন করলে Pagination আবার Page 1 থেকে শুরু হচ্ছে কি না।

<text color="secondary" size="xs">মোট Truck ১০টি বা তার কম হলে পরের পেজ পরীক্ষা করা সম্ভব হবে না।</text>

সব ঠিক থাকলে `done` বলো। তারপর আমরা পরবর্তী Frontend Module—**Emergency Management**—শুরু করব।

<!-- Original message ID: db6df493-6a78-45f4-965d-5de0e57d9d1b -->

### 22. User prompt / input — 2026-12-20 20:26:57 BDT

done

<!-- Original message ID: 1c3c8c4a-a6f5-4e13-8970-6bcef3a2292e -->

### 23. ChatGPT response — 2026-12-20 20:27:03 BDT

চমৎকার! <badge color="success">Truck Management Complete</badge>

Truck Management-এর Create, Edit, Search, Status Filter, Pagination, Build এবং Docker integration পরীক্ষা শেষ।

এবার শুরু করব পরবর্তী Module:

# Emergency Management

এখানে থাকবে:
- Emergency Report তৈরি ও আপডেট।
- Emergency List ও Details।
- Severity এবং Status অনুযায়ী Filter।
- Emergency Triage ও Priority Score।
- সংশ্লিষ্ট Shipment ও Affected Trucks দেখা।
- Emergency-এর সঙ্গে Rescue Planner integration।

## Step 15 — Backend API Contract

Frontend যেন Backend-এর সঙ্গে পুরোপুরি মিলে যায়, তাই প্রথমে এই ফাইলটির সম্পূর্ণ code পাঠাও:

`apps/api/src/app/modules/emergencies/emergency.routes.ts`

তারপর আমি এক এক করে প্রয়োজনীয় ফাইল দেব। আগের মতোই **প্রতিটি ফাইলের সম্পূর্ণ code থাকবে—তুমি শুধু Copy করে বসাবে।**

<!-- Original message ID: ea2250b3-7bb9-4958-89bd-a7304ef6b816 -->

### 24. User prompt / input — 2026-12-20 20:28:42 BDT

import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";

import EmergencyController from "./emergency.controller";
import emergencyTriageController from "./emergency.triage.controller";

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
router.get("/", EmergencyController.getAllEmergencies);

// Get prioritized emergency queue
router.get("/triage", emergencyTriageController.getTriageQueue);

// Get emergency by ID
router.get("/:id", EmergencyController.getEmergencyById);

// Confirm physical cargo transfer
// Controller performs its own Zod validation.
router.patch(
  "/:id/confirm-transfer",
  EmergencyController.confirmPhysicalTransfer
);

// Update emergency
router.patch(
  "/:id",
  validateBody(updateEmergencySchema),
  EmergencyController.updateEmergency
);

export default router;

<!-- Original message ID: 135d9358-0e53-443f-8770-9add988504a8 -->

### 25. ChatGPT response — 2026-12-20 20:28:44 BDT

ভালো। Emergency API-এর routes পরীক্ষা করেছি। এখানে Create, List, Details, Update, Triage Queue এবং Physical Transfer Confirmation endpoint আছে।

আমরা এই API structure অনুসারেই Frontend তৈরি করব। Backend-এর existing functionality পরিবর্তন করব না।

## Step 16 — Emergency Validation

প্রথমে এই ফাইলটির সম্পূর্ণ বর্তমান code পাঠাও:

`apps/api/src/app/modules/emergencies/emergency.validation.ts`

এটি দেখে আমি Create Emergency ও Update Emergency form-এর সঠিক fields, dropdown options এবং validation নির্ধারণ করব।

তারপর পরবর্তী ফাইল নেব। প্রতিটি ধাপে সম্পূর্ণ copy-paste code দেব।

<!-- Original message ID: 12ae1696-b5fe-44ab-b64e-ca66896c74b5 -->

### 26. User prompt / input — 2026-12-20 20:29:19 BDT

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
              .positive("Pallet count must be greater than zero")
              .safe(),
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

// Physical transfer confirmation validation
export const confirmPhysicalTransferSchema = z
  .object({
    confirmedBy: z
      .string()
      .trim()
      .min(2, "Confirmed by must be at least 2 characters")
      .max(100, "Confirmed by cannot exceed 100 characters"),

    transferReference: z
      .string()
      .trim()
      .min(3, "Transfer reference must be at least 3 characters")
      .max(150, "Transfer reference cannot exceed 150 characters"),

    notes: z
      .string()
      .trim()
      .min(5, "Transfer notes must be at least 5 characters")
      .max(2000, "Transfer notes cannot exceed 2000 characters"),
  })
  .strict();

// Export inferred types
export type CreateEmergencyInput = z.infer<
  typeof createEmergencySchema
>;

export type UpdateEmergencyInput = z.infer<
  typeof updateEmergencySchema
>;

export type ConfirmPhysicalTransferInput = z.infer<
  typeof confirmPhysicalTransferSchema
>;

<!-- Original message ID: bd954fb9-a590-4ab0-bff7-7a8ef48e5ae6 -->

### 27. ChatGPT response — 2026-12-20 20:29:21 BDT

Emergency Validation পরীক্ষা করেছি। Create Emergency form-এ এই তথ্যগুলো লাগবে:

- Shipment ID
- এক বা একাধিক affected truck এবং pallet count
- Emergency Reason
- Severity
- Description
- Reported By

Update form-এ Severity, Status, Description এবং Resolution Notes থাকবে। Physical Transfer Confirmation আলাদা workflow হিসেবে থাকবে।

## Step 17 — Emergency Interface

এবার এই ফাইলটির সম্পূর্ণ code পাঠাও:

`apps/api/src/app/modules/emergencies/emergency.interface.ts`

এটি দেখে সব Enum, Status এবং TypeScript interface-এর সঙ্গে Frontend types মিলিয়ে তৈরি করব।

<!-- Original message ID: 4f125f72-5be5-43fb-aaa7-4d70a0b63c9c -->

### 28. User prompt / input — 2026-12-20 20:29:39 BDT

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

export interface IEmergencyAffectedTruck {
  truckId: Types.ObjectId;
  truckNumber: string;
  palletCount: number;
}

export interface IEmergency extends Document {
  shipmentId: Types.ObjectId;

  affectedTrucks: IEmergencyAffectedTruck[];

  reason: EmergencyReason;
  severity: EmergencySeverity;
  status: EmergencyStatus;
  description: string;
  reportedBy: string;

  resolvedAt?: Date | null;
  resolutionNotes?: string | null;

  physicalTransferConfirmedAt?: Date | null;
  physicalTransferConfirmedBy?: string | null;
  physicalTransferReference?: string | null;
  physicalTransferNotes?: string | null;

  createdAt: Date;
  updatedAt: Date;
}

<!-- Original message ID: 55a62f73-d064-4421-8572-e35d180b8eeb -->

### 29. ChatGPT response — 2026-12-20 20:29:41 BDT

ভালো। Emergency Interface-ও পেয়েছি। এখন Frontend-এর Enum ও data types নির্ভুলভাবে তৈরি করা যাবে।

আমাদের Emergency UI-তে থাকবে:

- **Severity:** LOW, MEDIUM, HIGH, CRITICAL
- **Status:** REPORTED, INVESTIGATING, ACTION_REQUIRED, RESOLVED, CANCELLED
- **Reason:** ৭ ধরনের Emergency Reason
- Affected Trucks ও Pallet Count
- Physical Transfer Confirmation-এর তথ্য

## Step 18 — Emergency Controller

এবার এই ফাইলটির সম্পূর্ণ code পাঠাও:

`apps/api/src/app/modules/emergencies/emergency.controller.ts`

এটি দেখে Create, List, Details, Update এবং Transfer Confirmation-এর exact response structure বুঝব। তারপর Frontend API তৈরি শুরু করব।

<!-- Original message ID: ea669c43-8388-4edf-9658-eaf0037d86e7 -->

### 30. User prompt / input — 2026-12-20 20:30:05 BDT

import { Request, Response, NextFunction } from "express";

import EmergencyService from "./emergency.service";

import {
  confirmPhysicalTransferSchema,
} from "./emergency.validation";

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

  // Confirm physical cargo transfer
  confirmPhysicalTransfer = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const validation = confirmPhysicalTransferSchema.safeParse(
        req.body
      );

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: validation.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        });
        return;
      }

      const result = await EmergencyService.confirmPhysicalTransfer(
        req.params.id as string,
        validation.data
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
}

export default new EmergencyController();

<!-- Original message ID: 3e4fb3f7-6f08-49ec-90bc-7945008e832b -->

### 31. ChatGPT response — 2026-12-20 20:30:07 BDT

ভালো। Controller-এর response structure পরিষ্কার হয়েছে।

বর্তমান Backend API:

| Endpoint | Response |
|---|---|
| `POST /api/emergencies` | Created emergency |
| `GET /api/emergencies` | Emergency list |
| `GET /api/emergencies/:id` | Emergency details |
| `PATCH /api/emergencies/:id` | Updated emergency |
| `PATCH /api/emergencies/:id/confirm-transfer` | Transfer confirmation |

একটি বিষয়: Emergency List API-তে এখন Pagination বা Filter নেই। আপাতত Backend যেভাবে data দেয় সেভাবেই Frontend তৈরি করব।

## Step 19 — Emergency Service

এবার এই ফাইলটির সম্পূর্ণ code পাঠাও:

`apps/api/src/app/modules/emergencies/emergency.service.ts`

এটি দেখে Shipment ও Truck-এর populated data, Emergency lifecycle এবং Transfer Confirmation-এর response structure বুঝে তারপর Frontend API ও UI তৈরি করব।

<!-- Original message ID: f65da2ad-14da-4b20-95c7-df966b2be3bb -->

### 32. User prompt / input — 2026-12-20 20:30:32 BDT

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

<!-- Original message ID: 44789b53-aa5b-4832-9f47-353850aacee8 -->

### 33. ChatGPT response — 2026-12-20 20:30:36 BDT

Emergency Service-ও পরীক্ষা করেছি। এখন Emergency Management-এর সম্পূর্ণ Workflow বোঝা গেছে।

বিশেষ গুরুত্বপূর্ণ বিষয় হলো, Emergency তৈরি হলে সংশ্লিষ্ট Shipment স্বয়ংক্রিয়ভাবে `DISRUPTED` হবে। আর Emergency `RESOLVED` করা যাবে কেবল Rescue Plan execute হওয়ার পর Physical Transfer Confirmation দিয়ে।

তাই Frontend-এ আমরা এই workflow বজায় রাখব:

1. Emergency Report তৈরি।
2. Emergency Details ও Affected Trucks দেখা।
3. Severity এবং Status অনুযায়ী Emergency পর্যবেক্ষণ।
4. Triage Queue থেকে জরুরি Emergency শনাক্ত।
5. Rescue Planner-এর মাধ্যমে সমাধান।
6. Physical Transfer Confirmation।

## Step 20 — Triage Controller

এবার এই ফাইলটির সম্পূর্ণ code পাঠাও:

`apps/api/src/app/modules/emergencies/emergency.triage.controller.ts`

এটি দেখে Triage Queue-এর response structure নির্ধারণ করব। তারপর Emergency-এর Frontend API তৈরি শুরু করব।

<!-- Original message ID: 9bf1e033-2492-42d2-8815-bc9f4c5bd39f -->

### 34. User prompt / input — 2026-12-20 20:31:26 BDT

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

    // Physical transfer confirmation
    physicalTransferConfirmedAt: {
      type: Date,
      default: null,
    },

    physicalTransferConfirmedBy: {
      type: String,
      trim: true,
      minlength: 2,
      maxlength: 100,
      default: null,
    },

    physicalTransferReference: {
      type: String,
      trim: true,
      maxlength: 150,
      default: null,
    },

    physicalTransferNotes: {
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

<!-- Original message ID: c509eea7-77d4-45f3-8d82-e70aca689e0d -->

### 35. ChatGPT response — 2026-12-20 20:31:36 BDT

দারুণ! এবার Emergency-এর Triage Controller, Triage Service এবং Model-ও পেয়েছি। Frontend তৈরির জন্য প্রয়োজনীয় Backend structure এখন বেশ পরিষ্কার।

Triage Queue-এর scoring logic:

| Severity | Score |
|---|---:|
| CRITICAL | 100 |
| HIGH | 75 |
| MEDIUM | 50 |
| LOW | 25 |

এর সঙ্গে Shipment Priority অনুযায়ী অতিরিক্ত ১০–৪০ points যোগ হবে। এরপর সর্বোচ্চ score অনুযায়ী Emergency সাজানো হবে।

## Step 21 — Emergency TypeScript Types

প্রথমে নতুন ফাইল তৈরি করো:

`apps/web/src/redux/types/emergency.types.ts`

সম্পূর্ণ code:

<CodeBlock language="typescript" id="emergency-types">
export type EmergencyReason =
  | "TRUCK_BREAKDOWN"
  | "TEMPERATURE_DEVIATION"
  | "ROUTE_BLOCKAGE"
  | "VEHICLE_ACCIDENT"
  | "POWER_FAILURE"
  | "WEATHER_DISRUPTION"
  | "OTHER";

export type EmergencySeverity =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";

export type EmergencyStatus =
  | "REPORTED"
  | "INVESTIGATING"
  | "ACTION_REQUIRED"
  | "RESOLVED"
  | "CANCELLED";

export type ShipmentPriority =
  | "LOW"
  | "NORMAL"
  | "HIGH"
  | "CRITICAL";

export type ShipmentStatus =
  | "PENDING"
  | "BOOKED"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "DISRUPTED"
  | "CANCELLED";

export type TruckStatus =
  | "AVAILABLE"
  | "IN_TRANSIT"
  | "MAINTENANCE"
  | "DISABLED";

// Populated shipment information
export interface EmergencyShipmentSummary {
  _id: string;
  shipmentNumber: string;
  customerName: string;
  status: ShipmentStatus;
  priority: ShipmentPriority;
}

// Populated truck information
export interface EmergencyTruckSummary {
  _id: string;
  truckNumber: string;
  status: TruckStatus;
  currentLocation?: {
    hubId: string;
    latitude?: number;
    longitude?: number;
  };
}

// Affected truck information
export interface EmergencyAffectedTruck {
  truckId: string | EmergencyTruckSummary;
  truckNumber: string;
  palletCount: number;
}

// Main emergency interface
export interface Emergency {
  _id: string;

  shipmentId: string | EmergencyShipmentSummary;

  affectedTrucks: EmergencyAffectedTruck[];

  reason: EmergencyReason;
  severity: EmergencySeverity;
  status: EmergencyStatus;

  description: string;
  reportedBy: string;

  resolvedAt?: string | null;
  resolutionNotes?: string | null;

  physicalTransferConfirmedAt?: string | null;
  physicalTransferConfirmedBy?: string | null;
  physicalTransferReference?: string | null;
  physicalTransferNotes?: string | null;

  createdAt: string;
  updatedAt: string;
}

// Create emergency request
export interface CreateEmergencyRequest {
  shipmentId: string;

  affectedTrucks: {
    truckId: string;
    palletCount: number;
  }[];

  reason: EmergencyReason;
  severity: EmergencySeverity;
  description: string;
  reportedBy?: string;
}

// Update emergency request
export interface UpdateEmergencyRequest {
  severity?: EmergencySeverity;
  status?: EmergencyStatus;
  description?: string;
  resolutionNotes?: string;
}

// Physical transfer confirmation request
export interface ConfirmPhysicalTransferRequest {
  confirmedBy: string;
  transferReference: string;
  notes: string;
}

// Physical transfer response
export interface PhysicalTransferResult {
  emergency: Emergency;
  shipment: {
    _id: string;
    shipmentNumber: string;
    status: ShipmentStatus;
    [key: string]: unknown;
  };
  message: string;
}

// Triage emergency
export interface TriageEmergency extends Emergency {
  triageScore: number;
  triageRank: number;
}

// Standard API response
export interface EmergencyApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// Triage API response
export interface TriageApiResponse {
  success: boolean;
  message: string;
  data: TriageEmergency[];
  pagination: {
    total: number;
  };
}
</CodeBlock>

**এই ফাইলে Backend-এর সব Emergency Enum, Request Payload, Populated Data এবং Triage Response-এর Type তৈরি হয়েছে।**

এখন ফাইলটি তৈরি করে code বসাও। তারপর `done` বলো।

পরবর্তী ধাপে `src/redux/api/emergencyApi.ts` তৈরি করব। সেখানে Create, Update, List, Details, Triage Queue এবং Physical Transfer Confirmation-এর RTK Query endpoints থাকবে।

<!-- Original message ID: 0fb0f025-2f45-4589-bbd4-d3d6f43f81cc -->

### 36. User prompt / input — 2026-12-20 20:32:58 BDT

done

<!-- Original message ID: f36744cf-29be-4234-ad81-027d661749cd -->

### 37. ChatGPT response — 2026-12-20 20:33:03 BDT

চমৎকার। এবার Emergency-এর সব API endpoint Redux Toolkit Query-তে যুক্ত করব।

## Step 22 — `src/redux/api/emergencyApi.ts`

নতুন ফাইল তৈরি করো:

`apps/web/src/redux/api/emergencyApi.ts`

সম্পূর্ণ code:

<CodeBlock language="typescript" id="emergency-api">
import { baseApi } from "./baseApi";

import type {
  Emergency,
  EmergencyApiResponse,
  CreateEmergencyRequest,
  UpdateEmergencyRequest,
  ConfirmPhysicalTransferRequest,
  PhysicalTransferResult,
  TriageEmergency,
  TriageApiResponse,
} from "../types/emergency.types";

export const emergencyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET: All emergencies
    getEmergencies: builder.query<Emergency[], void>({
      query: () => ({
        url: "/emergencies",
        method: "GET",
      }),

      transformResponse: (
        response: EmergencyApiResponse<Emergency[]>
      ) => response.data,

      providesTags: (result) =>
        result
          ? [
              ...result.map((emergency) => ({
                type: "Emergencies" as const,
                id: emergency._id,
              })),
              {
                type: "Emergencies" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "Emergencies" as const,
                id: "LIST",
              },
            ],
    }),

    // GET: Single emergency
    getEmergencyById: builder.query<Emergency, string>({
      query: (id) => ({
        url: `/emergencies/${id}`,
        method: "GET",
      }),

      transformResponse: (
        response: EmergencyApiResponse<Emergency>
      ) => response.data,

      providesTags: (_result, _error, id) => [
        {
          type: "Emergencies",
          id,
        },
      ],
    }),

    // GET: Prioritized emergency triage queue
    getTriageQueue: builder.query<TriageEmergency[], void>({
      query: () => ({
        url: "/emergencies/triage",
        method: "GET",
      }),

      transformResponse: (
        response: TriageApiResponse
      ) => response.data,

      providesTags: [
        {
          type: "Emergencies",
          id: "TRIAGE",
        },
      ],
    }),

    // POST: Create emergency
    createEmergency: builder.mutation<
      Emergency,
      CreateEmergencyRequest
    >({
      query: (body) => ({
        url: "/emergencies",
        method: "POST",
        body,
      }),

      transformResponse: (
        response: EmergencyApiResponse<Emergency>
      ) => response.data,

      invalidatesTags: [
        {
          type: "Emergencies",
          id: "LIST",
        },
        {
          type: "Emergencies",
          id: "TRIAGE",
        },
        {
          type: "Shipments",
          id: "LIST",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),

    // PATCH: Update emergency
    updateEmergency: builder.mutation<
      Emergency,
      {
        id: string;
        body: UpdateEmergencyRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/emergencies/${id}`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: EmergencyApiResponse<Emergency>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "Emergencies",
          id: arg.id,
        },
        {
          type: "Emergencies",
          id: "LIST",
        },
        {
          type: "Emergencies",
          id: "TRIAGE",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),

    // PATCH: Confirm physical cargo transfer
    confirmPhysicalTransfer: builder.mutation<
      PhysicalTransferResult,
      {
        id: string;
        body: ConfirmPhysicalTransferRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/emergencies/${id}/confirm-transfer`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: EmergencyApiResponse<PhysicalTransferResult>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "Emergencies",
          id: arg.id,
        },
        {
          type: "Emergencies",
          id: "LIST",
        },
        {
          type: "Emergencies",
          id: "TRIAGE",
        },
        {
          type: "Shipments",
          id: "LIST",
        },
        {
          type: "RescuePlans",
          id: "LIST",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetEmergenciesQuery,
  useGetEmergencyByIdQuery,
  useGetTriageQueueQuery,
  useCreateEmergencyMutation,
  useUpdateEmergencyMutation,
  useConfirmPhysicalTransferMutation,
} = emergencyApi;
</CodeBlock>

এখানে ছয়টি endpoint তৈরি হয়েছে। Create, Update ও Physical Transfer Confirmation সফল হলে সংশ্লিষ্ট cached data refresh হবে।

এখন ফাইলটি তৈরি করে code বসিয়ে `done` বলো। এরপর Emergency-এর জন্য reusable components তৈরি করব।

<!-- Original message ID: 1f4fe57c-873d-4c96-80e4-e4a1db7a6775 -->

### 38. User prompt / input — 2026-12-20 20:33:39 BDT

done

<!-- Original message ID: 6e7f99d2-0abd-4063-86f1-acd0569a79df -->

### 39. ChatGPT response — 2026-12-20 20:33:45 BDT

চমৎকার! Emergency API তৈরি হয়েছে। এবার Emergency Management-এর reusable utility functions তৈরি করব, যাতে প্রতিটি Component-এ একই code বারবার লিখতে না হয়।

## Step 23 — `src/utils/emergency.utils.ts`

নতুন ফাইল তৈরি করো:

`apps/web/src/utils/emergency.utils.ts`

সম্পূর্ণ code:

<CodeBlock language="typescript" id="emergency-utils">
import type {
  EmergencyReason,
  EmergencySeverity,
  EmergencyStatus,
} from "../redux/types/emergency.types";

// Emergency reason labels
export const emergencyReasonLabels: Record<
  EmergencyReason,
  string
> = {
  TRUCK_BREAKDOWN: "Truck Breakdown",
  TEMPERATURE_DEVIATION: "Temperature Deviation",
  ROUTE_BLOCKAGE: "Route Blockage",
  VEHICLE_ACCIDENT: "Vehicle Accident",
  POWER_FAILURE: "Power Failure",
  WEATHER_DISRUPTION: "Weather Disruption",
  OTHER: "Other",
};

// Severity labels
export const emergencySeverityLabels: Record<
  EmergencySeverity,
  string
> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  CRITICAL: "Critical",
};

// Status labels
export const emergencyStatusLabels: Record<
  EmergencyStatus,
  string
> = {
  REPORTED: "Reported",
  INVESTIGATING: "Investigating",
  ACTION_REQUIRED: "Action Required",
  RESOLVED: "Resolved",
  CANCELLED: "Cancelled",
};

// Severity colors
export const emergencySeverityStyles: Record<
  EmergencySeverity,
  string
> = {
  LOW: "bg-slate-100 text-slate-700 ring-slate-200",
  MEDIUM: "bg-blue-50 text-blue-700 ring-blue-200",
  HIGH: "bg-amber-50 text-amber-700 ring-amber-200",
  CRITICAL: "bg-red-50 text-red-700 ring-red-200",
};

// Status colors
export const emergencyStatusStyles: Record<
  EmergencyStatus,
  string
> = {
  REPORTED: "bg-blue-50 text-blue-700 ring-blue-200",
  INVESTIGATING: "bg-violet-50 text-violet-700 ring-violet-200",
  ACTION_REQUIRED: "bg-amber-50 text-amber-700 ring-amber-200",
  RESOLVED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  CANCELLED: "bg-slate-100 text-slate-600 ring-slate-200",
};

// Format date and time
export const formatEmergencyDate = (
  date?: string | Date | null
): string => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(parsedDate);
};

// Format relative emergency age
export const getEmergencyAge = (
  date?: string | Date | null
): string => {
  if (!date) return "Unknown";

  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) return "Unknown";

  const difference = Math.max(
    0,
    Date.now() - timestamp
  );

  const minutes = Math.floor(difference / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);

  return `${days}d ago`;
};

// Get readable API error
export const getEmergencyApiErrorMessage = (
  error: unknown
): string => {
  if (typeof error !== "object" || error === null) {
    return "Something went wrong. Please try again.";
  }

  if ("data" in error) {
    const response = error.data;

    if (typeof response === "object" && response !== null) {
      if (
        "message" in response &&
        typeof response.message === "string"
      ) {
        return response.message;
      }

      if (
        "errors" in response &&
        Array.isArray(response.errors)
      ) {
        return response.errors
          .map((item) => {
            if (
              typeof item === "object" &&
              item !== null &&
              "message" in item &&
              typeof item.message === "string"
            ) {
              return item.message;
            }

            return "";
          })
          .filter(Boolean)
          .join(", ");
      }
    }

    if (typeof response === "string" && response.trim()) {
      return response;
    }
  }

  if (
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
};

// Extract shipment ID from populated or unpopulated value
export const getEmergencyShipmentId = (
  shipmentId: string | { _id: string }
): string => {
  return typeof shipmentId === "string"
    ? shipmentId
    : shipmentId._id;
};

// Extract truck ID from populated or unpopulated value
export const getEmergencyTruckId = (
  truckId: string | { _id: string }
): string => {
  return typeof truckId === "string"
    ? truckId
    : truckId._id;
};

// Check whether emergency is still active
export const isActiveEmergency = (
  status: EmergencyStatus
): boolean => {
  return (
    status === "REPORTED" ||
    status === "INVESTIGATING" ||
    status === "ACTION_REQUIRED"
  );
};

// Check whether physical transfer can be confirmed
export const canConfirmPhysicalTransfer = (
  status: EmergencyStatus
): boolean => {
  return status === "ACTION_REQUIRED";
};
</CodeBlock>

এখানে Severity, Status, Reason labels, colors, date formatting, API error handling এবং populated ID extraction—সব reusable helper তৈরি হয়েছে।

**এখন ফাইলটি তৈরি করে `done` বলো।**

পরের ধাপে Emergency List-এর Summary Cards ও Emergency Table তৈরি করব।

<!-- Original message ID: fb70c2c1-5b72-4690-a895-b3ae21694305 -->

### 40. User prompt / input — 2026-12-20 20:35:10 BDT

done
ei page e o pagination deoya uchi

<!-- Original message ID: 1c006838-c995-4f64-b039-8eee20c3a322 -->

### 41. ChatGPT response — 2026-12-20 20:35:38 BDT

অবশ্যই। Emergency Management পেজেও প্রতি পেজে সর্বোচ্চ **১০টি Emergency** থাকবে।

Truck Management-এর মতো এখানেও Pagination রাখব:

- First / Previous / Next / Last
- Page Number
- Total Emergency Count
- Search বা Filter পরিবর্তন করলে Page 1 থেকে শুরু
- Loading এবং Empty State

একটি গুরুত্বপূর্ণ বিষয়: বর্তমান Emergency API একবারে সব data পাঠায়। তাই শুধু Frontend-এ Pagination না করে Backend API-তেও `page` ও `limit` যুক্ত করব। এতে data বেশি হলেও ভালোভাবে কাজ করবে।

## Step 24 — Emergency Pagination Service

নতুন ফাইল তৈরি করো:

`apps/api/src/app/modules/emergencies/emergency.query.service.ts`

সম্পূর্ণ code:

<CodeBlock language="typescript" id="emergency-query-service">
import Emergency from "./emergency.model";

import AppError from "../../utils/AppError";

interface EmergencyQuery {
  page?: number;
  limit?: number;
}

class EmergencyQueryService {
  async getAllEmergencies(query: EmergencyQuery) {
    const page = Math.max(
      1,
      Math.floor(Number(query.page) || 1)
    );

    const limit = Math.min(
      100,
      Math.max(1, Math.floor(Number(query.limit) || 10))
    );

    const skip = (page - 1) * limit;

    const [emergencies, total] = await Promise.all([
      Emergency.find()
        .populate(
          "shipmentId",
          "shipmentNumber customerName status priority"
        )
        .populate(
          "affectedTrucks.truckId",
          "truckNumber status currentLocation"
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Emergency.countDocuments(),
    ]);

    return {
      emergencies,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

export default new EmergencyQueryService();
</CodeBlock>

এটি আগের Emergency Service-এর transactional workflow পরিবর্তন করবে না। শুধু Emergency List-এর database query-তে pagination যুক্ত করবে।

**এখন নতুন ফাইলটি তৈরি করে `done` বলো।** এরপর Controller-এর সম্পূর্ণ code দেব, যাতে API থেকে pagination information-ও পাওয়া যায়।

<!-- Original message ID: df8d11fc-4788-4884-b900-3a843be15563 -->

### 42. User prompt / input — 2026-12-20 20:37:17 BDT

done

<!-- Original message ID: 5b61f70b-c367-49ec-a5c3-7a16e2357a98 -->

### 43. ChatGPT response — 2026-12-20 20:37:22 BDT

ভালো। এবার Emergency Controller-এ Pagination যুক্ত করি।

## Step 25 — `emergency.controller.ts` সম্পূর্ণ Replace করো

ফাইল:
`apps/api/src/app/modules/emergencies/emergency.controller.ts`

পুরোনো সব code মুছে নিচের সম্পূর্ণ code বসাও।

<CodeBlock language="typescript" id="emergency-controller-pagination">
import { Request, Response, NextFunction } from "express";

import EmergencyService from "./emergency.service";
import EmergencyQueryService from "./emergency.query.service";

import {
  confirmPhysicalTransferSchema,
} from "./emergency.validation";

class EmergencyController {
  // Create emergency
  createEmergency = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const emergency = await EmergencyService.createEmergency(
        req.body
      );

      res.status(201).json({
        success: true,
        message: "Emergency reported successfully",
        data: emergency,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get all emergencies with server-side pagination
  getAllEmergencies = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await EmergencyQueryService.getAllEmergencies({
          page: Number(req.query.page) || 1,
          limit: Number(req.query.limit) || 10,
        });

      res.status(200).json({
        success: true,
        message: "Emergencies retrieved successfully",
        data: result.emergencies,
        pagination: result.pagination,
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

  // Confirm physical cargo transfer
  confirmPhysicalTransfer = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const validation = confirmPhysicalTransferSchema.safeParse(
        req.body
      );

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: validation.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        });
        return;
      }

      const result =
        await EmergencyService.confirmPhysicalTransfer(
          req.params.id as string,
          validation.data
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
}

export default new EmergencyController();
</CodeBlock>

এখন Emergency List API এভাবে ব্যবহার করা যাবে:

```http
GET /api/emergencies?page=1&limit=10
GET /api/emergencies?page=2&limit=10
```

Response-এ `data`-এর সঙ্গে `pagination` object-ও পাওয়া যাবে।

**এখন Controller Replace করে `done` বলো।** এরপর Emergency RTK Query API-তে Pagination response যুক্ত করব।

<!-- Original message ID: 503b4755-d0bc-413b-8b28-012a3c74cf5e -->

### 44. User prompt / input — 2026-12-20 20:37:56 BDT

done

<!-- Original message ID: 7f1df5eb-b483-4b54-b203-12ceb88854e9 -->

### 45. ChatGPT response — 2026-12-20 20:38:00 BDT

ভালো। Backend-এ Emergency Pagination যুক্ত হয়েছে। এখন Frontend-এর API types আপডেট করব, যাতে Server থেকে `total`, `page`, `limit`, `totalPages` সঠিকভাবে পাওয়া যায়।

## Step 26 — `src/redux/types/emergency.types.ts` সম্পূর্ণ Replace করো

<CodeBlock language="typescript" id="emergency-types-pagination">
export type EmergencyReason =
  | "TRUCK_BREAKDOWN"
  | "TEMPERATURE_DEVIATION"
  | "ROUTE_BLOCKAGE"
  | "VEHICLE_ACCIDENT"
  | "POWER_FAILURE"
  | "WEATHER_DISRUPTION"
  | "OTHER";

export type EmergencySeverity =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";

export type EmergencyStatus =
  | "REPORTED"
  | "INVESTIGATING"
  | "ACTION_REQUIRED"
  | "RESOLVED"
  | "CANCELLED";

export type ShipmentPriority =
  | "LOW"
  | "NORMAL"
  | "HIGH"
  | "CRITICAL";

export type ShipmentStatus =
  | "PENDING"
  | "BOOKED"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "DISRUPTED"
  | "CANCELLED";

export type TruckStatus =
  | "AVAILABLE"
  | "IN_TRANSIT"
  | "MAINTENANCE"
  | "DISABLED";

// Populated shipment information
export interface EmergencyShipmentSummary {
  _id: string;
  shipmentNumber: string;
  customerName: string;
  status: ShipmentStatus;
  priority: ShipmentPriority;
}

// Populated truck information
export interface EmergencyTruckSummary {
  _id: string;
  truckNumber: string;
  status: TruckStatus;
  currentLocation?: {
    hubId: string;
    latitude?: number;
    longitude?: number;
  };
}

// Affected truck information
export interface EmergencyAffectedTruck {
  truckId: string | EmergencyTruckSummary;
  truckNumber: string;
  palletCount: number;
}

// Main emergency interface
export interface Emergency {
  _id: string;

  shipmentId: string | EmergencyShipmentSummary;

  affectedTrucks: EmergencyAffectedTruck[];

  reason: EmergencyReason;
  severity: EmergencySeverity;
  status: EmergencyStatus;

  description: string;
  reportedBy: string;

  resolvedAt?: string | null;
  resolutionNotes?: string | null;

  physicalTransferConfirmedAt?: string | null;
  physicalTransferConfirmedBy?: string | null;
  physicalTransferReference?: string | null;
  physicalTransferNotes?: string | null;

  createdAt: string;
  updatedAt: string;
}

// Create emergency request
export interface CreateEmergencyRequest {
  shipmentId: string;

  affectedTrucks: {
    truckId: string;
    palletCount: number;
  }[];

  reason: EmergencyReason;
  severity: EmergencySeverity;
  description: string;
  reportedBy?: string;
}

// Update emergency request
export interface UpdateEmergencyRequest {
  severity?: EmergencySeverity;
  status?: EmergencyStatus;
  description?: string;
  resolutionNotes?: string;
}

// Physical transfer confirmation request
export interface ConfirmPhysicalTransferRequest {
  confirmedBy: string;
  transferReference: string;
  notes: string;
}

// Physical transfer response
export interface PhysicalTransferResult {
  emergency: Emergency;
  shipment: {
    _id: string;
    shipmentNumber: string;
    status: ShipmentStatus;
    [key: string]: unknown;
  };
  message: string;
}

// Triage emergency
export interface TriageEmergency extends Emergency {
  triageScore: number;
  triageRank: number;
}

// Pagination request
export interface GetEmergenciesParams {
  page?: number;
  limit?: number;
}

// Pagination information
export interface EmergencyPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Paginated emergency list
export interface EmergencyListResult {
  emergencies: Emergency[];
  pagination: EmergencyPagination;
}

// Standard API response
export interface EmergencyApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// Paginated API response
export interface PaginatedEmergencyApiResponse {
  success: boolean;
  message: string;
  data: Emergency[];
  pagination: EmergencyPagination;
}

// Triage API response
export interface TriageApiResponse {
  success: boolean;
  message: string;
  data: TriageEmergency[];
  pagination: {
    total: number;
  };
}
</CodeBlock>

এখন Frontend থেকে `page` এবং `limit` পাঠানোর Type তৈরি হয়েছে।

**এটি Replace করে `done` বলো।** এরপর `emergencyApi.ts` সম্পূর্ণ আপডেট করব, যাতে প্রতি পেজে ১০টি Emergency আসে এবং Pagination তথ্য পাওয়া যায়।

<!-- Original message ID: adb5fb46-e027-4d39-996c-65d1ed992f67 -->

### 46. User prompt / input — 2026-12-20 20:38:51 BDT

done

<!-- Original message ID: a7959f99-18e3-4c0a-8e42-f3fcdbbda437 -->

### 47. ChatGPT response — 2026-12-20 20:38:55 BDT

চমৎকার। এবার Emergency API-তে Server-side Pagination যুক্ত করি।

## Step 27 — `src/redux/api/emergencyApi.ts` সম্পূর্ণ Replace করো

<CodeBlock language="typescript" id="emergency-api-pagination">
import { baseApi } from "./baseApi";

import type {
  Emergency,
  EmergencyApiResponse,
  CreateEmergencyRequest,
  UpdateEmergencyRequest,
  ConfirmPhysicalTransferRequest,
  PhysicalTransferResult,
  TriageEmergency,
  TriageApiResponse,
  GetEmergenciesParams,
  EmergencyListResult,
  PaginatedEmergencyApiResponse,
} from "../types/emergency.types";

export const emergencyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET: All emergencies with server-side pagination
    getEmergencies: builder.query<
      EmergencyListResult,
      GetEmergenciesParams | void
    >({
      query: (params) => ({
        url: "/emergencies",
        method: "GET",
        params: params ?? {
          page: 1,
          limit: 10,
        },
      }),

      transformResponse: (
        response: PaginatedEmergencyApiResponse
      ): EmergencyListResult => ({
        emergencies: response.data,
        pagination: response.pagination,
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.emergencies.map((emergency) => ({
                type: "Emergencies" as const,
                id: emergency._id,
              })),
              {
                type: "Emergencies" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "Emergencies" as const,
                id: "LIST",
              },
            ],
    }),

    // GET: Single emergency
    getEmergencyById: builder.query<Emergency, string>({
      query: (id) => ({
        url: `/emergencies/${id}`,
        method: "GET",
      }),

      transformResponse: (
        response: EmergencyApiResponse<Emergency>
      ) => response.data,

      providesTags: (_result, _error, id) => [
        {
          type: "Emergencies",
          id,
        },
      ],
    }),

    // GET: Prioritized emergency triage queue
    getTriageQueue: builder.query<TriageEmergency[], void>({
      query: () => ({
        url: "/emergencies/triage",
        method: "GET",
      }),

      transformResponse: (
        response: TriageApiResponse
      ) => response.data,

      providesTags: [
        {
          type: "Emergencies",
          id: "TRIAGE",
        },
      ],
    }),

    // POST: Create emergency
    createEmergency: builder.mutation<
      Emergency,
      CreateEmergencyRequest
    >({
      query: (body) => ({
        url: "/emergencies",
        method: "POST",
        body,
      }),

      transformResponse: (
        response: EmergencyApiResponse<Emergency>
      ) => response.data,

      invalidatesTags: [
        {
          type: "Emergencies",
          id: "LIST",
        },
        {
          type: "Emergencies",
          id: "TRIAGE",
        },
        {
          type: "Shipments",
          id: "LIST",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),

    // PATCH: Update emergency
    updateEmergency: builder.mutation<
      Emergency,
      {
        id: string;
        body: UpdateEmergencyRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/emergencies/${id}`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: EmergencyApiResponse<Emergency>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "Emergencies",
          id: arg.id,
        },
        {
          type: "Emergencies",
          id: "LIST",
        },
        {
          type: "Emergencies",
          id: "TRIAGE",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),

    // PATCH: Confirm physical cargo transfer
    confirmPhysicalTransfer: builder.mutation<
      PhysicalTransferResult,
      {
        id: string;
        body: ConfirmPhysicalTransferRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/emergencies/${id}/confirm-transfer`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: EmergencyApiResponse<PhysicalTransferResult>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "Emergencies",
          id: arg.id,
        },
        {
          type: "Emergencies",
          id: "LIST",
        },
        {
          type: "Emergencies",
          id: "TRIAGE",
        },
        {
          type: "Shipments",
          id: "LIST",
        },
        {
          type: "RescuePlans",
          id: "LIST",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetEmergenciesQuery,
  useGetEmergencyByIdQuery,
  useGetTriageQueueQuery,
  useCreateEmergencyMutation,
  useUpdateEmergencyMutation,
  useConfirmPhysicalTransferMutation,
} = emergencyApi;
</CodeBlock>

এখন Emergency API থেকে আমরা পাব:

- Server-side pagination
- Emergency Details
- Triage Queue
- Create ও Update
- Physical Transfer Confirmation

**ফাইলটি Replace করে `done` বলো।** এরপর Emergency page-এর UI components তৈরি শুরু করব।

<!-- Original message ID: 72d3825d-3839-4911-8138-008548f02f84 -->

### 48. User prompt / input — 2026-12-20 20:39:58 BDT

done

<!-- Original message ID: 556b2e38-df68-4166-9b86-24332f975c04 -->

### 49. ChatGPT response — 2026-12-20 20:40:04 BDT

চমৎকার! Emergency API এবং Server-side Pagination যুক্ত হয়েছে।

এবার Emergency Management-এর UI তৈরি শুরু করব। প্রথমে **Create Emergency Modal** বানাব, যেখানে Shipment নির্বাচন করলে তার allocated trucks এবং pallet count দেখানো হবে।

## Step 28 — Shipment Types

এই ফাইলটির সম্পূর্ণ বর্তমান code পাঠাও:

`apps/web/src/redux/types/shipment.types.ts`

এটি দেখে Emergency Form-এ Shipment, Allocated Trucks এবং Pallet Count সঠিকভাবে যুক্ত করব। Backend-এর validation-এর সঙ্গে মিল রেখেই সম্পূর্ণ copy-paste code দেব।

<!-- Original message ID: 94ccc923-ee8a-487e-97ba-351a6e92ba0e -->

### 50. User prompt / input — 2026-12-20 20:40:50 BDT

export type ShipmentStatus =
  | "PENDING"
  | "BOOKED"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "DISRUPTED"
  | "CANCELLED";

export type ShipmentPriority =
  | "LOW"
  | "NORMAL"
  | "HIGH"
  | "CRITICAL";

export interface TemperatureRange {
  minCelsius: number;
  maxCelsius: number;
}

export interface ShipmentAllocation {
  truckId: string;
  truckNumber: string;
  palletCount: number;
}

export interface Shipment {
  _id: string;
  shipmentNumber: string;
  customerName: string;
  cargoType: string;

  palletCount: number;
  allocatedPallets: number;

  requiredTemperatureRange: TemperatureRange;

  originHubId: string;
  destinationHubId: string;

  priority: ShipmentPriority;
  status: ShipmentStatus;

  allocations: ShipmentAllocation[];

  createdAt?: string;
  updatedAt?: string;
}

export type TruckStatus =
  | "AVAILABLE"
  | "IN_TRANSIT"
  | "MAINTENANCE"
  | "DISABLED";

export interface CompatibleTruck {
  _id: string;
  truckNumber: string;

  totalCapacity: number;
  availableCapacity: number;
  reservedCapacity: number;

  temperatureRange: TemperatureRange;
  currentTemperature: number;

  status: TruckStatus;
  isActive: boolean;

  currentLocation: {
    hubId: string;
  };

  routeHubIds: string[];
}

export interface CreateShipmentRequest {
  shipmentNumber: string;
  customerName: string;
  cargoType: string;

  palletCount: number;

  requiredTemperatureRange: TemperatureRange;

  originHubId: string;
  destinationHubId: string;

  priority?: ShipmentPriority;
}

export interface CancelShipmentRequest {
  shipmentId: string;
  cancelledBy: string;
  reason: string;
}

export interface DeliverShipmentRequest {
  shipmentId: string;
  deliveredBy: string;
  deliveryReference: string;
  notes?: string;
}

export interface ShipmentLifecycleResult {
  shipment: Shipment;

  releasedReservations: {
    truckId: string;
    truckNumber: string;
    palletCount: number;
  }[];

  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

<!-- Original message ID: 082d4edc-b042-4f96-962b-f43b59d7789d -->

### 51. ChatGPT response — 2026-12-20 20:40:55 BDT

ভালো। তোমার `Shipment` Type অনুযায়ী Emergency Form-এ প্রয়োজনীয় তথ্য পাওয়া যাচ্ছে।

বিশেষ করে `Shipment.allocations` থেকে কোন কোন Truck ওই Shipment-এ বরাদ্দ আছে এবং কতগুলো Pallet আছে, তা দেখাতে পারব।

Create Emergency Form-এ থাকবে:
- Shipment নির্বাচন।
- নির্বাচিত Shipment-এর Allocated Trucks।
- প্রতিটি আক্রান্ত Truck-এর Pallet Count।
- Emergency Reason ও Severity।
- Description ও Reporter Name।

## Step 29 — Shipment API

এবার এই ফাইলটির সম্পূর্ণ code পাঠাও:

`apps/web/src/redux/api/shipmentApi.ts`

এটি দেখে Shipment List ও Details API কীভাবে কাজ করছে নিশ্চিত করব। এরপর `CreateEmergencyModal.tsx`-এর সম্পূর্ণ code দেব।

<!-- Original message ID: e5ed3f2f-ec26-4c08-ad5f-620b2eae7003 -->

### 52. User prompt / input — 2026-12-20 20:41:20 BDT

import type {
  ApiResponse,
  CancelShipmentRequest,
  CompatibleTruck,
  CreateShipmentRequest,
  DeliverShipmentRequest,
  Shipment,
  ShipmentLifecycleResult,
} from "../types/shipment.types";
import { baseApi } from "./baseApi";

export const shipmentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET: All shipments
    getShipments: builder.query<Shipment[], void>({
      query: () => "/shipments",

      transformResponse: (
        response: ApiResponse<Shipment[]>
      ) => response.data,

      providesTags: (result) =>
        result
          ? [
              ...result.map((shipment) => ({
                type: "Shipments" as const,
                id: shipment._id,
              })),
              { type: "Shipments" as const, id: "LIST" },
            ]
          : [{ type: "Shipments" as const, id: "LIST" }],
    }),

    // GET: Single shipment
    getShipmentById: builder.query<Shipment, string>({
      query: (id) => `/shipments/${id}`,

      transformResponse: (
        response: ApiResponse<Shipment>
      ) => response.data,

      providesTags: (_result, _error, id) => [
        { type: "Shipments", id },
      ],
    }),

    // POST: Create shipment
    createShipment: builder.mutation<
      Shipment,
      CreateShipmentRequest
    >({
      query: (body) => ({
        url: "/shipments",
        method: "POST",
        body,
      }),

      transformResponse: (
        response: ApiResponse<Shipment>
      ) => response.data,

      invalidatesTags: [
        { type: "Shipments", id: "LIST" },
        "Dashboard",
      ],
    }),

    // GET: Compatible trucks
    getCompatibleTrucks: builder.query<
      CompatibleTruck[],
      string
    >({
      query: (shipmentId) =>
        `/shipments/${shipmentId}/compatible-trucks`,

      transformResponse: (
        response: ApiResponse<CompatibleTruck[]>
      ) => response.data,

      providesTags: ["Trucks"],
    }),

    // POST: Allocate shipment
    // Backend automatically distributes pallets across trucks.
    allocateShipment: builder.mutation<
      Shipment,
      {
        shipmentId: string;
        idempotencyKey: string;
      }
    >({
      query: ({ shipmentId, idempotencyKey }) => ({
        url: `/shipments/${shipmentId}/allocate`,
        method: "POST",

        headers: {
          "Idempotency-Key": idempotencyKey,
        },
      }),

      transformResponse: (
        response: ApiResponse<Shipment>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        { type: "Shipments", id: arg.shipmentId },
        { type: "Shipments", id: "LIST" },
        "Trucks",
        "Dashboard",
      ],
    }),

    // PATCH: Cancel shipment
    cancelShipment: builder.mutation<
      ShipmentLifecycleResult,
      CancelShipmentRequest
    >({
      query: ({ shipmentId, ...body }) => ({
        url: `/shipments/${shipmentId}/cancel`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: ApiResponse<ShipmentLifecycleResult>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        { type: "Shipments", id: arg.shipmentId },
        { type: "Shipments", id: "LIST" },
        "Trucks",
        "Dashboard",
      ],
    }),

    // PATCH: Deliver shipment
    deliverShipment: builder.mutation<
      ShipmentLifecycleResult,
      DeliverShipmentRequest
    >({
      query: ({ shipmentId, ...body }) => ({
        url: `/shipments/${shipmentId}/deliver`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: ApiResponse<ShipmentLifecycleResult>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        { type: "Shipments", id: arg.shipmentId },
        { type: "Shipments", id: "LIST" },
        "Trucks",
        "Dashboard",
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetShipmentsQuery,
  useGetShipmentByIdQuery,
  useCreateShipmentMutation,
  useGetCompatibleTrucksQuery,
  useAllocateShipmentMutation,
  useCancelShipmentMutation,
  useDeliverShipmentMutation,
} = shipmentApi;

<!-- Original message ID: 6d23e2a8-4984-4fc6-a992-73eb683cfd19 -->

### 53. ChatGPT response — 2026-12-20 20:41:38 BDT

তোমার `shipmentApi.ts` পরীক্ষা করেছি। এটি Emergency Form-এর জন্য প্রয়োজনীয় Shipment List ও Allocated Truck-এর তথ্য দিতে পারবে। এই ফাইলে আপাতত কোনো পরিবর্তন দরকার নেই।

এবার Create Emergency Modal তৈরি করব। এখানে Shipment নির্বাচন করলে সেই Shipment-এর allocated trucks স্বয়ংক্রিয়ভাবে দেখাবে।

## Step 30 — `CreateEmergencyModal.tsx`

নতুন ফাইল তৈরি করো:

`apps/web/src/components/emergencies/CreateEmergencyModal.tsx`

সম্পূর্ণ code:

<CodeBlock language="tsx" id="create-emergency-modal">
import { useState, type FormEvent } from "react";

import {
  AlertCircle,
  LoaderCircle,
  Save,
  X,
  ShieldAlert,
  Truck,
  Package,
} from "lucide-react";

import { useGetShipmentsQuery } from "../../redux/api/shipmentApi";

import { useCreateEmergencyMutation } from "../../redux/api/emergencyApi";

import {
  emergencyReasonLabels,
  emergencySeverityLabels,
  getEmergencyApiErrorMessage,
} from "../../utils/emergency.utils";

import type {
  EmergencyReason,
  EmergencySeverity,
  CreateEmergencyRequest,
} from "../../redux/types/emergency.types";

import type { Shipment } from "../../redux/types/shipment.types";

interface CreateEmergencyModalProps {
  onClose: () => void;
}

const fieldClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10";

const labelClass = "text-xs font-semibold text-slate-700";

const reasonOptions: EmergencyReason[] = [
  "TRUCK_BREAKDOWN",
  "TEMPERATURE_DEVIATION",
  "ROUTE_BLOCKAGE",
  "VEHICLE_ACCIDENT",
  "POWER_FAILURE",
  "WEATHER_DISRUPTION",
  "OTHER",
];

const severityOptions: EmergencySeverity[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
];

export default function CreateEmergencyModal({
  onClose,
}: CreateEmergencyModalProps) {
  const {
    data: shipments = [],
    isLoading: isLoadingShipments,
    isError: isShipmentsError,
    error: shipmentsError,
  } = useGetShipmentsQuery();

  const [createEmergency, createState] =
    useCreateEmergencyMutation();

  const isSubmitting = createState.isLoading;

  const [shipmentId, setShipmentId] = useState("");

  const [selectedTrucks, setSelectedTrucks] = useState<
    Record<string, string>
  >({});

  const [reason, setReason] =
    useState<EmergencyReason>("TRUCK_BREAKDOWN");

