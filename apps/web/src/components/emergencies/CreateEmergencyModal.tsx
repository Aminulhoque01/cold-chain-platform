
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

// =========================================
// PROPS
// =========================================

interface CreateEmergencyModalProps {
  onClose: () => void;
}

// =========================================
// CONSTANTS
// =========================================

const SHIPMENT_LIMIT = 100;

const fieldClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 disabled:cursor-not-allowed disabled:bg-slate-50";

const labelClass =
  "text-xs font-semibold text-slate-700";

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

// =========================================
// COMPONENT
// =========================================

export default function CreateEmergencyModal({
  onClose,
}: CreateEmergencyModalProps) {
  // =========================================
  // SHIPMENT QUERY
  // =========================================

  const {
    data: shipmentData,
    isLoading: isLoadingShipments,
    isFetching: isFetchingShipments,
    isError: isShipmentsError,
    error: shipmentsError,
  } = useGetShipmentsQuery({
    page: 1,
    limit: SHIPMENT_LIMIT,
  });

  // Shipment API now returns ShipmentListResult.
  // The actual array is inside shipmentData.shipments.

  const shipments: Shipment[] =
    shipmentData?.shipments ?? [];

  // =========================================
  // CREATE EMERGENCY MUTATION
  // =========================================

  const [createEmergency, createState] =
    useCreateEmergencyMutation();

  const isSubmitting = createState.isLoading;

  // =========================================
  // LOCAL STATES
  // =========================================

  const [shipmentId, setShipmentId] = useState("");

  const [selectedTrucks, setSelectedTrucks] = useState<
    Record<string, string>
  >({});

  const [reason, setReason] =
    useState<EmergencyReason>("TRUCK_BREAKDOWN");

  const [severity, setSeverity] =
    useState<EmergencySeverity>("HIGH");

  const [description, setDescription] = useState("");

  const [reportedBy, setReportedBy] = useState("SYSTEM");

  const [validationError, setValidationError] = useState("");

  const [submissionError, setSubmissionError] = useState("");

  // =========================================
  // ELIGIBLE SHIPMENTS
  // =========================================

  // Only shipments with active truck allocations.
  // Delivered and cancelled shipments are excluded.

  const eligibleShipments = shipments.filter(
    (shipment) => {
      const isClosed =
        shipment.status === "CANCELLED" ||
        shipment.status === "DELIVERED";

      const hasActiveAllocation =
        shipment.allocations?.some(
          (allocation) => allocation.palletCount > 0
        );

      return !isClosed && hasActiveAllocation;
    }
  );

  // =========================================
  // SELECTED SHIPMENT
  // =========================================

  const selectedShipment: Shipment | undefined =
    eligibleShipments.find(
      (shipment) => shipment._id === shipmentId
    );

  // =========================================
  // ELIGIBLE TRUCK ALLOCATIONS
  // =========================================

  const eligibleAllocations =
    selectedShipment?.allocations.filter(
      (allocation) => allocation.palletCount > 0
    ) ?? [];

  // =========================================
  // SHIPMENT SELECTION
  // =========================================

  const handleShipmentChange = (value: string) => {
    setShipmentId(value);
    setSelectedTrucks({});
    setValidationError("");
    setSubmissionError("");
  };

  // =========================================
  // SELECT OR DESELECT AFFECTED TRUCK
  // =========================================

  const handleTruckToggle = (
    truckId: string,
    allocatedPallets: number
  ) => {
    setSelectedTrucks((previous) => {
      const updated = { ...previous };

      if (
        Object.prototype.hasOwnProperty.call(
          updated,
          truckId
        )
      ) {
        delete updated[truckId];
      } else {
        updated[truckId] = String(allocatedPallets);
      }

      return updated;
    });

    setValidationError("");
    setSubmissionError("");
  };

  // =========================================
  // UPDATE AFFECTED PALLET COUNT
  // =========================================

  const handlePalletCountChange = (
    truckId: string,
    value: string
  ) => {
    setSelectedTrucks((previous) => ({
      ...previous,
      [truckId]: value,
    }));

    setValidationError("");
    setSubmissionError("");
  };

  // =========================================
  // SUBMIT EMERGENCY REPORT
  // =========================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setValidationError("");
    setSubmissionError("");

    // Validate selected shipment
    if (!selectedShipment) {
      setValidationError(
        "Please select a shipment with allocated trucks."
      );
      return;
    }

    // Validate description
    if (description.trim().length < 10) {
      setValidationError(
        "Description must contain at least 10 characters."
      );
      return;
    }

    if (description.trim().length > 2000) {
      setValidationError(
        "Description cannot exceed 2000 characters."
      );
      return;
    }

    // Prepare affected trucks
    const affectedTrucks: CreateEmergencyRequest["affectedTrucks"] =
      [];

    for (const [truckId, palletValue] of Object.entries(
      selectedTrucks
    )) {
      const allocation = selectedShipment.allocations.find(
        (item) => item.truckId === truckId
      );

      if (!allocation || allocation.palletCount <= 0) {
        setValidationError(
          "An affected truck is not actively allocated to this shipment."
        );
        return;
      }

      const palletCount = Number(palletValue);

      if (
        !Number.isSafeInteger(palletCount) ||
        palletCount < 1
      ) {
        setValidationError(
          `Enter a valid whole pallet count for ${allocation.truckNumber}.`
        );
        return;
      }

      if (palletCount > allocation.palletCount) {
        setValidationError(
          `${allocation.truckNumber} has only ${allocation.palletCount} allocated pallets for this shipment.`
        );
        return;
      }

      affectedTrucks.push({
        truckId,
        palletCount,
      });
    }

    // At least one affected truck is required
    if (affectedTrucks.length === 0) {
      setValidationError(
        "Please select at least one affected truck."
      );
      return;
    }

    // =========================================
    // CREATE PAYLOAD
    // =========================================

    const payload: CreateEmergencyRequest = {
      shipmentId: selectedShipment._id,
      affectedTrucks,
      reason,
      severity,
      description: description.trim(),
      reportedBy: reportedBy.trim() || "SYSTEM",
    };

    // =========================================
    // API REQUEST
    // =========================================

    try {
      await createEmergency(payload).unwrap();

      onClose();
    } catch (error: unknown) {
      setSubmissionError(
        getEmergencyApiErrorMessage(error)
      );
    }
  };

  // =========================================
  // DISPLAYED ERROR
  // =========================================

  const displayedError =
    validationError || submissionError;

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto p-3 sm:p-6">
      {/* BACKDROP */}

      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        disabled={isSubmitting}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
      />

      {/* MODAL */}

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="emergency-form-title"
        className="relative my-auto w-full max-w-3xl overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-2xl"
      >
        {/* =====================================
            HEADER
        ===================================== */}

        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <ShieldAlert size={22} />
            </div>

            <div>
              <h2
                id="emergency-form-title"
                className="text-lg font-bold text-slate-900"
              >
                Report Emergency
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Report a shipment disruption and identify affected trucks.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        {/* =====================================
            FORM
        ===================================== */}

        <form onSubmit={handleSubmit}>
          <div className="custom-scrollbar max-h-[68vh] space-y-6 overflow-y-auto px-6 py-6">
            {/* ERROR MESSAGE */}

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

            {/* SHIPMENT API ERROR */}

            {isShipmentsError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700">
                <AlertCircle
                  size={17}
                  className="mt-0.5 shrink-0"
                />

                <span>
                  {getEmergencyApiErrorMessage(shipmentsError)}
                </span>
              </div>
            )}

            {/* =====================================
                SHIPMENT SELECTION
            ===================================== */}

            <section>
              <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                Shipment information
              </h3>

              <label className={labelClass}>
                Select shipment

                <select
                  required
                  value={shipmentId}
                  onChange={(event) =>
                    handleShipmentChange(event.target.value)
                  }
                  disabled={
                    isLoadingShipments ||
                    isFetchingShipments ||
                    isSubmitting ||
                    isShipmentsError
                  }
                  className={fieldClass}
                >
                  <option value="">
                    {isLoadingShipments || isFetchingShipments
                      ? "Loading shipments..."
                      : "Select a shipment"}
                  </option>

                  {eligibleShipments.map((shipment) => (
                    <option
                      key={shipment._id}
                      value={shipment._id}
                    >
                      {shipment.shipmentNumber} —{" "}
                      {shipment.customerName} (
                      {shipment.status})
                    </option>
                  ))}
                </select>
              </label>

              {!isLoadingShipments &&
                !isFetchingShipments &&
                !isShipmentsError &&
                eligibleShipments.length === 0 && (
                  <p className="mt-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                    No eligible shipments with truck allocations
                    were found. Create and allocate a shipment first.
                  </p>
                )}

              {shipmentData &&
                shipmentData.pagination.total > SHIPMENT_LIMIT && (
                  <p className="mt-2 text-[10px] leading-5 text-slate-400">
                    Showing the first {SHIPMENT_LIMIT} shipments.
                    Only shipments in this list can currently be selected.
                  </p>
                )}

              {/* SHIPMENT ERROR RETRY */}

              {isShipmentsError && (
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-2 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  Reload shipment list
                </button>
              )}

              {/* SELECTED SHIPMENT SUMMARY */}

              {selectedShipment && (
                <div className="mt-4 grid gap-3 rounded-xl border border-cyan-100 bg-cyan-50/60 p-4 sm:grid-cols-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                      Customer
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {selectedShipment.customerName}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                      Shipment status
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {selectedShipment.status.replace(/_/g, " ")}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                      Allocated pallets
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {selectedShipment.allocatedPallets}
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* =====================================
                AFFECTED TRUCKS
            ===================================== */}

            <section>
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Affected trucks
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Select trucks allocated to the chosen shipment.
                  </p>
                </div>

                {selectedShipment && (
                  <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
                    {Object.keys(selectedTrucks).length} selected
                  </span>
                )}
              </div>

              {!selectedShipment ? (
                <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center">
                  <Truck
                    size={27}
                    className="mx-auto text-slate-300"
                  />

                  <p className="mt-2 text-sm font-medium text-slate-600">
                    Select a shipment first
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Its allocated trucks will appear here.
                  </p>
                </div>
              ) : eligibleAllocations.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center">
                  <Truck
                    size={27}
                    className="mx-auto text-slate-300"
                  />

                  <p className="mt-2 text-sm font-medium text-slate-600">
                    No active truck allocations
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {eligibleAllocations.map((allocation) => {
                    const isSelected =
                      Object.prototype.hasOwnProperty.call(
                        selectedTrucks,
                        allocation.truckId
                      );

                    return (
                      <div
                        key={allocation.truckId}
                        className={`rounded-xl border p-4 transition ${
                          isSelected
                            ? "border-cyan-300 bg-cyan-50/50"
                            : "border-slate-200 bg-white"
                        }`}
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <label className="flex min-w-0 cursor-pointer items-center gap-3">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() =>
                                handleTruckToggle(
                                  allocation.truckId,
                                  allocation.palletCount
                                )
                              }
                              disabled={isSubmitting}
                              className="h-4 w-4 rounded border-slate-300 text-cyan-700 focus:ring-cyan-500"
                            />

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                              <Truck size={19} />
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-slate-900">
                                {allocation.truckNumber}
                              </p>

                              <p className="mt-0.5 text-xs text-slate-500">
                                {allocation.palletCount} allocated pallets
                              </p>
                            </div>
                          </label>

                          {isSelected && (
                            <label className="text-xs font-semibold text-slate-600 sm:w-40">
                              Affected pallets

                              <div className="relative">
                                <Package
                                  size={15}
                                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                  type="number"
                                  min="1"
                                  max={allocation.palletCount}
                                  step="1"
                                  required
                                  value={
                                    selectedTrucks[allocation.truckId]
                                  }
                                  onChange={(event) =>
                                    handlePalletCountChange(
                                      allocation.truckId,
                                      event.target.value
                                    )
                                  }
                                  disabled={isSubmitting}
                                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                                />
                              </div>
                            </label>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* =====================================
                EMERGENCY CLASSIFICATION
            ===================================== */}

            <section>
              <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                Emergency classification
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  Emergency reason

                  <select
                    required
                    value={reason}
                    onChange={(event) =>
                      setReason(
                        event.target.value as EmergencyReason
                      )
                    }
                    disabled={isSubmitting}
                    className={fieldClass}
                  >
                    {reasonOptions.map((option) => (
                      <option key={option} value={option}>
                        {emergencyReasonLabels[option]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={labelClass}>
                  Severity

                  <select
                    required
                    value={severity}
                    onChange={(event) =>
                      setSeverity(
                        event.target.value as EmergencySeverity
                      )
                    }
                    disabled={isSubmitting}
                    className={fieldClass}
                  >
                    {severityOptions.map((option) => (
                      <option key={option} value={option}>
                        {emergencySeverityLabels[option]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </section>

            {/* =====================================
                DESCRIPTION
            ===================================== */}

            <section>
              <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                Incident details
              </h3>

              <label className={labelClass}>
                Description

                <textarea
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={4}
                  value={description}
                  onChange={(event) =>
                    setDescription(event.target.value)
                  }
                  disabled={isSubmitting}
                  placeholder="Describe what happened, its impact and any operational details..."
                  className={`${fieldClass} resize-y`}
                />

                <span className="mt-1 block text-right text-[10px] font-normal text-slate-400">
                  {description.length}/2000 characters
                </span>
              </label>

              <label className={`${labelClass} mt-4 block`}>
                Reported by

                <input
                  value={reportedBy}
                  onChange={(event) =>
                    setReportedBy(event.target.value)
                  }
                  maxLength={100}
                  disabled={isSubmitting}
                  placeholder="Dispatcher name"
                  className={fieldClass}
                />
              </label>
            </section>
          </div>

          {/* =====================================
              FOOTER
          ===================================== */}

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                isSubmitting ||
                isLoadingShipments ||
                isFetchingShipments ||
                isShipmentsError ||
                eligibleShipments.length === 0
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-red-900/10 transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle
                    size={16}
                    className="animate-spin"
                  />
                  Reporting...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Report emergency
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
