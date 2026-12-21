
import { useState, type FormEvent } from "react";

import {
  X,
  AlertCircle,
  LoaderCircle,
  Thermometer,
  Truck,
  Package,
  
  CheckCircle2,
  Bell,
  User,
  FileText,
  RefreshCw,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";

import {
  useGetTemperatureAlertByIdQuery,
  useAcknowledgeTemperatureAlertMutation,
  useResolveTemperatureAlertMutation,
} from "../../redux/api/temperatureApi";

 
import {
  formatTemperature,
  formatTemperatureRange,
  formatTemperatureDeviation,
  formatTemperatureDate,
  getTemperatureTruckNumber,
  getTemperatureShipmentNumber,
  getTemperatureAlertStatusLabel,
  getTemperatureAlertStatusStyle,
  getTemperatureConditionLabel,
  getTemperatureConditionStyle,
  getTemperatureApiErrorMessage,
  canAcknowledgeTemperatureAlert,
  canResolveTemperatureAlert,
} from "../../utils/temperature.utils";

// =========================================
// PROPS
// =========================================

interface TemperatureAlertDetailsDrawerProps {
  alertId: string;
  onClose: () => void;
}

type TemperatureAlertAction =
  | "acknowledge"
  | "resolve"
  | null;

// =========================================
// FIELD STYLES
// =========================================

const fieldClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10";

const labelClass =
  "text-xs font-semibold text-slate-700";

// =========================================
// COMPONENT
// =========================================

export default function TemperatureAlertDetailsDrawer({
  alertId,
  onClose,
}: TemperatureAlertDetailsDrawerProps) {
  // =========================================
  // API QUERIES
  // =========================================

  const {
    data: alert,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetTemperatureAlertByIdQuery(alertId);

  // =========================================
  // MUTATIONS
  // =========================================

  const [
    acknowledgeAlert,
    acknowledgeState,
  ] = useAcknowledgeTemperatureAlertMutation();

  const [
    resolveAlert,
    resolveState,
  ] = useResolveTemperatureAlertMutation();

  // =========================================
  // LOCAL STATES
  // =========================================

  const [selectedAction, setSelectedAction] =
    useState<TemperatureAlertAction>(null);

  const [acknowledgedBy, setAcknowledgedBy] =
    useState("");

  const [resolvedBy, setResolvedBy] =
    useState("");

  const [resolutionNotes, setResolutionNotes] =
    useState("");

  const [submissionError, setSubmissionError] =
    useState("");

  const [successMessage, setSuccessMessage] =
    useState("");

  const isActionLoading =
    acknowledgeState.isLoading ||
    resolveState.isLoading;

  // =========================================
  // ACTION SELECTION
  // =========================================

  const handleSelectAction = (
    action: TemperatureAlertAction
  ) => {
    setSelectedAction(action);
    setSubmissionError("");
    setSuccessMessage("");
  };

  // =========================================
  // ACTION SUBMISSION
  // =========================================

  const handleActionSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSubmissionError("");
    setSuccessMessage("");

    if (!alert || !selectedAction) {
      return;
    }

    try {
      // ACKNOWLEDGE
      if (selectedAction === "acknowledge") {
        if (acknowledgedBy.trim().length < 2) {
          setSubmissionError(
            "Dispatcher name must contain at least 2 characters."
          );
          return;
        }

        await acknowledgeAlert({
          id: alertId,
          body: {
            acknowledgedBy: acknowledgedBy.trim(),
          },
        }).unwrap();

        setSuccessMessage(
          "Temperature alert acknowledged successfully."
        );

        setAcknowledgedBy("");
      }

      // RESOLVE
      if (selectedAction === "resolve") {
        if (resolvedBy.trim().length < 2) {
          setSubmissionError(
            "Resolver name must contain at least 2 characters."
          );
          return;
        }

        if (resolutionNotes.trim().length < 5) {
          setSubmissionError(
            "Resolution notes must contain at least 5 characters."
          );
          return;
        }

        await resolveAlert({
          id: alertId,
          body: {
            resolvedBy: resolvedBy.trim(),
            resolutionNotes: resolutionNotes.trim(),
          },
        }).unwrap();

        setSuccessMessage(
          "Temperature alert resolved successfully."
        );

        setResolvedBy("");
        setResolutionNotes("");
      }

      setSelectedAction(null);

      await refetch();
    } catch (error: unknown) {
      setSubmissionError(
        getTemperatureApiErrorMessage(error)
      );
    }
  };

  // =========================================
  // REFRESH
  // =========================================

  const handleRefresh = () => {
    setSubmissionError("");
    setSuccessMessage("");

    void refetch();
  };

  // =========================================
  // POPULATED REFERENCES
  // =========================================

  const truck =
    alert &&
    typeof alert.truckId !== "string"
      ? alert.truckId
      : null;

  const shipment =
    alert &&
    typeof alert.shipmentId !== "string"
      ? alert.shipmentId
      : null;

  const reading =
    alert &&
    typeof alert.readingId !== "string"
      ? alert.readingId
      : null;

  // =========================================
  // CURRENT TEMPERATURE DISPLAY
  // =========================================

  const currentTemperature = alert
    ? formatTemperature(alert.temperatureCelsius)
    : "N/A";

  const allowedRange = alert
    ? formatTemperatureRange(
        alert.minAllowedCelsius,
        alert.maxAllowedCelsius
      )
    : "N/A";

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="fixed inset-0 z-[90] flex justify-end">

      {/* Backdrop */}

      <button
        type="button"
        aria-label="Close temperature alert details"
        onClick={onClose}
        disabled={isActionLoading}
        className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm"
      />

      {/* Drawer */}

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="temperature-alert-title"
        className="relative flex h-full w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl"
      >

        {/* =====================================
            HEADER
        ===================================== */}

        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <Thermometer size={22} />
            </div>

            <div>
              <h2
                id="temperature-alert-title"
                className="text-lg font-bold text-slate-900"
              >
                Temperature Alert Details
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Review temperature deviations and manage alert status.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isActionLoading}
            aria-label="Close"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* =====================================
            CONTENT
        ===================================== */}

        <div className="custom-scrollbar flex-1 overflow-y-auto px-5 py-6 sm:px-7">

          {/* Loading */}

          {isLoading && (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3">
              <LoaderCircle
                size={32}
                className="animate-spin text-cyan-600"
              />

              <p className="text-sm text-slate-500">
                Loading temperature alert...
              </p>
            </div>
          )}

          {/* Error */}

          {isError && !isLoading && (
            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <AlertCircle
                size={36}
                className="text-red-500"
              />

              <h3 className="mt-3 font-semibold text-slate-900">
                Failed to load temperature alert
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {getTemperatureApiErrorMessage(error)}
              </p>

              <button
                type="button"
                onClick={handleRefresh}
                className="mt-4 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white"
              >
                Retry
              </button>
            </div>
          )}

          {/* Alert Details */}

          {!isLoading && !isError && alert && (
            <div className="space-y-6">

              {/* Feedback */}

              {submissionError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
                >
                  <AlertCircle
                    size={16}
                    className="mt-0.5 shrink-0"
                  />

                  <span>{submissionError}</span>
                </div>
              )}

              {successMessage && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-700"
                >
                  <CheckCircle2
                    size={16}
                    className="mt-0.5 shrink-0"
                  />

                  <span>{successMessage}</span>
                </div>
              )}

              {/* =====================================
                  ALERT OVERVIEW
              ===================================== */}

              <section className="rounded-2xl border border-slate-200 p-5">

                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Alert ID
                    </p>

                    <p className="mt-1 break-all font-mono text-sm font-semibold text-slate-900">
                      {alert._id}
                    </p>
                  </div>

                  <span
                    className={`inline-flex shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${getTemperatureAlertStatusStyle(
                      alert.status
                    )}`}
                  >
                    {getTemperatureAlertStatusLabel(
                      alert.status
                    )}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4">

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      Temperature Condition
                    </p>

                    <span
                      className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getTemperatureConditionStyle(
                        alert.condition
                      )}`}
                    >
                      {getTemperatureConditionLabel(
                        alert.condition
                      )}
                    </span>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      Triggered At
                    </p>

                    <p className="mt-2 text-xs font-semibold text-slate-700">
                      {formatTemperatureDate(
                        alert.triggeredAt
                      )}
                    </p>
                  </div>

                </div>

              </section>

              {/* =====================================
                  TEMPERATURE METRICS
              ===================================== */}

              <section>

                <div className="mb-3 flex items-center gap-2">
                  <Thermometer
                    size={18}
                    className="text-cyan-700"
                  />

                  <h3 className="text-sm font-bold text-slate-900">
                    Temperature Information
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

                  <div className="rounded-xl border border-red-100 bg-red-50/50 p-4">
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Actual Temperature
                    </p>

                    <p className="mt-2 text-2xl font-bold text-red-600">
                      {currentTemperature}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Allowed Range
                    </p>

                    <p className="mt-2 text-sm font-bold text-slate-900">
                      {allowedRange}
                    </p>
                  </div>

                  <div className="col-span-2 rounded-xl border border-amber-100 bg-amber-50/50 p-4 sm:col-span-1">
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Temperature Deviation
                    </p>

                    <p className="mt-2 text-2xl font-bold text-amber-700">
                      {formatTemperatureDeviation(
                        alert.deviationCelsius
                      )}
                    </p>
                  </div>

                </div>

                {/* Alert message */}

                <div className="mt-3 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">

                  <AlertTriangle
                    size={19}
                    className="mt-0.5 shrink-0 text-red-600"
                  />

                  <div>
                    <p className="text-xs font-bold text-red-900">
                      Temperature Deviation Detected
                    </p>

                    <p className="mt-2 text-xs leading-5 text-red-800">
                      {alert.message}
                    </p>
                  </div>

                </div>

              </section>

              {/* =====================================
                  TRUCK AND SHIPMENT
              ===================================== */}

              <section className="grid gap-4 sm:grid-cols-2">

                {/* Truck */}

                <div className="rounded-2xl border border-slate-200 p-5">

                  <div className="mb-3 flex items-center gap-2">
                    <Truck
                      size={17}
                      className="text-cyan-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Truck Information
                    </h3>
                  </div>

                  <p className="text-sm font-semibold text-slate-900">
                    {getTemperatureTruckNumber(
                      alert.truckId
                    )}
                  </p>

                  {truck && (
                    <>
                      <p className="mt-2 text-xs text-slate-500">
                        Status: {truck.status.replaceAll("_", " ")}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Current Hub:{" "}
                        {truck.currentLocation?.hubId ?? "N/A"}
                      </p>
                    </>
                  )}

                </div>

                {/* Shipment */}

                <div className="rounded-2xl border border-slate-200 p-5">

                  <div className="mb-3 flex items-center gap-2">
                    <Package
                      size={17}
                      className="text-cyan-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Shipment Information
                    </h3>
                  </div>

                  <p className="text-sm font-semibold text-slate-900">
                    {getTemperatureShipmentNumber(
                      alert.shipmentId
                    )}
                  </p>

                  {shipment && (
                    <>
                      <p className="mt-2 text-xs text-slate-500">
                        {shipment.customerName}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Cargo: {shipment.cargoType}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Status: {shipment.status.replaceAll("_", " ")}
                      </p>
                    </>
                  )}

                </div>

              </section>

              {/* =====================================
                  ORIGINAL READING
              ===================================== */}

              <section className="rounded-2xl border border-slate-200 p-5">

                <div className="mb-4 flex items-center gap-2">
                  <ActivityIcon />

                  <h3 className="text-sm font-bold text-slate-900">
                    Original Temperature Reading
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-4">

                  <div>
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Reading Temperature
                    </p>

                    <p className="mt-1 text-sm font-bold text-slate-900">
                      {reading
                        ? formatTemperature(
                            reading.temperatureCelsius
                          )
                        : currentTemperature}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Reading Condition
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {reading
                        ? getTemperatureConditionLabel(
                            reading.condition
                          )
                        : getTemperatureConditionLabel(
                            alert.condition
                          )}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Reading Source
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {reading?.source ?? "N/A"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Recorded At
                    </p>

                    <p className="mt-1 text-xs font-semibold text-slate-700">
                      {formatTemperatureDate(
                        reading?.recordedAt ?? alert.triggeredAt
                      )}
                    </p>
                  </div>

                </div>

              </section>

              {/* =====================================
                  ACKNOWLEDGEMENT HISTORY
              ===================================== */}

              {(alert.acknowledgedAt ||
                alert.acknowledgedBy) && (

                <section className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5">

                  <div className="mb-3 flex items-center gap-2">
                    <ShieldCheck
                      size={18}
                      className="text-amber-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Acknowledgement History
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4">

                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        Acknowledged By
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {alert.acknowledgedBy ?? "N/A"}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        Acknowledged At
                      </p>

                      <p className="mt-1 text-xs font-semibold text-slate-700">
                        {formatTemperatureDate(
                          alert.acknowledgedAt
                        )}
                      </p>
                    </div>

                  </div>

                </section>
              )}

              {/* =====================================
                  RESOLUTION HISTORY
              ===================================== */}

              {(alert.resolvedAt ||
                alert.resolvedBy ||
                alert.resolutionNotes) && (

                <section className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5">

                  <div className="mb-3 flex items-center gap-2">
                    <CheckCircle2
                      size={18}
                      className="text-emerald-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Resolution History
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4">

                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        Resolved By
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {alert.resolvedBy ?? "N/A"}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        Resolved At
                      </p>

                      <p className="mt-1 text-xs font-semibold text-slate-700">
                        {formatTemperatureDate(
                          alert.resolvedAt
                        )}
                      </p>
                    </div>

                  </div>

                  {alert.resolutionNotes && (
                    <div className="mt-4 border-t border-emerald-100 pt-3">
                      <p className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                        <FileText size={14} />
                        Resolution Notes
                      </p>

                      <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-slate-600">
                        {alert.resolutionNotes}
                      </p>
                    </div>
                  )}

                </section>
              )}

              {/* =====================================
                  DISPATCHER ACTIONS
              ===================================== */}

              {(canAcknowledgeTemperatureAlert(
                alert.status
              ) ||
                canResolveTemperatureAlert(
                  alert.status
                )) && (

                <section className="rounded-2xl border border-slate-200 p-5">

                  <div className="mb-4 flex items-center gap-2">
                    <Bell
                      size={18}
                      className="text-cyan-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Dispatcher Actions
                    </h3>
                  </div>

                  {!selectedAction ? (

                    <div className="space-y-3">

                      {canAcknowledgeTemperatureAlert(
                        alert.status
                      ) && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectAction("acknowledge")
                          }
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-3 text-xs font-bold text-white transition hover:bg-amber-700"
                        >
                          <ShieldCheck size={16} />
                          Acknowledge Alert
                        </button>
                      )}

                      {canResolveTemperatureAlert(
                        alert.status
                      ) && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectAction("resolve")
                          }
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-xs font-bold text-white transition hover:bg-emerald-800"
                        >
                          <CheckCircle2 size={16} />
                          Resolve Alert
                        </button>
                      )}

                    </div>

                  ) : (

                    <form
                      onSubmit={handleActionSubmit}
                      className="space-y-4"
                    >

                      {/* Acknowledge Form */}

                      {selectedAction === "acknowledge" && (
                        <>
                          <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
                            <p className="text-xs leading-5 text-amber-800">
                              Confirm that you have reviewed this
                              temperature deviation alert and are
                              taking operational responsibility for it.
                            </p>
                          </div>

                          <label className={labelClass}>
                            Acknowledged By

                            <div className="relative">
                              <User
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                              />

                              <input
                                required
                                minLength={2}
                                maxLength={100}
                                value={acknowledgedBy}
                                onChange={(event) =>
                                  setAcknowledgedBy(
                                    event.target.value
                                  )
                                }
                                disabled={isActionLoading}
                                placeholder="Dispatcher name"
                                className={`${fieldClass} pl-10`}
                              />
                            </div>
                          </label>
                        </>
                      )}

                      {/* Resolve Form */}

                      {selectedAction === "resolve" && (
                        <>
                          <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                            <p className="text-xs leading-5 text-emerald-800">
                              The backend will verify that the latest
                              temperature reading has returned to the
                              shipment's allowed temperature range.
                              An abnormal reading will prevent resolution.
                            </p>
                          </div>

                          <label className={labelClass}>
                            Resolved By

                            <input
                              required
                              minLength={2}
                              maxLength={100}
                              value={resolvedBy}
                              onChange={(event) =>
                                setResolvedBy(event.target.value)
                              }
                              disabled={isActionLoading}
                              placeholder="Dispatcher name"
                              className={fieldClass}
                            />
                          </label>

                          <label className={labelClass}>
                            Resolution Notes

                            <textarea
                              required
                              minLength={5}
                              maxLength={2000}
                              rows={4}
                              value={resolutionNotes}
                              onChange={(event) =>
                                setResolutionNotes(
                                  event.target.value
                                )
                              }
                              disabled={isActionLoading}
                              placeholder="Describe the corrective actions and resolution..."
                              className={`${fieldClass} resize-y`}
                            />
                          </label>
                        </>
                      )}

                      {/* Form Buttons */}

                      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">

                        <button
                          type="button"
                          onClick={() =>
                            handleSelectAction(null)
                          }
                          disabled={isActionLoading}
                          className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                          Cancel
                        </button>

                        <button
                          type="submit"
                          disabled={isActionLoading}
                          className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                            selectedAction === "acknowledge"
                              ? "bg-amber-600 hover:bg-amber-700"
                              : "bg-emerald-700 hover:bg-emerald-800"
                          }`}
                        >
                          {isActionLoading ? (
                            <>
                              <LoaderCircle
                                size={15}
                                className="animate-spin"
                              />
                              Processing...
                            </>
                          ) : selectedAction === "acknowledge" ? (
                            <>
                              <ShieldCheck size={15} />
                              Confirm Acknowledgement
                            </>
                          ) : (
                            <>
                              <CheckCircle2 size={15} />
                              Confirm Resolution
                            </>
                          )}
                        </button>

                      </div>

                    </form>
                  )}

                </section>
              )}

              {/* Completed Alert */}

              {alert.status === "RESOLVED" && (
                <section className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      size={21}
                      className="mt-0.5 shrink-0 text-emerald-700"
                    />

                    <div>
                      <h3 className="text-sm font-bold text-emerald-900">
                        Temperature Alert Resolved
                      </h3>

                      <p className="mt-2 text-xs leading-5 text-emerald-800">
                        This alert has been resolved and its
                        resolution history has been recorded.
                        Any associated Emergency remains a separate
                        operational workflow.
                      </p>
                    </div>
                  </div>
                </section>
              )}

            </div>
          )}
        </div>

        {/* =====================================
            FOOTER
        ===================================== */}

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-100 bg-white px-5 py-4 sm:px-7">

          <span className="text-xs text-slate-400">
            Temperature Monitoring
          </span>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isActionLoading || isLoading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={isLoading ? "animate-spin" : ""}
            />

            Refresh
          </button>

        </div>

      </aside>
    </div>
  );
}

// =========================================
// SMALL ICON COMPONENT
// =========================================

function ActivityIcon() {
  return (
    <ActivityIconSvg />
  );
}

function ActivityIconSvg() {
  return (
    <Thermometer
      size={18}
      className="text-cyan-700"
    />
  );
}
