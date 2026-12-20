
import { useEffect, useState, type FormEvent } from "react";

import {
  X,
  AlertCircle,
  LoaderCircle,
  Truck,
  Package,
  MapPin,
  Clock,
  ShieldAlert,
  ClipboardCheck,
  Save,
  CheckCircle2,
  FileText,
  ArrowRight,
  
} from "lucide-react";

import {
  useGetEmergencyByIdQuery,
  useUpdateEmergencyMutation,
  useConfirmPhysicalTransferMutation,
} from "../../redux/api/emergencyApi";

import {
  emergencyReasonLabels,
  emergencySeverityLabels,
  emergencySeverityStyles,
  emergencyStatusLabels,
  emergencyStatusStyles,
  formatEmergencyDate,
  getEmergencyAge,
  getEmergencyApiErrorMessage,
  getEmergencyTruckId,
} from "../../utils/emergency.utils";

import type {
  EmergencySeverity,
  EmergencyStatus,
  UpdateEmergencyRequest,
  ConfirmPhysicalTransferRequest,
} from "../../redux/types/emergency.types";

interface EmergencyDetailsDrawerProps {
  emergencyId: string;
  onClose: () => void;
}

const fieldClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10";

const labelClass = "text-xs font-semibold text-slate-700";

const severityOptions: EmergencySeverity[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
];

// RESOLVED is deliberately excluded.
// It can only be reached through physical transfer confirmation.
const editableStatusOptions: EmergencyStatus[] = [
  "REPORTED",
  "INVESTIGATING",
  "ACTION_REQUIRED",
  "CANCELLED",
];

