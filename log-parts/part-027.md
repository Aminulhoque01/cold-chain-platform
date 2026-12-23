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
</CodeBlock>

**গুরুত্বপূর্ণ:** Shipment selector-এ এখন প্রথম ১০০টি shipment আসবে। মোট shipment ১০০টির বেশি হলে বাকি shipment selector-এ দেখা যাবে না—এটি API-এর maximum limit-এর কারণে। পরে চাইলে searchable, paginated shipment selector যোগ করতে পারব।

এখন `apps/web` থেকে চালাও:

```bash
npm run build
```

আবার error থাকলে সম্পূর্ণ error message পাঠাও।

<!-- Original message ID: 5d53bd10-0966-431e-8881-971203973206 -->

### 76. User prompt / input — 2026-12-21 17:28:20 BDT

done

<!-- Original message ID: 89d19070-0d8c-4a82-a8be-a942d2f34677 -->

### 77. ChatGPT response — 2026-12-21 17:28:27 BDT

চমৎকার! এখন Shipment Management-এর pagination integration সম্পন্ন হওয়ার পথে।

তবে Backend-এর নতুন pagination code Docker container-এ চালানোর জন্য project root থেকে rebuild করো:

```bash
docker compose up -d --build api
```

### Postman testing

প্রথমে এই চারটি request পরীক্ষা করো:

**1. Pagination**
```http
GET http://localhost:5000/api/shipments?page=1&limit=10
```

**2. Search**
```http
GET http://localhost:5000/api/shipments?page=1&limit=10&search=customer
```

**3. Status filter**
```http
GET http://localhost:5000/api/shipments?page=1&limit=10&status=IN_TRANSIT
```

**4. Priority filter**
```http
GET http://localhost:5000/api/shipments?page=1&limit=10&priority=HIGH
```

সব ঠিক থাকলে Frontend-এ Shipment Management খুলে pagination ও filter পরীক্ষা করো।

**এরপর আমাদের পরবর্তী কাজ হবে Dashboard-এর statistics global data অনুযায়ী accurate করা।** বর্তমানে Shipment Page-এর Pending, Active ও Disrupted cards শুধু current page-এর count দেখায়।

<!-- Original message ID: 3201fdbf-e6f3-4283-9c3e-897fc010cf89 -->

### 78. User prompt / input — 2026-12-21 18:39:08 BDT

ok..suru koro

<!-- Original message ID: 2e7a676d-7069-489a-9ea7-7dc31eda2e5a -->

### 79. ChatGPT response — 2026-12-21 18:39:10 BDT

চলো, এবার **Dashboard Global Statistics** নিয়ে কাজ শুরু করি।

আমাদের লক্ষ্য হলো Dashboard-এর statistics যেন শুধু current page-এর data নয়, বরং পুরো database-এর accurate count দেখায়।

### যেসব statistics ঠিক করব

- Total Shipments
- Pending Shipments
- Active Shipments
- Disrupted Shipments
- Total Trucks ও Available Trucks
- Active Emergencies
- Critical Emergencies
- Open Temperature Alerts

এছাড়া Dashboard-এর charts ও recent activities-ও backend data-এর সঙ্গে মিলিয়ে যাচাই করব।

**Step 1:** প্রথমে `apps/web/src/pages/DashboardPage.tsx`-এর সম্পূর্ণ code পাঠাও।

তোমার existing dashboard design বজায় রেখে এক ফাইল করে কাজ করব।

<!-- Original message ID: c15ce750-8fd6-4a8e-8653-d151d46cbd10 -->

### 80. User prompt / input — 2026-12-21 18:40:05 BDT

import type { LucideIcon } from "lucide-react";

import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
  Route,
  ShieldCheck,
  Snowflake,
  Thermometer,
  Truck,
  Workflow,
  Zap,
} from "lucide-react";

import { Link } from "react-router";

interface Metric {
  label: string;
  value: string;
  caption: string;
  icon: LucideIcon;
  iconClass: string;
  iconBg: string;
}

const metrics: Metric[] = [
  {
    label: "Total Shipments",
    value: "—",
    caption: "Waiting for live data",
    icon: Package,
    iconClass: "text-blue-600",
    iconBg: "bg-blue-50",
  },
  {
    label: "Available Trucks",
    value: "—",
    caption: "Waiting for live data",
    icon: Truck,
    iconClass: "text-cyan-700",
    iconBg: "bg-cyan-50",
  },
  {
    label: "Active Emergencies",
    value: "—",
    caption: "Waiting for live data",
    icon: AlertTriangle,
    iconClass: "text-amber-600",
    iconBg: "bg-amber-50",
  },
  {
    label: "Rescue Operations",
    value: "—",
    caption: "Waiting for live data",
    icon: Route,
    iconClass: "text-violet-600",
    iconBg: "bg-violet-50",
  },
];

const quickActions = [
  {
    title: "Shipment Management",
    description: "Create and manage cargo bookings.",
    path: "/shipments",
    icon: Package,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    title: "Truck Management",
    description: "Monitor fleet and pallet capacity.",
    path: "/trucks",
    icon: Truck,
    color: "text-cyan-700",
    bg: "bg-cyan-50",
  },
  {
    title: "Emergency Center",
    description: "Review disruptions and triage.",
    path: "/emergencies",
    icon: AlertTriangle,
    color: "text-amber-600",
    bg: "bg-amber-50",
  },
  {
    title: "Rescue Planner",
    description: "Review and manage rescue plans.",
    path: "/rescue",
    icon: Workflow,
    color: "text-violet-600",
    bg: "bg-violet-50",
  },
];

const workflowSteps = [
  {
    number: "01",
    title: "Booking",
    description: "Shipment request",
    icon: Package,
  },
  {
    number: "02",
    title: "Allocation",
    description: "Compatible truck slots",
    icon: Boxes,
  },
  {
    number: "03",
    title: "Monitoring",
    description: "Temperature & route",
    icon: Thermometer,
  },
  {
    number: "04",
    title: "Rescue",
    description: "Emergency reallocation",
    icon: Route,
  },
];

function MetricCard({ metric }: { metric: Metric }) {
  const Icon = metric.icon;

  return (
    <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_8px_rgba(15,23,42,0.025)] transition duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-200/50">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[12px] font-semibold text-slate-500">
            {metric.label}
          </p>

          <h3 className="mt-4 text-[32px] font-bold tracking-tight text-slate-900">
            {metric.value}
          </h3>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${metric.iconBg} ${metric.iconClass}`}
        >
          <Icon size={21} strokeWidth={1.9} />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
        <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />

        <span className="text-[10px] font-medium text-slate-400">
          {metric.caption}
        </span>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-[1450px] space-y-8">
      {/* Page introduction */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />

            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-700">
              Operations control center
            </p>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[30px]">
            Operations Overview
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Your centralized workspace for cold-chain cargo,
            fleet capacity and emergency response.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 sm:self-auto">
          <Clock3 size={15} className="text-amber-600" />

          <span className="text-[11px] font-semibold text-amber-700">
            Live data connection pending
          </span>
        </div>
      </section>

      {/* Hero */}
      <section className="relative isolate overflow-hidden rounded-[26px] bg-[#101e32] shadow-xl shadow-slate-900/10">
        {/* Decorative background */}
        <div className="pointer-events-none absolute -right-20 -top-36 h-[400px] w-[400px] rounded-full border border-cyan-300/10" />
        <div className="pointer-events-none absolute -right-5 -top-20 h-[310px] w-[310px] rounded-full border border-cyan-300/[0.08]" />
        <div className="pointer-events-none absolute -bottom-48 left-[38%] h-[400px] w-[400px] rounded-full bg-cyan-500/[0.07] blur-3xl" />

        <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:p-10">
          {/* Hero copy */}
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.08] px-3 py-1.5">
              <Snowflake size={14} className="text-cyan-300" />

              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-200">
                Intelligent cold-chain operations
              </span>
            </div>

            <h2 className="mt-6 text-balance text-[30px] font-bold leading-[1.2] tracking-tight text-white sm:text-[38px]">
              Keep cargo moving.
              <span className="block text-cyan-300">
                Keep every pallet protected.
              </span>
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-7 text-slate-300">
              Manage temperature-controlled shipments,
              optimize pallet-level truck capacity and
              coordinate emergency rescue workflows from
              one operational console.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/shipments"
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5 hover:bg-cyan-300"
              >
                Manage shipments
                <ArrowRight size={16} />
              </Link>

              <Link
                to="/emergencies"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                Emergency center
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto w-full max-w-[430px]">
            <div className="absolute inset-5 rounded-full bg-cyan-400/10 blur-3xl" />

            <div className="relative rounded-[24px] border border-white/10 bg-white/[0.06] p-5 shadow-2xl backdrop-blur-xl sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                    Platform workflow
                  </p>

                  <p className="mt-1 text-sm font-semibold text-white">
                    Cargo movement
                  </p>
                </div>

                <div className="rounded-xl border border-cyan-300/20 bg-cyan-300/10 p-2.5 text-cyan-300">
                  <Activity size={19} />
                </div>
              </div>

              <div className="mt-7 grid grid-cols-[1fr_44px_1fr] items-center gap-2">
                <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-3">
                  <MapPin size={19} className="text-cyan-300" />

                  <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Origin
                  </p>

                  <p className="mt-1 text-sm font-semibold text-white">
                    Hub A
                  </p>
                </div>

                <div className="flex justify-center text-cyan-300">
                  <ArrowRight size={22} />
                </div>

                <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-3">
                  <MapPin size={19} className="text-emerald-300" />

                  <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Destination
                  </p>

                  <p className="mt-1 text-sm font-semibold text-white">
                    Hub B
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Truck size={17} className="text-cyan-300" />

                    <span className="text-xs font-semibold text-slate-200">
                      Pallet allocation
                    </span>
                  </div>

                  <Boxes size={16} className="text-slate-500" />
                </div>

                <div className="mt-3 flex items-center gap-2">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <div
                      key={index}
                      className={`h-2.5 flex-1 rounded-full ${
                        index < 5
                          ? "bg-cyan-400"
                          : "bg-slate-700"
                      }`}
                    />
                  ))}
                </div>

                <p className="mt-2 text-[10px] text-slate-400">
                  Illustrative capacity visualization
                </p>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-300/10 bg-emerald-300/[0.06] px-3 py-2.5">
                <ShieldCheck
                  size={16}
                  className="shrink-0 text-emerald-300"
                />

                <p className="text-[10px] font-medium text-emerald-100">
                  Capacity-safe allocation and controlled rescue workflow
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Operational metrics
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Key indicators across your cold-chain operations.
            </p>
          </div>

          <span className="hidden text-[10px] font-medium text-slate-400 sm:block">
            Awaiting backend data
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <MetricCard key={metric.label} metric={metric} />
          ))}
        </div>
      </section>

      {/* Main content grid */}
      <section className="grid gap-5 xl:grid-cols-[1.3fr_0.7fr]">
        {/* Workflow */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Core operational workflow
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                From booking to emergency recovery.
              </p>
            </div>

            <div className="rounded-xl bg-slate-100 p-2 text-slate-600">
              <Workflow size={18} />
            </div>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-5 md:grid-cols-4">
            {workflowSteps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div key={step.number} className="relative">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
                    <Icon size={21} />
                  </div>

                  <p className="mt-4 text-[10px] font-bold tracking-[0.12em] text-cyan-700">
                    STEP {step.number}
                  </p>

                  <h3 className="mt-1 text-sm font-bold text-slate-900">
                    {step.title}
                  </h3>

                  <p className="mt-1 text-[11px] leading-5 text-slate-500">
                    {step.description}
                  </p>

                  {index !== workflowSteps.length - 1 && (
                    <ArrowRight
                      size={15}
                      className="absolute right-1 top-4 hidden text-slate-300 md:block"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Temperature profiles */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Temperature profiles
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Supported cold-chain examples.
              </p>
            </div>

            <div className="rounded-xl bg-cyan-50 p-2 text-cyan-700">
              <Thermometer size={18} />
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <div className="rounded-xl border border-cyan-100 bg-cyan-50/70 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Snowflake size={17} className="text-cyan-700" />

                  <span className="text-xs font-bold text-slate-800">
                    Frozen cargo
                  </span>
                </div>

                <span className="text-sm font-bold text-cyan-800">
                  -20°C
                </span>
              </div>

              <p className="mt-2 text-[10px] text-slate-500">
                Example frozen transport temperature.
              </p>
            </div>

            <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Thermometer size={17} className="text-emerald-700" />

                  <span className="text-xs font-bold text-slate-800">
                    Chilled cargo
                  </span>
                </div>

                <span className="text-sm font-bold text-emerald-800">
                  2–8°C
                </span>
              </div>

              <p className="mt-2 text-[10px] text-slate-500">
                Example chilled transport temperature range.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick access */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">
            Quick access
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Jump directly into an operational workspace.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.path}
                to={action.path}
                className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-cyan-200 hover:shadow-lg hover:shadow-slate-200/50"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${action.bg} ${action.color}`}
                  >
                    <Icon size={21} />
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="text-slate-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-600"
                  />
                </div>

                <h3 className="mt-5 text-sm font-bold text-slate-900">
                  {action.title}
                </h3>

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  {action.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Integration notice */}
      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
            <Zap size={19} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Live dashboard integration
            </h3>

            <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">
              The visual dashboard is ready. Operational metrics,
              shipment activity and fleet statistics will appear
              after connecting the backend endpoints.
            </p>
          </div>
        </div>

        <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg bg-slate-100 px-3 py-2 text-[10px] font-semibold text-slate-600 sm:self-center">
          <CheckCircle2 size={14} />
          UI foundation ready
        </div>
      </section>
    </div>
  );
}

