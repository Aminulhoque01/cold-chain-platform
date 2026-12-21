
import { useState, type FormEvent } from "react";

import {
  X,
  Thermometer,
  Truck,
  Package,
  AlertCircle,
  LoaderCircle,
  CheckCircle2,
  AlertTriangle,
  Snowflake,
  Activity,
  Sparkles,
  ArrowRight,
} from "lucide-react";

import { useGetShipmentsQuery } from "../../redux/api/shipmentApi";

import {
  useCreateTemperatureReadingMutation,
} from "../../redux/api/temperatureApi";

import type {
  TemperatureCondition,
  TemperatureReadingSource,
  CreateTemperatureReadingResult,
} from "../../redux/types/temperature.types";

import {
  calculateTemperatureDeviation,
  formatTemperature,
  formatTemperatureRange,
  getTemperatureConditionLabel,
  getTemperatureConditionStyle,
  getTemperatureApiErrorMessage,
} from "../../utils/temperature.utils";

// =========================================
// PROPS
// =========================================

interface CreateTemperatureReadingModalProps {
  onClose: () => void;
  onCreated?: (
    result: CreateTemperatureReadingResult
  ) => void;
}

// =========================================
// CONSTANTS
// =========================================

const SHIPMENT_LIMIT = 100;

const fieldClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 disabled:cursor-not-allowed disabled:bg-slate-50";

const labelClass =
  "text-xs font-semibold text-slate-700";

// =========================================
// COMPONENT
// =========================================

