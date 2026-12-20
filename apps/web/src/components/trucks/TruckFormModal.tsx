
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