<!-- Original message ID: 9a377e2c-ba24-4316-9039-f20944733b80 -->

### 81. ChatGPT response — 2026-12-21 18:40:12 BDT

তোমার `DashboardPage.tsx` দেখলাম। Design ভালো আছে, কিন্তু এখনো সব statistics static placeholder (`—`) হিসেবে আছে। এবার এগুলো real backend data দিয়ে replace করব।

আমরা সরাসরি paginated Shipment বা Truck API থেকে global count হিসাব করব না। কারণ তাতে শুধু সীমিত সংখ্যক record পাওয়া যাবে, ফলে statistics ভুল হতে পারে।

### Dashboard-এ যেসব live data দেখাব

**Summary cards:** Total Shipments, Pending Shipments, Active Shipments, Available Trucks, Active Emergencies, Critical Emergencies, Rescue Operations এবং Open Temperature Alerts।

**অন্য sections:** Recent Shipments, Recent Emergencies, Temperature Alerts এবং Operational Activity।

### Step 1: Backend যাচাই

প্রথমে বলো, তোমার Backend-এ `dashboard` নামে কোনো module বা summary API আগে থেকেই তৈরি আছে কি?

থাকলে `dashboard.controller.ts`-এর code পাঠাও। না থাকলে আমরা একটি নতুন Dashboard Summary API তৈরি করব, যেটি এক request-এ accurate global statistics return করবে।

<!-- Original message ID: 54c93c15-aa38-408d-9880-3af6dfa4c3fe -->

### 82. User prompt / input — 2026-12-21 18:40:46 BDT

ok new create koro

<!-- Original message ID: 5f1033fe-5592-4c87-b044-74e98b2bd802 -->

### 83. ChatGPT response — 2026-12-21 18:40:51 BDT

ঠিক আছে। এবার নতুন **Dashboard Summary API** তৈরি করব। এর মাধ্যমে পুরো database থেকে accurate statistics আসবে, শুধু pagination-এর বর্তমান page থেকে নয়।

### আমাদের implementation plan

1. Dashboard backend module তৈরি।
2. Shipment, Truck, Emergency, Rescue ও Temperature Alert-এর global statistics।
3. একটি API endpoint: `GET /api/dashboard/summary`
4. RTK Query integration।
5. Dashboard cards ও recent activities-এ live data।
6. Loading, error এবং refresh handling।

### Step 1: Backend Models যাচাই

সঠিক database count এবং status অনুযায়ী statistics তৈরির জন্য এই ৫টি model file পাঠাও:

- `shipment.model.ts`
- `truck.model.ts`
- `emergency.model.ts`
- `rescue-plan.model.ts`
- `temperature-alert.model.ts`

শেষের দুটি ফাইলের নাম তোমার project-এ আলাদা হলে actual নাম পাঠাবে।

এগুলো দেখে তোমার existing schema অনুযায়ী Dashboard API তৈরি করব, যাতে কোনো ভুল status বা database field ব্যবহার না হয়।

<!-- Original message ID: bb45ffe2-6b8f-4dba-bb40-78db22fd9b5e -->

### 84. User prompt / input — 2026-12-21 18:43:01 BDT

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


import mongoose, { Schema, Model } from "mongoose";

import {
  IShipment,
  ShipmentStatus,
  ShipmentPriority,
} from "./shipment.interface";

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

const allocationSchema = new Schema(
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
      uppercase: true,
    },
    palletCount: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { _id: false }
);

