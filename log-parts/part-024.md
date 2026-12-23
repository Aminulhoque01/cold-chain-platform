    refetch: refetchOpenAlerts,
  } = useGetTemperatureAlertsQuery({
    page: 1,
    limit: 1,
    status: "OPEN",
  });

  // ACKNOWLEDGED ALERT COUNT
  const {
    data: acknowledgedAlertData,
    refetch: refetchAcknowledgedAlerts,
  } = useGetTemperatureAlertsQuery({
    page: 1,
    limit: 1,
    status: "ACKNOWLEDGED",
  });

  // RESPONSE DATA
  const readings = readingData?.readings ?? [];
  const alerts = alertData?.alerts ?? [];
  const chartReadings = chartReadingData?.readings ?? [];

  const totalReadings =
    readingData?.pagination?.total ?? 0;

  const totalAlerts =
    alertData?.pagination?.total ?? 0;

  const openAlerts =
    openAlertData?.pagination?.total ?? 0;

  const acknowledgedAlerts =
    acknowledgedAlertData?.pagination?.total ?? 0;

  const abnormalReadings = useMemo(
    () =>
      readings.filter(
        (reading) => reading.condition !== "NORMAL"
      ).length,
    [readings]
  );

  // REFRESH ALL DATA
  const handleRefresh = () => {
    refetchReadings();
    refetchChart();
    refetchAlerts();
    refetchOpenAlerts();
    refetchAcknowledgedAlerts();
  };

  const isRefreshing =
    isReadingsFetching || isAlertsFetching;

  // PAGINATION HANDLERS
  const handleReadingPageChange = (nextPage: number) => {
    const totalPages = Math.ceil(
      totalReadings / PAGE_LIMIT
    );

    if (nextPage < 1 || nextPage > totalPages) return;

    setReadingPage(nextPage);
  };

  const handleAlertPageChange = (nextPage: number) => {
    const totalPages = Math.ceil(
      totalAlerts / PAGE_LIMIT
    );

    if (nextPage < 1 || nextPage > totalPages) return;

    setAlertPage(nextPage);
  };

  // AFTER READING CREATED
  const handleReadingCreated = () => {
    setReadingPage(1);
    setAlertPage(1);
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* HEADER */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Thermometer className="text-blue-600" size={25} />

            <h1 className="text-2xl font-bold text-slate-900">
              Temperature Monitoring
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Monitor shipment temperatures and manage temperature alerts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={isRefreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Record Temperature
          </button>
        </div>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Readings"
          value={totalReadings}
          description="Recorded temperature readings"
          icon={Activity}
          iconClass="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Abnormal Readings"
          value={abnormalReadings}
          description="On the current readings page"
          icon={AlertTriangle}
          iconClass="bg-red-50 text-red-600"
        />

        <StatCard
          title="Open Alerts"
          value={openAlerts}
          description="Alerts awaiting acknowledgement"
          icon={AlertTriangle}
          iconClass="bg-amber-50 text-amber-600"
        />

        <StatCard
          title="Acknowledged Alerts"
          value={acknowledgedAlerts}
          description="Alerts awaiting resolution"
          icon={CheckCircle2}
          iconClass="bg-emerald-50 text-emerald-600"
        />
      </div>

      {/* CHART */}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Temperature Trend
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Latest 10 temperature readings
            </p>
          </div>

          <TrendingUp className="text-blue-600" size={21} />
        </div>

        {isChartLoading ? (
          <div className="flex h-56 items-center justify-center text-sm text-slate-500">
            Loading chart...
          </div>
        ) : (
          <TemperatureChart readings={chartReadings} />
        )}
      </section>

      {/* READING HISTORY */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Temperature Reading History
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Latest recorded temperature readings
            </p>
          </div>

          <span className="text-sm font-medium text-slate-500">
            Total: {totalReadings}
          </span>
        </div>

        {isReadingsLoading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading temperature readings...
          </div>
        ) : hasReadingError ? (
          <div className="p-10 text-center text-sm text-red-500">
            Failed to load temperature readings.
          </div>
        ) : readings.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No temperature readings found.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Shipment</th>
                    <th className="px-5 py-3">Truck</th>
                    <th className="px-5 py-3">Temperature</th>
                    <th className="px-5 py-3">Required Range</th>
                    <th className="px-5 py-3">Condition</th>
                    <th className="px-5 py-3">Source</th>
                    <th className="px-5 py-3">Recorded At</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {readings.map((reading) => (
                    <tr
                      key={reading._id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-medium text-slate-800">
                        {getShipmentNumber(reading.shipmentId)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {getTruckNumber(reading.truckId)}
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {formatTemperature(reading.temperatureCelsius)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {getTemperatureRangeLabel(
                          reading.minAllowedCelsius,
                          reading.maxAllowedCelsius
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <ConditionBadge condition={reading.condition} />
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {reading.source}
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {formatTemperatureDate(reading.recordedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              page={readingPage}
              total={totalReadings}
              limit={PAGE_LIMIT}
              onPageChange={handleReadingPageChange}
            />
          </>
        )}
      </section>

      {/* TEMPERATURE ALERTS */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Temperature Alerts
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Review and manage temperature deviation alerts
            </p>
          </div>

          <span className="text-sm font-medium text-slate-500">
            Total: {totalAlerts}
          </span>
        </div>

        {isAlertsLoading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading temperature alerts...
          </div>
        ) : hasAlertError ? (
          <div className="p-10 text-center text-sm text-red-500">
            Failed to load temperature alerts.
          </div>
        ) : alerts.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            <CheckCircle2
              className="mx-auto mb-2 text-emerald-500"
              size={28}
            />
            No temperature alerts found.
          </div>
        ) : (
          <>
            <div className="divide-y divide-slate-100">
              {alerts.map((alert) => (
                <button
                  key={alert._id}
                  type="button"
                  onClick={() => setSelectedAlertId(alert._id)}
                  className="flex w-full flex-col gap-3 p-5 text-left transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="mt-1 rounded-lg bg-red-50 p-2 text-red-600">
                      {alert.condition === "ABOVE_RANGE" ? (
                        <TrendingUp size={19} />
                      ) : (
                        <TrendingDown size={19} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800">
                        {getAlertShipmentNumber(alert.shipmentId)}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {getAlertTruckNumber(alert.truckId)}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {formatTemperature(alert.temperatureCelsius)}
                        {" · "}
                        Deviation:{" "}
                        {formatTemperature(alert.deviationCelsius)}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                        <Clock size={12} />
                        {formatTemperatureDate(alert.triggeredAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <ConditionBadge condition={alert.condition} />

                    <AlertStatusBadge status={alert.status} />

                    <ChevronRight
                      size={18}
                      className="text-slate-400"
                    />
                  </div>
                </button>
              ))}
            </div>

            <Pagination
              page={alertPage}
              total={totalAlerts}
              limit={PAGE_LIMIT}
              onPageChange={handleAlertPageChange}
            />
          </>
        )}
      </section>

      {/* MODALS */}

      {isCreateModalOpen && (
        <CreateTemperatureReadingModal
          onClose={() => setIsCreateModalOpen(false)}
          onCreated={handleReadingCreated}
        />
      )}

      {selectedAlertId && (
        <TemperatureAlertDetailsDrawer
          alertId={selectedAlertId}
          onClose={() => setSelectedAlertId(null)}
        />
      )}
    </div>
  );
}
</CodeBlock>

## Step 2 — Build test

```bash
npm run build
```

এবার design আগের মতো সাদা থাকবে। Refresh button সব temperature query আবার fetch করবে এবং দুইটি table-এর pagination আলাদাভাবে কাজ করবে।

**এখন শুধু এই ফাইলটি বসিয়ে `done` বলো।** এরপর build error থাকলে সেগুলো ঠিক করব।

<!-- Original message ID: 434d4a21-e5ac-428f-9363-9a52a586ccc4 -->

---

## Conversation 24: Greeting in Bengali (23)

- **Conversation ID:** `6b28d577-6cfc-83ee-8b0b-98a7fd02f3a8`
- **Started:** 2026-12-21 13:30:00 BDT
- **Last included message:** 2026-12-21 19:12:11 BDT
- **Visible messages included:** 103

### 1. ChatGPT response — 2026-12-21 13:28:14 BDT

বুঝেছি। আগের design-টাই রাখব—**সাদা background, clean table, আগের card layout এবং আগের visual style**। নতুন করে design পরিবর্তন করব না।

শুধু এই পরিবর্তনগুলো থাকবে:

1. Reading History-তে pagination — প্রতি page-এ ১০টি।
2. Temperature Alerts-এ pagination — প্রতি page-এ ১০টি।
3. Header-এ Refresh button।
4. Refresh চাপলে readings, chart এবং alerts সবগুলো আবার fetch হবে।
5. আগের modal, drawer, statistics ও chart থাকবে।

## Step 1 — সম্পূর্ণ `TemperaturePage.tsx`

`apps/web/src/pages/TemperaturePage.tsx`-এর সম্পূর্ণ code replace করো।

<CodeBlock language="tsx" editable>
import { useMemo, useState } from "react";

import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Plus,
  RefreshCw,
  Thermometer,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

import {
  useGetTemperatureReadingsQuery,
  useGetTemperatureAlertsQuery,
} from "../redux/api/temperatureApi";

import type {
  TemperatureAlert,
  TemperatureCondition,
  TemperatureReading,
} from "../redux/types/temperature.types";

import {
  getTemperatureConditionLabel,
  getTemperatureAlertStatusLabel,
  formatTemperature,
  formatTemperatureDate,
  getTemperatureConditionStyles,
  getTemperatureAlertStatusStyles,
  getTemperatureRangeLabel,
} from "../utils/temperature.utils";

import CreateTemperatureReadingModal from "../components/temperature/CreateTemperatureReadingModal";
import TemperatureAlertDetailsDrawer from "../components/temperature/TemperatureAlertDetailsDrawer";

const PAGE_LIMIT = 10;
const MAX_VISIBLE_PAGES = 5;

// =========================================
// PAGINATION
// =========================================

interface PaginationProps {
  page: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
}

function Pagination({
  page,
  total,
  limit,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.ceil(total / limit);

  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  if (total === 0) return null;

  const half = Math.floor(MAX_VISIBLE_PAGES / 2);

  let start = Math.max(1, page - half);
  let end = Math.min(totalPages, start + MAX_VISIBLE_PAGES - 1);

  if (end - start + 1 < MAX_VISIBLE_PAGES) {
    start = Math.max(1, end - MAX_VISIBLE_PAGES + 1);
  }

  const visiblePages = Array.from(
    { length: end - start + 1 },
    (_, index) => start + index
  );

  const buttonClass =
    "flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500">
        Showing{" "}
        <span className="font-semibold text-slate-700">
          {startItem}-{endItem}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-slate-700">
          {total}
        </span>{" "}
        results
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100`}
          disabled={page <= 1}
          onClick={() => onPageChange(1)}
          title="First page"
        >
          <ChevronsLeft size={16} />
        </button>

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100`}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={16} />
          <span className="ml-1 hidden sm:inline">
            Previous
          </span>
        </button>

        {visiblePages.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            onClick={() => onPageChange(pageNumber)}
            aria-current={page === pageNumber ? "page" : undefined}
            className={`${buttonClass} ${
              page === pageNumber
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            {pageNumber}
          </button>
        ))}

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100`}
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <span className="mr-1 hidden sm:inline">
            Next
          </span>
          <ChevronRight size={16} />
        </button>

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100`}
          disabled={page >= totalPages}
          onClick={() => onPageChange(totalPages)}
          title="Last page"
        >
          <ChevronsRight size={16} />
        </button>
      </div>
    </div>
  );
}

// =========================================
// STAT CARD
// =========================================

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconClass,
}: {
  title: string;
  value: number | string;
  description: string;
  icon: typeof Activity;
  iconClass: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-bold text-slate-900">
            {value}
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            {description}
          </p>
        </div>

        <div className={`rounded-lg p-3 ${iconClass}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

// =========================================
// CONDITION BADGE
// =========================================

function ConditionBadge({
  condition,
}: {
  condition: TemperatureCondition;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getTemperatureConditionStyles(
        condition
      )}`}
    >
      {getTemperatureConditionLabel(condition)}
    </span>
  );
}

// =========================================
// ALERT STATUS BADGE
// =========================================

function AlertStatusBadge({
  status,
}: {
  status: TemperatureAlert["status"];
}) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getTemperatureAlertStatusStyles(
        status
      )}`}
    >
      {getTemperatureAlertStatusLabel(status)}
    </span>
  );
}

// =========================================
// REFERENCE HELPERS
// =========================================

function getShipmentNumber(
  shipmentId: TemperatureReading["shipmentId"]
): string {
  return typeof shipmentId === "object"
    ? shipmentId.shipmentNumber
    : shipmentId;
}

function getTruckNumber(
  truckId: TemperatureReading["truckId"]
): string {
  return typeof truckId === "object"
    ? truckId.truckNumber
    : truckId;
}

function getAlertShipmentNumber(
  shipmentId: TemperatureAlert["shipmentId"]
): string {
  return typeof shipmentId === "object"
    ? shipmentId.shipmentNumber
    : shipmentId;
}

function getAlertTruckNumber(
  truckId: TemperatureAlert["truckId"]
): string {
  return typeof truckId === "object"
    ? truckId.truckNumber
    : truckId;
}

// =========================================
// TEMPERATURE CHART
// =========================================

function TemperatureChart({
  readings,
}: {
  readings: TemperatureReading[];
}) {
  const chartReadings = useMemo(
    () => [...readings].reverse(),
    [readings]
  );

  if (chartReadings.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        No temperature readings available yet.
      </div>
    );
  }

  const values = chartReadings.map((reading) =>
    Number(reading.temperatureCelsius)
  );

  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const difference = maxValue - minValue || 1;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>Temperature trend</span>
        <span>°C</span>
      </div>

      <div className="flex h-56 items-end gap-2 overflow-x-auto border-b border-l border-slate-200 px-3">
        {chartReadings.map((reading, index) => {
          const temperature = Number(
            reading.temperatureCelsius
          );

          const height =
            15 +
            ((temperature - minValue) / difference) * 75;

          const barColor =
            reading.condition === "NORMAL"
              ? "bg-emerald-500"
              : "bg-red-500";

          return (
            <div
              key={reading._id}
              className="flex h-full min-w-8 flex-1 flex-col items-center justify-end gap-2"
              title={`${formatTemperature(
                temperature
              )} - ${getTemperatureConditionLabel(
                reading.condition
              )}`}
            >
              <span className="text-[10px] text-slate-500">
                {formatTemperature(temperature)}
              </span>

              <div
                className={`w-full max-w-10 rounded-t-md ${barColor}`}
                style={{ height: `${height}%` }}
              />

              <span className="text-[10px] text-slate-400">
                {index + 1}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-slate-500">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
          Normal
        </span>

        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-red-500" />
          Temperature deviation
        </span>
      </div>
    </div>
  );
}

// =========================================
// MAIN PAGE
// =========================================

export default function TemperaturePage() {
  const [readingPage, setReadingPage] = useState(1);
  const [alertPage, setAlertPage] = useState(1);

  const [isCreateModalOpen, setIsCreateModalOpen] =
    useState(false);

  const [selectedAlertId, setSelectedAlertId] =
    useState<string | null>(null);

  // READINGS
  const {
    data: readingData,
    isLoading: isReadingsLoading,
    isError: hasReadingError,
    isFetching: isReadingsFetching,
    refetch: refetchReadings,
  } = useGetTemperatureReadingsQuery({
    page: readingPage,
    limit: PAGE_LIMIT,
  });

  // CHART
  const {
    data: chartReadingData,
    isLoading: isChartLoading,
    refetch: refetchChart,
  } = useGetTemperatureReadingsQuery({
    page: 1,
    limit: 10,
  });

  // ALERTS
  const {
    data: alertData,
    isLoading: isAlertsLoading,
    isError: hasAlertError,
    isFetching: isAlertsFetching,
    refetch: refetchAlerts,
  } = useGetTemperatureAlertsQuery({
    page: alertPage,
    limit: PAGE_LIMIT,
  });

  // OPEN ALERT COUNT
  const {
    data: openAlertData,
    refetch: refetchOpenAlerts,
  } = useGetTemperatureAlertsQuery({
    page: 1,
    limit: 1,
    status: "OPEN",
  });

  // ACKNOWLEDGED ALERT COUNT
  const {
    data: acknowledgedAlertData,
    refetch: refetchAcknowledgedAlerts,
  } = useGetTemperatureAlertsQuery({
    page: 1,
    limit: 1,
    status: "ACKNOWLEDGED",
  });

  // RESPONSE DATA
  const readings = readingData?.readings ?? [];
  const alerts = alertData?.alerts ?? [];
  const chartReadings = chartReadingData?.readings ?? [];

  const totalReadings =
    readingData?.pagination?.total ?? 0;

  const totalAlerts =
    alertData?.pagination?.total ?? 0;

  const openAlerts =
    openAlertData?.pagination?.total ?? 0;

  const acknowledgedAlerts =
    acknowledgedAlertData?.pagination?.total ?? 0;

  const abnormalReadings = useMemo(
    () =>
      readings.filter(
        (reading) => reading.condition !== "NORMAL"
      ).length,
    [readings]
  );

  // REFRESH ALL DATA
  const handleRefresh = () => {
    refetchReadings();
    refetchChart();
    refetchAlerts();
    refetchOpenAlerts();
    refetchAcknowledgedAlerts();
  };

  const isRefreshing =
    isReadingsFetching || isAlertsFetching;

  // PAGINATION HANDLERS
  const handleReadingPageChange = (nextPage: number) => {
    const totalPages = Math.ceil(
      totalReadings / PAGE_LIMIT
    );

    if (nextPage < 1 || nextPage > totalPages) return;

    setReadingPage(nextPage);
  };

  const handleAlertPageChange = (nextPage: number) => {
    const totalPages = Math.ceil(
      totalAlerts / PAGE_LIMIT
    );

    if (nextPage < 1 || nextPage > totalPages) return;

    setAlertPage(nextPage);
  };

  // AFTER READING CREATED
  const handleReadingCreated = () => {
    setReadingPage(1);
    setAlertPage(1);
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* HEADER */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Thermometer className="text-blue-600" size={25} />

            <h1 className="text-2xl font-bold text-slate-900">
              Temperature Monitoring
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Monitor shipment temperatures and manage temperature alerts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={isRefreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Record Temperature
          </button>
        </div>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Readings"
          value={totalReadings}
          description="Recorded temperature readings"
          icon={Activity}
          iconClass="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Abnormal Readings"
          value={abnormalReadings}
          description="On the current readings page"
          icon={AlertTriangle}
          iconClass="bg-red-50 text-red-600"
        />

        <StatCard
          title="Open Alerts"
          value={openAlerts}
          description="Alerts awaiting acknowledgement"
          icon={AlertTriangle}
          iconClass="bg-amber-50 text-amber-600"
        />

        <StatCard
          title="Acknowledged Alerts"
          value={acknowledgedAlerts}
          description="Alerts awaiting resolution"
          icon={CheckCircle2}
          iconClass="bg-emerald-50 text-emerald-600"
        />
      </div>

      {/* CHART */}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Temperature Trend
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Latest 10 temperature readings
            </p>
          </div>

          <TrendingUp className="text-blue-600" size={21} />
        </div>

        {isChartLoading ? (
          <div className="flex h-56 items-center justify-center text-sm text-slate-500">
            Loading chart...
          </div>
        ) : (
          <TemperatureChart readings={chartReadings} />
        )}
      </section>

      {/* READING HISTORY */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Temperature Reading History
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Latest recorded temperature readings
            </p>
          </div>

          <span className="text-sm font-medium text-slate-500">
            Total: {totalReadings}
          </span>
        </div>

        {isReadingsLoading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading temperature readings...
          </div>
        ) : hasReadingError ? (
          <div className="p-10 text-center text-sm text-red-500">
            Failed to load temperature readings.
          </div>
        ) : readings.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No temperature readings found.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Shipment</th>
                    <th className="px-5 py-3">Truck</th>
                    <th className="px-5 py-3">Temperature</th>
                    <th className="px-5 py-3">Required Range</th>
                    <th className="px-5 py-3">Condition</th>
                    <th className="px-5 py-3">Source</th>
                    <th className="px-5 py-3">Recorded At</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {readings.map((reading) => (
                    <tr
                      key={reading._id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-medium text-slate-800">
                        {getShipmentNumber(reading.shipmentId)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {getTruckNumber(reading.truckId)}
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {formatTemperature(reading.temperatureCelsius)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {getTemperatureRangeLabel(
                          reading.minAllowedCelsius,
                          reading.maxAllowedCelsius
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <ConditionBadge condition={reading.condition} />
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {reading.source}
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {formatTemperatureDate(reading.recordedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              page={readingPage}
              total={totalReadings}
              limit={PAGE_LIMIT}
              onPageChange={handleReadingPageChange}
            />
          </>
        )}
      </section>

      {/* TEMPERATURE ALERTS */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Temperature Alerts
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Review and manage temperature deviation alerts
            </p>
          </div>

          <span className="text-sm font-medium text-slate-500">
            Total: {totalAlerts}
          </span>
        </div>

        {isAlertsLoading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading temperature alerts...
          </div>
        ) : hasAlertError ? (
          <div className="p-10 text-center text-sm text-red-500">
            Failed to load temperature alerts.
          </div>
        ) : alerts.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            <CheckCircle2
              className="mx-auto mb-2 text-emerald-500"
              size={28}
            />
            No temperature alerts found.
          </div>
        ) : (
          <>
            <div className="divide-y divide-slate-100">
              {alerts.map((alert) => (
                <button
                  key={alert._id}
                  type="button"
                  onClick={() => setSelectedAlertId(alert._id)}
                  className="flex w-full flex-col gap-3 p-5 text-left transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="mt-1 rounded-lg bg-red-50 p-2 text-red-600">
                      {alert.condition === "ABOVE_RANGE" ? (
                        <TrendingUp size={19} />
                      ) : (
                        <TrendingDown size={19} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800">
                        {getAlertShipmentNumber(alert.shipmentId)}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {getAlertTruckNumber(alert.truckId)}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {formatTemperature(alert.temperatureCelsius)}
                        {" · "}
                        Deviation:{" "}
                        {formatTemperature(alert.deviationCelsius)}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                        <Clock size={12} />
                        {formatTemperatureDate(alert.triggeredAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <ConditionBadge condition={alert.condition} />

                    <AlertStatusBadge status={alert.status} />

                    <ChevronRight
                      size={18}
                      className="text-slate-400"
                    />
                  </div>
                </button>
              ))}
            </div>

            <Pagination
              page={alertPage}
              total={totalAlerts}
              limit={PAGE_LIMIT}
              onPageChange={handleAlertPageChange}
            />
          </>
        )}
      </section>

      {/* MODALS */}

      {isCreateModalOpen && (
        <CreateTemperatureReadingModal
          onClose={() => setIsCreateModalOpen(false)}
          onCreated={handleReadingCreated}
        />
      )}

      {selectedAlertId && (
        <TemperatureAlertDetailsDrawer
          alertId={selectedAlertId}
          onClose={() => setSelectedAlertId(null)}
        />
      )}
    </div>
  );
}
</CodeBlock>

## Step 2 — Build test

```bash
npm run build
```

এবার design আগের মতো সাদা থাকবে। Refresh button সব temperature query আবার fetch করবে এবং দুইটি table-এর pagination আলাদাভাবে কাজ করবে।

**এখন শুধু এই ফাইলটি বসিয়ে `done` বলো।** এরপর build error থাকলে সেগুলো ঠিক করব।

<!-- Original message ID: 434d4a21-e5ac-428f-9363-9a52a586ccc4 -->

### 2. User prompt / input — 2026-12-21 13:30:29 BDT

## Temperature Trend

er chartsit ta ager tai to valo chilo protom jeta disila

<!-- Original message ID: df2676be-424f-4dc0-a7cd-bba1d7cb80bf -->

### 3. ChatGPT response — 2026-12-21 13:30:30 BDT

হ্যাঁ, তাহলে **Temperature Trend** chart-টা প্রথমে যেটা দিয়েছিলাম, সেটাতেই ফিরে যাব। 

বাকি design আগের মতোই সাদা রাখব। শুধু pagination ও Refresh button থাকবে—অন্য কোনো design পরিবর্তন করব না।

`Temperature Trend`-এর প্রথম chart-এর design-টাই restore করব, নতুন chart design নয়।

<!-- Original message ID: 6e39b60c-8083-474e-a1a4-be296cbead3d -->

### 4. User prompt / input — 2026-12-21 13:31:31 BDT

import { useMemo, useState } from "react";

import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Plus,
  RefreshCw,
  Thermometer,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

import {
  useGetTemperatureReadingsQuery,
  useGetTemperatureAlertsQuery,
} from "../redux/api/temperatureApi";

import type {
  TemperatureAlert,
  TemperatureCondition,
  TemperatureReading,
} from "../redux/types/temperature.types";

import {
  getTemperatureConditionLabel,
  getTemperatureAlertStatusLabel,
  formatTemperature,
  formatTemperatureDate,
  getTemperatureConditionStyles,
  getTemperatureAlertStatusStyles,
  getTemperatureRangeLabel,
} from "../utils/temperature.utils";

import CreateTemperatureReadingModal from "../components/temperature/CreateTemperatureReadingModal";
import TemperatureAlertDetailsDrawer from "../components/temperature/TemperatureAlertDetailsDrawer";

const PAGE_LIMIT = 10;
const MAX_VISIBLE_PAGES = 5;

// =========================================
// PAGINATION
// =========================================

interface PaginationProps {
  page: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
}

function Pagination({
  page,
  total,
  limit,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.ceil(total / limit);

  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  if (total === 0) return null;

  const half = Math.floor(MAX_VISIBLE_PAGES / 2);

  let start = Math.max(1, page - half);
  let end = Math.min(totalPages, start + MAX_VISIBLE_PAGES - 1);

  if (end - start + 1 < MAX_VISIBLE_PAGES) {
    start = Math.max(1, end - MAX_VISIBLE_PAGES + 1);
  }

  const visiblePages = Array.from(
    { length: end - start + 1 },
    (_, index) => start + index
  );

  const buttonClass =
    "flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500">
        Showing{" "}
        <span className="font-semibold text-slate-700">
          {startItem}-{endItem}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-slate-700">
          {total}
        </span>{" "}
        results
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100`}
          disabled={page <= 1}
          onClick={() => onPageChange(1)}
          title="First page"
        >
          <ChevronsLeft size={16} />
        </button>

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100`}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={16} />
          <span className="ml-1 hidden sm:inline">
            Previous
          </span>
        </button>

        {visiblePages.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            onClick={() => onPageChange(pageNumber)}
            aria-current={page === pageNumber ? "page" : undefined}
            className={`${buttonClass} ${
              page === pageNumber
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            {pageNumber}
          </button>
        ))}

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100`}
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <span className="mr-1 hidden sm:inline">
            Next
          </span>
          <ChevronRight size={16} />
        </button>

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100`}
          disabled={page >= totalPages}
          onClick={() => onPageChange(totalPages)}
          title="Last page"
        >
          <ChevronsRight size={16} />
        </button>
      </div>
    </div>
  );
}

// =========================================
// STAT CARD
// =========================================

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconClass,
}: {
  title: string;
  value: number | string;
  description: string;
  icon: typeof Activity;
  iconClass: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-bold text-slate-900">
            {value}
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            {description}
          </p>
        </div>

        <div className={`rounded-lg p-3 ${iconClass}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

// =========================================
// CONDITION BADGE
// =========================================

function ConditionBadge({
  condition,
}: {
  condition: TemperatureCondition;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getTemperatureConditionStyles(
        condition
      )}`}
    >
      {getTemperatureConditionLabel(condition)}
    </span>
  );
}

// =========================================
// ALERT STATUS BADGE
// =========================================

function AlertStatusBadge({
  status,
}: {
  status: TemperatureAlert["status"];
}) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getTemperatureAlertStatusStyles(
        status
      )}`}
    >
      {getTemperatureAlertStatusLabel(status)}
    </span>
  );
}

// =========================================
// REFERENCE HELPERS
// =========================================

function getShipmentNumber(
  shipmentId: TemperatureReading["shipmentId"]
): string {
  return typeof shipmentId === "object"
    ? shipmentId.shipmentNumber
    : shipmentId;
}

function getTruckNumber(
  truckId: TemperatureReading["truckId"]
): string {
  return typeof truckId === "object"
    ? truckId.truckNumber
    : truckId;
}

function getAlertShipmentNumber(
  shipmentId: TemperatureAlert["shipmentId"]
): string {
  return typeof shipmentId === "object"
    ? shipmentId.shipmentNumber
    : shipmentId;
}

function getAlertTruckNumber(
  truckId: TemperatureAlert["truckId"]
): string {
  return typeof truckId === "object"
    ? truckId.truckNumber
    : truckId;
}

// =========================================
// TEMPERATURE CHART
// =========================================

function TemperatureChart({
  readings,
}: {
  readings: TemperatureReading[];
}) {
  const chartReadings = useMemo(
    () => [...readings].reverse(),
    [readings]
  );

  if (chartReadings.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        No temperature readings available yet.
      </div>
    );
  }

  const values = chartReadings.map((reading) =>
    Number(reading.temperatureCelsius)
  );

  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const difference = maxValue - minValue || 1;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>Temperature trend</span>
        <span>°C</span>
      </div>

      <div className="flex h-56 items-end gap-2 overflow-x-auto border-b border-l border-slate-200 px-3">
        {chartReadings.map((reading, index) => {
          const temperature = Number(
            reading.temperatureCelsius
          );

          const height =
            15 +
            ((temperature - minValue) / difference) * 75;

          const barColor =
            reading.condition === "NORMAL"
              ? "bg-emerald-500"
              : "bg-red-500";

          return (
            <div
              key={reading._id}
              className="flex h-full min-w-8 flex-1 flex-col items-center justify-end gap-2"
              title={`${formatTemperature(
                temperature
              )} - ${getTemperatureConditionLabel(
                reading.condition
              )}`}
            >
              <span className="text-[10px] text-slate-500">
                {formatTemperature(temperature)}
              </span>

              <div
                className={`w-full max-w-10 rounded-t-md ${barColor}`}
                style={{ height: `${height}%` }}
              />

              <span className="text-[10px] text-slate-400">
                {index + 1}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-slate-500">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
          Normal
        </span>

        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-red-500" />
          Temperature deviation
        </span>
      </div>
    </div>
  );
}

// =========================================
// MAIN PAGE
// =========================================

export default function TemperaturePage() {
  const [readingPage, setReadingPage] = useState(1);
  const [alertPage, setAlertPage] = useState(1);

  const [isCreateModalOpen, setIsCreateModalOpen] =
    useState(false);

  const [selectedAlertId, setSelectedAlertId] =
    useState<string | null>(null);

  // READINGS
  const {
    data: readingData,
    isLoading: isReadingsLoading,
    isError: hasReadingError,
    isFetching: isReadingsFetching,
    refetch: refetchReadings,
  } = useGetTemperatureReadingsQuery({
    page: readingPage,
    limit: PAGE_LIMIT,
  });

  // CHART
  const {
    data: chartReadingData,
    isLoading: isChartLoading,
    refetch: refetchChart,
  } = useGetTemperatureReadingsQuery({
    page: 1,
    limit: 10,
  });

  // ALERTS
  const {
    data: alertData,
    isLoading: isAlertsLoading,
    isError: hasAlertError,
    isFetching: isAlertsFetching,
    refetch: refetchAlerts,
  } = useGetTemperatureAlertsQuery({
    page: alertPage,
    limit: PAGE_LIMIT,
  });

  // OPEN ALERT COUNT
  const {
    data: openAlertData,
    refetch: refetchOpenAlerts,
  } = useGetTemperatureAlertsQuery({
    page: 1,
    limit: 1,
    status: "OPEN",
  });

  // ACKNOWLEDGED ALERT COUNT
  const {
    data: acknowledgedAlertData,
    refetch: refetchAcknowledgedAlerts,
  } = useGetTemperatureAlertsQuery({
    page: 1,
    limit: 1,
    status: "ACKNOWLEDGED",
  });

  // RESPONSE DATA
  const readings = readingData?.readings ?? [];
  const alerts = alertData?.alerts ?? [];
  const chartReadings = chartReadingData?.readings ?? [];

  const totalReadings =
    readingData?.pagination?.total ?? 0;

  const totalAlerts =
    alertData?.pagination?.total ?? 0;

  const openAlerts =
    openAlertData?.pagination?.total ?? 0;

  const acknowledgedAlerts =
    acknowledgedAlertData?.pagination?.total ?? 0;

  const abnormalReadings = useMemo(
    () =>
      readings.filter(
        (reading) => reading.condition !== "NORMAL"
      ).length,
    [readings]
  );

  // REFRESH ALL DATA
  const handleRefresh = () => {
    refetchReadings();
    refetchChart();
    refetchAlerts();
    refetchOpenAlerts();
    refetchAcknowledgedAlerts();
  };

  const isRefreshing =
    isReadingsFetching || isAlertsFetching;

  // PAGINATION HANDLERS
  const handleReadingPageChange = (nextPage: number) => {
    const totalPages = Math.ceil(
      totalReadings / PAGE_LIMIT
    );

    if (nextPage < 1 || nextPage > totalPages) return;

    setReadingPage(nextPage);
  };

  const handleAlertPageChange = (nextPage: number) => {
    const totalPages = Math.ceil(
      totalAlerts / PAGE_LIMIT
    );

    if (nextPage < 1 || nextPage > totalPages) return;

    setAlertPage(nextPage);
  };

  // AFTER READING CREATED
  const handleReadingCreated = () => {
    setReadingPage(1);
    setAlertPage(1);
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* HEADER */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Thermometer className="text-blue-600" size={25} />

            <h1 className="text-2xl font-bold text-slate-900">
              Temperature Monitoring
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Monitor shipment temperatures and manage temperature alerts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={isRefreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Record Temperature
          </button>
        </div>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Readings"
          value={totalReadings}
          description="Recorded temperature readings"
          icon={Activity}
          iconClass="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Abnormal Readings"
          value={abnormalReadings}
          description="On the current readings page"
          icon={AlertTriangle}
          iconClass="bg-red-50 text-red-600"
        />

        <StatCard
          title="Open Alerts"
          value={openAlerts}
          description="Alerts awaiting acknowledgement"
          icon={AlertTriangle}
          iconClass="bg-amber-50 text-amber-600"
        />

        <StatCard
          title="Acknowledged Alerts"
          value={acknowledgedAlerts}
          description="Alerts awaiting resolution"
          icon={CheckCircle2}
          iconClass="bg-emerald-50 text-emerald-600"
        />
      </div>

      {/* CHART */}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Temperature Trend
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Latest 10 temperature readings
            </p>
          </div>

          <TrendingUp className="text-blue-600" size={21} />
        </div>

        {isChartLoading ? (
          <div className="flex h-56 items-center justify-center text-sm text-slate-500">
            Loading chart...
          </div>
        ) : (
          <TemperatureChart readings={chartReadings} />
        )}
      </section>

      {/* READING HISTORY */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Temperature Reading History
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Latest recorded temperature readings
            </p>
          </div>

          <span className="text-sm font-medium text-slate-500">
            Total: {totalReadings}
          </span>
        </div>

        {isReadingsLoading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading temperature readings...
          </div>
        ) : hasReadingError ? (
          <div className="p-10 text-center text-sm text-red-500">
            Failed to load temperature readings.
          </div>
        ) : readings.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No temperature readings found.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Shipment</th>
                    <th className="px-5 py-3">Truck</th>
                    <th className="px-5 py-3">Temperature</th>
                    <th className="px-5 py-3">Required Range</th>
                    <th className="px-5 py-3">Condition</th>
                    <th className="px-5 py-3">Source</th>
                    <th className="px-5 py-3">Recorded At</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {readings.map((reading) => (
                    <tr
                      key={reading._id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-medium text-slate-800">
                        {getShipmentNumber(reading.shipmentId)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {getTruckNumber(reading.truckId)}
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {formatTemperature(reading.temperatureCelsius)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {getTemperatureRangeLabel(
                          reading.minAllowedCelsius,
                          reading.maxAllowedCelsius
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <ConditionBadge condition={reading.condition} />
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {reading.source}
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {formatTemperatureDate(reading.recordedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              page={readingPage}
              total={totalReadings}
              limit={PAGE_LIMIT}
              onPageChange={handleReadingPageChange}
            />
          </>
        )}
      </section>

      {/* TEMPERATURE ALERTS */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Temperature Alerts
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Review and manage temperature deviation alerts
            </p>
          </div>

          <span className="text-sm font-medium text-slate-500">
            Total: {totalAlerts}
          </span>
        </div>

        {isAlertsLoading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading temperature alerts...
          </div>
        ) : hasAlertError ? (
          <div className="p-10 text-center text-sm text-red-500">
            Failed to load temperature alerts.
          </div>
        ) : alerts.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            <CheckCircle2
              className="mx-auto mb-2 text-emerald-500"
              size={28}
            />
            No temperature alerts found.
          </div>
        ) : (
          <>
            <div className="divide-y divide-slate-100">
              {alerts.map((alert) => (
                <button
                  key={alert._id}
                  type="button"
                  onClick={() => setSelectedAlertId(alert._id)}
                  className="flex w-full flex-col gap-3 p-5 text-left transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="mt-1 rounded-lg bg-red-50 p-2 text-red-600">
                      {alert.condition === "ABOVE_RANGE" ? (
                        <TrendingUp size={19} />
                      ) : (
                        <TrendingDown size={19} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800">
                        {getAlertShipmentNumber(alert.shipmentId)}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {getAlertTruckNumber(alert.truckId)}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {formatTemperature(alert.temperatureCelsius)}
                        {" · "}
                        Deviation:{" "}
                        {formatTemperature(alert.deviationCelsius)}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                        <Clock size={12} />
                        {formatTemperatureDate(alert.triggeredAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <ConditionBadge condition={alert.condition} />

                    <AlertStatusBadge status={alert.status} />

                    <ChevronRight
                      size={18}
                      className="text-slate-400"
                    />
                  </div>
                </button>
              ))}
            </div>

            <Pagination
              page={alertPage}
              total={totalAlerts}
              limit={PAGE_LIMIT}
              onPageChange={handleAlertPageChange}
            />
          </>
        )}
      </section>

      {/* MODALS */}

      {isCreateModalOpen && (
        <CreateTemperatureReadingModal
          onClose={() => setIsCreateModalOpen(false)}
          onCreated={handleReadingCreated}
        />
      )}

      {selectedAlertId && (
        <TemperatureAlertDetailsDrawer
          alertId={selectedAlertId}
          onClose={() => setSelectedAlertId(null)}
        />
      )}
    </div>
  );
}

sob thik rekhe ager tai sudu chart ta daow

<!-- Original message ID: c5997a70-86f7-4de3-aede-a59031252ae8 -->

### 5. ChatGPT response — 2026-12-21 13:31:31 BDT

ঠিক আছে। তোমার দেওয়া `TemperaturePage.tsx`-এর **বাকি সবকিছু অপরিবর্তিত থাকবে**—Pagination, Refresh button, white design, table, alerts সব একই থাকবে।

শুধু `TemperatureChart` component-টা প্রথমে দেওয়া chart design দিয়ে replace করো।

তবে প্রথম chart-এর exact code এই মেসেজে নেই। ভুল chart দিয়ে আবার design পরিবর্তন করতে চাই না। আগের chart-এর screenshot বা প্রথম দেওয়া `TemperatureChart` code-টা পাঠাও। আমি শুধু ওই component-টাই replace করে দেব, অন্য কিছু পরিবর্তন করব না।

<!-- Original message ID: e056b4ba-1e83-4c5d-9af4-186e1d2b93b4 -->

### 6. User prompt / input — 2026-12-21 13:33:50 BDT

tumi kore daow screenshort nai...line chart

<!-- Original message ID: ccd30703-179e-4405-a6a5-c4e8f355257b -->

### 7. ChatGPT response — 2026-12-21 13:33:50 BDT

ঠিক আছে। এবার **Bar Chart-এর পরিবর্তে Line Chart** করে দিচ্ছি। তোমার বাকি সব কোড অপরিবর্তিত থাকবে।

প্রথমে এই import যোগ করো:

```tsx
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
```

এরপর শুধু তোমার বর্তমান `TemperatureChart` component-টি নিচের code দিয়ে সম্পূর্ণ replace করো।

<CodeBlock language="tsx" editable>
function TemperatureChart({
  readings,
}: {
  readings: TemperatureReading[];
}) {
  const chartData = useMemo(
    () =>
      [...readings]
        .reverse()
        .map((reading, index) => ({
          name: `#${index + 1}`,
          temperature: Number(reading.temperatureCelsius),
          condition: reading.condition,
          recordedAt: formatTemperatureDate(reading.recordedAt),
        })),
    [readings]
  );

  if (chartData.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        No temperature readings available yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>Temperature trend</span>
        <span>°C</span>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 15, right: 20, left: 0, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#e2e8f0"
              vertical={false}
            />

            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: "#64748b" }}
              axisLine={{ stroke: "#cbd5e1" }}
              tickLine={false}
            />

            <YAxis
              domain={["auto", "auto"]}
              tick={{ fontSize: 11, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
              width={45}
              tickFormatter={(value) => `${value}°`}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "10px",
                fontSize: "12px",
              }}
              labelStyle={{
                color: "#334155",
                fontWeight: 600,
              }}
              formatter={(value) => [
                `${formatTemperature(Number(value))}`,
                "Temperature",
              ]}
              labelFormatter={(label, payload) =>
                payload?.[0]?.payload?.recordedAt || label
              }
            />

            <Line
              type="monotone"
              dataKey="temperature"
              stroke="#2563eb"
              strokeWidth={3}
              dot={{
                r: 4,
                fill: "#2563eb",
                stroke: "#ffffff",
                strokeWidth: 2,
              }}
              activeDot={{
                r: 7,
                fill: "#2563eb",
                stroke: "#dbeafe",
                strokeWidth: 4,
              }}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
        <span className="flex items-center gap-2">
          <span className="h-0.5 w-5 rounded bg-blue-600" />
          Temperature trend
        </span>
      </div>
    </div>
  );
}
</CodeBlock>

এতে থাকবে:
- Smooth blue line chart
- Temperature অনুযায়ী automatic Y-axis
- Hover করলে temperature ও recorded date
- Responsive layout
- আগের white design

**বাকি কোনো component বা pagination পরিবর্তন করবে না।**

<!-- Original message ID: 38c8c09b-d62a-4ca3-8d47-0978c69a0ce3 -->

### 8. User prompt / input — 2026-12-21 16:16:31 BDT

done...akhon next step niye kaj kora uchit

<!-- Original message ID: af4d48fe-bfe6-48a5-ae21-6dd0294876b7 -->

### 9. ChatGPT response — 2026-12-21 16:16:44 BDT

এখন আমাদের **Cold Chain Platform-এর Frontend-এর পরবর্তী গুরুত্বপূর্ণ কাজ হবে Emergency & Rescue Management UI**।

Temperature Monitoring-এর কাজ শেষ করার পর আমার প্রস্তাবিত implementation order:

1. <badge color="success">Completed</badge> Temperature Monitoring
2. **Emergency Management** — Emergency list, details, status, triage score।
3. **Rescue Management** — Rescue plan generate, approve/reject, execute এবং transfer confirmation।
4. Dashboard-এর real API integration ও statistics verification।
5. Responsive UI, error handling এবং final testing।

### এখন যে কাজটি শুরু করব

**Emergency Management Page**

প্রথমে existing frontend structure দেখে নেব, তারপর এক ফাইল করে কাজ করব। Backend-এর existing API ও data structure অনুযায়ী UI তৈরি করব—নতুন করে অপ্রয়োজনীয় API বানাব না।

প্রথমে `apps/web/src/pages` folder-এর বর্তমান file list পাঠাও। তাহলে existing structure অনুযায়ী পরবর্তী ফাইলটি শুরু করতে পারব।

<!-- Original message ID: 7e09bdd6-4d43-40e3-854c-5fe08b1ab707 -->

### 10. User prompt / input — 2026-12-21 16:18:04 BDT

audit-logs api to akhono intregration kora hoi nai...eita kokhon suru korba?

<!-- Original message ID: f2af89e5-f324-4d7f-9bcc-fa791d15d8e9 -->

### 11. ChatGPT response — 2026-12-21 16:18:21 BDT

একদম ঠিক বলেছ। **Audit Logs API Integration এখনো বাকি—এটা Emergency & Rescue UI-এর আগে করা উচিত।**

কারণ Cold Chain Platform-এ প্রতিটি গুরুত্বপূর্ণ operation-এর history ও accountability দেখানো জরুরি।

### Updated frontend implementation order

1. <badge color="success">Completed</badge> Temperature Monitoring
2. **Audit Logs API Integration** ← এখন শুরু করব
3. Emergency Management UI
4. Rescue Management UI
5. Dashboard statistics ও API integration
6. Final testing এবং responsive improvements

### Audit Logs-এ যা তৈরি করব

- Audit Logs API endpoint integration (RTK Query)
- TypeScript interfaces
- Audit Logs page
- Pagination — প্রতি পেজে সর্বোচ্চ ১০টি
- Entity type filter
- Action filter
- Date range filter
- Actor/user information
- Entity ID ও বিস্তারিত পরিবর্তনের তথ্য
- Refresh button
- Loading, error ও empty states

### প্রথম কাজ

আমাকে এই দুটি backend file-এর code পাঠাও:

1. `audit-log.model.ts`
2. `audit-log.controller.ts`

যদি তোমার file name আলাদা হয়, actual file name-সহ পাঠাবে।

আমরা আগের মতোই **একটি file করে, complete copy-paste code দিয়ে** integration করব।

<!-- Original message ID: dee0ba48-d97e-4db2-b8d8-aea773fdd9fb -->

### 12. User prompt / input — 2026-12-21 16:19:42 BDT

import mongoose, { Schema, Model } from "mongoose";

import {
  IAuditLog,
  AuditAction,
} from "./audit-log.interface";

const auditLogSchema = new Schema<IAuditLog>(
  {
    action: {
      type: String,
      enum: Object.values(AuditAction),
      required: true,
    },

    resourceType: {
      type: String,
      required: true,
      trim: true,
    },

    resourceId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
    },

    actor: {
      type: String,
      required: true,
      trim: true,
      default: "SYSTEM",
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Query indexes
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ resourceType: 1, resourceId: 1, createdAt: -1 });
auditLogSchema.index({ actor: 1, createdAt: -1 });

const AuditLog: Model<IAuditLog> =
  mongoose.models.AuditLog ||
  mongoose.model<IAuditLog>("AuditLog", auditLogSchema);

export default AuditLog;


import { Document, Types } from "mongoose";

export enum AuditAction {
  SHIPMENT_CREATED = "SHIPMENT_CREATED",
  SHIPMENT_ALLOCATED = "SHIPMENT_ALLOCATED",
  SHIPMENT_DISRUPTED = "SHIPMENT_DISRUPTED",
  SHIPMENT_REASSIGNED = "SHIPMENT_REASSIGNED",
  SHIPMENT_CANCELLED = "SHIPMENT_CANCELLED",
  SHIPMENT_DELIVERED = "SHIPMENT_DELIVERED",

  TRUCK_CREATED = "TRUCK_CREATED",
  TRUCK_UPDATED = "TRUCK_UPDATED",
  TRUCK_CAPACITY_RESERVED = "TRUCK_CAPACITY_RESERVED",
  TRUCK_CAPACITY_RELEASED = "TRUCK_CAPACITY_RELEASED",

  DISPATCHER_OVERRIDE = "DISPATCHER_OVERRIDE",
}

export interface IAuditLog extends Document {
  action: AuditAction;

  resourceType: string;
  resourceId: Types.ObjectId;

  actor: string;

  description: string;

  metadata?: Record<string, unknown>;

  createdAt: Date;
  updatedAt: Date;
}


import { Request, Response, NextFunction } from "express";

import AuditLogService from "./audit-log.service";
import { AuditAction } from "./audit-log.interface";
import AppError from "../../utils/AppError";

class AuditLogController {
  // Get all audit logs
  getAllAuditLogs = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const auditLogs =
        await AuditLogService.getAllAuditLogs();

      res.status(200).json({
        success: true,
        message: "Audit logs retrieved successfully",
        data: auditLogs,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get audit logs by resource
  getAuditLogsByResource = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { resourceType, resourceId } = req.params;

      const auditLogs =
        await AuditLogService.getAuditLogsByResource(
          resourceType as string,
          resourceId as string
        );

      res.status(200).json({
        success: true,
        message: "Resource audit logs retrieved successfully",
        data: auditLogs,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get audit logs by action
  getAuditLogsByAction = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const action = req.params.action as AuditAction;

      if (!Object.values(AuditAction).includes(action)) {
        throw new AppError("Invalid audit action", 400);
      }

      const auditLogs =
        await AuditLogService.getAuditLogsByAction(action);

      res.status(200).json({
        success: true,
        message: "Action audit logs retrieved successfully",
        data: auditLogs,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new AuditLogController();

import mongoose, { ClientSession } from "mongoose";

import AuditLog from "./audit-log.model";
import { AuditAction } from "./audit-log.interface";

interface ICreateAuditLogPayload {
  action: AuditAction;
  resourceType: string;
  resourceId: string;
  actor?: string;
  description: string;
  metadata?: Record<string, unknown>;
}

class AuditLogService {
  // Create audit log
  async createAuditLog(
    payload: ICreateAuditLogPayload,
    session?: ClientSession
  ) {
    if (!mongoose.Types.ObjectId.isValid(payload.resourceId)) {
      throw new Error("Invalid audit resource ID");
    }

    const auditLogData = {
      action: payload.action,
      resourceType: payload.resourceType,
      resourceId: payload.resourceId,
      actor: payload.actor || "SYSTEM",
      description: payload.description,
      metadata: payload.metadata || {},
    };

    const [auditLog] = await AuditLog.create(
      [auditLogData],
      session ? { session } : {}
    );

    return auditLog;
  }

  // Get all audit logs
  async getAllAuditLogs() {
    return AuditLog.find().sort({ createdAt: -1 });
  }

  // Get audit logs by resource
  async getAuditLogsByResource(
    resourceType: string,
    resourceId: string
  ) {
    if (!mongoose.Types.ObjectId.isValid(resourceId)) {
      throw new Error("Invalid resource ID");
    }

    return AuditLog.find({
      resourceType,
      resourceId,
    }).sort({ createdAt: -1 });
  }

  // Get audit logs by action
  async getAuditLogsByAction(action: AuditAction) {
    return AuditLog.find({ action }).sort({ createdAt: -1 });
  }
}

export default new AuditLogService();

import { Router } from "express";

import AuditLogController from "./audit-log.controller";

const router = Router();

// Get all audit logs
router.get("/", AuditLogController.getAllAuditLogs);

// Get audit logs by action
router.get(
  "/action/:action",
  AuditLogController.getAuditLogsByAction
);

// Get audit logs by resource
router.get(
  "/resource/:resourceType/:resourceId",
  AuditLogController.getAuditLogsByResource
);

export default router;

<!-- Original message ID: bbe1ab72-9595-4c58-8f74-044d9d0b2827 -->

### 13. ChatGPT response — 2026-12-21 16:19:45 BDT

তোমার দেওয়া Backend code দেখে একটা গুরুত্বপূর্ণ বিষয় পাওয়া গেছে।

বর্তমানে Audit Logs API-তে তিনটি endpoint আছে:

- `GET /api/audit-logs` — সব logs
- `GET /api/audit-logs/action/:action` — action অনুযায়ী logs
- `GET /api/audit-logs/resource/:resourceType/:resourceId` — resource অনুযায়ী logs

তবে এখনো **server-side pagination, date filter, actor filter এবং resource type filter নেই।**

আমরা এগুলো Backend-এ যোগ করে তারপর Frontend RTK Query integration করব। এতে সব audit log একসঙ্গে frontend-এ load করতে হবে না।

### Step 1: `audit-log.service.ts`

প্রথমে এই ফাইলটি সম্পূর্ণ replace করো।

<CodeBlock language="typescript" editable>
import mongoose, { ClientSession, FilterQuery } from "mongoose";

import AuditLog from "./audit-log.model";
import { AuditAction, IAuditLog } from "./audit-log.interface";

interface ICreateAuditLogPayload {
  action: AuditAction;
  resourceType: string;
  resourceId: string;
  actor?: string;
  description: string;
  metadata?: Record<string, unknown>;
}

export interface IAuditLogQuery {
  page?: number;
  limit?: number;
  action?: AuditAction;
  resourceType?: string;
  actor?: string;
  startDate?: string;
  endDate?: string;
}

class AuditLogService {
  // Create audit log
  async createAuditLog(
    payload: ICreateAuditLogPayload,
    session?: ClientSession
  ) {
    if (!mongoose.Types.ObjectId.isValid(payload.resourceId)) {
      throw new Error("Invalid audit resource ID");
    }

    const auditLogData = {
      action: payload.action,
      resourceType: payload.resourceType,
      resourceId: payload.resourceId,
      actor: payload.actor || "SYSTEM",
      description: payload.description,
      metadata: payload.metadata || {},
    };

    const [auditLog] = await AuditLog.create(
      [auditLogData],
      session ? { session } : {}
    );

    return auditLog;
  }

  // Get all audit logs with pagination and filters
  async getAllAuditLogs(query: IAuditLogQuery = {}) {
    const page = Math.max(1, Number(query.page) || 1);

    const limit = Math.min(
      100,
      Math.max(1, Number(query.limit) || 10)
    );

    const skip = (page - 1) * limit;

    const filter: FilterQuery<IAuditLog> = {};

    if (query.action) {
      filter.action = query.action;
    }

    if (query.resourceType) {
      filter.resourceType = query.resourceType;
    }

    if (query.actor) {
      filter.actor = {
        $regex: query.actor,
        $options: "i",
      };
    }

    // Date range filter
    if (query.startDate || query.endDate) {
      const createdAt: {
        $gte?: Date;
        $lte?: Date;
      } = {};

      if (query.startDate) {
        createdAt.$gte = new Date(query.startDate);
      }

      if (query.endDate) {
        createdAt.$lte = new Date(query.endDate);
      }

      filter.createdAt = createdAt;
    }

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      AuditLog.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      logs,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  // Get audit logs by resource
  async getAuditLogsByResource(
    resourceType: string,
    resourceId: string
  ) {
    if (!mongoose.Types.ObjectId.isValid(resourceId)) {
      throw new Error("Invalid resource ID");
    }

    return AuditLog.find({
      resourceType,
      resourceId,
    }).sort({ createdAt: -1 });
  }

  // Get audit logs by action
  async getAuditLogsByAction(action: AuditAction) {
    return AuditLog.find({ action }).sort({ createdAt: -1 });
  }
}

export default new AuditLogService();
</CodeBlock>

### এই Service-এ যা যোগ হলো

- Default pagination: প্রতি পেজে ১০টি।
- Maximum limit: ১০০।
- Action filter
- Resource type filter
- Actor filter (case-insensitive)
- Start date এবং end date filter
- Total count ও total pages
- Previous/Next page information

**এখন শুধু এই ফাইলটি save করে `done` বলো।** এরপর `audit-log.controller.ts` update করব, যাতে API query parameters গ্রহণ করতে পারে।

<!-- Original message ID: 4672eb01-00c2-445a-b4b8-eae6ffe7d59c -->

### 14. User prompt / input — 2026-12-21 16:21:39 BDT

Module '"mongoose"' has no exported member 'FilterQuery'. Did you mean to use 'import FilterQuery from "mongoose"' instead?ts(2614)
import FilterQuery
ei error dekhai j

<!-- Original message ID: e2a19f98-4115-4f01-87a2-96bffc3448e3 -->

### 15. ChatGPT response — 2026-12-21 16:21:40 BDT

তোমার Mongoose version/type export-এর কারণে `FilterQuery` import error হচ্ছে।

এটা ঠিক করতে `FilterQuery` ব্যবহার না করেও কাজ করা যাবে।

`audit-log.service.ts`-এ এই import:

```ts
import mongoose, { ClientSession, FilterQuery } from "mongoose";
```

পরিবর্তন করে লেখো:

```ts
import mongoose, { ClientSession } from "mongoose";
```

এরপর এই লাইন:

```ts
const filter: FilterQuery<IAuditLog> = {};
```

পরিবর্তন করে লেখো:

```ts
const filter: Record<string, any> = {};
```

এতেই error চলে যাওয়ার কথা। বাকি code অপরিবর্তিত রাখো।

Save করে TypeScript error আছে কি না দেখো, তারপর `done` বলো।

<!-- Original message ID: 716f090e-b408-4921-bece-230e686734f8 -->

### 16. User prompt / input — 2026-12-21 16:22:39 BDT

done

<!-- Original message ID: df2c7ce3-a047-48e2-8ca0-268f288f2f80 -->

### 17. ChatGPT response — 2026-12-21 16:22:40 BDT

চমৎকার। এবার **Step 2: `audit-log.controller.ts`** update করব।

এখানে query parameters গ্রহণ ও validation যোগ হবে। ফলে Frontend থেকে `page`, `limit`, `action`, `resourceType`, `actor`, `startDate`, `endDate` পাঠানো যাবে।

`apps/api/src/modules/audit-log/audit-log.controller.ts` ফাইলটি সম্পূর্ণ replace করো।

<CodeBlock language="typescript" editable>
import { Request, Response, NextFunction } from "express";

import AuditLogService, {
  IAuditLogQuery,
} from "./audit-log.service";

import { AuditAction } from "./audit-log.interface";
import AppError from "../../utils/AppError";

class AuditLogController {
  // Get all audit logs with pagination and filters
  getAllAuditLogs = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const {
        page,
        limit,
        action,
        resourceType,
        actor,
        startDate,
        endDate,
      } = req.query;

      // Validate action
      if (action && typeof action === "string") {
        if (!Object.values(AuditAction).includes(action as AuditAction)) {
          throw new AppError("Invalid audit action", 400);
        }
      }

      // Validate query string values
      const queryStringFields = [
        resourceType,
        actor,
        startDate,
        endDate,
      ];

      if (
        queryStringFields.some(
          (value) => value !== undefined && typeof value !== "string"
        )
      ) {
        throw new AppError("Invalid query parameter", 400);
      }

      // Validate pagination
      const parsedPage = page ? Number(page) : 1;
      const parsedLimit = limit ? Number(limit) : 10;

      if (
        !Number.isInteger(parsedPage) ||
        parsedPage < 1
      ) {
        throw new AppError("Page must be a positive integer", 400);
      }

      if (
        !Number.isInteger(parsedLimit) ||
        parsedLimit < 1
      ) {
        throw new AppError("Limit must be a positive integer", 400);
      }

      // Validate dates
      const parsedStartDate = startDate
        ? new Date(startDate as string)
        : undefined;

      const parsedEndDate = endDate
        ? new Date(endDate as string)
        : undefined;

      if (
        parsedStartDate &&
        Number.isNaN(parsedStartDate.getTime())
      ) {
        throw new AppError("Invalid start date", 400);
      }

      if (
        parsedEndDate &&
        Number.isNaN(parsedEndDate.getTime())
      ) {
        throw new AppError("Invalid end date", 400);
      }

      if (
        parsedStartDate &&
        parsedEndDate &&
        parsedStartDate > parsedEndDate
      ) {
        throw new AppError(
          "Start date cannot be greater than end date",
          400
        );
      }

      const query: IAuditLogQuery = {
        page: parsedPage,
        limit: parsedLimit,
        action: action as AuditAction | undefined,
        resourceType: resourceType as string | undefined,
        actor: actor as string | undefined,
        startDate: startDate as string | undefined,
        endDate: endDate as string | undefined,
      };

      const result = await AuditLogService.getAllAuditLogs(query);

      res.status(200).json({
        success: true,
        message: "Audit logs retrieved successfully",
        data: result.logs,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get audit logs by resource
  getAuditLogsByResource = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { resourceType, resourceId } = req.params;

      const auditLogs =
        await AuditLogService.getAuditLogsByResource(
          resourceType,
          resourceId
        );

      res.status(200).json({
        success: true,
        message: "Resource audit logs retrieved successfully",
        data: auditLogs,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get audit logs by action
  getAuditLogsByAction = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const action = req.params.action as AuditAction;

      if (!Object.values(AuditAction).includes(action)) {
        throw new AppError("Invalid audit action", 400);
      }

      const auditLogs =
        await AuditLogService.getAuditLogsByAction(action);

      res.status(200).json({
        success: true,
        message: "Action audit logs retrieved successfully",
        data: auditLogs,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new AuditLogController();
</CodeBlock>

### এখন API response এমন হবে

```json
{
  "success": true,
  "message": "Audit logs retrieved successfully",
  "data": [],
  "pagination": {
    "total": 25,
    "page": 1,
    "limit": 10,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

### Postman-এ পরে যেভাবে test করব

```http
GET /api/audit-logs?page=1&limit=10
```

Filter example:

```http
GET /api/audit-logs?page=1&limit=10&action=SHIPMENT_CREATED
```

**এখন ফাইলটি save করে `npm run build` চালাও (`apps/api` folder থেকে)।** কোনো TypeScript error এলে পাঠাও। Build successful হলে `done` বলো।

<!-- Original message ID: c5432e92-50c5-499f-98f3-da1bc0f104fe -->

### 18. User prompt / input — 2026-12-21 16:23:28 BDT

Argument of type 'string | string[]' is not assignable to parameter of type 'string'.
  Type 'string[]' is not assignable to type 'string'.ts(2345)
const resourceType: string | string[]
ei error dekhai

<!-- Original message ID: b7b495f6-62fc-404c-a5fd-2d89f75b8196 -->

### 19. ChatGPT response — 2026-12-21 16:23:30 BDT

এই error হচ্ছে কারণ তোমার Express TypeScript definition অনুযায়ী `req.params.resourceType` এবং `resourceId`-এর type `string | string[]`।

`audit-log.controller.ts`-এর শুধু `getAuditLogsByResource` method-টি নিচের code দিয়ে replace করো।

```ts
// Get audit logs by resource
getAuditLogsByResource = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { resourceType, resourceId } = req.params;

    if (
      typeof resourceType !== "string" ||
      typeof resourceId !== "string"
    ) {
      throw new AppError("Invalid resource parameters", 400);
    }

    const auditLogs =
      await AuditLogService.getAuditLogsByResource(
        resourceType,
        resourceId
      );

    res.status(200).json({
      success: true,
      message: "Resource audit logs retrieved successfully",
      data: auditLogs,
    });
  } catch (error) {
    next(error);
  }
};
```

এতে TypeScript বুঝবে যে validation-এর পর দুটো parameter-ই `string`।

আবার `npm run build` চালাও। অন্য error এলে পাঠাও।

<!-- Original message ID: f8e935bc-994a-414a-b199-fa859afd3dce -->

### 20. User prompt / input — 2026-12-21 16:26:09 BDT

done

<!-- Original message ID: 0530388a-e0ce-4ca4-9e4b-de2df78b34cc -->

### 21. ChatGPT response — 2026-12-21 16:26:13 BDT

চমৎকার। Backend-এর Audit Logs pagination ও filtering এখন যুক্ত হয়েছে।

এবার **Step 3: Postman দিয়ে API test** করব। Frontend integration শুরু করার আগে API response ঠিক আছে কি না নিশ্চিত হওয়া দরকার।

তোমার Postman-এ এই request পাঠাও:

**1. Pagination test**

```http
GET http://localhost:5000/api/audit-logs?page=1&limit=10
```

**2. Action filter test**

```http
GET http://localhost:5000/api/audit-logs?page=1&limit=10&action=SHIPMENT_CREATED
```

**3. Actor filter test**

```http
GET http://localhost:5000/api/audit-logs?page=1&limit=10&actor=SYSTEM
```

Expected response structure:

```json
{
  "success": true,
  "message": "Audit logs retrieved successfully",
  "data": [],
  "pagination": {
    "total": 0,
    "page": 1,
    "limit": 10,
    "totalPages": 0,
    "hasNextPage": false,
    "hasPrevPage": false
  }
}
```

`data`-তে তোমার database-এর বাস্তব audit logs থাকবে।

**প্রথম request-এর response পাঠাও।** তারপর পরবর্তী ধাপে Frontend-এর `auditLog.types.ts` তৈরি করব।

<!-- Original message ID: 2eafb1e1-d95c-4ae7-8852-39cfe608243e -->

### 22. User prompt / input — 2026-12-21 16:28:39 BDT

docker build kora uchit backend

<!-- Original message ID: 785c8b5a-8488-4473-aae0-e9384721041f -->

### 23. ChatGPT response — 2026-12-21 16:28:40 BDT

হ্যাঁ, অবশ্যই। যেহেতু আমরা Backend-এর `audit-log.service.ts` এবং `audit-log.controller.ts` পরিবর্তন করেছি, Docker container-এ নতুন code চালানোর জন্য rebuild করা উচিত।

Project root folder থেকে চালাও:

```bash
docker compose up -d --build api
```

এরপর container log দেখো:

```bash
docker compose logs -f api
```

API চালু হলে Postman-এ test করো:

```http
GET http://localhost:5000/api/audit-logs?page=1&limit=10
```

<text color="danger" weight="medium" size="sm">সতর্কতা:</text> `docker compose down -v` চালাবে না। এতে MongoDB-এর persistent data মুছে যাওয়ার ঝুঁকি আছে।

তোমার Docker Compose service-এর নাম `api` না হলে `docker-compose.yml`-এ যে service name আছে, সেটি ব্যবহার করবে।

<!-- Original message ID: 6fec0cfb-78d1-4980-b5d0-686ce3087a2e -->

### 24. User prompt / input — 2026-12-21 16:30:43 BDT

{
    "success": true,
    "message": "Audit logs retrieved successfully",
    "data": [
        {
            "_id": "6b28cecb96ff43a48b88be17",
            "action": "SHIPMENT_DISRUPTED",
            "resourceType": "SHIPMENT",
            "resourceId": "6b24f57414dd3e754a5e8767",
            "actor": "TEMPERATURE_MONITORING_SYSTEM",
            "description": "Shipment SHP-IDEM-002 automatically disrupted due to temperature deviation",
            "metadata": {
                "emergencyId": "6b28cecb96ff43a48b88be16",
                "reason": "TEMPERATURE_DEVIATION",
                "severity": "HIGH",
                "truckId": "6b2534d536f7057035794fd2",
                "truckNumber": "TRK-AUDIT-001",
                "palletCount": 10,
                "condition": "ABOVE_RANGE",
                "temperatureCelsius": 15,
                "minAllowedCelsius": -25,
                "maxAllowedCelsius": -15,
                "deviationCelsius": 30
            },
            "createdAt": "2026-12-21T07:01:31.459Z",
            "updatedAt": "2026-12-21T07:01:31.459Z"
        },
        {
            "_id": "6b28c73c96ff43a48b88be13",
            "action": "SHIPMENT_DISRUPTED",
            "resourceType": "SHIPMENT",
            "resourceId": "6b26790fa94dfe9779375026",
            "actor": "TEMPERATURE_MONITORING_SYSTEM",
            "description": "Shipment SHP-LEDGER-TEST-001 automatically disrupted due to temperature deviation",
            "metadata": {
                "emergencyId": "6b28c73c96ff43a48b88be12",
                "reason": "TEMPERATURE_DEVIATION",
                "severity": "HIGH",
                "truckId": "6b255c64dc70937acb8aae45",
                "truckNumber": "TRK-RESCUE-001",
                "palletCount": 5,
                "condition": "ABOVE_RANGE",
                "temperatureCelsius": 5,
                "minAllowedCelsius": -25,
                "maxAllowedCelsius": -15,
                "deviationCelsius": 20
            },
            "createdAt": "2026-12-21T06:29:16.995Z",
            "updatedAt": "2026-12-21T06:29:16.995Z"
        },
        {
            "_id": "6b2814671060a4e2641010b3",
            "action": "SHIPMENT_DISRUPTED",
            "resourceType": "SHIPMENT",
            "resourceId": "6b24f57414dd3e754a5e8767",
            "actor": "SYSTEM",
            "description": "Shipment SHP-IDEM-002 reported as disrupted",
            "metadata": {
                "emergencyId": "6b2814671060a4e2641010b2",
                "reason": "TRUCK_BREAKDOWN",
                "severity": "HIGH",
                "description": "vxcvxcvbxcbbbbbbbb",
                "affectedTrucks": [
                    {
                        "truckId": "6b2534d536f7057035794fd2",
                        "truckNumber": "TRK-AUDIT-001",
                        "palletCount": 9
                    }
                ]
            },
            "createdAt": "2026-12-20T17:46:15.820Z",
            "updatedAt": "2026-12-20T17:46:15.820Z"
        },
        {
            "_id": "6b2813961060a4e2641010ae",
            "action": "SHIPMENT_DISRUPTED",
            "resourceType": "SHIPMENT",
            "resourceId": "6b261a8541bdff388257a52c",
            "actor": "SYSTEM",
            "description": "Shipment SHP-CONCURRENCY-001 reported as disrupted",
            "metadata": {
                "emergencyId": "6b2813961060a4e2641010ad",
                "reason": "TRUCK_BREAKDOWN",
                "severity": "LOW",
                "description": "vvvvvvvvvvvvvvvvv",
                "affectedTrucks": [
                    {
                        "truckId": "6b255c64dc70937acb8aae45",
                        "truckNumber": "TRK-RESCUE-001",
                        "palletCount": 3
                    }
                ]
            },
            "createdAt": "2026-12-20T17:42:46.073Z",
            "updatedAt": "2026-12-20T17:42:46.073Z"
        },
        {
            "_id": "6b28135a1060a4e2641010ac",
            "action": "DISPATCHER_OVERRIDE",
            "resourceType": "RESCUE_PLAN",
            "resourceId": "6b28132e1060a4e2641010ab",
            "actor": "amniul",
            "description": "Rescue plan approved by dispatcher",
            "metadata": {
                "emergencyId": "6b2812901060a4e2641010a9",
                "shipmentId": "6b26790fa94dfe9779375026",
                "approvedBy": "amniul"
            },
            "createdAt": "2026-12-20T17:41:46.074Z",
            "updatedAt": "2026-12-20T17:41:46.074Z"
        },
        {
            "_id": "6b2812901060a4e2641010aa",
            "action": "SHIPMENT_DISRUPTED",
            "resourceType": "SHIPMENT",
            "resourceId": "6b26790fa94dfe9779375026",
            "actor": "SYSTEM",
            "description": "Shipment SHP-LEDGER-TEST-001 reported as disrupted",
            "metadata": {
                "emergencyId": "6b2812901060a4e2641010a9",
                "reason": "TRUCK_BREAKDOWN",
                "severity": "MEDIUM",
                "description": "xcvvvvvvvvvvvvv",
                "affectedTrucks": [
                    {
                        "truckId": "6b255c64dc70937acb8aae45",
                        "truckNumber": "TRK-RESCUE-001",
                        "palletCount": 4
                    }
                ]
            },
            "createdAt": "2026-12-20T17:38:24.518Z",
            "updatedAt": "2026-12-20T17:38:24.518Z"
        },
        {
            "_id": "6b2810c61060a4e2641010a8",
            "action": "SHIPMENT_ALLOCATED",
            "resourceType": "SHIPMENT",
            "resourceId": "6b24f57414dd3e754a5e8767",
            "actor": "SYSTEM",
            "description": "Shipment SHP-IDEM-002 allocated successfully",
            "metadata": {
                "shipmentNumber": "SHP-IDEM-002",
                "palletCount": 10,
                "allocations": [
                    {
                        "truckId": "6b2534d536f7057035794fd2",
                        "truckNumber": "TRK-AUDIT-001",
                        "palletCount": 10
                    }
                ]
            },
            "createdAt": "2026-12-20T17:30:46.829Z",
            "updatedAt": "2026-12-20T17:30:46.829Z"
        },
        {
            "_id": "6b280ebd1060a4e2641010a2",
            "action": "DISPATCHER_OVERRIDE",
            "resourceType": "RESCUE_PLAN",
            "resourceId": "6b280e911060a4e26410109d",
            "actor": "Aminul Haque",
            "description": "Rescue plan executed successfully",
            "metadata": {
                "emergencyId": "6b27f119afbf4c1e12f93665",
                "shipmentId": "6b261e1b41bdff388257a537",
                "requiredPallets": 5,
                "executedBy": "Aminul Haque",
                "physicalTransferConfirmed": false
            },
            "createdAt": "2026-12-20T17:22:05.500Z",
            "updatedAt": "2026-12-20T17:22:05.500Z"
        },
        {
            "_id": "6b280ebd1060a4e2641010a1",
            "action": "SHIPMENT_REASSIGNED",
            "resourceType": "SHIPMENT",
            "resourceId": "6b261e1b41bdff388257a537",
            "actor": "Aminul Haque",
            "description": "Shipment allocation reassigned through rescue execution",
            "metadata": {
                "rescuePlanId": "6b280e911060a4e26410109d",
                "emergencyId": "6b27f119afbf4c1e12f93665",
                "previousAffectedTrucks": [
                    {
                        "truckNumber": "TRK-RESCUE-001",
                        "palletCount": 5
                    }
                ],
                "replacementTrucks": [
                    {
                        "truckNumber": "TRK-AUDIT-001",
                        "palletCount": 5
                    }
                ]
            },
            "createdAt": "2026-12-20T17:22:05.489Z",
            "updatedAt": "2026-12-20T17:22:05.489Z"
        },
        {
            "_id": "6b280ebd1060a4e2641010a0",
            "action": "TRUCK_CAPACITY_RELEASED",
            "resourceType": "TRUCK",
            "resourceId": "6b255c64dc70937acb8aae45",
            "actor": "Aminul Haque",
            "description": "Shipment-owned truck capacity reservation released during rescue execution",
            "metadata": {
                "rescuePlanId": "6b280e911060a4e26410109d",
                "shipmentId": "6b261e1b41bdff388257a537",
                "truckNumber": "TRK-RESCUE-001",
                "palletCount": 5
            },
            "createdAt": "2026-12-20T17:22:05.405Z",
            "updatedAt": "2026-12-20T17:22:05.405Z"
        }
    ],
    "pagination": {
        "total": 51,
        "page": 1,
        "limit": 10,
        "totalPages": 6,
        "hasNextPage": true,
        "hasPrevPage": false
    }
}

<!-- Original message ID: 385345e0-3799-4b51-b5a1-79b8388a7b20 -->

### 25. ChatGPT response — 2026-12-21 16:30:47 BDT

দারুণ! <badge color="success">API working</badge>

তোমার response অনুযায়ী Backend Audit Logs API সফলভাবে কাজ করছে।

- মোট Audit Logs: **51**
- প্রতি পেজে: **10টি**
- মোট পেজ: **6টি**
- প্রথম পেজে 10টি record এসেছে।
- `pagination` object ঠিকভাবে আসছে।
- `metadata`-তে emergency, shipment, truck ও rescue-এর বিস্তারিত তথ্য পাওয়া যাচ্ছে।

একটা গুরুত্বপূর্ণ বিষয়: API response-এ `data` সরাসরি array এবং `pagination` আলাদা property। Frontend RTK Query integration-এ এই structure অনুযায়ী কাজ করব।

এখন Frontend integration শুরু করি।

## Step 4: Audit Log Types

ফাইল তৈরি করো:

`apps/web/src/redux/types/auditLog.types.ts`

<CodeBlock language="typescript" editable>
export type AuditAction =
  | "SHIPMENT_CREATED"
  | "SHIPMENT_ALLOCATED"
  | "SHIPMENT_DISRUPTED"
  | "SHIPMENT_REASSIGNED"
  | "SHIPMENT_CANCELLED"
  | "SHIPMENT_DELIVERED"
  | "TRUCK_CREATED"
  | "TRUCK_UPDATED"
  | "TRUCK_CAPACITY_RESERVED"
  | "TRUCK_CAPACITY_RELEASED"
  | "DISPATCHER_OVERRIDE";

export interface AuditLog {
  _id: string;
  action: AuditAction;

  resourceType: string;
  resourceId: string;

  actor: string;
  description: string;

  metadata: Record<string, unknown>;

  createdAt: string;
  updatedAt: string;
}

export interface AuditLogPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface GetAuditLogsParams {
  page?: number;
  limit?: number;
  action?: AuditAction;
  resourceType?: string;
  actor?: string;
  startDate?: string;
  endDate?: string;
}

export interface AuditLogApiResponse {
  success: boolean;
  message: string;
  data: AuditLog[];
  pagination: AuditLogPagination;
}

export interface AuditLogListResult {
  logs: AuditLog[];
  pagination: AuditLogPagination;
}
</CodeBlock>

এই types-গুলো দিয়ে আমরা pagination, filtering এবং dynamic metadata handle করতে পারব।

ফাইলটি save করে `done` বলো। এরপর `auditLogApi.ts` তৈরি করব।

<!-- Original message ID: c0747bbf-88f8-40a9-973e-2f9cc7501bab -->

### 26. User prompt / input — 2026-12-21 16:32:02 BDT

done

<!-- Original message ID: d8525704-5e1d-45d3-a417-c3cb1edebe65 -->

### 27. ChatGPT response — 2026-12-21 16:32:06 BDT

চমৎকার। এবার **Step 5: `auditLogApi.ts`** তৈরি করব।

ফাইল তৈরি করো:

`apps/web/src/redux/api/auditLogApi.ts`

<CodeBlock language="typescript" editable>
import { baseApi } from "./baseApi";

import type {
  AuditLogApiResponse,
  AuditLogListResult,
  GetAuditLogsParams,
} from "../types/auditLog.types";

export const auditLogApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET: Audit logs with pagination and filters
    getAuditLogs: builder.query<
      AuditLogListResult,
      GetAuditLogsParams | void
    >({
      query: (params) => ({
        url: "/audit-logs",
        method: "GET",
        params: params ?? {},
      }),

      transformResponse: (
        response: AuditLogApiResponse
      ): AuditLogListResult => ({
        logs: response.data,
        pagination: response.pagination,
      }),
    }),
  }),

  overrideExisting: false,
});

export const { useGetAuditLogsQuery } = auditLogApi;
</CodeBlock>

### এই API দিয়ে যা করা যাবে

Pagination:

```ts
useGetAuditLogsQuery({
  page: 1,
  limit: 10,
});
```

Action filter:

```ts
useGetAuditLogsQuery({
  page: 1,
  limit: 10,
  action: "SHIPMENT_DISRUPTED",
});
```

একাধিক filter:

```ts
useGetAuditLogsQuery({
  page: 1,
  limit: 10,
  resourceType: "SHIPMENT",
  actor: "SYSTEM",
});
```

**এখন শুধু ফাইলটি save করে `done` বলো।** এরপর Audit Logs Page তৈরি করার আগে Redux Store-এ API registration প্রয়োজন আছে কি না যাচাই করব।

<!-- Original message ID: b5be090b-dfdb-4709-ae79-e5b5406c183c -->

### 28. User prompt / input — 2026-12-21 16:33:32 BDT

import { Router } from "express";

import AuditLogController from "./audit-log.controller";

const router = Router();

// Get all audit logs
router.get("/", AuditLogController.getAllAuditLogs);

// Get audit logs by action
router.get(
  "/action/:action",
  AuditLogController.getAuditLogsByAction
);

// Get audit logs by resource
router.get(
  "/resource/:resourceType/:resourceId",
  AuditLogController.getAuditLogsByResource
);

export default router;

sob gula api intregration korba na??

<!-- Original message ID: e886bec3-9fac-422b-845a-cbae80beba52 -->

### 29. ChatGPT response — 2026-12-21 16:33:37 BDT

হ্যাঁ, অবশ্যই! তোমার Backend Router-এ তিনটি API আছে, তাই **তিনটিই Frontend-এ integrate করব।** আগেরবার শুধু প্রথম API-টি দিয়েছিলাম।

আমাদের `auditLogApi.ts`-এ থাকবে:

| API | RTK Query hook | কাজ |
|---|---|---|
| `GET /audit-logs` | `useGetAuditLogsQuery` | Pagination ও filtering |
| `GET /audit-logs/action/:action` | `useGetAuditLogsByActionQuery` | Action অনুযায়ী logs |
| `GET /audit-logs/resource/:resourceType/:resourceId` | `useGetAuditLogsByResourceQuery` | Resource অনুযায়ী logs |

### `auditLogApi.ts` সম্পূর্ণ replace করো

Path: `apps/web/src/redux/api/auditLogApi.ts`

<CodeBlock language="typescript" editable>
import { baseApi } from "./baseApi";

import type {
  AuditLog,
  AuditLogApiResponse,
  AuditLogListResult,
  GetAuditLogsParams,
  AuditAction,
} from "../types/auditLog.types";

// Response for action and resource endpoints
interface AuditLogArrayApiResponse {
  success: boolean;
  message: string;
  data: AuditLog[];
}

interface GetAuditLogsByResourceParams {
  resourceType: string;
  resourceId: string;
}

export const auditLogApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // =========================================
    // GET: All Audit Logs with Pagination
    // GET /audit-logs?page=1&limit=10
    // =========================================

    getAuditLogs: builder.query<
      AuditLogListResult,
      GetAuditLogsParams | void
    >({
      query: (params) => ({
        url: "/audit-logs",
        method: "GET",
        params: params ?? {},
      }),

      transformResponse: (
        response: AuditLogApiResponse
      ): AuditLogListResult => ({
        logs: response.data,
        pagination: response.pagination,
      }),
    }),

    // =========================================
    // GET: Audit Logs by Action
    // GET /audit-logs/action/:action
    // =========================================

    getAuditLogsByAction: builder.query<
      AuditLog[],
      AuditAction
    >({
      query: (action) => ({
        url: `/audit-logs/action/${encodeURIComponent(action)}`,
        method: "GET",
      }),

      transformResponse: (
        response: AuditLogArrayApiResponse
      ) => response.data,
    }),

    // =========================================
    // GET: Audit Logs by Resource
    // GET /audit-logs/resource/:resourceType/:resourceId
    // =========================================

    getAuditLogsByResource: builder.query<
      AuditLog[],
      GetAuditLogsByResourceParams
    >({
      query: ({ resourceType, resourceId }) => ({
        url: `/audit-logs/resource/${encodeURIComponent(
          resourceType
        )}/${encodeURIComponent(resourceId)}`,
        method: "GET",
      }),

      transformResponse: (
        response: AuditLogArrayApiResponse
      ) => response.data,
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetAuditLogsQuery,
  useGetAuditLogsByActionQuery,
  useGetAuditLogsByResourceQuery,
} = auditLogApi;
</CodeBlock>

### এখন তিনটি API-ই ব্যবহার করা যাবে

**১. All Audit Logs**

```tsx
const { data, isLoading, refetch } = useGetAuditLogsQuery({
  page: 1,
  limit: 10,
});
```

**২. Action অনুযায়ী**

```tsx
const { data, isLoading } = useGetAuditLogsByActionQuery(
  "SHIPMENT_DISRUPTED"
);
```

**৩. Resource অনুযায়ী**

```tsx
const { data, isLoading } = useGetAuditLogsByResourceQuery({
  resourceType: "SHIPMENT",
  resourceId: "6b24f57414dd3e754a5e8767",
});
```

এখন তিনটি Backend endpoint-ই integrate করা হলো। মনে রেখো, action ও resource endpoint-এ বর্তমানে Backend pagination নেই; সেগুলো সব matching logs return করে।

**এই ফাইলটি save করে `done` বলো।** এরপর Redux Store registration এবং Audit Logs Page তৈরি করব।

<!-- Original message ID: e66f34fc-a5bc-4a43-9852-c720de03e1b2 -->

### 30. User prompt / input — 2026-12-21 16:34:16 BDT

done

<!-- Original message ID: 5fbdbcd1-295e-4458-85ec-1b27645f6fdd -->

### 31. ChatGPT response — 2026-12-21 16:34:37 BDT

চমৎকার। এখন তিনটি Audit Logs endpoint-ই `auditLogApi.ts`-এ integrate করা হয়েছে এবং তিনটি hook export করা আছে।

**Redux Store-এ আলাদা করে registration করতে হবে না**, কারণ এগুলো existing `baseApi.injectEndpoints()` ব্যবহার করছে—শর্ত হলো `baseApi` আগে থেকেই Store-এ registered থাকতে হবে। অন্য API hooks কাজ করলে সেটি আগে থেকেই আছে।

## Step 6: Audit Logs Page

এবার Page তৈরি করব। এতে থাকবে:

- সব Audit Logs দেখানো
- Pagination — প্রতি পেজে ১০টি
- Action, Resource Type, Actor ও Date filter
- Refresh button
- প্রতিটি log-এর বিস্তারিত metadata
- কোনো resource-এর ওপর click করলে তার related audit history
- একই action-এর অন্যান্য audit events দেখা
- Loading, error ও empty states

ফাইল তৈরি করো:

`apps/web/src/pages/AuditLogsPage.tsx`

এই Page-এ তোমার existing white/light design রাখব। প্রথমে Page তৈরি করব, এরপর Route ও Sidebar integration করব।

<!-- Original message ID: ccf309ed-2f33-4eda-94f0-12338736ad24 -->

### 32. User prompt / input — 2026-12-21 16:35:28 BDT

done

<!-- Original message ID: 0be286cc-a82b-4b35-9251-bfb6c19ace52 -->

### 33. ChatGPT response — 2026-12-21 16:35:40 BDT

ঠিক আছে। এবার `AuditLogsPage.tsx`-এর complete code দিচ্ছি। এখানে তিনটি API-ই ব্যবহার হবে: মূল Audit Logs list, Action অনুযায়ী history এবং Resource অনুযায়ী history।

Design আগের মতো white/light theme থাকবে, সঙ্গে pagination ও filters।

ফাইল তৈরি করো:

`apps/web/src/pages/AuditLogsPage.tsx`

<CodeBlock language="tsx" editable>
import { useState } from "react";

import {
  Activity,
  AlertCircle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ClipboardList,
  Clock,
  Eye,
  Filter,
  RefreshCw,
  Search,
  ShieldCheck,
  User,
  X,
} from "lucide-react";

import {
  useGetAuditLogsQuery,
  useGetAuditLogsByActionQuery,
  useGetAuditLogsByResourceQuery,
} from "../redux/api/auditLogApi";

import type {
  AuditAction,
  AuditLog,
  GetAuditLogsParams,
} from "../redux/types/auditLog.types";

const PAGE_LIMIT = 10;
const MAX_VISIBLE_PAGES = 5;

// =========================================
// CONSTANTS
// =========================================

const AUDIT_ACTIONS: AuditAction[] = [
  "SHIPMENT_CREATED",
  "SHIPMENT_ALLOCATED",
  "SHIPMENT_DISRUPTED",
  "SHIPMENT_REASSIGNED",
  "SHIPMENT_CANCELLED",
  "SHIPMENT_DELIVERED",
  "TRUCK_CREATED",
  "TRUCK_UPDATED",
  "TRUCK_CAPACITY_RESERVED",
  "TRUCK_CAPACITY_RELEASED",
  "DISPATCHER_OVERRIDE",
];

const RESOURCE_TYPES = [
  "SHIPMENT",
  "TRUCK",
  "RESCUE_PLAN",
  "EMERGENCY",
];

// =========================================
// HELPERS
// =========================================

function formatAction(action: string): string {
  return action
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(date: string): string {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return parsedDate.toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getActionStyles(action: AuditAction): string {
  if (
    action.includes("DISRUPTED") ||
    action.includes("CANCELLED")
  ) {
    return "bg-red-50 text-red-700 ring-red-200";
  }

  if (action === "DISPATCHER_OVERRIDE") {
    return "bg-amber-50 text-amber-700 ring-amber-200";
  }

  if (
    action.includes("CREATED") ||
    action.includes("ALLOCATED") ||
    action.includes("DELIVERED") ||
    action.includes("RELEASED")
  ) {
    return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  }

  return "bg-blue-50 text-blue-700 ring-blue-200";
}

function getResourceStyles(resourceType: string): string {
  switch (resourceType) {
    case "SHIPMENT":
      return "bg-blue-50 text-blue-700";

    case "TRUCK":
      return "bg-violet-50 text-violet-700";

    case "RESCUE_PLAN":
      return "bg-amber-50 text-amber-700";

    case "EMERGENCY":
      return "bg-red-50 text-red-700";

    default:
      return "bg-slate-100 text-slate-700";
  }
}

function getMetadataEntries(
  metadata: Record<string, unknown>
): [string, unknown][] {
  return Object.entries(metadata || {});
}

// =========================================
// ACTION BADGE
// =========================================

function ActionBadge({
  action,
}: {
  action: AuditAction;
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${getActionStyles(
        action
      )}`}
    >
      {formatAction(action)}
    </span>
  );
}

// =========================================
// RESOURCE BADGE
// =========================================

function ResourceBadge({
  resourceType,
}: {
  resourceType: string;
}) {
  return (
    <span
      className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ${getResourceStyles(
        resourceType
      )}`}
    >
      {resourceType.replace(/_/g, " ")}
    </span>
  );
}

// =========================================
// STAT CARD
// =========================================

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconClass,
}: {
  title: string;
  value: number | string;
  description: string;
  icon: typeof Activity;
  iconClass: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-bold text-slate-900">
            {value}
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            {description}
          </p>
        </div>

        <div className={`rounded-lg p-3 ${iconClass}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

// =========================================
// PAGINATION
// =========================================

interface PaginationProps {
  page: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
}

function Pagination({
  page,
  total,
  limit,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.ceil(total / limit);

  if (total === 0) return null;

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  const half = Math.floor(MAX_VISIBLE_PAGES / 2);

  let start = Math.max(1, page - half);
  let end = Math.min(
    totalPages,
    start + MAX_VISIBLE_PAGES - 1
  );

  if (end - start + 1 < MAX_VISIBLE_PAGES) {
    start = Math.max(1, end - MAX_VISIBLE_PAGES + 1);
  }

  const visiblePages = Array.from(
    { length: end - start + 1 },
    (_, index) => start + index
  );

  const buttonClass =
    "flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500">
        Showing{" "}
        <span className="font-semibold text-slate-700">
          {startItem}-{endItem}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-slate-700">
          {total}
        </span>{" "}
        results
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100`}
          disabled={page <= 1}
          onClick={() => onPageChange(1)}
          title="First page"
        >
          <ChevronsLeft size={16} />
        </button>

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100`}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={16} />
          <span className="ml-1 hidden sm:inline">
            Previous
          </span>
        </button>

        {visiblePages.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            onClick={() => onPageChange(pageNumber)}
            aria-current={
              page === pageNumber ? "page" : undefined
            }
            className={`${buttonClass} ${
              page === pageNumber
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            {pageNumber}
          </button>
        ))}

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100`}
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <span className="mr-1 hidden sm:inline">
            Next
          </span>
          <ChevronRight size={16} />
        </button>

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100`}
          disabled={page >= totalPages}
          onClick={() => onPageChange(totalPages)}
          title="Last page"
        >
          <ChevronsRight size={16} />
        </button>
      </div>
    </div>
  );
}

// =========================================
// AUDIT LOG DETAILS DRAWER
// =========================================

function AuditLogDetailsDrawer({
  log,
  onClose,
}: {
  log: AuditLog;
  onClose: () => void;
}) {
  // Resource-related audit history
  const {
    data: resourceLogs = [],
    isLoading: isResourceLoading,
    isFetching: isResourceFetching,
    refetch: refetchResource,
  } = useGetAuditLogsByResourceQuery({
    resourceType: log.resourceType,
    resourceId: log.resourceId,
  });

  // Same-action audit history
  const {
    data: actionLogs = [],
    isLoading: isActionLoading,
  } = useGetAuditLogsByActionQuery(log.action);

  const metadataEntries = getMetadataEntries(
    log.metadata || {}
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40">
      <button
        type="button"
        aria-label="Close audit details"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />

      <aside className="relative z-10 flex h-full w-full max-w-2xl flex-col overflow-hidden border-l border-slate-200 bg-white shadow-2xl">
        {/* Drawer Header */}

        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <ClipboardList size={21} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Audit Log Details
              </h2>

              <p className="text-xs text-slate-500">
                Complete event information and history
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <X size={20} />
          </button>
        </div>

        {/* Drawer Content */}

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          {/* Main Information */}

          <section>
            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              Event Information
            </h3>

            <div className="space-y-4 rounded-xl border border-slate-200 p-4">
              <div>
                <p className="mb-2 text-xs text-slate-500">
                  Action
                </p>

                <ActionBadge action={log.action} />
              </div>

              <div>
                <p className="mb-1 text-xs text-slate-500">
                  Description
                </p>

                <p className="text-sm font-medium leading-relaxed text-slate-800">
                  {log.description}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-1 text-xs text-slate-500">
                    Resource Type
                  </p>

                  <ResourceBadge
                    resourceType={log.resourceType}
                  />
                </div>

                <div>
                  <p className="mb-1 text-xs text-slate-500">
                    Actor
                  </p>

                  <p className="flex items-center gap-2 text-sm font-medium text-slate-800">
                    <User
                      size={15}
                      className="text-slate-400"
                    />
                    {log.actor}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-1 text-xs text-slate-500">
                  Resource ID
                </p>

                <p className="break-all font-mono text-xs text-slate-700">
                  {log.resourceId}
                </p>
              </div>

              <div>
                <p className="mb-1 text-xs text-slate-500">
                  Audit Log ID
                </p>

                <p className="break-all font-mono text-xs text-slate-700">
                  {log._id}
                </p>
              </div>

              <div>
                <p className="mb-1 text-xs text-slate-500">
                  Created At
                </p>

                <p className="flex items-center gap-2 text-sm text-slate-700">
                  <Clock
                    size={15}
                    className="text-slate-400"
                  />
                  {formatDate(log.createdAt)}
                </p>
              </div>
            </div>
          </section>

          {/* Metadata */}

          <section>
            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              Event Metadata
            </h3>

            {metadataEntries.length === 0 ? (
              <p className="rounded-xl border border-slate-200 p-5 text-center text-sm text-slate-500">
                No metadata available.
              </p>
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200">
                {metadataEntries.map(([key, value]) => (
                  <div
                    key={key}
                    className="grid grid-cols-1 gap-1 border-b border-slate-100 p-3 last:border-b-0 sm:grid-cols-2"
                  >
                    <p className="break-words text-xs font-semibold text-slate-500">
                      {key.replace(/([A-Z])/g, " $1")}
                    </p>

                    <p className="break-words text-sm text-slate-800">
                      {value === null
                        ? "null"
                        : typeof value === "object"
                          ? JSON.stringify(value, null, 2)
                          : String(value)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Resource History */}

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                Related Resource History
              </h3>

              <button
                type="button"
                onClick={() => refetchResource()}
                disabled={isResourceFetching}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 disabled:opacity-50"
              >
                <RefreshCw
                  size={13}
                  className={
                    isResourceFetching ? "animate-spin" : ""
                  }
                />
                Refresh
              </button>
            </div>

            {isResourceLoading ? (
              <p className="py-5 text-center text-sm text-slate-500">
                Loading resource history...
              </p>
            ) : resourceLogs.length === 0 ? (
              <p className="rounded-xl border border-slate-200 p-4 text-center text-sm text-slate-500">
                No related resource history found.
              </p>
            ) : (
              <div className="space-y-3">
                {resourceLogs.map((item) => (
                  <div
                    key={item._id}
                    className="rounded-lg border border-slate-200 p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <ActionBadge action={item.action} />

                      <span className="text-xs text-slate-400">
                        {formatDate(item.createdAt)}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-slate-700">
                      {item.description}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      Actor: {item.actor}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Same Action History */}

          <section>
            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              Same Action History
            </h3>

            {isActionLoading ? (
              <p className="py-5 text-center text-sm text-slate-500">
                Loading action history...
              </p>
            ) : actionLogs.length === 0 ? (
              <p className="rounded-xl border border-slate-200 p-4 text-center text-sm text-slate-500">
                No matching action history found.
              </p>
            ) : (
              <div className="rounded-xl border border-slate-200 p-3">
                <p className="mb-2 text-xs text-slate-500">
                  Total matching events: {actionLogs.length}
                </p>

                <div className="space-y-3">
                  {actionLogs.slice(0, 10).map((item) => (
                    <div
                      key={item._id}
                      className="border-b border-slate-100 pb-3 last:border-0 last:pb-0"
                    >
                      <p className="text-sm font-medium text-slate-800">
                        {item.description}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {item.actor} · {formatDate(item.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Drawer Footer */}

        <div className="border-t border-slate-200 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Close Details
          </button>
        </div>
      </aside>
    </div>
  );
}

// =========================================
// MAIN AUDIT LOGS PAGE
// =========================================

export default function AuditLogsPage() {
  const [appliedFilters, setAppliedFilters] =
    useState<GetAuditLogsParams>({
      page: 1,
      limit: PAGE_LIMIT,
    });

  const [draftFilters, setDraftFilters] = useState({
    action: "",
    resourceType: "",
    actor: "",
    startDate: "",
    endDate: "",
  });

  const [selectedLog, setSelectedLog] =
    useState<AuditLog | null>(null);

  // Main audit logs query
  const {
    data,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useGetAuditLogsQuery(appliedFilters);

  const logs = data?.logs ?? [];
  const pagination = data?.pagination;

  const totalLogs = pagination?.total ?? 0;
  const currentPage = pagination?.page ?? 1;
  const totalPages = pagination?.totalPages ?? 0;

  const currentActorCount = new Set(
    logs.map((log) => log.actor)
  ).size;

  // =========================================
  // FILTER HANDLERS
  // =========================================

  const handleApplyFilters = () => {
    const filters: GetAuditLogsParams = {
      page: 1,
      limit: PAGE_LIMIT,
    };

    if (draftFilters.action) {
      filters.action = draftFilters.action as AuditAction;
    }

    if (draftFilters.resourceType) {
      filters.resourceType = draftFilters.resourceType;
    }

    if (draftFilters.actor.trim()) {
      filters.actor = draftFilters.actor.trim();
    }

    if (draftFilters.startDate) {
      filters.startDate = new Date(
        `${draftFilters.startDate}T00:00:00`
      ).toISOString();
    }

    if (draftFilters.endDate) {
      filters.endDate = new Date(
        `${draftFilters.endDate}T23:59:59.999`
      ).toISOString();
    }

    setAppliedFilters(filters);
  };

  const handleResetFilters = () => {
    setDraftFilters({
      action: "",
      resourceType: "",
      actor: "",
      startDate: "",
      endDate: "",
    });

    setAppliedFilters({
      page: 1,
      limit: PAGE_LIMIT,
    });
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages) return;

    setAppliedFilters((previous) => ({
      ...previous,
      page: nextPage,
    }));
  };

  const handleRefresh = () => {
    refetch();
  };

  const hasActiveFilters = Boolean(
    appliedFilters.action ||
      appliedFilters.resourceType ||
      appliedFilters.actor ||
      appliedFilters.startDate ||
      appliedFilters.endDate
  );

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* HEADER */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="text-blue-600"
              size={25}
            />

            <h1 className="text-2xl font-bold text-slate-900">
              Audit Logs
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Track system activities, resource changes and user actions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isFetching}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={17}
            className={isFetching ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Audit Logs"
          value={totalLogs}
          description="All recorded system activities"
          icon={ClipboardList}
          iconClass="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Current Page Records"
          value={logs.length}
          description={`Page ${currentPage} of ${totalPages}`}
          icon={Activity}
          iconClass="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          title="Unique Actors"
          value={currentActorCount}
          description="Actors on the current page"
          icon={User}
          iconClass="bg-violet-50 text-violet-600"
        />
      </div>

      {/* FILTERS */}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <Filter size={19} className="text-blue-600" />

          <h2 className="font-semibold text-slate-900">
            Filter Audit Logs
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {/* Action Filter */}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Action
            </label>

            <select
              value={draftFilters.action}
              onChange={(event) =>
                setDraftFilters((previous) => ({
                  ...previous,
                  action: event.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">All Actions</option>

              {AUDIT_ACTIONS.map((action) => (
                <option key={action} value={action}>
                  {formatAction(action)}
                </option>
              ))}
            </select>
          </div>

          {/* Resource Type Filter */}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Resource Type
            </label>

            <select
              value={draftFilters.resourceType}
              onChange={(event) =>
                setDraftFilters((previous) => ({
                  ...previous,
                  resourceType: event.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">All Resources</option>

              {RESOURCE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </div>

          {/* Actor Filter */}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Actor
            </label>

            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={draftFilters.actor}
                onChange={(event) =>
                  setDraftFilters((previous) => ({
                    ...previous,
                    actor: event.target.value,
                  }))
                }
                placeholder="Search actor..."
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Start Date */}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Start Date
            </label>

            <div className="relative">
              <CalendarDays
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="date"
                value={draftFilters.startDate}
                onChange={(event) =>
                  setDraftFilters((previous) => ({
                    ...previous,
                    startDate: event.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* End Date */}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              End Date
            </label>

            <div className="relative">
              <CalendarDays
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="date"
                value={draftFilters.endDate}
                min={draftFilters.startDate || undefined}
                onChange={(event) =>
                  setDraftFilters((previous) => ({
                    ...previous,
                    endDate: event.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
        </div>

        {/* Filter Buttons */}

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleApplyFilters}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Search size={16} />
            Apply Filters
          </button>

          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <X size={16} />
            Reset
          </button>

          {hasActiveFilters && (
            <span className="text-xs font-medium text-blue-600">
              Filters applied
            </span>
          )}
        </div>
      </section>

      {/* AUDIT LOG TABLE */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Audit Log History
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Review recorded events and inspect detailed history.
            </p>
          </div>

          <span className="text-sm font-medium text-slate-500">
            Total: {totalLogs}
          </span>
        </div>

        {isLoading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading audit logs...
          </div>
        ) : isError ? (
          <div className="p-10 text-center">
            <AlertCircle
              size={28}
              className="mx-auto mb-2 text-red-500"
            />

            <p className="text-sm text-red-500">
              Failed to load audit logs.
            </p>

            <button
              type="button"
              onClick={handleRefresh}
              className="mt-3 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Try again
            </button>
          </div>
        ) : logs.length === 0 ? (
          <div className="p-10 text-center">
            <ClipboardList
              size={30}
              className="mx-auto mb-2 text-slate-300"
            />

            <p className="text-sm font-medium text-slate-700">
              No audit logs found.
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Try changing or resetting your filters.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Action</th>
                    <th className="px-5 py-3">Resource</th>
                    <th className="px-5 py-3">Actor</th>
                    <th className="px-5 py-3">Description</th>
                    <th className="px-5 py-3">Created At</th>
                    <th className="px-5 py-3 text-right">
                      Details
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {logs.map((log) => (
                    <tr
                      key={log._id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <ActionBadge action={log.action} />
                      </td>