export default function CreateTemperatureReadingModal({
  onClose,
  onCreated,
}: CreateTemperatureReadingModalProps) {
  // =========================================
  // SHIPMENT QUERY
  // =========================================

  const {
    data: shipmentData,
    isLoading: isLoadingShipments,
    isFetching: isFetchingShipments,
    isError: isShipmentError,
    error: shipmentError,
  } = useGetShipmentsQuery({
    page: 1,
    limit: SHIPMENT_LIMIT,
  });

  // IMPORTANT:
  // Shipment API now returns ShipmentListResult.
  // Actual shipment array is inside shipmentData.shipments.

  const shipments = shipmentData?.shipments ?? [];

  // =========================================
  // CREATE READING MUTATION
  // =========================================

  const [
    createTemperatureReading,
    createState,
  ] = useCreateTemperatureReadingMutation();

  const isSubmitting = createState.isLoading;

  // =========================================
  // LOCAL STATES
  // =========================================

  const [shipmentId, setShipmentId] = useState("");

  const [truckId, setTruckId] = useState("");

  const [temperatureInput, setTemperatureInput] =
    useState("");

  const [source, setSource] =
    useState<TemperatureReadingSource>("SIMULATED");

  const [sensorId, setSensorId] = useState("");

  const [submissionError, setSubmissionError] =
    useState("");

  const [generatedResult, setGeneratedResult] =
    useState<CreateTemperatureReadingResult | null>(null);

  // =========================================
  // ELIGIBLE SHIPMENTS
  // =========================================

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

  const selectedShipment = eligibleShipments.find(
    (shipment) => shipment._id === shipmentId
  );

  // =========================================
  // SELECTED SHIPMENT ALLOCATIONS
  // =========================================

  const allocatedTrucks =
    selectedShipment?.allocations.filter(
      (allocation) => allocation.palletCount > 0
    ) ?? [];

  // =========================================
  // SELECTED TRUCK ALLOCATION
  // =========================================

  const selectedAllocation = allocatedTrucks.find(
    (allocation) => allocation.truckId === truckId
  );

  // =========================================
  // TEMPERATURE REQUIREMENTS
  // =========================================

  const minAllowedCelsius =
    selectedShipment?.requiredTemperatureRange.minCelsius;

  const maxAllowedCelsius =
    selectedShipment?.requiredTemperatureRange.maxCelsius;

  // =========================================
  // TEMPERATURE PREVIEW
  // =========================================

  const parsedTemperature =
    temperatureInput.trim() === ""
      ? null
      : Number(temperatureInput);

  const isValidTemperature =
    parsedTemperature !== null &&
    Number.isFinite(parsedTemperature);

  const temperaturePreview =
    selectedShipment &&
    isValidTemperature &&
    parsedTemperature !== null
      ? calculateTemperatureDeviation(
          parsedTemperature,
          selectedShipment.requiredTemperatureRange.minCelsius,
          selectedShipment.requiredTemperatureRange.maxCelsius
        )
      : null;

  const previewCondition: TemperatureCondition | null =
    temperaturePreview?.condition ?? null;

  // =========================================
  // GENERATE RESULT HELPERS
  // =========================================

  const handleCreateAnother = () => {
    setTemperatureInput("");
    setSubmissionError("");
    setGeneratedResult(null);
    setSensorId("");
    setSource("SIMULATED");
  };

  // =========================================
  // SHIPMENT SELECTION
  // =========================================

  const handleShipmentChange = (value: string) => {
    setShipmentId(value);
    setTruckId("");
    setTemperatureInput("");
    setSubmissionError("");
    setGeneratedResult(null);
  };

  // =========================================
  // SUBMIT READING
  // =========================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSubmissionError("");

    if (!shipmentId) {
      setSubmissionError(
        "Please select a shipment."
      );
      return;
    }

    if (!truckId) {
      setSubmissionError(
        "Please select an allocated truck."
      );
      return;
    }

    if (!selectedAllocation) {
      setSubmissionError(
        "Selected truck is not currently allocated to this shipment."
      );
      return;
    }

    if (
      parsedTemperature === null ||
      !Number.isFinite(parsedTemperature)
    ) {
      setSubmissionError(
        "Please enter a valid temperature."
      );
      return;
    }

    if (
      source === "SENSOR" &&
      sensorId.trim().length < 2
    ) {
      setSubmissionError(
        "Sensor ID must contain at least 2 characters."
      );
      return;
    }

    try {
      const result = await createTemperatureReading({
        truckId,
        shipmentId,
        temperatureCelsius: parsedTemperature,
        source,
        ...(source === "SENSOR"
          ? { sensorId: sensorId.trim() }
          : {}),
      }).unwrap();

      setGeneratedResult(result);

      onCreated?.(result);
    } catch (error: unknown) {
      setSubmissionError(
        getTemperatureApiErrorMessage(error)
      );
    }
  };

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-3 sm:p-6">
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
        aria-labelledby="temperature-modal-title"
        className="relative my-auto w-full max-w-2xl overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-2xl"
      >
        {/* =====================================
            HEADER
        ===================================== */}

        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-50 p-3 text-cyan-700">
              <Thermometer size={22} />
            </div>

            <div>
              <h2
                id="temperature-modal-title"
                className="text-lg font-bold text-slate-900"
              >
                Record Temperature Reading
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Submit a temperature reading for an allocated shipment truck.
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
            CONTENT
        ===================================== */}

        <div className="custom-scrollbar max-h-[68vh] space-y-6 overflow-y-auto px-6 py-6">
          {/* ERROR MESSAGE */}

          {submissionError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
            >
              <AlertCircle
                size={17}
                className="mt-0.5 shrink-0"
              />

              <span>{submissionError}</span>
            </div>
          )}

          {/* SHIPMENT API ERROR */}

          {isShipmentError && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700">
              <AlertCircle
                size={17}
                className="mt-0.5 shrink-0"
              />

              <span>
                {getTemperatureApiErrorMessage(
                  shipmentError
                )}
              </span>
            </div>
          )}

          {/* =====================================
              SUCCESS RESULT
          ===================================== */}

          {generatedResult ? (
            <div className="space-y-5">
              {/* SUCCESS STATUS */}

              <div
                className={`rounded-2xl border p-5 ${
                  generatedResult.temperatureStatus === "NORMAL"
                    ? "border-emerald-200 bg-emerald-50/60"
                    : "border-red-200 bg-red-50/60"
                }`}
              >
                <div className="flex items-start gap-3">
                  {generatedResult.temperatureStatus === "NORMAL" ? (
                    <CheckCircle2
                      size={25}
                      className="shrink-0 text-emerald-700"
                    />
                  ) : (
                    <AlertTriangle
                      size={25}
                      className="shrink-0 text-red-700"
                    />
                  )}

                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {generatedResult.temperatureStatus === "NORMAL"
                        ? "Temperature reading recorded"
                        : "Temperature deviation detected"}
                    </h3>

                    <p className="mt-2 text-xs leading-5 text-slate-600">
                      {generatedResult.message}
                    </p>
                  </div>
                </div>
              </div>

              {/* READING SUMMARY */}

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Temperature
                  </p>

                  <p className="mt-2 text-2xl font-bold text-slate-900">
                    {formatTemperature(
                      generatedResult.reading.temperatureCelsius
                    )}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Condition
                  </p>

                  <span
                    className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getTemperatureConditionStyle(
                      generatedResult.temperatureStatus
                    )}`}
                  >
                    {getTemperatureConditionLabel(
                      generatedResult.temperatureStatus
                    )}
                  </span>
                </div>

                <div className="col-span-2 rounded-xl border border-slate-200 p-4 sm:col-span-1">
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Source
                  </p>

                  <p className="mt-2 text-sm font-bold text-slate-900">
                    {generatedResult.reading.source}
                  </p>
                </div>
              </div>

              {/* ALERT RESULT */}

              {generatedResult.alert && (
                <div className="rounded-2xl border border-red-200 bg-red-50/50 p-5">
                  <div className="flex items-center gap-2">
                    <AlertTriangle
                      size={19}
                      className="text-red-600"
                    />

                    <h3 className="text-sm font-bold text-red-900">
                      Temperature Alert Created
                    </h3>
                  </div>

                  <p className="mt-3 text-xs leading-5 text-red-800">
                    {generatedResult.alert.message}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <span className="text-xs text-red-700">
                      Deviation
                    </span>

                    <span className="text-sm font-bold text-red-700">
                      {generatedResult.alert.deviationCelsius.toFixed(2)}°C
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="text-xs text-red-700">
                      Alert Status
                    </span>

                    <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700">
                      {generatedResult.alert.status}
                    </span>
                  </div>
                </div>
              )}

              {/* EMERGENCY RESULT */}

              {generatedResult.emergency && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5">
                  <div className="flex items-center gap-2">
                    <AlertCircle
                      size={19}
                      className="text-amber-700"
                    />

                    <h3 className="text-sm font-bold text-amber-900">
                      Temperature Emergency
                    </h3>
                  </div>

                  <div className="mt-3 space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-amber-800">
                        Reason
                      </span>

                      <span className="text-xs font-semibold text-amber-900">
                        {generatedResult.emergency.reason}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-amber-800">
                        Status
                      </span>

                      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                        {generatedResult.emergency.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-amber-800">
                        New Emergency
                      </span>

                      <span className="text-xs font-semibold text-amber-900">
                        {generatedResult.emergencyCreated
                          ? "Created"
                          : "Existing active emergency"}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {!generatedResult.alert &&
                !generatedResult.emergency && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                    <p className="text-xs font-semibold text-emerald-800">
                      No temperature deviation detected. No alert or emergency was required.
                    </p>
                  </div>
                )}

              {/* READING ID */}

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-700">
                  Reading Reference
                </p>

                <p className="mt-2 break-all font-mono text-xs text-slate-500">
                  {generatedResult.reading._id}
                </p>
              </div>
            </div>
          ) : (
            /* =====================================
               READING FORM
            ===================================== */

            <form
              id="temperature-reading-form"
              onSubmit={handleSubmit}
              className="space-y-6"
            >
              {/* SHIPMENT SELECTION */}

              <section>
                <div className="mb-4 flex items-center gap-2">
                  <Package
                    size={18}
                    className="text-cyan-700"
                  />

                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Select shipment
                  </h3>
                </div>

                <label className={labelClass}>
                  Shipment

                  <select
                    required
                    value={shipmentId}
                    onChange={(event) =>
                      handleShipmentChange(event.target.value)
                    }
                    disabled={
                      isLoadingShipments ||
                      isFetchingShipments ||
                      isShipmentError ||
                      isSubmitting
                    }
                    className={fieldClass}
                  >
                    <option value="">
                      {isLoadingShipments || isFetchingShipments
                        ? "Loading shipments..."
                        : "Select an eligible shipment"}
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
                  !isShipmentError &&
                  eligibleShipments.length === 0 && (
                    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                      <p className="text-xs font-semibold text-amber-900">
                        No eligible shipments found
                      </p>

                      <p className="mt-1 text-xs leading-5 text-amber-800">
                        A temperature reading requires a non-closed
                        shipment with at least one currently allocated truck.
                      </p>
                    </div>
                  )}

                {shipmentData &&
                  shipmentData.pagination.total > SHIPMENT_LIMIT && (
                    <p className="mt-2 text-[10px] leading-5 text-slate-400">
                      Showing the first {SHIPMENT_LIMIT} shipments.
                      Only shipments in this list can currently be selected.
                    </p>
                  )}
              </section>

              {/* SELECTED SHIPMENT INFO */}

              {selectedShipment && (
                <section className="rounded-2xl border border-slate-200 p-5">
                  <div className="flex items-center gap-2">
                    <Snowflake
                      size={18}
                      className="text-cyan-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Shipment Requirements
                    </h3>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        Shipment Number
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {selectedShipment.shipmentNumber}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        Cargo Type
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {selectedShipment.cargoType}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        Required Temperature
                      </p>

                      <p className="mt-1 text-sm font-bold text-cyan-700">
                        {formatTemperatureRange(
                          selectedShipment.requiredTemperatureRange.minCelsius,
                          selectedShipment.requiredTemperatureRange.maxCelsius
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        Shipment Status
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {selectedShipment.status}
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* TRUCK SELECTION */}

              <section>
                <div className="mb-4 flex items-center gap-2">
                  <Truck
                    size={18}
                    className="text-cyan-700"
                  />

                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Select allocated truck
                  </h3>
                </div>

                <label className={labelClass}>
                  Truck

                  <select
                    required
                    value={truckId}
                    onChange={(event) => {
                      setTruckId(event.target.value);
                      setSubmissionError("");
                      setGeneratedResult(null);
                    }}
                    disabled={!selectedShipment || isSubmitting}
                    className={fieldClass}
                  >
                    <option value="">
                      {!selectedShipment
                        ? "Select shipment first"
                        : allocatedTrucks.length === 0
                          ? "No allocated trucks"
                          : "Select allocated truck"}
                    </option>

                    {allocatedTrucks.map((allocation) => (
                      <option
                        key={allocation.truckId}
                        value={allocation.truckId}
                      >
                        {allocation.truckNumber} —{" "}
                        {allocation.palletCount} pallets allocated
                      </option>
                    ))}
                  </select>
                </label>

                {selectedAllocation && (
                  <div className="mt-3 rounded-xl border border-cyan-100 bg-cyan-50/60 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-cyan-900">
                          Selected Truck
                        </p>

                        <p className="mt-1 text-sm font-bold text-cyan-800">
                          {selectedAllocation.truckNumber}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-[10px] text-cyan-700">
                          Allocated Pallets
                        </p>

                        <p className="mt-1 text-lg font-bold text-cyan-900">
                          {selectedAllocation.palletCount}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </section>

              {/* TEMPERATURE INPUT */}

              <section>
                <div className="mb-4 flex items-center gap-2">
                  <Thermometer
                    size={18}
                    className="text-cyan-700"
                  />

                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Temperature Reading
                  </h3>
                </div>

                <label className={labelClass}>
                  Actual Temperature (°C)

                  <input
                    required
                    type="number"
                    step="any"
                    value={temperatureInput}
                    onChange={(event) => {
                      setTemperatureInput(event.target.value);
                      setSubmissionError("");
                      setGeneratedResult(null);
                    }}
                    disabled={!selectedShipment || isSubmitting}
                    placeholder="Enter temperature, e.g. -20"
                    className={fieldClass}
                  />
                </label>

                {/* Temperature Preview */}

                {temperaturePreview && (
                  <div
                    className={`mt-3 rounded-xl border p-4 ${
                      previewCondition === "NORMAL"
                        ? "border-emerald-200 bg-emerald-50"
                        : "border-red-200 bg-red-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-slate-700">
                          Temperature Preview
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {formatTemperature(parsedTemperature!)}
                          {" / "}
                          {formatTemperatureRange(
                            minAllowedCelsius!,
                            maxAllowedCelsius!
                          )}
                        </p>
                      </div>

                      {previewCondition && (
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${getTemperatureConditionStyle(
                            previewCondition
                          )}`}
                        >
                          {getTemperatureConditionLabel(
                            previewCondition
                          )}
                        </span>
                      )}
                    </div>

                    {temperaturePreview.deviation > 0 && (
                      <p className="mt-3 text-xs font-semibold text-red-700">
                        Deviation:{" "}
                        {temperaturePreview.deviation.toFixed(2)}°C
                      </p>
                    )}
                  </div>
                )}
              </section>

              {/* READING SOURCE */}

              <section>
                <div className="mb-4 flex items-center gap-2">
                  <Activity
                    size={18}
                    className="text-cyan-700"
                  />

                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Reading Source
                  </h3>
                </div>

                <label className={labelClass}>
                  Source

                  <select
                    value={source}
                    onChange={(event) => {
                      setSource(
                        event.target.value as TemperatureReadingSource
                      );
                      setSubmissionError("");
                    }}
                    disabled={isSubmitting}
                    className={fieldClass}
                  >
                    <option value="SIMULATED">
                      Simulated
                    </option>

                    <option value="MANUAL">
                      Manual
                    </option>

                    <option value="SENSOR">
                      Physical Sensor
                    </option>
                  </select>
                </label>

                {source === "SENSOR" && (
                  <label className={`${labelClass} mt-4 block`}>
                    Sensor ID

                    <input
                      required
                      minLength={2}
                      maxLength={100}
                      value={sensorId}
                      onChange={(event) =>
                        setSensorId(event.target.value)
                      }
                      disabled={isSubmitting}
                      placeholder="Enter sensor identifier"
                      className={fieldClass}
                    />
                  </label>
                )}

                <p className="mt-2 text-[10px] leading-5 text-slate-400">
                  Simulated and manual readings are supported without
                  a connected physical IoT device. Selecting Physical
                  Sensor records the supplied sensor identifier; it
                  does not connect to a physical sensor.
                </p>
              </section>

              {/* AUTOMATIC PROCESSING INFO */}

              <div className="rounded-xl border border-cyan-100 bg-cyan-50/60 p-4">
                <div className="flex items-center gap-2">
                  <Sparkles
                    size={17}
                    className="text-cyan-700"
                  />

                  <p className="text-xs font-bold text-cyan-900">
                    Automatic Temperature Processing
                  </p>
                </div>

                <p className="mt-2 text-xs leading-5 text-cyan-800">
                  The backend evaluates the reading against the
                  shipment temperature range. If a deviation is
                  detected, it automatically creates a temperature
                  alert and processes an eligible emergency.
                </p>
              </div>
            </form>
          )}
        </div>

        {/* =====================================
            FOOTER
        ===================================== */}

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-5 sm:flex-row sm:justify-end">
          {generatedResult ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                Close
              </button>

              <button
                type="button"
                onClick={handleCreateAnother}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-700 px-6 py-3 text-xs font-bold text-white transition hover:bg-cyan-800"
              >
                <PlusIcon />
                Record Another Reading
              </button>
            </>
          ) : (
            <>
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
                form="temperature-reading-form"
                disabled={
                  isSubmitting ||
                  isLoadingShipments ||
                  isFetchingShipments ||
                  isShipmentError ||
                  !selectedShipment ||
                  !selectedAllocation ||
                  !isValidTemperature ||
                  (source === "SENSOR" && sensorId.trim().length < 2)
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-700 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-cyan-900/10 transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle
                      size={16}
                      className="animate-spin"
                    />
                    Recording...
                  </>
                ) : (
                  <>
                    <Thermometer size={16} />
                    Record Temperature
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// =========================================
// SMALL ICON COMPONENTS
// =========================================

function PlusIcon() {
  return <Sparkles size={15} />;
}