const shipmentSchema = new Schema<IShipment>(
  {
    shipmentNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },

    customerName: {
      type: String,
      required: true,
      trim: true,
    },

    cargoType: {
      type: String,
      required: true,
      trim: true,
    },

    palletCount: {
      type: Number,
      required: true,
      min: 1,
    },

    allocatedPallets: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    requiredTemperatureRange: {
      type: temperatureRangeSchema,
      required: true,
    },

    originHubId: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    destinationHubId: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    priority: {
      type: String,
      enum: Object.values(ShipmentPriority),
      default: ShipmentPriority.NORMAL,
    },

    status: {
      type: String,
      enum: Object.values(ShipmentStatus),
      default: ShipmentStatus.PENDING,
    },

    allocations: {
      type: [allocationSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    versionKey: "__v",
  }
);

// Validation
shipmentSchema.pre("validate", function () {
  if (this.allocatedPallets > this.palletCount) {
    this.invalidate(
      "allocatedPallets",
      "Allocated pallets cannot exceed total pallet count"
    );
  }

  if (
    this.requiredTemperatureRange.minCelsius >
    this.requiredTemperatureRange.maxCelsius
  ) {
    this.invalidate(
      "requiredTemperatureRange",
      "Invalid temperature range"
    );
  }

  const totalAllocated = this.allocations.reduce(
    (total, allocation) => total + allocation.palletCount,
    0
  );

  if (totalAllocated !== this.allocatedPallets) {
    this.invalidate(
      "allocations",
      "Allocation total must match allocated pallets"
    );
  }
});

// Indexes
shipmentSchema.index({ status: 1, priority: -1 });
shipmentSchema.index({ originHubId: 1, destinationHubId: 1 });

const Shipment: Model<IShipment> =
  mongoose.models.Shipment ||
  mongoose.model<IShipment>("Shipment", shipmentSchema);

export default Shipment;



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
import { Schema, model } from "mongoose";

import {
  ITemperatureAlert,
  TemperatureAlertStatus,
} from "./temperature-alert.interface";

import { TemperatureCondition } from "./temperature.interface";

const temperatureAlertSchema = new Schema<ITemperatureAlert>(
  {
    readingId: {
      type: Schema.Types.ObjectId,
      ref: "TemperatureReading",
      required: [true, "Temperature reading ID is required"],
      unique: true,
    },

    truckId: {
      type: Schema.Types.ObjectId,
      ref: "Truck",
      required: [true, "Truck ID is required"],
      index: true,
    },

    shipmentId: {
      type: Schema.Types.ObjectId,
      ref: "Shipment",
      required: [true, "Shipment ID is required"],
      index: true,
    },

    condition: {
      type: String,
      enum: [
        TemperatureCondition.BELOW_RANGE,
        TemperatureCondition.ABOVE_RANGE,
      ],
      required: [true, "Temperature deviation condition is required"],
    },

    temperatureCelsius: {
      type: Number,
      required: [true, "Actual temperature is required"],
    },

    minAllowedCelsius: {
      type: Number,
      required: [true, "Minimum allowed temperature is required"],
    },

    maxAllowedCelsius: {
      type: Number,
      required: [true, "Maximum allowed temperature is required"],
    },

    deviationCelsius: {
      type: Number,
      required: [true, "Temperature deviation is required"],
      min: [0.000001, "Deviation must be greater than zero"],
    },

    message: {
      type: String,
      required: [true, "Alert message is required"],
      trim: true,
      maxlength: [500, "Alert message cannot exceed 500 characters"],
    },

    status: {
      type: String,
      enum: Object.values(TemperatureAlertStatus),
      default: TemperatureAlertStatus.OPEN,
      required: true,
      index: true,
    },

    triggeredAt: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },

    acknowledgedBy: {
      type: String,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    acknowledgedAt: {
      type: Date,
    },

    resolvedBy: {
      type: String,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    resolvedAt: {
      type: Date,
    },

    resolutionNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Validate temperature range and deviation consistency
temperatureAlertSchema.pre("validate", function () {
  if (
    this.minAllowedCelsius > this.maxAllowedCelsius
  ) {
    this.invalidate(
      "maxAllowedCelsius",
      "Maximum temperature cannot be lower than minimum temperature"
    );

    return;
  }

  if (this.condition === TemperatureCondition.BELOW_RANGE) {
    if (this.temperatureCelsius >= this.minAllowedCelsius) {
      this.invalidate(
        "temperatureCelsius",
        "Temperature must be below the allowed minimum"
      );

      return;
    }

    const expectedDeviation =
      this.minAllowedCelsius - this.temperatureCelsius;

    if (
      Math.abs(this.deviationCelsius - expectedDeviation) > 0.000001
    ) {
      this.invalidate(
        "deviationCelsius",
        "Deviation does not match the actual temperature difference"
      );
    }
  }

  if (this.condition === TemperatureCondition.ABOVE_RANGE) {
    if (this.temperatureCelsius <= this.maxAllowedCelsius) {
      this.invalidate(
        "temperatureCelsius",
        "Temperature must be above the allowed maximum"
      );

      return;
    }

    const expectedDeviation =
      this.temperatureCelsius - this.maxAllowedCelsius;

    if (
      Math.abs(this.deviationCelsius - expectedDeviation) > 0.000001
    ) {
      this.invalidate(
        "deviationCelsius",
        "Deviation does not match the actual temperature difference"
      );
    }
  }
});

// Query optimization indexes
temperatureAlertSchema.index({
  status: 1,
  triggeredAt: -1,
});

temperatureAlertSchema.index({
  truckId: 1,
  triggeredAt: -1,
});

temperatureAlertSchema.index({
  shipmentId: 1,
  triggeredAt: -1,
});

const TemperatureAlert = model<ITemperatureAlert>(
  "TemperatureAlert",
  temperatureAlertSchema
);

export default TemperatureAlert;

<!-- Original message ID: 0d25eb80-3de8-4b64-9fcf-aac649a04293 -->

### 85. ChatGPT response — 2026-12-21 18:43:27 BDT

তোমার দেওয়া পাঁচটি model দেখে Dashboard API-এর structure ঠিক করা যাচ্ছে। আমরা MongoDB থেকে সরাসরি `countDocuments()` ব্যবহার করব, তাই pagination-এর কারণে global statistics ভুল হবে না।

একটি বাড়তি সুবিধা রাখছি: Dashboard-এ শুধু summary নয়, latest shipments, emergencies, rescue plans, temperature alerts এবং audit activities-ও পাঠানো হবে।

## Step 1: `dashboard.service.ts`

নতুন ফাইল তৈরি করো:

`apps/api/src/modules/dashboard/dashboard.service.ts`

এখানে পাঁচটি model-এর সঙ্গে আগের তৈরি `AuditLog` model ব্যবহার করব।

ফাইলটিতে নিচের সম্পূর্ণ code বসাও।

<CodeBlock language="typescript" editable>
import Shipment from "../shipment/shipment.model";
import Truck from "../truck/truck.model";
import Emergency from "../emergency/emergency.model";
import RescuePlan from "../rescue/rescue-plan.model";
import TemperatureAlert from "../temperature/temperature-alert.model";
import AuditLog from "../audit-log/audit-log.model";

class DashboardService {
  // =========================================
  // GET DASHBOARD SUMMARY
  // =========================================

  async getDashboardSummary() {
    const activeEmergencyFilter = {
      status: {
        $nin: ["RESOLVED", "CANCELLED"],
      },
    };

    // =========================================
    // GLOBAL STATISTICS + RECENT RECORDS
    // =========================================

    const [
      // Shipment counts
      totalShipments,
      pendingShipments,
      bookedShipments,
      inTransitShipments,
      disruptedShipments,
      deliveredShipments,
      cancelledShipments,

      // Truck counts
      totalTrucks,
      availableTrucks,
      inTransitTrucks,
      maintenanceTrucks,
      disabledTrucks,

      // Emergency counts
      totalEmergencies,
      activeEmergencies,
      criticalEmergencies,
      actionRequiredEmergencies,
      reportedEmergencies,
      investigatingEmergencies,

      // Rescue plan statistics
      totalRescuePlans,
      rescuePlanStatusGroups,

      // Temperature alert counts
      totalTemperatureAlerts,
      openTemperatureAlerts,
      acknowledgedTemperatureAlerts,
      resolvedTemperatureAlerts,

      // Recent records
      recentShipments,
      recentEmergencies,
      recentRescuePlans,
      recentTemperatureAlerts,
      recentAuditLogs,
    ] = await Promise.all([
      // =====================================
      // SHIPMENTS
      // =====================================

      Shipment.countDocuments(),

      Shipment.countDocuments({
        status: "PENDING",
      }),

      Shipment.countDocuments({
        status: "BOOKED",
      }),

      Shipment.countDocuments({
        status: "IN_TRANSIT",
      }),

      Shipment.countDocuments({
        status: "DISRUPTED",
      }),

      Shipment.countDocuments({
        status: "DELIVERED",
      }),

      Shipment.countDocuments({
        status: "CANCELLED",
      }),

      // =====================================
      // TRUCKS
      // =====================================

      Truck.countDocuments(),

      Truck.countDocuments({
        status: "AVAILABLE",
        isActive: true,
      }),

      Truck.countDocuments({
        status: "IN_TRANSIT",
      }),

      Truck.countDocuments({
        status: "MAINTENANCE",
      }),

      Truck.countDocuments({
        status: "DISABLED",
      }),

      // =====================================
      // EMERGENCIES
      // =====================================

      Emergency.countDocuments(),

      Emergency.countDocuments(activeEmergencyFilter),

      Emergency.countDocuments({
        ...activeEmergencyFilter,
        severity: "CRITICAL",
      }),

      Emergency.countDocuments({
        status: "ACTION_REQUIRED",
      }),

      Emergency.countDocuments({
        status: "REPORTED",
      }),

      Emergency.countDocuments({
        status: "INVESTIGATING",
      }),

      // =====================================
      // RESCUE PLANS
      // =====================================

      RescuePlan.countDocuments(),

      RescuePlan.aggregate([
        {
          $group: {
            _id: "$status",
            count: {
              $sum: 1,
            },
          },
        },
      ]),

      // =====================================
      // TEMPERATURE ALERTS
      // =====================================

      TemperatureAlert.countDocuments(),

      TemperatureAlert.countDocuments({
        status: "OPEN",
      }),

      TemperatureAlert.countDocuments({
        status: "ACKNOWLEDGED",
      }),

      TemperatureAlert.countDocuments({
        status: "RESOLVED",
      }),

      // =====================================
      // RECENT SHIPMENTS
      // =====================================

      Shipment.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select(
          "shipmentNumber customerName cargoType palletCount allocatedPallets priority status originHubId destinationHubId createdAt"
        )
        .lean(),

      // =====================================
      // RECENT EMERGENCIES
      // =====================================

      Emergency.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select(
          "shipmentId reason severity status description reportedBy affectedTrucks createdAt"
        )
        .populate({
          path: "shipmentId",
          select: "shipmentNumber customerName",
        })
        .lean(),

      // =====================================
      // RECENT RESCUE PLANS
      // =====================================

      RescuePlan.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select(
          "emergencyId shipmentId status requiredPallets allocatedPallets unallocatedPallets assignments plannerVersion generatedAt approvedBy approvedAt executedAt createdAt"
        )
        .populate({
          path: "shipmentId",
          select: "shipmentNumber customerName",
        })
        .populate({
          path: "emergencyId",
          select: "reason severity status",
        })
        .lean(),

      // =====================================
      // RECENT TEMPERATURE ALERTS
      // =====================================

      TemperatureAlert.find()
        .sort({ triggeredAt: -1 })
        .limit(5)
        .select(
          "truckId shipmentId condition temperatureCelsius minAllowedCelsius maxAllowedCelsius deviationCelsius message status triggeredAt"
        )
        .populate({
          path: "shipmentId",
          select: "shipmentNumber customerName",
        })
        .populate({
          path: "truckId",
          select: "truckNumber",
        })
        .lean(),

      // =====================================
      // RECENT AUDIT ACTIVITIES
      // =====================================

      AuditLog.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .select(
          "action resourceType resourceId actor description metadata createdAt"
        )
        .lean(),
    ]);

    // =========================================
    // RESCUE STATUS COUNTS
    // =========================================

    const rescuePlanStatusCounts: Record<string, number> = {};

    for (const group of rescuePlanStatusGroups) {
      rescuePlanStatusCounts[String(group._id)] = group.count;
    }

    const proposedRescuePlans =
      rescuePlanStatusCounts["PROPOSED"] ?? 0;

    const approvedRescuePlans =
      rescuePlanStatusCounts["APPROVED"] ?? 0;

    const executedRescuePlans =
      rescuePlanStatusCounts["EXECUTED"] ?? 0;

    const rejectedRescuePlans =
      rescuePlanStatusCounts["REJECTED"] ?? 0;

    const activeRescuePlans =
      proposedRescuePlans + approvedRescuePlans;

    // =========================================
    // RESPONSE
    // =========================================

    return {
      summary: {
        shipments: {
          total: totalShipments,
          pending: pendingShipments,
          booked: bookedShipments,
          inTransit: inTransitShipments,
          disrupted: disruptedShipments,
          delivered: deliveredShipments,
          cancelled: cancelledShipments,
        },

        trucks: {
          total: totalTrucks,
          available: availableTrucks,
          inTransit: inTransitTrucks,
          maintenance: maintenanceTrucks,
          disabled: disabledTrucks,
        },

        emergencies: {
          total: totalEmergencies,
          active: activeEmergencies,
          critical: criticalEmergencies,
          actionRequired: actionRequiredEmergencies,
          reported: reportedEmergencies,
          investigating: investigatingEmergencies,
        },

        rescuePlans: {
          total: totalRescuePlans,
          active: activeRescuePlans,
          proposed: proposedRescuePlans,
          approved: approvedRescuePlans,
          executed: executedRescuePlans,
          rejected: rejectedRescuePlans,
          byStatus: rescuePlanStatusCounts,
        },

        temperatureAlerts: {
          total: totalTemperatureAlerts,
          open: openTemperatureAlerts,
          acknowledged: acknowledgedTemperatureAlerts,
          resolved: resolvedTemperatureAlerts,
        },
      },

      recent: {
        shipments: recentShipments,
        emergencies: recentEmergencies,
        rescuePlans: recentRescuePlans,
        temperatureAlerts: recentTemperatureAlerts,
        activities: recentAuditLogs,
      },

      generatedAt: new Date(),
    };
  }
}

export default new DashboardService();
</CodeBlock>

### API response structure

এই Service থেকে এমন data পাওয়া যাবে:

```json
{
  "summary": {
    "shipments": {
      "total": 51,
      "pending": 5,
      "booked": 10,
      "inTransit": 15,
      "disrupted": 8,
      "delivered": 10,
      "cancelled": 3
    },
    "trucks": {
      "total": 20,
      "available": 8,
      "inTransit": 7,
      "maintenance": 3,
      "disabled": 2
    },
    "emergencies": {
      "total": 12,
      "active": 5,
      "critical": 2,
      "actionRequired": 3,
      "reported": 1,
      "investigating": 1
    }
  },
  "recent": {
    "shipments": [],
    "emergencies": [],
    "rescuePlans": [],
    "temperatureAlerts": [],
    "activities": []
  },
  "generatedAt": "..."
}
```

উপরের সংখ্যাগুলো শুধু response structure-এর উদাহরণ; বাস্তবে MongoDB-এর count আসবে।

**দুটি বিষয় খেয়াল রাখবে:**

1. Import paths তোমার module folder structure-এর সঙ্গে মিলতে হবে। কোনো `Cannot find module` error হলে actual folder name দেখে ঠিক করব।
2. Rescue Plan-এর status count database থেকে dynamic grouping করে আনা হচ্ছে, তাই সব status-এর count পাওয়া যাবে।

এখন file save করে `done` বলো। পরের ধাপে `dashboard.controller.ts` এবং route তৈরি করব।

<!-- Original message ID: 19764672-a4b8-4a24-84ba-7bb2fd6b3870 -->

### 86. User prompt / input — 2026-12-21 18:44:24 BDT

done

<!-- Original message ID: aa1046f1-e556-4edb-92f1-0a4f5faf65fa -->

### 87. ChatGPT response — 2026-12-21 18:44:27 BDT

চমৎকার। এবার **Step 2: `dashboard.controller.ts`** তৈরি করব।

ফাইল তৈরি করো:

`apps/api/src/modules/dashboard/dashboard.controller.ts`

<CodeBlock language="typescript" editable>
import { Request, Response, NextFunction } from "express";

import DashboardService from "./dashboard.service";

class DashboardController {
  // GET /api/dashboard/summary
  getDashboardSummary = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const summary =
        await DashboardService.getDashboardSummary();

      res.status(200).json({
        success: true,
        message: "Dashboard summary retrieved successfully",
        data: summary,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new DashboardController();
</CodeBlock>

এখন এই controller শুধু Service থেকে global statistics ও recent activities নিয়ে standard API response দেবে।

**ফাইলটি save করে `done` বলো।** এরপর `dashboard.routes.ts` তৈরি করব।

<!-- Original message ID: 502802b4-0900-433a-9cb0-499eda0fd150 -->

### 88. User prompt / input — 2026-12-21 18:45:55 BDT

done

<!-- Original message ID: 83fb1a69-4754-4080-9ffc-af2f50908b8a -->

### 89. ChatGPT response — 2026-12-21 18:45:56 BDT

চমৎকার। এবার **Step 3: `dashboard.routes.ts`** তৈরি করব।

Path:

`apps/api/src/modules/dashboard/dashboard.routes.ts`

সম্পূর্ণ code:

<CodeBlock language="typescript" editable>
import { Router } from "express";

import DashboardController from "./dashboard.controller";

const router = Router();

// GET /api/dashboard/summary
router.get(
  "/summary",
  DashboardController.getDashboardSummary
);

export default router;
</CodeBlock>

এখন আমাদের endpoint:

```http
GET http://localhost:5000/api/dashboard/summary
```

**ফাইলটি save করে `done` বলো।** এরপর তোমার `app.ts`-এ Dashboard route register করব।

<!-- Original message ID: 6c61c193-8469-4529-894c-5036b1254887 -->

### 90. User prompt / input — 2026-12-21 18:47:30 BDT

No overload matches this call.
  Overload 1 of 2, '(filter?: _QueryFilter<{ _id: ObjectId; $assertPopulated: <Paths = {}>(path: string | string[], values?: Partial<Paths> | undefined) => PopulateDocumentResult<ITemperatureAlert, Paths, PopulatedPathsDocumentType<...>, any>; ... 244 more ...; "schema.virtualpath": (name: string) => VirtualType<...> | null; }> | undefined, options?: (CountOptions & ... 2 more ... & Abortable) | ... 1 more ... | undefined): Query<...>', gave the following error.
    Type '"OPEN"' is not assignable to type 'StrictCondition<ApplyBasicQueryCasting<TemperatureAlertStatus>> | undefined'.
  Overload 2 of 2, '(filter?: Query<any, any, {}, unknown, "find", Record<string, never>, unknown> | undefined, options?: (CountOptions & Pick<QueryOptions<ITemperatureAlert>, "timestamps" | ... 1 more ... | "lean"> & { ...; } & Abortable) | null | undefined): Query<...>', gave the following error.
    Object literal may only specify known properties, and 'status' does not exist in type 'Query<any, any, {}, unknown, "find", Record<string, never>, unknown>'.ts(2769)
Error: No overload matches this call.
  Overload 1 of 2, '(filter?: _QueryFilter<{ _id: ObjectId; $assertPopulated: <Paths = {}>(path: string | string[], values?: Partial<Paths> | undefined) => PopulateDocumentResult<ITemperatureAlert, Paths, PopulatedPathsDocumentType<...>, any>; ... 244 more ...; "schema.virtualpath": (name: string) => VirtualType<...> | null; }> | undefined, options?: (CountOptions & ... 2 more ... & Abortable) | ... 1 more ... | undefined): Query<...>', gave the following error.
    Type '"ACKNOWLEDGED"' is not assignable to type 'StrictCondition<ApplyBasicQueryCasting<TemperatureAlertStatus>> | undefined'.
  Overload 2 of 2, '(filter?: Query<any, any, {}, unknown, "find", Record<string, never>, unknown> | undefined, options?: (CountOptions & Pick<QueryOptions<ITemperatureAlert>, "timestamps" | ... 1 more ... | "lean"> & { ...; } & Abortable) | null | undefined): Query<...>', gave the following error.
    Object literal may only specify known properties, and 'status' does not exist in type 'Query<any, any, {}, unknown, "find", Record<string, never>, unknown>'.
dashboard.service er status gulate error dhorche kan?

<!-- Original message ID: cc754242-2a7d-4543-b74e-54487c26e121 -->

### 91. ChatGPT response — 2026-12-21 18:47:35 BDT

এই error-এর কারণ হলো Backend-এর `TemperatureAlertStatus` একটি TypeScript enum। তাই সরাসরি `"OPEN"` string পাঠালে TypeScript সেটিকে enum value হিসেবে গ্রহণ করছে না।

তোমার `temperature-alert.interface.ts`-এ সম্ভবত enum-টি এভাবে আছে:

```ts
export enum TemperatureAlertStatus {
  OPEN = "OPEN",
  ACKNOWLEDGED = "ACKNOWLEDGED",
  RESOLVED = "RESOLVED",
}
```

### সমাধান: `dashboard.service.ts`

**১. Import section-এ যোগ করো:**

```ts
import { TemperatureAlertStatus } from "../temperature/temperature-alert.interface";
```

**২. Temperature Alert-এর এই তিনটি query পরিবর্তন করো:**

আগের code:

```ts
TemperatureAlert.countDocuments({
  status: "OPEN",
}),

TemperatureAlert.countDocuments({
  status: "ACKNOWLEDGED",
}),

TemperatureAlert.countDocuments({
  status: "RESOLVED",
}),
```

নতুন code:

```ts
TemperatureAlert.countDocuments({
  status: TemperatureAlertStatus.OPEN,
}),

TemperatureAlert.countDocuments({
  status: TemperatureAlertStatus.ACKNOWLEDGED,
}),

TemperatureAlert.countDocuments({
  status: TemperatureAlertStatus.RESOLVED,
}),
```

এতে enum-এর actual value ব্যবহার হবে এবং TypeScript error সমাধান হওয়ার কথা।

তারপর `apps/api` থেকে চালাও:

```bash
npm run build
```

অন্য কোনো error থাকলে পাঠাও।

<!-- Original message ID: eaab78b2-099a-4faa-9bae-61bad72a237d -->

### 92. User prompt / input — 2026-12-21 18:54:27 BDT

npm run build

> @cold-chain/api@1.0.0 build
> tsc


ma@DESKTOP-UUQG636 MINGW64 /d/cold-chain-platform/apps/api (main)
$ npm run build

> @cold-chain/api@1.0.0 build
> tsc

src/modules/dashboard/dashboard.service.ts:77:9 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Object literal may only specify known properties, and 'status' does not exist in type 'Query<any, any, {}, unknown, "find", Record<string, never>, unknown>'.

77         status: "PENDING",
           ~~~~~~

  ../../node_modules/mongoose/types/models.d.ts:322:5 - The last overload is declared here.
    322     countDocuments(
            ~~~~~~~~~~~~~~~
    323       filter?: Query<any, any>,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    331       TInstanceMethods & TVirtuals
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    332     >;
        ~~~~~~

src/modules/dashboard/dashboard.service.ts:81:9 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Object literal may only specify known properties, and 'status' does not exist in type 'Query<any, any, {}, unknown, "find", Record<string, never>, unknown>'.

81         status: "BOOKED",
           ~~~~~~

  ../../node_modules/mongoose/types/models.d.ts:322:5 - The last overload is declared here.
    322     countDocuments(
            ~~~~~~~~~~~~~~~
    323       filter?: Query<any, any>,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    331       TInstanceMethods & TVirtuals
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    332     >;
        ~~~~~~

src/modules/dashboard/dashboard.service.ts:85:9 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Object literal may only specify known properties, and 'status' does not exist in type 'Query<any, any, {}, unknown, "find", Record<string, never>, unknown>'.

85         status: "IN_TRANSIT",
           ~~~~~~

  ../../node_modules/mongoose/types/models.d.ts:322:5 - The last overload is declared here.
    322     countDocuments(
            ~~~~~~~~~~~~~~~
    323       filter?: Query<any, any>,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    331       TInstanceMethods & TVirtuals
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    332     >;
        ~~~~~~

src/modules/dashboard/dashboard.service.ts:89:9 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Object literal may only specify known properties, and 'status' does not exist in type 'Query<any, any, {}, unknown, "find", Record<string, never>, unknown>'.

89         status: "DISRUPTED",
           ~~~~~~

  ../../node_modules/mongoose/types/models.d.ts:322:5 - The last overload is declared here.
    322     countDocuments(
            ~~~~~~~~~~~~~~~
    323       filter?: Query<any, any>,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    331       TInstanceMethods & TVirtuals
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    332     >;
        ~~~~~~

src/modules/dashboard/dashboard.service.ts:93:9 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Object literal may only specify known properties, and 'status' does not exist in type 'Query<any, any, {}, unknown, "find", Record<string, never>, unknown>'.

93         status: "DELIVERED",
           ~~~~~~

  ../../node_modules/mongoose/types/models.d.ts:322:5 - The last overload is declared here.
    322     countDocuments(
            ~~~~~~~~~~~~~~~
    323       filter?: Query<any, any>,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    331       TInstanceMethods & TVirtuals
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    332     >;
        ~~~~~~

src/modules/dashboard/dashboard.service.ts:97:9 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Object literal may only specify known properties, and 'status' does not exist in type 'Query<any, any, {}, unknown, "find", Record<string, never>, unknown>'.

97         status: "CANCELLED",
           ~~~~~~

  ../../node_modules/mongoose/types/models.d.ts:322:5 - The last overload is declared here.
    322     countDocuments(
            ~~~~~~~~~~~~~~~
    323       filter?: Query<any, any>,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    331       TInstanceMethods & TVirtuals
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    332     >;
        ~~~~~~

src/modules/dashboard/dashboard.service.ts:107:9 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Object literal may only specify known properties, and 'status' does not exist in type 'Query<any, any, {}, unknown, "find", Record<string, never>, unknown>'.

107         status: "AVAILABLE",
            ~~~~~~

  ../../node_modules/mongoose/types/models.d.ts:322:5 - The last overload is declared here.
    322     countDocuments(
            ~~~~~~~~~~~~~~~
    323       filter?: Query<any, any>,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    331       TInstanceMethods & TVirtuals
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    332     >;
        ~~~~~~

src/modules/dashboard/dashboard.service.ts:112:9 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Object literal may only specify known properties, and 'status' does not exist in type 'Query<any, any, {}, unknown, "find", Record<string, never>, unknown>'.

112         status: "IN_TRANSIT",
            ~~~~~~

  ../../node_modules/mongoose/types/models.d.ts:322:5 - The last overload is declared here.
    322     countDocuments(
            ~~~~~~~~~~~~~~~
    323       filter?: Query<any, any>,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    331       TInstanceMethods & TVirtuals
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    332     >;
        ~~~~~~

src/modules/dashboard/dashboard.service.ts:116:9 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Object literal may only specify known properties, and 'status' does not exist in type 'Query<any, any, {}, unknown, "find", Record<string, never>, unknown>'.

116         status: "MAINTENANCE",
            ~~~~~~

  ../../node_modules/mongoose/types/models.d.ts:322:5 - The last overload is declared here.
    322     countDocuments(
            ~~~~~~~~~~~~~~~
    323       filter?: Query<any, any>,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    331       TInstanceMethods & TVirtuals
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    332     >;
        ~~~~~~

src/modules/dashboard/dashboard.service.ts:120:9 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Object literal may only specify known properties, and 'status' does not exist in type 'Query<any, any, {}, unknown, "find", Record<string, never>, unknown>'.

120         status: "DISABLED",
            ~~~~~~

  ../../node_modules/mongoose/types/models.d.ts:322:5 - The last overload is declared here.
    322     countDocuments(
            ~~~~~~~~~~~~~~~
    323       filter?: Query<any, any>,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    331       TInstanceMethods & TVirtuals
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    332     >;
        ~~~~~~

src/modules/dashboard/dashboard.service.ts:129:32 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Type '{ status: { $nin: string[]; }; }' is missing the following properties from type 'Query<any, any, {}, unknown, "find", Record<string, never>, unknown>': _mongooseOptions, [Symbol.asyncIterator], exec, $where, and 96 more.

129       Emergency.countDocuments(activeEmergencyFilter),
                                   ~~~~~~~~~~~~~~~~~~~~~

  ../../node_modules/mongoose/types/models.d.ts:322:5 - The last overload is declared here.
    322     countDocuments(
            ~~~~~~~~~~~~~~~
    323       filter?: Query<any, any>,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    331       TInstanceMethods & TVirtuals
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    332     >;
        ~~~~~~

src/modules/dashboard/dashboard.service.ts:133:9 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Object literal may only specify known properties, and 'severity' does not exist in type 'Query<any, any, {}, unknown, "find", Record<string, never>, unknown>'.

133         severity: "CRITICAL",
            ~~~~~~~~

  ../../node_modules/mongoose/types/models.d.ts:322:5 - The last overload is declared here.
    322     countDocuments(
            ~~~~~~~~~~~~~~~
    323       filter?: Query<any, any>,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    331       TInstanceMethods & TVirtuals
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    332     >;
        ~~~~~~

src/modules/dashboard/dashboard.service.ts:137:9 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Object literal may only specify known properties, and 'status' does not exist in type 'Query<any, any, {}, unknown, "find", Record<string, never>, unknown>'.

137         status: "ACTION_REQUIRED",
            ~~~~~~

  ../../node_modules/mongoose/types/models.d.ts:322:5 - The last overload is declared here.
    322     countDocuments(
            ~~~~~~~~~~~~~~~
    323       filter?: Query<any, any>,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    331       TInstanceMethods & TVirtuals
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    332     >;
        ~~~~~~

src/modules/dashboard/dashboard.service.ts:141:9 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Object literal may only specify known properties, and 'status' does not exist in type 'Query<any, any, {}, unknown, "find", Record<string, never>, unknown>'.

141         status: "REPORTED",
            ~~~~~~

  ../../node_modules/mongoose/types/models.d.ts:322:5 - The last overload is declared here.
    322     countDocuments(
            ~~~~~~~~~~~~~~~
    323       filter?: Query<any, any>,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    331       TInstanceMethods & TVirtuals
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    332     >;
        ~~~~~~

src/modules/dashboard/dashboard.service.ts:145:9 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Object literal may only specify known properties, and 'status' does not exist in type 'Query<any, any, {}, unknown, "find", Record<string, never>, unknown>'.

145         status: "INVESTIGATING",
            ~~~~~~

  ../../node_modules/mongoose/types/models.d.ts:322:5 - The last overload is declared here.
    322     countDocuments(
            ~~~~~~~~~~~~~~~
    323       filter?: Query<any, any>,
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    ... 
    331       TInstanceMethods & TVirtuals
        ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    332     >;
        ~~~~~~

src/modules/dashboard/dashboard.service.ts:254:7 - error TS2304: Cannot find name 'AuditLog'.

254       AuditLog.find()
          ~~~~~~~~


Found 16 errors in the same file, starting at: src/modules/dashboard/dashboard.service.ts:77

npm error Lifecycle script `build` failed with error:
npm error code 2
npm error path D:\cold-chain-platform\apps\api
npm error workspace @cold-chain/api@1.0.0
npm error location D:\cold-chain-platform\apps\api
npm error command failed
npm error command C:\Windows\system32\cmd.exe /d /s /c tsc
ato kan error dekhai? 

import Shipment from "../shipments/shipment.model";
import Truck from "../trucks/truck.model";
import Emergency from "../emergencies/emergency.model";
import RescuePlan from "../rescue/rescue.model";
import TemperatureAlert from "../temperature/temperature-alert.model";
 


import { TemperatureAlertStatus } from "../temperature/temperature-alert.interface";

class DashboardService {
  // =========================================
  // GET DASHBOARD SUMMARY
  // =========================================

  async getDashboardSummary() {
    const activeEmergencyFilter = {
      status: {
        $nin: ["RESOLVED", "CANCELLED"],
      },
    };

    // =========================================
    // GLOBAL STATISTICS + RECENT RECORDS
    // =========================================

    const [
      // Shipment counts
      totalShipments,
      pendingShipments,
      bookedShipments,
      inTransitShipments,
      disruptedShipments,
      deliveredShipments,
      cancelledShipments,

      // Truck counts
      totalTrucks,
      availableTrucks,
      inTransitTrucks,
      maintenanceTrucks,
      disabledTrucks,

      // Emergency counts
      totalEmergencies,
      activeEmergencies,
      criticalEmergencies,
      actionRequiredEmergencies,
      reportedEmergencies,
      investigatingEmergencies,

      // Rescue plan statistics
      totalRescuePlans,
      rescuePlanStatusGroups,

      // Temperature alert counts
      totalTemperatureAlerts,
      openTemperatureAlerts,
      acknowledgedTemperatureAlerts,
      resolvedTemperatureAlerts,

      // Recent records
      recentShipments,
      recentEmergencies,
      recentRescuePlans,
      recentTemperatureAlerts,
      recentAuditLogs,
    ] = await Promise.all([
      // =====================================
      // SHIPMENTS
      // =====================================

      Shipment.countDocuments(),

      Shipment.countDocuments({
        status: "PENDING",
      }),

      Shipment.countDocuments({
        status: "BOOKED",
      }),

      Shipment.countDocuments({
        status: "IN_TRANSIT",
      }),

      Shipment.countDocuments({
        status: "DISRUPTED",
      }),

      Shipment.countDocuments({
        status: "DELIVERED",
      }),

      Shipment.countDocuments({
        status: "CANCELLED",
      }),

      // =====================================
      // TRUCKS
      // =====================================

      Truck.countDocuments(),

      Truck.countDocuments({
        status: "AVAILABLE",
        isActive: true,
      }),

      Truck.countDocuments({
        status: "IN_TRANSIT",
      }),

      Truck.countDocuments({
        status: "MAINTENANCE",
      }),

      Truck.countDocuments({
        status: "DISABLED",
      }),

      // =====================================
      // EMERGENCIES
      // =====================================

      Emergency.countDocuments(),

      Emergency.countDocuments(activeEmergencyFilter),

      Emergency.countDocuments({
        ...activeEmergencyFilter,
        severity: "CRITICAL",
      }),

      Emergency.countDocuments({
        status: "ACTION_REQUIRED",
      }),

      Emergency.countDocuments({
        status: "REPORTED",
      }),

      Emergency.countDocuments({
        status: "INVESTIGATING",
      }),

      // =====================================
      // RESCUE PLANS
      // =====================================

      RescuePlan.countDocuments(),

      RescuePlan.aggregate([
        {
          $group: {
            _id: "$status",
            count: {
              $sum: 1,
            },
          },
        },
      ]),

      // =====================================
      // TEMPERATURE ALERTS
      // =====================================

      TemperatureAlert.countDocuments(),

      TemperatureAlert.countDocuments({
        status: TemperatureAlertStatus.OPEN,
      }),

      TemperatureAlert.countDocuments({
        status: TemperatureAlertStatus.ACKNOWLEDGED,
      }),

      TemperatureAlert.countDocuments({
        status: TemperatureAlertStatus.RESOLVED,
      }),
      // =====================================
      // RECENT SHIPMENTS
      // =====================================

      Shipment.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select(
          "shipmentNumber customerName cargoType palletCount allocatedPallets priority status originHubId destinationHubId createdAt"
        )
        .lean(),

      // =====================================
      // RECENT EMERGENCIES
      // =====================================

      Emergency.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select(
          "shipmentId reason severity status description reportedBy affectedTrucks createdAt"
        )
        .populate({
          path: "shipmentId",
          select: "shipmentNumber customerName",
        })
        .lean(),

      // =====================================
      // RECENT RESCUE PLANS
      // =====================================

      RescuePlan.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select(
          "emergencyId shipmentId status requiredPallets allocatedPallets unallocatedPallets assignments plannerVersion generatedAt approvedBy approvedAt executedAt createdAt"
        )
        .populate({
          path: "shipmentId",
          select: "shipmentNumber customerName",
        })
        .populate({
          path: "emergencyId",
          select: "reason severity status",
        })
        .lean(),

      // =====================================
      // RECENT TEMPERATURE ALERTS
      // =====================================

      TemperatureAlert.find()
        .sort({ triggeredAt: -1 })
        .limit(5)
        .select(
          "truckId shipmentId condition temperatureCelsius minAllowedCelsius maxAllowedCelsius deviationCelsius message status triggeredAt"
        )
        .populate({
          path: "shipmentId",
          select: "shipmentNumber customerName",
        })
        .populate({
          path: "truckId",
          select: "truckNumber",
        })
        .lean(),

      // =====================================
      // RECENT AUDIT ACTIVITIES
      // =====================================

      AuditLog.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .select(
          "action resourceType resourceId actor description metadata createdAt"
        )
        .lean(),
    ]);

    // =========================================
    // RESCUE STATUS COUNTS
    // =========================================

    const rescuePlanStatusCounts: Record<string, number> = {};

    for (const group of rescuePlanStatusGroups) {
      rescuePlanStatusCounts[String(group._id)] = group.count;
    }

    const proposedRescuePlans =
      rescuePlanStatusCounts["PROPOSED"] ?? 0;

    const approvedRescuePlans =
      rescuePlanStatusCounts["APPROVED"] ?? 0;

    const executedRescuePlans =
      rescuePlanStatusCounts["EXECUTED"] ?? 0;

    const rejectedRescuePlans =
      rescuePlanStatusCounts["REJECTED"] ?? 0;

    const activeRescuePlans =
      proposedRescuePlans + approvedRescuePlans;

    // =========================================
    // RESPONSE
    // =========================================

    return {
      summary: {
        shipments: {
          total: totalShipments,
          pending: pendingShipments,
          booked: bookedShipments,
          inTransit: inTransitShipments,
          disrupted: disruptedShipments,
          delivered: deliveredShipments,
          cancelled: cancelledShipments,
        },

        trucks: {
          total: totalTrucks,
          available: availableTrucks,
          inTransit: inTransitTrucks,
          maintenance: maintenanceTrucks,
          disabled: disabledTrucks,
        },

        emergencies: {
          total: totalEmergencies,
          active: activeEmergencies,
          critical: criticalEmergencies,
          actionRequired: actionRequiredEmergencies,
          reported: reportedEmergencies,
          investigating: investigatingEmergencies,
        },

        rescuePlans: {
          total: totalRescuePlans,
          active: activeRescuePlans,
          proposed: proposedRescuePlans,
          approved: approvedRescuePlans,
          executed: executedRescuePlans,
          rejected: rejectedRescuePlans,
          byStatus: rescuePlanStatusCounts,
        },

        temperatureAlerts: {
          total: totalTemperatureAlerts,
          open: openTemperatureAlerts,
          acknowledged: acknowledgedTemperatureAlerts,
          resolved: resolvedTemperatureAlerts,
        },
      },

      recent: {
        shipments: recentShipments,
        emergencies: recentEmergencies,
        rescuePlans: recentRescuePlans,
        temperatureAlerts: recentTemperatureAlerts,
        activities: recentAuditLogs,
      },

      generatedAt: new Date(),
    };
  }
}

export default new DashboardService();

<!-- Original message ID: 0ea13332-d9c8-4ad2-8255-3d8522e2b1f4 -->

### 93. ChatGPT response — 2026-12-21 18:55:00 BDT

এখানে মূলত **দুটি আলাদা সমস্যা** হয়েছে।

1. Backend-এর status-গুলো `enum` হিসেবে define করা, কিন্তু Dashboard Service-এ সাধারণ string (`"PENDING"`, `"AVAILABLE"`, `"CRITICAL"`) ব্যবহার করা হয়েছে। তাই Mongoose TypeScript type mismatch হচ্ছে।
2. `AuditLog` model import করা হয়নি, তাই `Cannot find name 'AuditLog'` error হচ্ছে।

এটা ঠিক করতে প্রতিটি module-এর existing enum ব্যবহার করব। `as any` দিয়ে error লুকাব না।

## Complete fixed `dashboard.service.ts`

Path: `apps/api/src/modules/dashboard/dashboard.service.ts`

আগের code সম্পূর্ণ replace করো।

<CodeBlock language="typescript" editable>
import Shipment from "../shipments/shipment.model";
import Truck from "../trucks/truck.model";
import Emergency from "../emergencies/emergency.model";
import RescuePlan from "../rescue/rescue.model";
import TemperatureAlert from "../temperature/temperature-alert.model";

// Import actual backend enums
import { ShipmentStatus } from "../shipments/shipment.interface";
import { TruckStatus } from "../trucks/truck.interface";
import {
  EmergencyStatus,
  EmergencySeverity,
} from "../emergencies/emergency.interface";
import { TemperatureAlertStatus } from "../temperature/temperature-alert.interface";

// Change this path if your actual folder has a different name.
import AuditLog from "../audit-log/audit-log.model";

class DashboardService {
  // =========================================
  // GET DASHBOARD SUMMARY
  // =========================================

  async getDashboardSummary() {
    const activeEmergencyFilter = {
      status: {
        $nin: [
          EmergencyStatus.RESOLVED,
          EmergencyStatus.CANCELLED,
        ],
      },
    };

    // =========================================
    // GLOBAL STATISTICS + RECENT RECORDS
    // =========================================

    const [
      // Shipment counts
      totalShipments,
      pendingShipments,
      bookedShipments,
      inTransitShipments,
      disruptedShipments,
      deliveredShipments,
      cancelledShipments,

      // Truck counts
      totalTrucks,
      availableTrucks,
      inTransitTrucks,
      maintenanceTrucks,
      disabledTrucks,

      // Emergency counts
      totalEmergencies,
      activeEmergencies,
      criticalEmergencies,
      actionRequiredEmergencies,
      reportedEmergencies,
      investigatingEmergencies,

      // Rescue plan statistics
      totalRescuePlans,
      rescuePlanStatusGroups,

      // Temperature alert counts
      totalTemperatureAlerts,
      openTemperatureAlerts,
      acknowledgedTemperatureAlerts,
      resolvedTemperatureAlerts,

      // Recent records
      recentShipments,
      recentEmergencies,
      recentRescuePlans,
      recentTemperatureAlerts,
      recentAuditLogs,
    ] = await Promise.all([
      // =====================================
      // SHIPMENTS
      // =====================================

      Shipment.countDocuments(),

      Shipment.countDocuments({
        status: ShipmentStatus.PENDING,
      }),

      Shipment.countDocuments({
        status: ShipmentStatus.BOOKED,
      }),

      Shipment.countDocuments({
        status: ShipmentStatus.IN_TRANSIT,
      }),

      Shipment.countDocuments({
        status: ShipmentStatus.DISRUPTED,
      }),

      Shipment.countDocuments({
        status: ShipmentStatus.DELIVERED,
      }),

      Shipment.countDocuments({
        status: ShipmentStatus.CANCELLED,
      }),

      // =====================================
      // TRUCKS
      // =====================================

      Truck.countDocuments(),

      Truck.countDocuments({
        status: TruckStatus.AVAILABLE,
        isActive: true,
      }),

      Truck.countDocuments({
        status: TruckStatus.IN_TRANSIT,
      }),

      Truck.countDocuments({
        status: TruckStatus.MAINTENANCE,
      }),

      Truck.countDocuments({
        status: TruckStatus.DISABLED,
      }),

      // =====================================
      // EMERGENCIES
      // =====================================

      Emergency.countDocuments(),

      Emergency.countDocuments(
        activeEmergencyFilter
      ),

      Emergency.countDocuments({
        ...activeEmergencyFilter,
        severity: EmergencySeverity.CRITICAL,
      }),

      Emergency.countDocuments({
        status: EmergencyStatus.ACTION_REQUIRED,
      }),

      Emergency.countDocuments({
        status: EmergencyStatus.REPORTED,
      }),

      Emergency.countDocuments({
        status: EmergencyStatus.INVESTIGATING,
      }),

      // =====================================
      // RESCUE PLANS
      // =====================================

      RescuePlan.countDocuments(),

      RescuePlan.aggregate([
        {
          $group: {
            _id: "$status",
            count: {
              $sum: 1,
            },
          },
        },
      ]),

      // =====================================
      // TEMPERATURE ALERTS
      // =====================================

      TemperatureAlert.countDocuments(),

      TemperatureAlert.countDocuments({
        status: TemperatureAlertStatus.OPEN,
      }),

      TemperatureAlert.countDocuments({
        status: TemperatureAlertStatus.ACKNOWLEDGED,
      }),

      TemperatureAlert.countDocuments({
        status: TemperatureAlertStatus.RESOLVED,
      }),

      // =====================================
      // RECENT SHIPMENTS
      // =====================================

      Shipment.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select(
          "shipmentNumber customerName cargoType palletCount allocatedPallets priority status originHubId destinationHubId createdAt"
        )
        .lean(),

      // =====================================
      // RECENT EMERGENCIES
      // =====================================

      Emergency.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select(
          "shipmentId reason severity status description reportedBy affectedTrucks createdAt"
        )
        .populate({
          path: "shipmentId",
          select: "shipmentNumber customerName",
        })
        .lean(),

      // =====================================
      // RECENT RESCUE PLANS
      // =====================================

      RescuePlan.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select(
          "emergencyId shipmentId status requiredPallets allocatedPallets unallocatedPallets assignments plannerVersion generatedAt approvedBy approvedAt executedAt createdAt"
        )
        .populate({
          path: "shipmentId",
          select: "shipmentNumber customerName",
        })
        .populate({
          path: "emergencyId",
          select: "reason severity status",
        })
        .lean(),

      // =====================================
      // RECENT TEMPERATURE ALERTS
      // =====================================

      TemperatureAlert.find()
        .sort({ triggeredAt: -1 })
        .limit(5)
        .select(
          "truckId shipmentId condition temperatureCelsius minAllowedCelsius maxAllowedCelsius deviationCelsius message status triggeredAt"
        )
        .populate({
          path: "shipmentId",
          select: "shipmentNumber customerName",
        })
        .populate({
          path: "truckId",
          select: "truckNumber",
        })
        .lean(),

      // =====================================
      // RECENT AUDIT ACTIVITIES
      // =====================================

      AuditLog.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .select(
          "action resourceType resourceId actor description metadata createdAt"
        )
        .lean(),
    ]);

    // =========================================
    // RESCUE STATUS COUNTS
    // =========================================

    const rescuePlanStatusCounts: Record<string, number> = {};

    for (const group of rescuePlanStatusGroups) {
      rescuePlanStatusCounts[String(group._id)] =
        group.count;
    }

    const proposedRescuePlans =
      rescuePlanStatusCounts["PROPOSED"] ?? 0;

    const approvedRescuePlans =
      rescuePlanStatusCounts["APPROVED"] ?? 0;

    const executedRescuePlans =
      rescuePlanStatusCounts["EXECUTED"] ?? 0;

    const rejectedRescuePlans =
      rescuePlanStatusCounts["REJECTED"] ?? 0;

    const activeRescuePlans =
      proposedRescuePlans + approvedRescuePlans;

    // =========================================
    // RESPONSE
    // =========================================

    return {
      summary: {
        shipments: {
          total: totalShipments,
          pending: pendingShipments,
          booked: bookedShipments,
          inTransit: inTransitShipments,
          disrupted: disruptedShipments,
          delivered: deliveredShipments,
          cancelled: cancelledShipments,
        },

        trucks: {
          total: totalTrucks,
          available: availableTrucks,
          inTransit: inTransitTrucks,
          maintenance: maintenanceTrucks,
          disabled: disabledTrucks,
        },

        emergencies: {
          total: totalEmergencies,
          active: activeEmergencies,
          critical: criticalEmergencies,
          actionRequired: actionRequiredEmergencies,
          reported: reportedEmergencies,
          investigating: investigatingEmergencies,
        },

        rescuePlans: {
          total: totalRescuePlans,
          active: activeRescuePlans,
          proposed: proposedRescuePlans,
          approved: approvedRescuePlans,
          executed: executedRescuePlans,
          rejected: rejectedRescuePlans,
          byStatus: rescuePlanStatusCounts,
        },

        temperatureAlerts: {
          total: totalTemperatureAlerts,
          open: openTemperatureAlerts,
          acknowledged: acknowledgedTemperatureAlerts,
          resolved: resolvedTemperatureAlerts,
        },
      },

      recent: {
        shipments: recentShipments,
        emergencies: recentEmergencies,
        rescuePlans: recentRescuePlans,
        temperatureAlerts: recentTemperatureAlerts,
        activities: recentAuditLogs,
      },

      generatedAt: new Date(),
    };
  }
}

export default new DashboardService();
</CodeBlock>

### গুরুত্বপূর্ণ: AuditLog import path

আমি এখানে লিখেছি:

```ts
import AuditLog from "../audit-log/audit-log.model";
```

তোমার folder-এর নাম যদি `audit-logs` হয়, তাহলে লিখবে:

```ts
import AuditLog from "../audit-logs/audit-log.model";
```

তোমার actual folder name অনুযায়ী একটি ব্যবহার করবে।

### কেন এবার error ঠিক হওয়ার কথা?

এখন status-এর string literal-এর পরিবর্তে backend enum ব্যবহার করছি:

| Model | Enum |
|---|---|
| Shipment | `ShipmentStatus` |
| Truck | `TruckStatus` |
| Emergency | `EmergencyStatus`, `EmergencySeverity` |
| Temperature Alert | `TemperatureAlertStatus` |

**এখন `apps/api` থেকে চালাও:**

```bash
npm run build
```

Build successful হলে `done` বলো। এরপর `app.ts`-এ dashboard route register করে Docker-এ test করব।

<!-- Original message ID: 75a67629-4bda-40a7-bc51-e5b14178cc77 -->

### 94. User prompt / input — 2026-12-21 18:57:41 BDT

done

<!-- Original message ID: 2fd1ea01-2cb2-46de-a104-5ab0df8820b8 -->

### 95. ChatGPT response — 2026-12-21 18:57:43 BDT

চমৎকার! Dashboard Summary Service-এর TypeScript build successful হয়েছে।

এবার **Step 3: Dashboard Route Registration**।

তোমার `apps/api/src/app.ts` ফাইলের সম্পূর্ণ code পাঠাও।

আমি existing routes ঠিক রেখে এই endpoint register করব:

```http
GET /api/dashboard/summary
```

এরপর Docker rebuild করে Postman-এ global statistics ও recent activities পরীক্ষা করব।

<!-- Original message ID: b44cbb0a-e6a0-411c-a37c-cca846f70870 -->

### 96. User prompt / input — 2026-12-21 18:58:35 BDT

akhon frontend suru koro

<!-- Original message ID: 13462984-dcaa-4d97-906b-e83fabbf24c2 -->

### 97. ChatGPT response — 2026-12-21 18:58:42 BDT

ঠিক আছে। এবার Dashboard-এর Frontend Integration শুরু করি। Backend-এর `dashboard.service.ts` তৈরি হয়ে গেছে, তাই তার response structure অনুযায়ী Frontend তৈরি করব।

আমরা existing Dashboard design পরিবর্তন করব না। শুধু static `—` placeholder-এর জায়গায় live statistics, recent activities এবং operational data দেখাব।

### Step 1: Dashboard Types

নতুন ফাইল তৈরি করো:

`apps/web/src/redux/types/dashboard.types.ts`

<CodeBlock language="typescript" editable>
import type {
  ShipmentStatus,
  ShipmentPriority,
} from "./shipment.types";

import type {
  EmergencyReason,
  EmergencySeverity,
  EmergencyStatus,
} from "./emergency.types";

import type {
  TemperatureCondition,
  TemperatureAlertStatus,
} from "./temperature.types";

import type { AuditAction } from "./auditLog.types";

// =========================================
// SHIPMENT STATISTICS
// =========================================

export interface DashboardShipmentStats {
  total: number;
  pending: number;
  booked: number;
  inTransit: number;
  disrupted: number;
  delivered: number;
  cancelled: number;
}

// =========================================
// TRUCK STATISTICS
// =========================================

export interface DashboardTruckStats {
  total: number;
  available: number;
  inTransit: number;
  maintenance: number;
  disabled: number;
}

// =========================================
// EMERGENCY STATISTICS
// =========================================

export interface DashboardEmergencyStats {
  total: number;
  active: number;
  critical: number;
  actionRequired: number;
  reported: number;
  investigating: number;
}

// =========================================
// RESCUE PLAN STATISTICS
// =========================================

export interface DashboardRescuePlanStats {
  total: number;
  active: number;
  proposed: number;
  approved: number;
  executed: number;
  rejected: number;
  byStatus: Record<string, number>;
}

// =========================================
// TEMPERATURE ALERT STATISTICS
// =========================================

export interface DashboardTemperatureAlertStats {
  total: number;
  open: number;
  acknowledged: number;
  resolved: number;
}

// =========================================
// DASHBOARD SUMMARY
// =========================================

export interface DashboardSummary {
  shipments: DashboardShipmentStats;
  trucks: DashboardTruckStats;
  emergencies: DashboardEmergencyStats;
  rescuePlans: DashboardRescuePlanStats;
  temperatureAlerts: DashboardTemperatureAlertStats;
}

// =========================================
// POPULATED RESOURCE SUMMARIES
// =========================================

export interface DashboardShipmentReference {
  _id: string;
  shipmentNumber: string;
  customerName: string;
}

export interface DashboardEmergencyReference {
  _id: string;
  reason: EmergencyReason;
  severity: EmergencySeverity;
  status: EmergencyStatus;
}

export interface DashboardTruckReference {
  _id: string;
  truckNumber: string;
}

// =========================================
// RECENT SHIPMENT
// =========================================

export interface DashboardRecentShipment {
  _id: string;
  shipmentNumber: string;
  customerName: string;
  cargoType: string;
  palletCount: number;
  allocatedPallets: number;
  priority: ShipmentPriority;
  status: ShipmentStatus;
  originHubId: string;
  destinationHubId: string;
  createdAt: string;
}

// =========================================
// RECENT EMERGENCY
// =========================================

export interface DashboardRecentEmergency {
  _id: string;
  shipmentId: string | DashboardShipmentReference;
  reason: EmergencyReason;
  severity: EmergencySeverity;
  status: EmergencyStatus;
  description: string;
  reportedBy: string;

  affectedTrucks: {
    truckId: string;
    truckNumber: string;
    palletCount: number;
  }[];

  createdAt: string;
}

// =========================================
// RECENT RESCUE PLAN
// =========================================

export interface DashboardRecentRescuePlan {
  _id: string;

  emergencyId: string | DashboardEmergencyReference;

  shipmentId: string | DashboardShipmentReference;

  status: string;

  requiredPallets: number;
  allocatedPallets: number;
  unallocatedPallets: number;

  assignments: {
    truckId: string;
    truckNumber: string;
    palletCount: number;
    score: number;
    reasons: string[];
  }[];

  plannerVersion: string;

  generatedAt: string;

  approvedBy?: string | null;
  approvedAt?: string | null;

  executedAt?: string | null;

  createdAt: string;
}

// =========================================
// RECENT TEMPERATURE ALERT
// =========================================

export interface DashboardRecentTemperatureAlert {
  _id: string;

  truckId: string | DashboardTruckReference;

  shipmentId: string | DashboardShipmentReference;

  condition: TemperatureCondition;

  temperatureCelsius: number;
  minAllowedCelsius: number;
  maxAllowedCelsius: number;
  deviationCelsius: number;

  message: string;

  status: TemperatureAlertStatus;

  triggeredAt: string;
}

// =========================================
// RECENT AUDIT ACTIVITY
// =========================================

export interface DashboardRecentActivity {
  _id: string;
  action: AuditAction;
  resourceType: string;
  resourceId: string;
  actor: string;
  description: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

// =========================================
// RECENT DASHBOARD DATA
// =========================================

export interface DashboardRecentData {
  shipments: DashboardRecentShipment[];
  emergencies: DashboardRecentEmergency[];
  rescuePlans: DashboardRecentRescuePlan[];
  temperatureAlerts: DashboardRecentTemperatureAlert[];
  activities: DashboardRecentActivity[];
}

// =========================================
// DASHBOARD RESULT
// =========================================

export interface DashboardResult {
  summary: DashboardSummary;
  recent: DashboardRecentData;
  generatedAt: string;
}

// =========================================
// API RESPONSE
// =========================================

export interface DashboardApiResponse {
  success: boolean;
  message: string;
  data: DashboardResult;
}
</CodeBlock>

এখন Dashboard-এর জন্য সব প্রয়োজনীয় TypeScript interfaces তৈরি হলো।

**ফাইলটি save করে `done` বলো।** এরপর `dashboardApi.ts` তৈরি করব, যেখানে RTK Query দিয়ে `GET /dashboard/summary` integrate করব।

একটি কথা: Frontend থেকে request কাজ করার আগে Backend-এর `app.ts`-এ dashboard route register করা এবং Docker-এ নতুন Backend build করা লাগবে। সেটা integration-এর পর পরীক্ষা করব।

<!-- Original message ID: 9ef80f48-b43d-4b33-8c62-58c6c38fc32d -->

### 98. User prompt / input — 2026-12-21 19:00:20 BDT

done

<!-- Original message ID: 3f0b97a8-0845-46e9-b2cd-d53410484729 -->

### 99. ChatGPT response — 2026-12-21 19:00:23 BDT

চমৎকার। এবার **Step 2: Dashboard API Integration**।

নতুন ফাইল তৈরি করো:

`apps/web/src/redux/api/dashboardApi.ts`

এখানে RTK Query ব্যবহার করে Backend-এর `/dashboard/summary` endpoint integrate করব।

<CodeBlock language="typescript" editable>
import { baseApi } from "./baseApi";

import type {
  DashboardApiResponse,
  DashboardResult,
} from "../types/dashboard.types";

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET: Global Dashboard Summary
    getDashboardSummary: builder.query<
      DashboardResult,
      void
    >({
      query: () => ({
        url: "/dashboard/summary",
        method: "GET",
      }),

      transformResponse: (
        response: DashboardApiResponse
      ): DashboardResult => response.data,

      providesTags: ["Dashboard"],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetDashboardSummaryQuery,
} = dashboardApi;
</CodeBlock>

### এই API থেকে কী পাওয়া যাবে?

```tsx
const {
  data,
  isLoading,
  isFetching,
  isError,
  error,
  refetch,
} = useGetDashboardSummaryQuery();
```

Statistics:

```tsx
data?.summary.shipments.total
data?.summary.shipments.pending
data?.summary.trucks.available
data?.summary.emergencies.active
data?.summary.rescuePlans.active
data?.summary.temperatureAlerts.open
```

Recent activities:

```tsx
data?.recent.shipments
data?.recent.emergencies
data?.recent.rescuePlans
data?.recent.temperatureAlerts
data?.recent.activities
```

এখানে `Dashboard` tag ব্যবহার করেছি, ফলে Shipment, Emergency ও অন্যান্য mutation থেকে invalidate হলে Dashboard data স্বয়ংক্রিয়ভাবে refresh হবে।

**ফাইলটি save করে `done` বলো।** এরপর তোমার `DashboardPage.tsx`-এ live data যুক্ত করব, existing design অপরিবর্তিত রেখে।

<!-- Original message ID: 04cb5df9-6382-44ab-951e-905c24c21734 -->

### 100. User prompt / input — 2026-12-21 19:01:02 BDT

done

<!-- Original message ID: 9d7500b6-00de-4339-91a6-ba0d8504f29a -->

### 101. ChatGPT response — 2026-12-21 19:01:16 BDT

চমৎকার। এবার **Step 3: Dashboard Page-এ Live Data Integration**।

তোমার আগে দেওয়া `DashboardPage.tsx`-এর design বজায় রাখব। Static placeholder-এর জায়গায় Backend-এর real global statistics দেখাব।

নতুনভাবে যুক্ত হবে:
- Live Shipment, Truck, Emergency ও Rescue statistics।
- Pending, In Transit ও Disrupted shipment counts।
- Open Temperature Alerts।
- Recent Shipments।
- Recent Emergencies।
- Recent Temperature Alerts।
- Recent Audit Activities।
- Refresh button ও loading/error states।

**File:** `apps/web/src/pages/DashboardPage.tsx`

আগের সম্পূর্ণ code replace করে এটি বসাও।

<CodeBlock language="tsx" editable>
import type { LucideIcon } from "lucide-react";

import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  ClipboardList,
  LoaderCircle,
  MapPin,
  Package,
  RefreshCw,
  Route,
  ShieldCheck,
  Snowflake,
  Thermometer,
  Truck,
  User,
  Workflow,
  Zap,
} from "lucide-react";

import { Link } from "react-router";

import { useGetDashboardSummaryQuery } from "../redux/api/dashboardApi";

// =========================================
// TYPES
// =========================================

interface Metric {
  label: string;
  value: string;
  caption: string;
  icon: LucideIcon;
  iconClass: string;
  iconBg: string;
}

interface QuickAction {
  title: string;
  description: string;
  path: string;
  icon: LucideIcon;
  color: string;
  bg: string;
}

// =========================================
// HELPERS
// =========================================

function formatNumber(value: number | undefined): string {
  return typeof value === "number"
    ? value.toLocaleString()
    : "—";
}

function formatDate(date: string): string {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return parsedDate.toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatAction(action: string): string {
  return action
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getStatusColor(status: string): string {
  switch (status) {
    case "DELIVERED":
    case "RESOLVED":
    case "EXECUTED":
    case "AVAILABLE":
      return "bg-emerald-50 text-emerald-700";

    case "DISRUPTED":
    case "CANCELLED":
    case "CRITICAL":
    case "DISABLED":
      return "bg-red-50 text-red-700";

    case "IN_TRANSIT":
    case "BOOKED":
    case "ACKNOWLEDGED":
    case "APPROVED":
      return "bg-blue-50 text-blue-700";

    case "ACTION_REQUIRED":
    case "OPEN":
    case "PROPOSED":
    case "MAINTENANCE":
      return "bg-amber-50 text-amber-700";

    default:
      return "bg-slate-100 text-slate-600";
  }
}

// =========================================
// STATIC CONFIGURATION
// =========================================

const quickActions: QuickAction[] = [
  {
    title: "Shipment Management",
    description: "Create and manage cargo bookings.",
    path: "/shipments",
    icon: Package,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    title: "Truck Management",
    description: "Monitor fleet and pallet capacity.",
    path: "/trucks",
    icon: Truck,
    color: "text-cyan-700",
    bg: "bg-cyan-50",
  },
  {
    title: "Emergency Center",
    description: "Review disruptions and triage.",
    path: "/emergencies",
    icon: AlertTriangle,
    color: "text-amber-600",
    bg: "bg-amber-50",
  },
  {
    title: "Rescue Planner",
    description: "Review and manage rescue plans.",
    path: "/rescue",
    icon: Workflow,
    color: "text-violet-600",
    bg: "bg-violet-50",
  },
  {
    title: "Temperature Monitoring",
    description: "Monitor temperature readings and alerts.",
    path: "/temperature",
    icon: Thermometer,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    title: "Audit Logs",
    description: "Review system activity and history.",
    path: "/audit-logs",
    icon: ClipboardList,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
  },
];

const workflowSteps = [
  {
    number: "01",
    title: "Booking",
    description: "Shipment request",
    icon: Package,
  },
  {
    number: "02",
    title: "Allocation",
    description: "Compatible truck slots",
    icon: Boxes,
  },
  {
    number: "03",
    title: "Monitoring",
    description: "Temperature & route",
    icon: Thermometer,
  },
  {
    number: "04",
    title: "Rescue",
    description: "Emergency reallocation",
    icon: Route,
  },
];

// =========================================
// METRIC CARD
// =========================================

function MetricCard({
  metric,
}: {
  metric: Metric;
}) {
  const Icon = metric.icon;

  return (
    <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_8px_rgba(15,23,42,0.025)] transition duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-200/50">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[12px] font-semibold text-slate-500">
            {metric.label}
          </p>

          <h3 className="mt-4 text-[32px] font-bold tracking-tight text-slate-900">
            {metric.value}
          </h3>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${metric.iconBg} ${metric.iconClass}`}
        >
          <Icon size={21} strokeWidth={1.9} />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

        <span className="text-[10px] font-medium text-slate-400">
          {metric.caption}
        </span>
      </div>
    </div>
  );
}

// =========================================
// SECTION HEADER
// =========================================

function SectionHeader({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <div className="mb-5 flex items-center justify-between gap-3">
      <div>
        <h2 className="text-sm font-bold text-slate-900">
          {title}
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          {description}
        </p>
      </div>

      <div className="rounded-xl bg-slate-100 p-2 text-slate-600">
        <Icon size={18} />
      </div>
    </div>
  );
}

// =========================================
// STATUS BADGE
// =========================================

function StatusBadge({
  status,
}: {
  status: string;
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold ${getStatusColor(
        status
      )}`}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}

// =========================================
// RECENT SHIPMENTS
// =========================================

function RecentShipments({
  shipments,
}: {
  shipments: NonNullable<
    ReturnType<typeof useGetDashboardSummaryQuery>["data"]
  >["recent"]["shipments"];
}) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <SectionHeader
          title="Recent Shipments"
          description="Latest shipment records"
          icon={Package}
        />

        <Link
          to="/shipments"
          className="mb-5 inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-700 hover:text-cyan-900"
        >
          View all
          <ChevronRight size={14} />
        </Link>
      </div>

      {shipments.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          No recent shipments found.
        </div>
      ) : (
        <div className="space-y-4">
          {shipments.map((shipment) => (
            <div
              key={shipment._id}
              className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                  <Package size={17} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900">
                    {shipment.shipmentNumber}
                  </p>

                  <p className="mt-1 truncate text-[10px] text-slate-500">
                    {shipment.customerName} · {shipment.cargoType}
                  </p>

                  <p className="mt-1 text-[10px] text-slate-400">
                    {shipment.allocatedPallets}/
                    {shipment.palletCount} pallets allocated
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                <StatusBadge status={shipment.status} />

                <span className="text-[10px] text-slate-400">
                  {formatDate(shipment.createdAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// =========================================
// RECENT EMERGENCIES
// =========================================

function RecentEmergencies({
  emergencies,
}: {
  emergencies: NonNullable<
    ReturnType<typeof useGetDashboardSummaryQuery>["data"]
  >["recent"]["emergencies"];
}) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <SectionHeader
          title="Recent Emergencies"
          description="Latest reported incidents"
          icon={AlertTriangle}
        />

        <Link
          to="/emergencies"
          className="mb-5 inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-700 hover:text-cyan-900"
        >
          View all
          <ChevronRight size={14} />
        </Link>
      </div>

      {emergencies.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          No recent emergencies found.
        </div>
      ) : (
        <div className="space-y-4">
          {emergencies.map((emergency) => {
            const shipmentNumber =
              typeof emergency.shipmentId === "string"
                ? emergency.shipmentId
                : emergency.shipmentId.shipmentNumber;

            const totalPallets =
              emergency.affectedTrucks.reduce(
                (total, truck) => total + truck.palletCount,
                0
              );

            return (
              <div
                key={emergency._id}
                className="border-b border-slate-100 pb-4 last:border-0 last:pb-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-900">
                    {formatAction(emergency.reason)}
                  </p>

                  <StatusBadge status={emergency.severity} />
                </div>

                <p className="mt-1 text-[10px] text-slate-500">
                  Shipment: {shipmentNumber}
                </p>

                <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-600">
                  {emergency.description}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge status={emergency.status} />

                  <span className="text-[10px] text-slate-400">
                    {emergency.affectedTrucks.length} trucks ·{" "}
                    {totalPallets} pallets
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

// =========================================
// RECENT TEMPERATURE ALERTS
// =========================================

function RecentTemperatureAlerts({
  alerts,
}: {
  alerts: NonNullable<
    ReturnType<typeof useGetDashboardSummaryQuery>["data"]
  >["recent"]["temperatureAlerts"];
}) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <SectionHeader
          title="Temperature Alerts"
          description="Latest temperature deviations"
          icon={Thermometer}
        />

        <Link
          to="/temperature"
          className="mb-5 inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-700 hover:text-cyan-900"
        >
          View all
          <ChevronRight size={14} />
        </Link>
      </div>

      {alerts.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          No temperature alerts found.
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert) => {
            const shipmentNumber =
              typeof alert.shipmentId === "string"
                ? alert.shipmentId
                : alert.shipmentId.shipmentNumber;

            const truckNumber =
              typeof alert.truckId === "string"
                ? alert.truckId
                : alert.truckId.truckNumber;

            return (
              <div
                key={alert._id}
                className="border-b border-slate-100 pb-4 last:border-0 last:pb-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-900">
                    {shipmentNumber}
                  </p>

                  <StatusBadge status={alert.status} />
                </div>

                <p className="mt-1 text-[10px] text-slate-500">
                  Truck: {truckNumber}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`text-sm font-bold ${
                      alert.condition === "ABOVE_RANGE"
                        ? "text-red-600"
                        : "text-blue-600"
                    }`}
                  >
                    {alert.temperatureCelsius}°C
                  </span>

                  <span className="text-[10px] text-slate-500">
                    Allowed: {alert.minAllowedCelsius}°C to{" "}
                    {alert.maxAllowedCelsius}°C
                  </span>
                </div>

                <p className="mt-2 line-clamp-2 text-[10px] leading-5 text-slate-500">
                  {alert.message}
                </p>

                <p className="mt-2 text-[10px] text-slate-400">
                  {formatDate(alert.triggeredAt)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

// =========================================
// RECENT AUDIT ACTIVITIES
// =========================================

function RecentActivities({
  activities,
}: {
  activities: NonNullable<
    ReturnType<typeof useGetDashboardSummaryQuery>["data"]
  >["recent"]["activities"];
}) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <SectionHeader
          title="Recent Activities"
          description="Latest recorded system events"
          icon={Activity}
        />

        <Link
          to="/audit-logs"
          className="mb-5 inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-700 hover:text-cyan-900"
        >
          View all
          <ChevronRight size={14} />
        </Link>
      </div>

      {activities.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          No recent activities found.
        </div>
      ) : (
        <div className="space-y-4">
          {activities.map((activity) => (
            <div
              key={activity._id}
              className="flex items-start gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0"
            >
              <div className="mt-0.5 rounded-lg bg-indigo-50 p-2 text-indigo-600">
                <Activity size={15} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-900">
                    {formatAction(activity.action)}
                  </p>

                  <span className="text-[10px] text-slate-400">
                    {formatDate(activity.createdAt)}
                  </span>
                </div>

                <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-600">
                  {activity.description}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
                  <span className="font-semibold text-slate-500">
                    {activity.actor}
                  </span>

                  <span>·</span>

                  <span>{activity.resourceType}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// =========================================
// MAIN DASHBOARD PAGE
// =========================================

export default function DashboardPage() {
  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetDashboardSummaryQuery(undefined, {
    pollingInterval: 60000,
    refetchOnReconnect: true,
  });

  const summary = data?.summary;
  const recent = data?.recent;

  // =========================================
  // LIVE METRICS
  // =========================================

  const metrics: Metric[] = [
    {
      label: "Total Shipments",
      value: formatNumber(summary?.shipments.total),
      caption: summary
        ? `${summary.shipments.pending} pending · ${summary.shipments.disrupted} disrupted`
        : "Waiting for live data",
      icon: Package,
      iconClass: "text-blue-600",
      iconBg: "bg-blue-50",
    },
    {
      label: "Available Trucks",
      value: formatNumber(summary?.trucks.available),
      caption: summary
        ? `${summary.trucks.total} total trucks · ${summary.trucks.inTransit} in transit`
        : "Waiting for live data",
      icon: Truck,
      iconClass: "text-cyan-700",
      iconBg: "bg-cyan-50",
    },
    {
      label: "Active Emergencies",
      value: formatNumber(summary?.emergencies.active),
      caption: summary
        ? `${summary.emergencies.critical} critical · ${summary.emergencies.actionRequired} action required`
        : "Waiting for live data",
      icon: AlertTriangle,
      iconClass: "text-amber-600",
      iconBg: "bg-amber-50",
    },
    {
      label: "Rescue Operations",
      value: formatNumber(summary?.rescuePlans.active),
      caption: summary
        ? `${summary.rescuePlans.executed} executed · ${summary.rescuePlans.total} total plans`
        : "Waiting for live data",
      icon: Route,
      iconClass: "text-violet-600",
      iconBg: "bg-violet-50",
    },
  ];

  const quickCounts = [
    {
      label: "In Transit Shipments",
      value: summary?.shipments.inTransit,
      icon: Truck,
      color: "text-cyan-700",
      bg: "bg-cyan-50",
    },
    {
      label: "Delivered Shipments",
      value: summary?.shipments.delivered,
      icon: CheckCircle2,
      color: "text-emerald-700",
      bg: "bg-emerald-50",
    },
    {
      label: "Open Temperature Alerts",
      value: summary?.temperatureAlerts.open,
      icon: Thermometer,
      color: "text-red-600",
      bg: "bg-red-50",
    },
    {
      label: "Action Required",
      value: summary?.emergencies.actionRequired,
      icon: AlertCircle,
      color: "text-amber-700",
      bg: "bg-amber-50",
    },
  ];

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="mx-auto max-w-[1450px] space-y-8">
      {/* =====================================
          PAGE INTRODUCTION
      ===================================== */}

      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />

            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-700">
              Operations control center
            </p>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[30px]">
            Operations Overview
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Your centralized workspace for cold-chain cargo,
            fleet capacity and emergency response.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
              isError
                ? "border-red-200 bg-red-50"
                : isLoading
                  ? "border-amber-200 bg-amber-50"
                  : "border-emerald-200 bg-emerald-50"
            }`}
          >
            {isLoading ? (
              <LoaderCircle
                size={14}
                className="animate-spin text-amber-600"
              />
            ) : isError ? (
              <AlertCircle
                size={14}
                className="text-red-600"
              />
            ) : (
              <CheckCircle2
                size={14}