export default function EmergencyDetailsDrawer({
  emergencyId,
  onClose,
}: EmergencyDetailsDrawerProps) {
  const {
    data: emergency,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetEmergencyByIdQuery(emergencyId);

  const [updateEmergency, updateState] =
    useUpdateEmergencyMutation();

  const [
    confirmPhysicalTransfer,
    transferState,
  ] = useConfirmPhysicalTransferMutation();

  const [severity, setSeverity] =
    useState<EmergencySeverity>("HIGH");

  const [status, setStatus] =
    useState<EmergencyStatus>("INVESTIGATING");

  const [description, setDescription] = useState("");
  const [resolutionNotes, setResolutionNotes] = useState("");

  const [confirmedBy, setConfirmedBy] = useState("");
  const [transferReference, setTransferReference] = useState("");
  const [transferNotes, setTransferNotes] = useState("");

  const [validationError, setValidationError] = useState("");
  const [submissionError, setSubmissionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const isLoadingAction =
    updateState.isLoading || transferState.isLoading;

  // Initialize editable fields after emergency data loads.
  useEffect(() => {
    if (emergency) {
      setSeverity(emergency.severity);
      setStatus(emergency.status);
      setDescription(emergency.description);
      setResolutionNotes(emergency.resolutionNotes ?? "");
    }
  }, [emergency]);

  // Update emergency
  const handleUpdate = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setValidationError("");
    setSubmissionError("");
    setSuccessMessage("");

    if (!description.trim() || description.trim().length < 10) {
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

    if (
      resolutionNotes.trim() !== "" &&
      resolutionNotes.trim().length < 5
    ) {
      setValidationError(
        "Resolution notes must contain at least 5 characters."
      );
      return;
    }

    const payload: UpdateEmergencyRequest = {
      severity,
      status,
      description: description.trim(),
      ...(resolutionNotes.trim()
        ? { resolutionNotes: resolutionNotes.trim() }
        : {}),
    };

    try {
      await updateEmergency({
        id: emergencyId,
        body: payload,
      }).unwrap();

      setSuccessMessage("Emergency updated successfully.");

      await refetch();
    } catch (error: unknown) {
      setSubmissionError(
        getEmergencyApiErrorMessage(error)
      );
    }
  };

  // Physical transfer confirmation
  const handleTransferConfirmation = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setValidationError("");
    setSubmissionError("");
    setSuccessMessage("");

    if (confirmedBy.trim().length < 2) {
      setValidationError(
        "Confirmed by must contain at least 2 characters."
      );
      return;
    }

    if (transferReference.trim().length < 3) {
      setValidationError(
        "Transfer reference must contain at least 3 characters."
      );
      return;
    }

    if (transferNotes.trim().length < 5) {
      setValidationError(
        "Transfer notes must contain at least 5 characters."
      );
      return;
    }

    const payload: ConfirmPhysicalTransferRequest = {
      confirmedBy: confirmedBy.trim(),
      transferReference: transferReference.trim(),
      notes: transferNotes.trim(),
    };

    try {
      const result = await confirmPhysicalTransfer({
        id: emergencyId,
        body: payload,
      }).unwrap();

      setSuccessMessage(result.message);

      await refetch();
    } catch (error: unknown) {
      setSubmissionError(
        getEmergencyApiErrorMessage(error)
      );
    }
  };

  const displayedError =
    validationError || submissionError;

  const shipment =
    emergency &&
    typeof emergency.shipmentId !== "string"
      ? emergency.shipmentId
      : null;

  const totalAffectedPallets =
    emergency?.affectedTrucks.reduce(
      (total, truck) => total + truck.palletCount,
      0
    ) ?? 0;

  return (
    <div className="fixed inset-0 z-[90] flex justify-end">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close emergency details"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm"
      />

      {/* Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="emergency-details-title"
        className="relative flex h-full w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <ShieldAlert size={22} />
            </div>

            <div>
              <h2
                id="emergency-details-title"
                className="text-lg font-bold text-slate-900"
              >
                Emergency Details
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Incident investigation and resolution.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="custom-scrollbar flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {/* Loading */}
          {isLoading && (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3">
              <LoaderCircle
                size={32}
                className="animate-spin text-cyan-600"
              />

              <p className="text-sm text-slate-500">
                Loading emergency details...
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
                Failed to load emergency
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {getEmergencyApiErrorMessage(error)}
              </p>

              <button
                type="button"
                onClick={() => refetch()}
                className="mt-4 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white"
              >
                Retry
              </button>
            </div>
          )}

          {/* Emergency information */}
          {!isLoading && !isError && emergency && (
            <div className="space-y-6">
              {/* Success and error feedback */}
              {displayedError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
                >
                  <AlertCircle
                    size={16}
                    className="mt-0.5 shrink-0"
                  />
                  <span>{displayedError}</span>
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

              {/* Emergency overview */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Emergency ID
                    </p>

                    <p className="mt-1 break-all font-mono text-sm font-semibold text-slate-900">
                      {emergency._id}
                    </p>
                  </div>

                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                      emergencySeverityStyles[emergency.severity]
                    }`}
                  >
                    {emergencySeverityLabels[emergency.severity]}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                      emergencyStatusStyles[emergency.status]
                    }`}
                  >
                    {emergencyStatusLabels[emergency.status]}
                  </span>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                    {emergencyReasonLabels[emergency.reason]}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      Reported
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {formatEmergencyDate(emergency.createdAt)}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {getEmergencyAge(emergency.createdAt)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      Reported by
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {emergency.reportedBy}
                    </p>
                  </div>
                </div>
              </section>

              {/* Summary metrics */}
              <section className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-slate-500">
                    <Truck size={16} />
                    <span className="text-xs font-medium">
                      Affected trucks
                    </span>
                  </div>

                  <p className="mt-2 text-2xl font-bold text-slate-900">
                    {emergency.affectedTrucks.length}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-slate-500">
                    <Package size={16} />
                    <span className="text-xs font-medium">
                      Affected pallets
                    </span>
                  </div>

                  <p className="mt-2 text-2xl font-bold text-slate-900">
                    {totalAffectedPallets}
                  </p>
                </div>
              </section>

              {/* Shipment information */}
              <section className="rounded-2xl border border-slate-200 p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Package
                    size={18}
                    className="text-cyan-700"
                  />

                  <h3 className="text-sm font-bold text-slate-900">
                    Shipment information
                  </h3>
                </div>

                {shipment ? (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-slate-400">
                          Shipment number
                        </p>

                        <p className="mt-1 font-semibold text-slate-900">
                          {shipment.shipmentNumber}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">
                          Customer
                        </p>

                        <p className="mt-1 font-semibold text-slate-900">
                          {shipment.customerName}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">
                          Shipment status
                        </p>

                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {shipment.status.replaceAll("_", " ")}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">
                          Shipment priority
                        </p>

                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {shipment.priority}
                        </p>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-slate-500">
                    Shipment ID:{" "}
                    {typeof emergency.shipmentId === "string"
                      ? emergency.shipmentId
                      : emergency.shipmentId._id}
                  </p>
                )}
              </section>

              {/* Affected trucks */}
              <section>
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Truck
                      size={18}
                      className="text-cyan-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Affected trucks
                    </h3>
                  </div>

                  <span className="text-xs text-slate-400">
                    {emergency.affectedTrucks.length} trucks
                  </span>
                </div>

                <div className="space-y-3">
                  {emergency.affectedTrucks.map(
                    (affectedTruck, index) => {
                      const truckInfo =
                        typeof affectedTruck.truckId === "string"
                          ? null
                          : affectedTruck.truckId;

                      const truckId = getEmergencyTruckId(
                        affectedTruck.truckId
                      );

                      return (
                        <div
                          key={`${truckId}-${index}`}
                          className="rounded-xl border border-slate-200 p-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700">
                                <Truck size={19} />
                              </div>

                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-900">
                                  {affectedTruck.truckNumber}
                                </p>

                                <p className="mt-1 break-all text-[10px] text-slate-400">
                                  {truckId}
                                </p>
                              </div>
                            </div>

                            <span className="shrink-0 rounded-lg bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700">
                              {affectedTruck.palletCount} pallets
                            </span>
                          </div>

                          {truckInfo && (
                            <div className="mt-3 flex flex-wrap gap-4 border-t border-slate-100 pt-3">
                              <span className="flex items-center gap-1.5 text-xs text-slate-500">
                                <MapPin size={13} />
                                {truckInfo.currentLocation?.hubId ?? "N/A"}
                              </span>

                              <span className="text-xs font-medium text-slate-500">
                                {truckInfo.status.replaceAll("_", " ")}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    }
                  )}
                </div>
              </section>

              {/* Description */}
              <section className="rounded-2xl border border-slate-200 p-5">
                <div className="mb-3 flex items-center gap-2">
                  <FileText
                    size={17}
                    className="text-cyan-700"
                  />

                  <h3 className="text-sm font-bold text-slate-900">
                    Incident description
                  </h3>
                </div>

                <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">
                  {emergency.description}
                </p>
              </section>

              {/* Existing resolution */}
              {(emergency.resolvedAt ||
                emergency.resolutionNotes) && (
                <section className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <CheckCircle2
                      size={18}
                      className="text-emerald-700"
                    />

                    <h3 className="text-sm font-bold text-emerald-900">
                      Resolution information
                    </h3>
                  </div>

                  {emergency.resolvedAt && (
                    <p className="text-xs text-emerald-800">
                      Resolved: {formatEmergencyDate(emergency.resolvedAt)}
                    </p>
                  )}

                  {emergency.resolutionNotes && (
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                      {emergency.resolutionNotes}
                    </p>
                  )}
                </section>
              )}

              {/* Physical transfer history */}
              {emergency.physicalTransferConfirmedAt && (
                <section className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <ClipboardCheck
                      size={18}
                      className="text-emerald-700"
                    />

                    <h3 className="text-sm font-bold text-emerald-900">
                      Physical transfer confirmed
                    </h3>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-slate-500">
                        Confirmed by
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {emergency.physicalTransferConfirmedBy ?? "—"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        Transfer reference
                      </p>

                      <p className="mt-1 break-all text-sm font-semibold text-slate-900">
                        {emergency.physicalTransferReference ?? "—"}
                      </p>
                    </div>

                    <div className="sm:col-span-2">
                      <p className="text-xs text-slate-500">
                        Confirmation date
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {formatEmergencyDate(
                          emergency.physicalTransferConfirmedAt
                        )}
                      </p>
                    </div>
                  </div>

                  {emergency.physicalTransferNotes && (
                    <p className="mt-4 whitespace-pre-wrap border-t border-emerald-100 pt-3 text-sm leading-6 text-slate-600">
                      {emergency.physicalTransferNotes}
                    </p>
                  )}
                </section>
              )}

              {/* Update emergency */}
              {emergency.status !== "RESOLVED" &&
                emergency.status !== "CANCELLED" && (
                  <section className="rounded-2xl border border-slate-200 p-5">
                    <div className="mb-4 flex items-center gap-2">
                      <Save
                        size={18}
                        className="text-cyan-700"
                      />

                      <h3 className="text-sm font-bold text-slate-900">
                        Update emergency
                      </h3>
                    </div>

                    <form
                      onSubmit={handleUpdate}
                      className="space-y-4"
                    >
                      <div className="grid gap-4 sm:grid-cols-2">
                        <label className={labelClass}>
                          Severity

                          <select
                            value={severity}
                            onChange={(event) =>
                              setSeverity(
                                event.target.value as EmergencySeverity
                              )
                            }
                            disabled={isLoadingAction}
                            className={fieldClass}
                          >
                            {severityOptions.map((option) => (
                              <option
                                key={option}
                                value={option}
                              >
                                {emergencySeverityLabels[option]}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className={labelClass}>
                          Status

                          <select
                            value={status}
                            onChange={(event) =>
                              setStatus(
                                event.target.value as EmergencyStatus
                              )
                            }
                            disabled={isLoadingAction}
                            className={fieldClass}
                          >
                            {editableStatusOptions.map((option) => (
                              <option
                                key={option}
                                value={option}
                              >
                                {emergencyStatusLabels[option]}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>

                      <label className={labelClass}>
                        Description

                        <textarea
                          rows={3}
                          minLength={10}
                          maxLength={2000}
                          required
                          value={description}
                          onChange={(event) =>
                            setDescription(event.target.value)
                          }
                          disabled={isLoadingAction}
                          className={`${fieldClass} resize-y`}
                        />
                      </label>

                      <label className={labelClass}>
                        Resolution notes (optional)

                        <textarea
                          rows={2}
                          maxLength={2000}
                          value={resolutionNotes}
                          onChange={(event) =>
                            setResolutionNotes(event.target.value)
                          }
                          disabled={isLoadingAction}
                          placeholder="Add investigation or resolution notes..."
                          className={`${fieldClass} resize-y`}
                        />
                      </label>

                      <button
                        type="submit"
                        disabled={isLoadingAction}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {updateState.isLoading ? (
                          <>
                            <LoaderCircle
                              size={16}
                              className="animate-spin"
                            />
                            Updating...
                          </>
                        ) : (
                          <>
                            <Save size={16} />
                            Save changes
                          </>
                        )}
                      </button>
                    </form>

                    <p className="mt-3 text-[11px] leading-5 text-slate-400">
                      An emergency cannot be marked as resolved here.
                      Physical transfer confirmation is required.
                    </p>
                  </section>
                )}

              {/* Physical transfer confirmation */}
              {emergency.status === "ACTION_REQUIRED" &&
                !emergency.physicalTransferConfirmedAt && (
                  <section className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5">
                    <div className="mb-3 flex items-center gap-2">
                      <ClipboardCheck
                        size={19}
                        className="text-amber-700"
                      />

                      <h3 className="text-sm font-bold text-amber-900">
                        Confirm physical cargo transfer
                      </h3>
                    </div>

                    <p className="mb-4 text-xs leading-5 text-amber-800">
                      Before confirming, make sure the Rescue Plan has
                      been executed and the physical cargo transfer
                      has actually been completed.
                    </p>

                    <form
                      onSubmit={handleTransferConfirmation}
                      className="space-y-4"
                    >
                      <label className={labelClass}>
                        Confirmed by

                        <input
                          required
                          minLength={2}
                          maxLength={100}
                          value={confirmedBy}
                          onChange={(event) =>
                            setConfirmedBy(event.target.value)
                          }
                          disabled={isLoadingAction}
                          placeholder="Dispatcher name"
                          className={fieldClass}
                        />
                      </label>

                      <label className={labelClass}>
                        Transfer reference

                        <input
                          required
                          minLength={3}
                          maxLength={150}
                          value={transferReference}
                          onChange={(event) =>
                            setTransferReference(event.target.value)
                          }
                          disabled={isLoadingAction}
                          placeholder="TRANSFER-SHP-001"
                          className={fieldClass}
                        />
                      </label>

                      <label className={labelClass}>
                        Transfer notes

                        <textarea
                          required
                          minLength={5}
                          maxLength={2000}
                          rows={3}
                          value={transferNotes}
                          onChange={(event) =>
                            setTransferNotes(event.target.value)
                          }
                          disabled={isLoadingAction}
                          placeholder="Record the physical transfer confirmation details..."
                          className={`${fieldClass} resize-y`}
                        />
                      </label>

                      <button
                        type="submit"
                        disabled={isLoadingAction}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-xs font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {transferState.isLoading ? (
                          <>
                            <LoaderCircle
                              size={16}
                              className="animate-spin"
                            />
                            Confirming...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 size={16} />
                            Confirm physical transfer
                          </>
                        )}
                      </button>
                    </form>
                  </section>
                )}

              {/* Timeline footer */}
              <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-slate-500">
                  <Clock size={16} />

                  <h3 className="text-xs font-bold text-slate-700">
                    Last updated
                  </h3>
                </div>

                <p className="mt-2 text-sm font-medium text-slate-800">
                  {formatEmergencyDate(emergency.updatedAt)}
                </p>
              </section>
            </div>
          )}
        </div>

        {/* Bottom footer */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-100 bg-white px-5 py-4 sm:px-7">
          <span className="text-xs text-slate-400">
            Emergency Operations
          </span>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Close
            <ArrowRight size={14} />
          </button>
        </div>
      </aside>
    </div>
  );
}
