
import { useState, type FormEvent } from "react";

import {
  X,
  AlertCircle,
  LoaderCircle,
  Truck,
  Package,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Play,
  ClipboardCheck,
  Thermometer,
  Route,
  FileText,
  User,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import {
  useGetRescuePlanByIdQuery,
  useApproveRescuePlanMutation,
  useRejectRescuePlanMutation,
  useExecuteRescuePlanMutation,
} from "../../redux/api/rescueApi";

import {
  rescueStatusLabels,
  rescueStatusStyles,
  formatRescueDate,
  getRescuePlanAge,
  getRescueAllocationPercentage,
  getRescueScoreLabel,
  getRescueScoreStyle,
  getRescueReferenceId,
  getRescueApiErrorMessage,
  getTotalAffectedPallets,
  getTotalAssignedPallets,
  canApproveRescuePlan,
  canRejectRescuePlan,
  canExecuteRescuePlan,
} from "../../utils/rescue.utils";

interface RescuePlanDetailsDrawerProps {
  rescuePlanId: string;
  onClose: () => void;
}

type RescueAction = "approve" | "reject" | "execute" | null;

const fieldClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10";

const labelClass = "text-xs font-semibold text-slate-700";

export default function RescuePlanDetailsDrawer({
  rescuePlanId,
  onClose,
}: RescuePlanDetailsDrawerProps) {
  const {
    data: plan,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetRescuePlanByIdQuery(rescuePlanId);

  const [approveRescuePlan, approveState] =
    useApproveRescuePlanMutation();

  const [rejectRescuePlan, rejectState] =
    useRejectRescuePlanMutation();

  const [executeRescuePlan, executeState] =
    useExecuteRescuePlanMutation();

  const [selectedAction, setSelectedAction] =
    useState<RescueAction>(null);

  const [approvedBy, setApprovedBy] = useState("");
  const [rejectedBy, setRejectedBy] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [executedBy, setExecutedBy] = useState("");

  const [submissionError, setSubmissionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const isActionLoading =
    approveState.isLoading ||
    rejectState.isLoading ||
    executeState.isLoading;

  const handleSelectAction = (action: RescueAction) => {
    setSelectedAction(action);
    setSubmissionError("");
    setSuccessMessage("");
  };

  const handleActionSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSubmissionError("");
    setSuccessMessage("");

    if (!plan || !selectedAction) {
      return;
    }

    try {
      if (selectedAction === "approve") {
        if (approvedBy.trim().length < 2) {
          setSubmissionError(
            "Approver name must contain at least 2 characters."
          );
          return;
        }

        await approveRescuePlan({
          id: rescuePlanId,
          body: {
            approvedBy: approvedBy.trim(),
          },
        }).unwrap();

        setSuccessMessage(
          "Rescue plan approved successfully."
        );
      }

      if (selectedAction === "reject") {
        if (rejectedBy.trim().length < 2) {
          setSubmissionError(
            "Rejector name must contain at least 2 characters."
          );
          return;
        }

        if (rejectionReason.trim().length < 5) {
          setSubmissionError(
            "Rejection reason must contain at least 5 characters."
          );
          return;
        }

        await rejectRescuePlan({
          id: rescuePlanId,
          body: {
            rejectedBy: rejectedBy.trim(),
            rejectionReason: rejectionReason.trim(),
          },
        }).unwrap();

        setSuccessMessage(
          "Rescue plan rejected successfully."
        );
      }

      if (selectedAction === "execute") {
        if (executedBy.trim().length < 2) {
          setSubmissionError(
            "Executor name must contain at least 2 characters."
          );
          return;
        }

        const result = await executeRescuePlan({
          id: rescuePlanId,
          body: {
            executedBy: executedBy.trim(),
          },
        }).unwrap();

        setSuccessMessage(result.message);
      }

      setSelectedAction(null);

      await refetch();
    } catch (error: unknown) {
      setSubmissionError(
        getRescueApiErrorMessage(error)
      );
    }
  };

  const handleRefresh = () => {
    setSubmissionError("");
    setSuccessMessage("");
    refetch();
  };

  const emergency =
    plan &&
    typeof plan.emergencyId !== "string"
      ? plan.emergencyId
      : null;

  const shipment =
    plan &&
    typeof plan.shipmentId !== "string"
      ? plan.shipmentId
      : null;

  const allocationPercentage = plan
    ? getRescueAllocationPercentage(
        plan.allocatedPallets,
        plan.requiredPallets
      )
    : 0;

  const totalAffectedPallets = plan
    ? getTotalAffectedPallets(plan)
    : 0;

  const totalAssignedPallets = plan
    ? getTotalAssignedPallets(plan)
    : 0;

  return (
    <div className="fixed inset-0 z-[90] flex justify-end">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close rescue plan details"
        onClick={onClose}
        disabled={isActionLoading}
        className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm"
      />

      {/* Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="rescue-details-title"
        className="relative flex h-full w-full max-w-3xl flex-col border-l border-slate-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-50 p-3 text-cyan-700">
              <Route size={22} />
            </div>

            <div>
              <h2
                id="rescue-details-title"
                className="text-lg font-bold text-slate-900"
              >
                Rescue Plan Details
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Review assignments and manage rescue operations.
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
                Loading rescue plan...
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
                Failed to load rescue plan
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {getRescueApiErrorMessage(error)}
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

          {/* Plan information */}
          {!isLoading && !isError && plan && (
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

              {/* Plan overview */}
              <section className="rounded-2xl border border-slate-200 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Rescue Plan ID
                    </p>

                    <p className="mt-1 break-all font-mono text-sm font-semibold text-slate-900">
                      {plan._id}
                    </p>
                  </div>

                  <span
                    className={`inline-flex shrink-0 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                      rescueStatusStyles[plan.status]
                    }`}
                  >
                    {rescueStatusLabels[plan.status]}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      Planner Version
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      v{plan.plannerVersion}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      Generated
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {formatRescueDate(plan.generatedAt)}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {getRescuePlanAge(plan.generatedAt)}
                    </p>
                  </div>
                </div>
              </section>

              {/* Allocation summary */}
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <Package
                    size={18}
                    className="text-cyan-700"
                  />

                  <h3 className="text-sm font-bold text-slate-900">
                    Allocation overview
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Required
                    </p>

                    <p className="mt-2 text-2xl font-bold text-slate-900">
                      {plan.requiredPallets}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Allocated
                    </p>

                    <p className="mt-2 text-2xl font-bold text-emerald-700">
                      {plan.allocatedPallets}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Unallocated
                    </p>

                    <p className="mt-2 text-2xl font-bold text-red-600">
                      {plan.unallocatedPallets}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Assignments
                    </p>

                    <p className="mt-2 text-2xl font-bold text-slate-900">
                      {plan.assignments.length}
                    </p>
                  </div>
                </div>

                {/* Allocation progress */}
                <div className="mt-4 rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold text-slate-700">
                      Capacity allocation progress
                    </p>

                    <span className="text-sm font-bold text-slate-900">
                      {allocationPercentage.toFixed(0)}%
                    </span>
                  </div>

                  <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                      style={{
                        width: `${allocationPercentage}%`,
                      }}
                    />
                  </div>

                  <div className="mt-2 flex justify-between text-[10px] text-slate-400">
                    <span>
                      {totalAssignedPallets} assigned pallets
                    </span>

                    <span>
                      {totalAffectedPallets} affected pallets
                    </span>
                  </div>
                </div>
              </section>

              {/* Emergency and shipment */}
              <section className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <ShieldCheck
                      size={17}
                      className="text-red-600"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Emergency
                    </h3>
                  </div>

                  {emergency ? (
                    <>
                      <p className="text-sm font-semibold text-slate-900">
                        {emergency.reason.replaceAll("_", " ")}
                      </p>

                      <p className="mt-2 text-xs text-slate-500">
                        Severity: {emergency.severity}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Status: {emergency.status.replaceAll("_", " ")}
                      </p>

                      <p className="mt-3 break-all text-[10px] text-slate-400">
                        ID: {emergency._id}
                      </p>
                    </>
                  ) : (
                    <p className="break-all text-xs text-slate-500">
                      {getRescueReferenceId(plan.emergencyId)}
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <Package
                      size={17}
                      className="text-cyan-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Shipment
                    </h3>
                  </div>

                  {shipment ? (
                    <>
                      <p className="text-sm font-semibold text-slate-900">
                        {shipment.shipmentNumber}
                      </p>

                      <p className="mt-2 text-xs text-slate-500">
                        {shipment.customerName}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Priority: {shipment.priority}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Status: {shipment.status.replaceAll("_", " ")}
                      </p>
                    </>
                  ) : (
                    <p className="break-all text-xs text-slate-500">
                      {getRescueReferenceId(plan.shipmentId)}
                    </p>
                  )}
                </div>
              </section>

              {/* Affected trucks */}
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <Truck
                    size={18}
                    className="text-red-600"
                  />

                  <h3 className="text-sm font-bold text-slate-900">
                    Affected trucks
                  </h3>
                </div>

                <div className="space-y-3">
                  {plan.affectedTrucks.map((affected, index) => (
                    <div
                      key={`${getRescueReferenceId(
                        affected.truckId
                      )}-${index}`}
                      className="rounded-xl border border-red-100 bg-red-50/30 p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
                            <Truck size={18} />
                          </div>

                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900">
                              {affected.truckNumber}
                            </p>

                            <p className="mt-1 truncate text-[10px] text-slate-400">
                              {getRescueReferenceId(
                                affected.truckId
                              )}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                          {affected.palletCount} pallets
                        </span>
                      </div>
                    </div>
                  ))}

                  {plan.affectedTrucks.length === 0 && (
                    <p className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-500">
                      No affected trucks recorded.
                    </p>
                  )}
                </div>
              </section>

              {/* Replacement assignments */}
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <Route
                    size={18}
                    className="text-cyan-700"
                  />

                  <h3 className="text-sm font-bold text-slate-900">
                    Replacement truck assignments
                  </h3>
                </div>

                {plan.assignments.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center">
                    <Truck
                      size={27}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-2 text-sm font-semibold text-slate-600">
                      No replacement assignments
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      This plan does not contain any truck assignments.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {plan.assignments.map(
                      (assignment, index) => {
                        const truckInfo =
                          typeof assignment.truckId === "string"
                            ? null
                            : assignment.truckId;

                        return (
                          <div
                            key={`${getRescueReferenceId(
                              assignment.truckId
                            )}-${index}`}
                            className="overflow-hidden rounded-2xl border border-slate-200"
                          >
                            <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-4">
                              <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                  <Truck size={19} />
                                </div>

                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-slate-900">
                                    {assignment.truckNumber}
                                  </p>

                                  {truckInfo && (
                                    <p className="mt-1 text-xs text-slate-500">
                                      {truckInfo.status.replaceAll("_", " ")}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div
                                className={`shrink-0 rounded-xl px-3 py-2 text-center ${getRescueScoreStyle(
                                  assignment.score
                                )}`}
                              >
                                <p className="text-lg font-bold">
                                  {assignment.score}
                                </p>

                                <p className="text-[9px] font-semibold">
                                  {getRescueScoreLabel(assignment.score)}
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3">
                              <div>
                                <p className="text-[10px] text-slate-400">
                                  Assigned pallets
                                </p>

                                <p className="mt-1 text-sm font-bold text-slate-900">
                                  {assignment.palletCount}
                                </p>
                              </div>

                              <div>
                                <p className="text-[10px] text-slate-400">
                                  Available capacity
                                </p>

                                <p className="mt-1 text-sm font-bold text-slate-900">
                                  {assignment.compatibility.capacityAvailable}
                                </p>
                              </div>

                              <div className="col-span-2 sm:col-span-1">
                                <p className="text-[10px] text-slate-400">
                                  Current hub
                                </p>

                                <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-slate-900">
                                  <MapPin size={13} className="text-cyan-700" />
                                  {truckInfo?.currentLocation?.hubId ?? "See truck record"}
                                </p>
                              </div>
                            </div>

                            {/* Compatibility */}
                            <div className="space-y-2 border-t border-slate-100 px-4 py-3">
                              <div className="flex items-center gap-2 text-xs">
                                {assignment.compatibility.temperatureCompatible ? (
                                  <CheckCircle2
                                    size={15}
                                    className="text-emerald-600"
                                  />
                                ) : (
                                  <XCircle
                                    size={15}
                                    className="text-red-600"
                                  />
                                )}

                                <Thermometer
                                  size={13}
                                  className="text-slate-400"
                                />

                                <span className="text-slate-600">
                                  Temperature compatible
                                </span>
                              </div>

                              <div className="flex items-center gap-2 text-xs">
                                {assignment.compatibility.routeCompatible ? (
                                  <CheckCircle2
                                    size={15}
                                    className="text-emerald-600"
                                  />
                                ) : (
                                  <XCircle
                                    size={15}
                                    className="text-red-600"
                                  />
                                )}

                                <Route
                                  size={13}
                                  className="text-slate-400"
                                />

                                <span className="text-slate-600">
                                  Route compatible
                                </span>
                              </div>
                            </div>

                            {/* Recommendation reasons */}
                            {assignment.reasons.length > 0 && (
                              <div className="border-t border-slate-100 bg-slate-50 px-4 py-3">
                                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                  Recommendation reasons
                                </p>

                                <ul className="space-y-1.5">
                                  {assignment.reasons.map(
                                    (reason, reasonIndex) => (
                                      <li
                                        key={reasonIndex}
                                        className="flex items-start gap-2 text-xs leading-5 text-slate-600"
                                      >
                                        <CheckCircle2
                                          size={13}
                                          className="mt-1 shrink-0 text-emerald-600"
                                        />

                                        {reason}
                                      </li>
                                    )
                                  )}
                                </ul>
                              </div>
                            )}
                          </div>
                        );
                      }
                    )}
                  </div>
                )}
              </section>

              {/* Approval history */}
              {(plan.approvedAt ||
                plan.rejectedAt ||
                plan.executedAt) && (
                <section className="rounded-2xl border border-slate-200 p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <Clock
                      size={17}
                      className="text-cyan-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Plan activity history
                    </h3>
                  </div>

                  <div className="space-y-4">
                    {plan.approvedAt && (
                      <div className="flex gap-3">
                        <CheckCircle2
                          size={17}
                          className="mt-0.5 shrink-0 text-emerald-600"
                        />

                        <div>
                          <p className="text-xs font-semibold text-slate-900">
                            Approved by {plan.approvedBy}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {formatRescueDate(plan.approvedAt)}
                          </p>
                        </div>
                      </div>
                    )}

                    {plan.rejectedAt && (
                      <div className="flex gap-3">
                        <XCircle
                          size={17}
                          className="mt-0.5 shrink-0 text-red-600"
                        />

                        <div>
                          <p className="text-xs font-semibold text-slate-900">
                            Rejected by {plan.rejectedBy}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {formatRescueDate(plan.rejectedAt)}
                          </p>

                          {plan.rejectionReason && (
                            <p className="mt-2 text-xs leading-5 text-slate-600">
                              {plan.rejectionReason}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {plan.executedAt && (
                      <div className="flex gap-3">
                        <Play
                          size={17}
                          className="mt-0.5 shrink-0 text-violet-600"
                        />

                        <div>
                          <p className="text-xs font-semibold text-slate-900">
                            Rescue plan executed
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {formatRescueDate(plan.executedAt)}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {plan.executionNotes && (
                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <p className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                        <FileText size={14} />
                        Execution notes
                      </p>

                      <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-slate-600">
                        {plan.executionNotes}
                      </p>
                    </div>
                  )}
                </section>
              )}

              {/* Action selection */}
              {(canApproveRescuePlan(plan) ||
                canRejectRescuePlan(plan) ||
                canExecuteRescuePlan(plan)) && (
                <section className="rounded-2xl border border-slate-200 p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <ClipboardCheck
                      size={18}
                      className="text-cyan-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Dispatcher actions
                    </h3>
                  </div>

                  {!selectedAction ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {canApproveRescuePlan(plan) && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectAction("approve")
                          }
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-xs font-bold text-white transition hover:bg-emerald-800"
                        >
                          <CheckCircle2 size={16} />
                          Approve plan
                        </button>
                      )}

                      {canRejectRescuePlan(plan) && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectAction("reject")
                          }
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-xs font-bold text-red-700 transition hover:bg-red-50"
                        >
                          <XCircle size={16} />
                          Reject plan
                        </button>
                      )}

                      {canExecuteRescuePlan(plan) && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectAction("execute")
                          }
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-3 text-xs font-bold text-white transition hover:bg-violet-800 sm:col-span-2"
                        >
                          <Play size={16} />
                          Execute approved plan
                        </button>
                      )}
                    </div>
                  ) : (
                    <form
                      onSubmit={handleActionSubmit}
                      className="space-y-4"
                    >
                      {/* Approve form */}
                      {selectedAction === "approve" && (
                        <>
                          <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                            <p className="text-xs leading-5 text-emerald-800">
                              You are approving a complete rescue allocation.
                              Review the replacement trucks and pallet counts
                              before continuing.
                            </p>
                          </div>

                          <label className={labelClass}>
                            Approved by

                            <div className="relative">
                              <User
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                              />

                              <input
                                required
                                minLength={2}
                                maxLength={100}
                                value={approvedBy}
                                onChange={(event) =>
                                  setApprovedBy(event.target.value)
                                }
                                disabled={isActionLoading}
                                placeholder="Dispatcher name"
                                className={`${fieldClass} pl-10`}
                              />
                            </div>
                          </label>
                        </>
                      )}

                      {/* Reject form */}
                      {selectedAction === "reject" && (
                        <>
                          <div className="rounded-xl border border-red-100 bg-red-50 p-3">
                            <p className="text-xs leading-5 text-red-800">
                              This will permanently mark this proposed plan
                              as rejected. A rejected plan cannot be approved
                              or executed later.
                            </p>
                          </div>

                          <label className={labelClass}>
                            Rejected by

                            <input
                              required
                              minLength={2}
                              maxLength={100}
                              value={rejectedBy}
                              onChange={(event) =>
                                setRejectedBy(event.target.value)
                              }
                              disabled={isActionLoading}
                              placeholder="Dispatcher name"
                              className={fieldClass}
                            />
                          </label>

                          <label className={labelClass}>
                            Rejection reason

                            <textarea
                              required
                              minLength={5}
                              maxLength={2000}
                              rows={3}
                              value={rejectionReason}
                              onChange={(event) =>
                                setRejectionReason(event.target.value)
                              }
                              disabled={isActionLoading}
                              placeholder="Explain why this plan is being rejected..."
                              className={`${fieldClass} resize-y`}
                            />
                          </label>
                        </>
                      )}

                      {/* Execute form */}
                      {selectedAction === "execute" && (
                        <>
                          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                            <p className="text-xs leading-5 text-amber-800">
                              Executing the plan changes the shipment's
                              database allocations and reserves replacement
                              truck capacity atomically. The shipment remains
                              DISRUPTED until physical cargo transfer is
                              separately confirmed.
                            </p>
                          </div>

                          <label className={labelClass}>
                            Executed by

                            <input
                              required
                              minLength={2}
                              maxLength={100}
                              value={executedBy}
                              onChange={(event) =>
                                setExecutedBy(event.target.value)
                              }
                              disabled={isActionLoading}
                              placeholder="Dispatcher name"
                              className={fieldClass}
                            />
                          </label>
                        </>
                      )}

                      {/* Form buttons */}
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
                            selectedAction === "approve"
                              ? "bg-emerald-700 hover:bg-emerald-800"
                              : selectedAction === "reject"
                                ? "bg-red-600 hover:bg-red-700"
                                : "bg-violet-700 hover:bg-violet-800"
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
                          ) : (
                            <>
                              {selectedAction === "approve" && (
                                <>
                                  <CheckCircle2 size={15} />
                                  Confirm approval
                                </>
                              )}

                              {selectedAction === "reject" && (
                                <>
                                  <XCircle size={15} />
                                  Confirm rejection
                                </>
                              )}

                              {selectedAction === "execute" && (
                                <>
                                  <Play size={15} />
                                  Execute plan
                                </>
                              )}
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  )}
                </section>
              )}

              {/* Workflow information */}
              {plan.status === "EXECUTED" && (
                <section className="rounded-2xl border border-violet-200 bg-violet-50/50 p-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      size={20}
                      className="mt-0.5 shrink-0 text-violet-700"
                    />

                    <div>
                      <h3 className="text-sm font-bold text-violet-900">
                        Database reassignment executed
                      </h3>

                      <p className="mt-2 text-xs leading-5 text-violet-800">
                        Replacement allocations have been recorded. This
                        does not confirm that physical cargo transfer has
                        occurred. The Emergency Management page must be
                        used to confirm the actual physical transfer.
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* Created and updated */}
              <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Created
                    </p>

                    <p className="mt-1 text-xs font-medium text-slate-700">
                      {formatRescueDate(plan.createdAt)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Last updated
                    </p>

                    <p className="mt-1 text-xs font-medium text-slate-700">
                      {formatRescueDate(plan.updatedAt)}
                    </p>
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-100 bg-white px-5 py-4 sm:px-7">
          <span className="text-xs text-slate-400">
            Rescue Operations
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
            <ArrowRight size={14} />
          </button>
        </div>
      </aside>
    </div>
  );
}
