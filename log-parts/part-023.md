  ACKNOWLEDGED: "Acknowledged",
  RESOLVED: "Resolved",
};

// =========================================
// TEMPERATURE ALERT STATUS STYLES
// =========================================

export const temperatureAlertStatusStyles: Record<
  TemperatureAlertStatus,
  string
> = {
  OPEN:
    "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200",

  ACKNOWLEDGED:
    "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200",

  RESOLVED:
    "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
};

// =========================================
// TEMPERATURE SOURCE LABELS
// =========================================

export const temperatureSourceLabels: Record<
  TemperatureReadingSource,
  string
> = {
  SIMULATED: "Simulated",
  SENSOR: "Physical Sensor",
  MANUAL: "Manual",
};

// =========================================
// FORMAT TEMPERATURE
// =========================================

export const formatTemperature = (
  temperature: number,
  fractionDigits = 1
): string => {
  if (!Number.isFinite(temperature)) {
    return "N/A";
  }

  return `${temperature.toFixed(fractionDigits)}°C`;
};

// =========================================
// FORMAT TEMPERATURE RANGE
// =========================================

export const formatTemperatureRange = (
  minCelsius: number,
  maxCelsius: number
): string => {
  if (
    !Number.isFinite(minCelsius) ||
    !Number.isFinite(maxCelsius) ||
    minCelsius > maxCelsius
  ) {
    return "N/A";
  }

  return `${formatTemperature(minCelsius)} to ${formatTemperature(
    maxCelsius
  )}`;
};

// Compatibility helper used by TemperaturePage
export const getTemperatureRangeLabel = (
  minCelsius: number,
  maxCelsius: number
): string => {
  return formatTemperatureRange(minCelsius, maxCelsius);
};

// =========================================
// FORMAT DEVIATION
// =========================================

export const formatTemperatureDeviation = (
  deviation: number
): string => {
  if (!Number.isFinite(deviation)) {
    return "N/A";
  }

  return `${deviation.toFixed(2)}°C`;
};

// =========================================
// GET TEMPERATURE CONDITION LABEL
// =========================================

export const getTemperatureConditionLabel = (
  condition: TemperatureCondition
): string => {
  return temperatureConditionLabels[condition] ?? condition;
};

// =========================================
// GET TEMPERATURE CONDITION STYLE
// =========================================

export const getTemperatureConditionStyle = (
  condition: TemperatureCondition
): string => {
  return (
    temperatureConditionStyles[condition] ??
    "bg-gray-100 text-gray-600"
  );
};

// Compatibility alias: plural name
export const getTemperatureConditionStyles = (
  condition: TemperatureCondition
): string => {
  return getTemperatureConditionStyle(condition);
};

// =========================================
// GET ALERT STATUS LABEL
// =========================================

export const getTemperatureAlertStatusLabel = (
  status: TemperatureAlertStatus
): string => {
  return temperatureAlertStatusLabels[status] ?? status;
};

// =========================================
// GET ALERT STATUS STYLE
// =========================================

export const getTemperatureAlertStatusStyle = (
  status: TemperatureAlertStatus
): string => {
  return (
    temperatureAlertStatusStyles[status] ??
    "bg-gray-100 text-gray-600"
  );
};

// Compatibility alias: plural name
export const getTemperatureAlertStatusStyles = (
  status: TemperatureAlertStatus
): string => {
  return getTemperatureAlertStatusStyle(status);
};

// =========================================
// GET TEMPERATURE SOURCE LABEL
// =========================================

export const getTemperatureSourceLabel = (
  source: TemperatureReadingSource
): string => {
  return temperatureSourceLabels[source] ?? source;
};

// =========================================
// FORMAT DATE
// =========================================

export const formatTemperatureDate = (
  date?: string | Date | null
): string => {
  if (!date) {
    return "N/A";
  }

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

// =========================================
// FORMAT DATE ONLY
// =========================================

export const formatTemperatureDateOnly = (
  date?: string | Date | null
): string => {
  if (!date) {
    return "N/A";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
};

// =========================================
// GET READING AGE
// =========================================

export const getTemperatureReadingAge = (
  date?: string | Date | null
): string => {
  if (!date) {
    return "Unknown";
  }

  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) {
    return "Unknown";
  }

  const difference = Date.now() - timestamp;

  if (difference < 0) {
    return "In the future";
  }

  const minutes = Math.floor(difference / 60000);

  if (minutes < 1) {
    return "Just now";
  }

  if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  const days = Math.floor(hours / 24);

  return `${days} day${days === 1 ? "" : "s"} ago`;
};

// =========================================
// GET TRUCK REFERENCE
// =========================================

export const getTemperatureTruckNumber = (
  truck:
    | string
    | { _id: string; truckNumber: string }
    | null
    | undefined
): string => {
  if (!truck) {
    return "Unknown truck";
  }

  if (typeof truck === "string") {
    return truck;
  }

  return truck.truckNumber || truck._id;
};

// =========================================
// GET SHIPMENT REFERENCE
// =========================================

export const getTemperatureShipmentNumber = (
  shipment:
    | string
    | { _id: string; shipmentNumber: string }
    | null
    | undefined
): string => {
  if (!shipment) {
    return "Unknown shipment";
  }

  if (typeof shipment === "string") {
    return shipment;
  }

  return shipment.shipmentNumber || shipment._id;
};

// =========================================
// GET TEMPERATURE ALERT DEVIATION MESSAGE
// =========================================

export const getTemperatureAlertDeviationMessage = (
  alert: TemperatureAlert
): string => {
  if (alert.condition === "BELOW_RANGE") {
    return `Temperature is ${formatTemperatureDeviation(
      alert.deviationCelsius
    )} below the allowed minimum.`;
  }

  if (alert.condition === "ABOVE_RANGE") {
    return `Temperature is ${formatTemperatureDeviation(
      alert.deviationCelsius
    )} above the allowed maximum.`;
  }

  return "No temperature deviation.";
};

// =========================================
// CHECK IF ALERT CAN BE ACKNOWLEDGED
// =========================================

export const canAcknowledgeTemperatureAlert = (
  status: TemperatureAlertStatus
): boolean => {
  return status === "OPEN";
};

// =========================================
// CHECK IF ALERT CAN BE RESOLVED
// =========================================

export const canResolveTemperatureAlert = (
  status: TemperatureAlertStatus
): boolean => {
  return status === "ACKNOWLEDGED";
};

// =========================================
// CALCULATE TEMPERATURE DEVIATION
// =========================================

export const calculateTemperatureDeviation = (
  temperature: number,
  minAllowed: number,
  maxAllowed: number
): {
  condition: TemperatureCondition;
  deviation: number;
} => {
  if (
    !Number.isFinite(temperature) ||
    !Number.isFinite(minAllowed) ||
    !Number.isFinite(maxAllowed) ||
    minAllowed > maxAllowed
  ) {
    throw new Error("Invalid temperature or allowed temperature range.");
  }

  if (temperature < minAllowed) {
    return {
      condition: "BELOW_RANGE",
      deviation: minAllowed - temperature,
    };
  }

  if (temperature > maxAllowed) {
    return {
      condition: "ABOVE_RANGE",
      deviation: temperature - maxAllowed,
    };
  }

  return {
    condition: "NORMAL",
    deviation: 0,
  };
};

// =========================================
// CHECK TEMPERATURE RANGE
// =========================================

export const isTemperatureWithinRange = (
  temperature: number,
  minAllowed: number,
  maxAllowed: number
): boolean => {
  if (
    !Number.isFinite(temperature) ||
    !Number.isFinite(minAllowed) ||
    !Number.isFinite(maxAllowed) ||
    minAllowed > maxAllowed
  ) {
    return false;
  }

  return (
    temperature >= minAllowed &&
    temperature <= maxAllowed
  );
};

// =========================================
// GET API ERROR MESSAGE
// =========================================

export const getTemperatureApiErrorMessage = (
  error: unknown
): string => {
  if (!error || typeof error !== "object") {
    return "Something went wrong. Please try again.";
  }

  const apiError = error as {
    status?: number | string;
    data?: {
      message?: string;
      errors?: unknown;
    };
    error?: string;
  };

  if (apiError.data?.message) {
    return apiError.data.message;
  }

  if (apiError.error) {
    return apiError.error;
  }

  if (apiError.status === "FETCH_ERROR") {
    return "Unable to connect to the server. Please check your connection.";
  }

  if (apiError.status === "TIMEOUT_ERROR") {
    return "The request timed out. Please try again.";
  }

  if (apiError.status === 404) {
    return "Requested temperature resource was not found.";
  }

  if (apiError.status === 400) {
    return "Invalid temperature request. Please check your input.";
  }

  if (apiError.status === 500) {
    return "Internal server error. Please try again later.";
  }

  return "Something went wrong. Please try again.";
};
</CodeBlock>

### এখন Build করো

```bash
cd apps/web
npm run build
```

এতে `TemperaturePage.tsx`-এর missing utility function error ঠিক হওয়ার কথা।

**এরপরও error থাকলে:** `npm run build`-এর সম্পূর্ণ error পাঠাবে। একে একে সব import/export মিলিয়ে ঠিক করব—কোনো existing function বাদ দেব না।

<!-- Original message ID: a573550c-6df7-4c05-a2c3-eb44ee97a8c5 -->

### 12. User prompt / input — 2026-12-21 13:19:36 BDT

npm run build

> web@0.0.0 build
> tsc -b && vite build

src/components/temperature/TemperatureAlertDetailsDrawer.tsx:11:3 - error TS6133: 'Clock' is declared but its value is never read.

11   Clock,
     ~~~~~

src/components/temperature/TemperatureAlertDetailsDrawer.tsx:27:1 - error TS6133: 'TemperatureAlertStatus' is declared but its value is never read.

27 import type {
   ~~~~~~~~~~~~~
28   TemperatureAlertStatus,
   ~~~~~~~~~~~~~~~~~~~~~~~~~
29 } from "../../redux/types/temperature.types";
   ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

src/pages/TemperaturePage.tsx:364:33 - error TS2339: Property 'data' does not exist on type 'TemperatureReadingListResult'.

364   const readings = readingData?.data ?? [];
                                    ~~~~

src/pages/TemperaturePage.tsx:365:29 - error TS2339: Property 'data' does not exist on type 'TemperatureAlertListResult'.

365   const alerts = alertData?.data ?? [];
                                ~~~~

src/pages/TemperaturePage.tsx:366:43 - error TS2339: Property 'data' does not exist on type 'TemperatureReadingListResult'.

366   const chartReadings = chartReadingData?.data ?? [];
                                              ~~~~

src/pages/TemperaturePage.tsx:377:24 - error TS7006: Parameter 'reading' implicitly has an 'any' type.

377       readings.filter((reading) => reading.condition !== "NORMAL")
                           ~~~~~~~

src/pages/TemperaturePage.tsx:542:29 - error TS18047: 'reading.shipmentId' is possibly 'null'.

542                           ? reading.shipmentId.shipmentNumber
                                ~~~~~~~~~~~~~~~~~~

src/pages/TemperaturePage.tsx:542:48 - error TS2339: Property 'shipmentNumber' does not exist on type 'ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | Promise<...>'.
  Property 'shipmentNumber' does not exist on type 'ReactPortal'.

542                           ? reading.shipmentId.shipmentNumber
                                                   ~~~~~~~~~~~~~~

src/pages/TemperaturePage.tsx:548:29 - error TS18047: 'reading.truckId' is possibly 'null'.

548                           ? reading.truckId.truckNumber
                                ~~~~~~~~~~~~~~~

src/pages/TemperaturePage.tsx:548:45 - error TS2339: Property 'truckNumber' does not exist on type 'ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | Promise<...>'.
  Property 'truckNumber' does not exist on type 'ReactPortal'.

548                           ? reading.truckId.truckNumber
                                                ~~~~~~~~~~~

src/pages/TemperaturePage.tsx:564:41 - error TS2322: Type 'string' is not assignable to type 'TemperatureCondition'.

564                         <ConditionBadge condition={reading.condition} />
                                            ~~~~~~~~~

  src/pages/TemperaturePage.tsx:200:3
    200   condition: TemperatureCondition;
          ~~~~~~~~~
    The expected type comes from property 'condition' which is declared here on type 'IntrinsicAttributes & { condition: TemperatureCondition; }'


Found 11 errors.

npm error Lifecycle script `build` failed with error:
npm error code 2
npm error path D:\cold-chain-platform\apps\web
npm error workspace web@0.0.0
npm error location D:\cold-chain-platform\apps\web
npm error command failed
npm error command C:\Windows\system32\cmd.exe /d /s /c tsc -b && vite build


import { useMemo, useState, type JSXElementConstructor, type Key, type ReactElement, type ReactNode, type ReactPortal } from "react";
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

  const getVisiblePages = () => {
    const half = Math.floor(MAX_VISIBLE_PAGES / 2);

    let start = Math.max(1, page - half);
    let end = Math.min(totalPages, start + MAX_VISIBLE_PAGES - 1);

    if (end - start + 1 < MAX_VISIBLE_PAGES) {
      start = Math.max(1, end - MAX_VISIBLE_PAGES + 1);
    }

    return Array.from(
      { length: end - start + 1 },
      (_, index) => start + index
    );
  };

  if (total === 0) return null;

  const buttonClass =
    "flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Showing{" "}
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          {startItem}-{endItem}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          {total}
        </span>{" "}
        results
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
          disabled={page <= 1}
          onClick={() => onPageChange(1)}
          title="First page"
        >
          <ChevronsLeft size={16} />
        </button>

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={16} />
          <span className="ml-1 hidden sm:inline">Previous</span>
        </button>

        {getVisiblePages().map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            onClick={() => onPageChange(pageNumber)}
            aria-current={page === pageNumber ? "page" : undefined}
            className={`${buttonClass} ${
              page === pageNumber
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {pageNumber}
          </button>
        ))}

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <span className="mr-1 hidden sm:inline">Next</span>
          <ChevronRight size={16} />
        </button>

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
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
  icon: React.ElementType;
  iconClass: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <h3 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {value}
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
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

      <div className="flex h-56 items-end gap-2 overflow-x-auto border-b border-l border-slate-200 px-3 dark:border-slate-700">
        {chartReadings.map((reading, index) => {
          const temperature = Number(reading.temperatureCelsius);

          const height =
            15 + ((temperature - minValue) / difference) * 75;

          const barColor =
            reading.condition === "NORMAL"
              ? "bg-emerald-500"
              : "bg-red-500";

          return (
            <div
              key={reading._id}
              className="flex h-full min-w-8 flex-1 flex-col items-center justify-end gap-2"
              title={`${formatTemperature(temperature)} - ${getTemperatureConditionLabel(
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

export default function TemperaturePage() {
  const [readingPage, setReadingPage] = useState(1);
  const [alertPage, setAlertPage] = useState(1);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(
    null
  );

  const {
    data: readingData,
    isLoading: isReadingsLoading,
    isError: hasReadingError,
  } = useGetTemperatureReadingsQuery({
    page: readingPage,
    limit: PAGE_LIMIT,
  });

  const {
    data: chartReadingData,
    isLoading: isChartLoading,
  } = useGetTemperatureReadingsQuery({
    page: 1,
    limit: 10,
  });

  const {
    data: alertData,
    isLoading: isAlertsLoading,
    isError: hasAlertError,
  } = useGetTemperatureAlertsQuery({
    page: alertPage,
    limit: PAGE_LIMIT,
  });

  const {
    data: openAlertData,
  } = useGetTemperatureAlertsQuery({
    page: 1,
    limit: 1,
    status: "OPEN",
  });

  const {
    data: acknowledgedAlertData,
  } = useGetTemperatureAlertsQuery({
    page: 1,
    limit: 1,
    status: "ACKNOWLEDGED",
  });

  const readings = readingData?.data ?? [];
  const alerts = alertData?.data ?? [];
  const chartReadings = chartReadingData?.data ?? [];

  const totalReadings = readingData?.pagination?.total ?? 0;
  const totalAlerts = alertData?.pagination?.total ?? 0;

  const openAlerts = openAlertData?.pagination?.total ?? 0;
  const acknowledgedAlerts =
    acknowledgedAlertData?.pagination?.total ?? 0;

  const abnormalReadings = useMemo(
    () =>
      readings.filter((reading) => reading.condition !== "NORMAL")
        .length,
    [readings]
  );

  const handleReadingPageChange = (nextPage: number) => {
    const totalPages = Math.ceil(totalReadings / PAGE_LIMIT);

    if (nextPage < 1 || nextPage > totalPages) return;

    setReadingPage(nextPage);
  };

  const handleAlertPageChange = (nextPage: number) => {
    const totalPages = Math.ceil(totalAlerts / PAGE_LIMIT);

    if (nextPage < 1 || nextPage > totalPages) return;

    setAlertPage(nextPage);
  };

  const handleReadingCreated = () => {
    setReadingPage(1);
    setAlertPage(1);
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Thermometer className="text-blue-600" size={25} />
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Temperature Monitoring
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Monitor shipment temperatures and manage temperature alerts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Record Temperature
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Readings"
          value={totalReadings}
          description="Recorded temperature readings"
          icon={Activity}
          iconClass="bg-blue-50 text-blue-600 dark:bg-blue-500/10"
        />

        <StatCard
          title="Abnormal Readings"
          value={abnormalReadings}
          description="On the current readings page"
          icon={AlertTriangle}
          iconClass="bg-red-50 text-red-600 dark:bg-red-500/10"
        />

        <StatCard
          title="Open Alerts"
          value={openAlerts}
          description="Alerts awaiting acknowledgement"
          icon={AlertTriangle}
          iconClass="bg-amber-50 text-amber-600 dark:bg-amber-500/10"
        />

        <StatCard
          title="Acknowledged Alerts"
          value={acknowledgedAlerts}
          description="Alerts awaiting resolution"
          icon={CheckCircle2}
          iconClass="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10"
        />
      </div>

      {/* Chart */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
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

      {/* Reading History */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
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
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/60">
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

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {readings.map((reading: { _id: Key | null | undefined; shipmentId: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; truckId: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; temperatureCelsius: number; minAllowedCelsius: number; maxAllowedCelsius: number; condition: string; source: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; recordedAt: string | Date | null | undefined; }) => (
                    <tr
                      key={reading._id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-4 font-medium text-slate-800 dark:text-slate-200">
                        {typeof reading.shipmentId === "object"
                          ? reading.shipmentId.shipmentNumber
                          : reading.shipmentId}
                      </td>

                      <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                        {typeof reading.truckId === "object"
                          ? reading.truckId.truckNumber
                          : reading.truckId}
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-800 dark:text-slate-200">
                        {formatTemperature(reading.temperatureCelsius)}
                      </td>

                      <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                        {getTemperatureRangeLabel(
                          reading.minAllowedCelsius,
                          reading.maxAllowedCelsius
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <ConditionBadge condition={reading.condition} />
                      </td>

                      <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                        {reading.source}
                      </td>

                      <td className="px-5 py-4 text-slate-500 dark:text-slate-400">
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

      {/* Temperature Alerts */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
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
            <CheckCircle2 className="mx-auto mb-2 text-emerald-500" size={28} />
            No temperature alerts found.
          </div>
        ) : (
          <>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {alerts.map((alert: TemperatureAlert) => (
                <button
                  key={alert._id}
                  type="button"
                  onClick={() => setSelectedAlertId(alert._id)}
                  className="flex w-full flex-col gap-3 p-5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/40 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="mt-1 rounded-lg bg-red-50 p-2 text-red-600 dark:bg-red-500/10">
                      {alert.condition === "ABOVE_RANGE" ? (
                        <TrendingUp size={19} />
                      ) : (
                        <TrendingDown size={19} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {typeof alert.shipmentId === "object"
                          ? alert.shipmentId.shipmentNumber
                          : alert.shipmentId}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {typeof alert.truckId === "object"
                          ? alert.truckId.truckNumber
                          : alert.truckId}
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

                  <div className="flex items-center gap-3">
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

      {/* Modals and Drawers */}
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

ato error dhorche kan? sob kichu solve kore daow

<!-- Original message ID: 864c8dd9-7980-4745-bb52-23d83aa0b6f0 -->

### 13. ChatGPT response — 2026-12-21 13:19:40 BDT

এখানে মূল সমস্যা ৩ জায়গায়। এগুলো ঠিক না করলে শুধু `TemperaturePage.tsx` পরিবর্তন করেও সব error যাবে না।

1. **API response type mismatch:** `TemperatureReadingListResult` এবং `TemperatureAlertListResult`-এ `data` property নেই। তাই `readingData?.data` কাজ করছে না।
2. **Wrong React type annotation:** তুমি `readings.map()`-এর মধ্যে নিজে থেকে অনেক বড় React type লিখেছো। এতে আসল `TemperatureReading` type নষ্ট হয়ে গেছে। এখানে কোনো manual annotation লাগবে না।
3. **Unused imports:** `TemperatureAlertDetailsDrawer.tsx`-এ `Clock` এবং `TemperatureAlertStatus` ব্যবহার হচ্ছে না।

### প্রথমে Drawer-এর error ঠিক করো

`TemperatureAlertDetailsDrawer.tsx` থেকে এই import দুটো বাদ দাও:

```tsx
Clock,
```

এবং:

```tsx
import type {
  TemperatureAlertStatus,
} from "../../redux/types/temperature.types";
```

### এবার আমার কাছে এই দুটি সম্পূর্ণ ফাইল পাঠাও

1. `apps/web/src/redux/types/temperature.types.ts`
2. `apps/web/src/redux/api/temperatureApi.ts`

**কেন প্রয়োজন?** তোমার API response আসলে `readings`, `alerts`, নাকি অন্য property দিয়ে data পাঠাচ্ছে, সেটা না দেখে অনুমান করে code দিলে আবার TypeScript error হবে।

এই দুটি ফাইল পেলে আমি তোমাকে সম্পূর্ণ corrected `temperature.types.ts`, `temperatureApi.ts` এবং `TemperaturePage.tsx` দেব। সব import, response type, pagination এবং populated `truckId` / `shipmentId` ঠিক রেখে দেব। এবার আর আন্দাজ করে type লিখব না।

<!-- Original message ID: 664e9828-0c8f-4fe8-802e-811cb29972d8 -->

### 14. User prompt / input — 2026-12-21 13:20:35 BDT

import { baseApi } from "./baseApi";

import type {
  TemperatureReading,
  TemperatureAlert,
  TemperatureApiResponse,
  CreateTemperatureReadingRequest,
  CreateTemperatureReadingResult,
  AcknowledgeTemperatureAlertRequest,
  ResolveTemperatureAlertRequest,
  GetTemperatureReadingsParams,
  GetTemperatureAlertsParams,
  TemperatureReadingListResult,
  TemperatureAlertListResult,
  PaginatedTemperatureApiResponse,
} from "../types/temperature.types";

export const temperatureApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // =========================================
    // GET: ALL TEMPERATURE READINGS
    // =========================================
    getTemperatureReadings: builder.query<
      TemperatureReadingListResult,
      GetTemperatureReadingsParams | void
    >({
      query: (params) => ({
        url: "/temperature/readings",
        method: "GET",
        params: params ?? {
          page: 1,
          limit: 10,
        },
      }),

      transformResponse: (
        response: PaginatedTemperatureApiResponse<TemperatureReading>
      ): TemperatureReadingListResult => ({
        readings: response.data,
        pagination: response.pagination,
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.readings.map((reading) => ({
                type: "TemperatureReadings" as const,
                id: reading._id,
              })),
              {
                type: "TemperatureReadings" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "TemperatureReadings" as const,
                id: "LIST",
              },
            ],
    }),

    // =========================================
    // GET: ALL TEMPERATURE ALERTS
    // =========================================
    getTemperatureAlerts: builder.query<
      TemperatureAlertListResult,
      GetTemperatureAlertsParams | void
    >({
      query: (params) => ({
        url: "/temperature/alerts",
        method: "GET",
        params: params ?? {
          page: 1,
          limit: 10,
        },
      }),

      transformResponse: (
        response: PaginatedTemperatureApiResponse<TemperatureAlert>
      ): TemperatureAlertListResult => ({
        alerts: response.data,
        pagination: response.pagination,
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.alerts.map((alert) => ({
                type: "TemperatureAlerts" as const,
                id: alert._id,
              })),
              {
                type: "TemperatureAlerts" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "TemperatureAlerts" as const,
                id: "LIST",
              },
            ],
    }),

    // =========================================
    // GET: SINGLE TEMPERATURE ALERT
    // =========================================
    getTemperatureAlertById: builder.query<
      TemperatureAlert,
      string
    >({
      query: (id) => ({
        url: `/temperature/alerts/${id}`,
        method: "GET",
      }),

      transformResponse: (
        response: TemperatureApiResponse<TemperatureAlert>
      ) => response.data,

      providesTags: (_result, _error, id) => [
        {
          type: "TemperatureAlerts",
          id,
        },
      ],
    }),

    // =========================================
    // POST: CREATE TEMPERATURE READING
    // =========================================
    createTemperatureReading: builder.mutation<
      CreateTemperatureReadingResult,
      CreateTemperatureReadingRequest
    >({
      query: (body) => ({
        url: "/temperature/readings",
        method: "POST",
        body,
      }),

      transformResponse: (
        response: TemperatureApiResponse<CreateTemperatureReadingResult>
      ) => response.data,

      invalidatesTags: [
        {
          type: "TemperatureReadings",
          id: "LIST",
        },
        {
          type: "TemperatureAlerts",
          id: "LIST",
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
        "Dashboard",
        "AuditLogs",
      ],
    }),

    // =========================================
    // PATCH: ACKNOWLEDGE TEMPERATURE ALERT
    // =========================================
    acknowledgeTemperatureAlert: builder.mutation<
      TemperatureAlert,
      {
        id: string;
        body: AcknowledgeTemperatureAlertRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/temperature/alerts/${id}/acknowledge`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: TemperatureApiResponse<TemperatureAlert>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "TemperatureAlerts",
          id: arg.id,
        },
        {
          type: "TemperatureAlerts",
          id: "LIST",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),

    // =========================================
    // PATCH: RESOLVE TEMPERATURE ALERT
    // =========================================
    resolveTemperatureAlert: builder.mutation<
      TemperatureAlert,
      {
        id: string;
        body: ResolveTemperatureAlertRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/temperature/alerts/${id}/resolve`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: TemperatureApiResponse<TemperatureAlert>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "TemperatureAlerts",
          id: arg.id,
        },
        {
          type: "TemperatureAlerts",
          id: "LIST",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),
  }),

  overrideExisting: false,
});

// =========================================
// EXPORT GENERATED HOOKS
// =========================================

export const {
  useGetTemperatureReadingsQuery,
  useGetTemperatureAlertsQuery,
  useGetTemperatureAlertByIdQuery,
  useCreateTemperatureReadingMutation,
  useAcknowledgeTemperatureAlertMutation,
  useResolveTemperatureAlertMutation,
} = temperatureApi;


export type TemperatureCondition =
  | "NORMAL"
  | "BELOW_RANGE"
  | "ABOVE_RANGE";

export type TemperatureReadingSource =
  | "SIMULATED"
  | "SENSOR"
  | "MANUAL";

export type TemperatureAlertStatus =
  | "OPEN"
  | "ACKNOWLEDGED"
  | "RESOLVED";

// =========================================
// POPULATED TRUCK SUMMARY
// =========================================

export interface TemperatureTruckSummary {
  _id: string;
  truckNumber: string;
  status: string;

  currentLocation?: {
    hubId: string;
    latitude?: number;
    longitude?: number;
  };
}

// =========================================
// POPULATED SHIPMENT SUMMARY
// =========================================

export interface TemperatureShipmentSummary {
  _id: string;
  shipmentNumber: string;
  customerName: string;
  cargoType: string;
  status: string;
}

// =========================================
// POPULATED READING SUMMARY
// =========================================

export interface TemperatureReadingSummary {
  _id: string;
  temperatureCelsius: number;
  condition: TemperatureCondition;
  source: TemperatureReadingSource;
  recordedAt: string;
}

// =========================================
// TEMPERATURE READING
// =========================================

export interface TemperatureReading {
  _id: string;

  truckId: string | TemperatureTruckSummary;

  shipmentId: string | TemperatureShipmentSummary;

  temperatureCelsius: number;

  minAllowedCelsius: number;
  maxAllowedCelsius: number;

  condition: TemperatureCondition;

  source: TemperatureReadingSource;

  sensorId?: string;

  recordedAt: string;

  createdAt: string;
  updatedAt: string;
}

// =========================================
// TEMPERATURE ALERT
// =========================================

export interface TemperatureAlert {
  _id: string;

  readingId: string | TemperatureReadingSummary;

  truckId: string | TemperatureTruckSummary;

  shipmentId: string | TemperatureShipmentSummary;

  condition: TemperatureCondition;

  temperatureCelsius: number;

  minAllowedCelsius: number;
  maxAllowedCelsius: number;

  deviationCelsius: number;

  message: string;

  status: TemperatureAlertStatus;

  triggeredAt: string;

  acknowledgedBy?: string;
  acknowledgedAt?: string;

  resolvedBy?: string;
  resolvedAt?: string;

  resolutionNotes?: string;

  createdAt: string;
  updatedAt: string;
}

// =========================================
// CREATE TEMPERATURE READING REQUEST
// =========================================

export interface CreateTemperatureReadingRequest {
  truckId: string;
  shipmentId: string;

  temperatureCelsius: number;

  source?: TemperatureReadingSource;

  sensorId?: string;

  recordedAt?: string;
}

// =========================================
// ACKNOWLEDGE ALERT REQUEST
// =========================================

export interface AcknowledgeTemperatureAlertRequest {
  acknowledgedBy: string;
}

// =========================================
// RESOLVE ALERT REQUEST
// =========================================

export interface ResolveTemperatureAlertRequest {
  resolvedBy: string;
  resolutionNotes: string;
}

// =========================================
// QUERY PARAMETERS
// =========================================

export interface GetTemperatureReadingsParams {
  page?: number;
  limit?: number;

  truckId?: string;
  shipmentId?: string;

  condition?: TemperatureCondition;

  source?: TemperatureReadingSource;

  startDate?: string;
  endDate?: string;
}

export interface GetTemperatureAlertsParams {
  page?: number;
  limit?: number;

  truckId?: string;
  shipmentId?: string;

  condition?: "BELOW_RANGE" | "ABOVE_RANGE";

  status?: TemperatureAlertStatus;

  startDate?: string;
  endDate?: string;
}

// =========================================
// PAGINATION
// =========================================

export interface TemperaturePagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// =========================================
// READING LIST RESULT
// =========================================

export interface TemperatureReadingListResult {
  readings: TemperatureReading[];
  pagination: TemperaturePagination;
}

// =========================================
// ALERT LIST RESULT
// =========================================

export interface TemperatureAlertListResult {
  alerts: TemperatureAlert[];
  pagination: TemperaturePagination;
}

// =========================================
// EMERGENCY SUMMARY
// =========================================

export interface TemperatureEmergencySummary {
  _id: string;
  shipmentId: string;
  reason: string;
  severity: string;
  status: string;
  description: string;
  reportedBy: string;
  createdAt: string;
}

// =========================================
// CREATE READING RESULT
// =========================================

export interface CreateTemperatureReadingResult {
  reading: TemperatureReading;

  alert: TemperatureAlert | null;

  emergency: TemperatureEmergencySummary | null;

  emergencyCreated: boolean;

  message: string;

  temperatureStatus: TemperatureCondition;
}

// =========================================
// API RESPONSE TYPES
// =========================================

export interface TemperatureApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedTemperatureApiResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: TemperaturePagination;
}

<!-- Original message ID: 43fc2ccd-e006-4e76-9340-7c82bcbc6ba1 -->

### 15. ChatGPT response — 2026-12-21 13:20:37 BDT

এখন দুইটি ফাইল দেখে সমস্যাগুলো পরিষ্কার হয়েছে। **তোমার `temperatureApi.ts` এবং `temperature.types.ts`-এর মূল structure ঠিক আছে।** সমস্যা মূলত `TemperaturePage.tsx`-এ ভুল property access এবং manually দেওয়া ভুল TypeScript annotation-এর কারণে।

চলো একে একে ঠিক করি।

## Step 1: `TemperaturePage.tsx`-এ response property ঠিক করো

তোমার API `transformResponse` থেকে readings এবং alerts সরাসরি `readings` ও `alerts` property-তে return করছে।

এই তিনটি লাইন:

```tsx
const readings = readingData?.data ?? [];
const alerts = alertData?.data ?? [];
const chartReadings = chartReadingData?.data ?? [];
```

এগুলোর পরিবর্তে লিখবে:

```tsx
const readings: TemperatureReading[] =
  readingData?.readings ?? [];

const alerts: TemperatureAlert[] =
  alertData?.alerts ?? [];

const chartReadings: TemperatureReading[] =
  chartReadingData?.readings ?? [];
```

## Step 2: React-এর অপ্রয়োজনীয় type imports সরাও

`TemperaturePage.tsx`-এর শুরুতে যদি এমন থাকে:

```tsx
import {
  useMemo,
  useState,
  type JSXElementConstructor,
  type Key,
  type ReactElement,
  type ReactNode,
  type ReactPortal,
} from "react";
```

তাহলে পরিবর্তে লিখবে:

```tsx
import { useMemo, useState } from "react";
```

## Step 3: `readings.map()`-এর ভুল annotation সরাও

তোমার কোডে সম্ভবত এমন একটি বড় annotation আছে:

```tsx
readings.map((reading: {
  _id: Key | null | undefined;
  shipmentId: string | number | bigint | boolean | ReactElement | ...;
}) => (
```

এটি সম্পূর্ণ সরিয়ে শুধু লিখবে:

```tsx
readings.map((reading) => (
```

এতে TypeScript নিজে থেকেই `reading`-এর সঠিক `TemperatureReading` type বুঝবে।

তখন নিচের property-গুলোও সঠিকভাবে কাজ করবে:

```tsx
reading.shipmentId.shipmentNumber
reading.truckId.truckNumber
reading.condition
```

তবে populated object না থাকলে নিরাপদভাবে দেখানোর জন্য ব্যবহার করতে পারো:

```tsx
const shipmentNumber =
  typeof reading.shipmentId === "object"
    ? reading.shipmentId.shipmentNumber
    : reading.shipmentId;

const truckNumber =
  typeof reading.truckId === "object"
    ? reading.truckId.truckNumber
    : reading.truckId;
```

এগুলো map callback-এর ভেতরে ব্যবহার করবে।

## Step 4: `TemperatureAlertDetailsDrawer.tsx`

এই দুটি unused import সরিয়ে দাও:

```tsx
Clock,
```

এবং:

```tsx
import type { TemperatureAlertStatus } from "../../redux/types/temperature.types";
```

## Step 5: Build চালাও

`apps/web` folder থেকে:

```bash
npm run build
```

**একটি গুরুত্বপূর্ণ বিষয়:** `temperature.types.ts`-এ `condition` ইতিমধ্যেই `TemperatureCondition` হিসেবে correctly typed। তাই `string` type-এর error-টিও map callback-এর ভুল annotation সরালে ঠিক হওয়ার কথা।

এখন এই পরিবর্তনগুলো করে `npm run build` চালাও। নতুন error থাকলে পুরো error output পাঠাও—তারপর বাকি অংশ ঠিক করব।

<!-- Original message ID: d2df1e00-3e98-48af-bb98-f9e98c043d25 -->

### 16. User prompt / input — 2026-12-21 13:21:22 BDT

amak step by step all page thik kore sumpurno codes daow

<!-- Original message ID: 7fd6ab9a-16e8-4e56-92dd-3b5111a1b56e -->

### 17. ChatGPT response — 2026-12-21 13:21:24 BDT

অবশ্যই। আমরা **Temperature Monitoring-এর পুরো Frontend page ঠিক করব**, কোনো অসম্পূর্ণ patch নয়—প্রতিটি ফাইলের সম্পূর্ণ copy-paste code দেব।

তোমার পাঠানো `temperatureApi.ts` এবং `temperature.types.ts` পেয়েছি। এগুলো আপাতত পরিবর্তন করছি না।

### আমাদের কাজের ক্রম

1. `TemperaturePage.tsx` — সম্পূর্ণ ঠিক করব।
2. `TemperatureAlertDetailsDrawer.tsx` — সম্পূর্ণ ঠিক করব।
3. `CreateTemperatureReadingModal.tsx` — প্রয়োজন হলে ঠিক করব।
4. প্রয়োজনীয় utility ও API integration যাচাই করব।
5. শেষে `npm run build` দিয়ে সব error ঠিক করব।

### Step 1 — প্রথমে এই ফাইলটি পাঠাও

`apps/web/src/pages/TemperaturePage.tsx`

ফাইলটির **সম্পূর্ণ বর্তমান code** পাঠাও।

আমি প্রথমে এই ফাইলের সম্পূর্ণ corrected code দেব। তুমি বসিয়ে `done` বললে পরের ফাইলে যাব। এভাবে একবারে একটি ফাইল ঠিক করব, যাতে কোনো existing feature বা pagination নষ্ট না হয়।

<!-- Original message ID: 9a21bd68-96c6-4765-a305-4d89853c1bd0 -->

### 18. User prompt / input — 2026-12-21 13:21:52 BDT

import { useMemo, useState, type JSXElementConstructor, type Key, type ReactElement, type ReactNode, type ReactPortal } from "react";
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

  const getVisiblePages = () => {
    const half = Math.floor(MAX_VISIBLE_PAGES / 2);

    let start = Math.max(1, page - half);
    let end = Math.min(totalPages, start + MAX_VISIBLE_PAGES - 1);

    if (end - start + 1 < MAX_VISIBLE_PAGES) {
      start = Math.max(1, end - MAX_VISIBLE_PAGES + 1);
    }

    return Array.from(
      { length: end - start + 1 },
      (_, index) => start + index
    );
  };

  if (total === 0) return null;

  const buttonClass =
    "flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Showing{" "}
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          {startItem}-{endItem}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          {total}
        </span>{" "}
        results
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
          disabled={page <= 1}
          onClick={() => onPageChange(1)}
          title="First page"
        >
          <ChevronsLeft size={16} />
        </button>

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={16} />
          <span className="ml-1 hidden sm:inline">Previous</span>
        </button>

        {getVisiblePages().map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            onClick={() => onPageChange(pageNumber)}
            aria-current={page === pageNumber ? "page" : undefined}
            className={`${buttonClass} ${
              page === pageNumber
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {pageNumber}
          </button>
        ))}

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <span className="mr-1 hidden sm:inline">Next</span>
          <ChevronRight size={16} />
        </button>

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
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
  icon: React.ElementType;
  iconClass: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <h3 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {value}
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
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

      <div className="flex h-56 items-end gap-2 overflow-x-auto border-b border-l border-slate-200 px-3 dark:border-slate-700">
        {chartReadings.map((reading, index) => {
          const temperature = Number(reading.temperatureCelsius);

          const height =
            15 + ((temperature - minValue) / difference) * 75;

          const barColor =
            reading.condition === "NORMAL"
              ? "bg-emerald-500"
              : "bg-red-500";

          return (
            <div
              key={reading._id}
              className="flex h-full min-w-8 flex-1 flex-col items-center justify-end gap-2"
              title={`${formatTemperature(temperature)} - ${getTemperatureConditionLabel(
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

export default function TemperaturePage() {
  const [readingPage, setReadingPage] = useState(1);
  const [alertPage, setAlertPage] = useState(1);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(
    null
  );

  const {
    data: readingData,
    isLoading: isReadingsLoading,
    isError: hasReadingError,
  } = useGetTemperatureReadingsQuery({
    page: readingPage,
    limit: PAGE_LIMIT,
  });

  const {
    data: chartReadingData,
    isLoading: isChartLoading,
  } = useGetTemperatureReadingsQuery({
    page: 1,
    limit: 10,
  });

  const {
    data: alertData,
    isLoading: isAlertsLoading,
    isError: hasAlertError,
  } = useGetTemperatureAlertsQuery({
    page: alertPage,
    limit: PAGE_LIMIT,
  });

  const {
    data: openAlertData,
  } = useGetTemperatureAlertsQuery({
    page: 1,
    limit: 1,
    status: "OPEN",
  });

  const {
    data: acknowledgedAlertData,
  } = useGetTemperatureAlertsQuery({
    page: 1,
    limit: 1,
    status: "ACKNOWLEDGED",
  });

  const readings = readingData?.data ?? [];
  const alerts = alertData?.data ?? [];
  const chartReadings = chartReadingData?.data ?? [];

  const totalReadings = readingData?.pagination?.total ?? 0;
  const totalAlerts = alertData?.pagination?.total ?? 0;

  const openAlerts = openAlertData?.pagination?.total ?? 0;
  const acknowledgedAlerts =
    acknowledgedAlertData?.pagination?.total ?? 0;

  const abnormalReadings = useMemo(
    () =>
      readings.filter((reading) => reading.condition !== "NORMAL")
        .length,
    [readings]
  );

  const handleReadingPageChange = (nextPage: number) => {
    const totalPages = Math.ceil(totalReadings / PAGE_LIMIT);

    if (nextPage < 1 || nextPage > totalPages) return;

    setReadingPage(nextPage);
  };

  const handleAlertPageChange = (nextPage: number) => {
    const totalPages = Math.ceil(totalAlerts / PAGE_LIMIT);

    if (nextPage < 1 || nextPage > totalPages) return;

    setAlertPage(nextPage);
  };

  const handleReadingCreated = () => {
    setReadingPage(1);
    setAlertPage(1);
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Thermometer className="text-blue-600" size={25} />
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Temperature Monitoring
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Monitor shipment temperatures and manage temperature alerts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Record Temperature
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Readings"
          value={totalReadings}
          description="Recorded temperature readings"
          icon={Activity}
          iconClass="bg-blue-50 text-blue-600 dark:bg-blue-500/10"
        />

        <StatCard
          title="Abnormal Readings"
          value={abnormalReadings}
          description="On the current readings page"
          icon={AlertTriangle}
          iconClass="bg-red-50 text-red-600 dark:bg-red-500/10"
        />

        <StatCard
          title="Open Alerts"
          value={openAlerts}
          description="Alerts awaiting acknowledgement"
          icon={AlertTriangle}
          iconClass="bg-amber-50 text-amber-600 dark:bg-amber-500/10"
        />

        <StatCard
          title="Acknowledged Alerts"
          value={acknowledgedAlerts}
          description="Alerts awaiting resolution"
          icon={CheckCircle2}
          iconClass="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10"
        />
      </div>

      {/* Chart */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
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

      {/* Reading History */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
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
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/60">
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

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {readings.map((reading: { _id: Key | null | undefined; shipmentId: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; truckId: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; temperatureCelsius: number; minAllowedCelsius: number; maxAllowedCelsius: number; condition: string; source: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; recordedAt: string | Date | null | undefined; }) => (
                    <tr
                      key={reading._id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-4 font-medium text-slate-800 dark:text-slate-200">
                        {typeof reading.shipmentId === "object"
                          ? reading.shipmentId.shipmentNumber
                          : reading.shipmentId}
                      </td>

                      <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                        {typeof reading.truckId === "object"
                          ? reading.truckId.truckNumber
                          : reading.truckId}
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-800 dark:text-slate-200">
                        {formatTemperature(reading.temperatureCelsius)}
                      </td>

                      <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                        {getTemperatureRangeLabel(
                          reading.minAllowedCelsius,
                          reading.maxAllowedCelsius
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <ConditionBadge condition={reading.condition} />
                      </td>

                      <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                        {reading.source}
                      </td>

                      <td className="px-5 py-4 text-slate-500 dark:text-slate-400">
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

      {/* Temperature Alerts */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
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
            <CheckCircle2 className="mx-auto mb-2 text-emerald-500" size={28} />
            No temperature alerts found.
          </div>
        ) : (
          <>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {alerts.map((alert: TemperatureAlert) => (
                <button
                  key={alert._id}
                  type="button"
                  onClick={() => setSelectedAlertId(alert._id)}
                  className="flex w-full flex-col gap-3 p-5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/40 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="mt-1 rounded-lg bg-red-50 p-2 text-red-600 dark:bg-red-500/10">
                      {alert.condition === "ABOVE_RANGE" ? (
                        <TrendingUp size={19} />
                      ) : (
                        <TrendingDown size={19} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {typeof alert.shipmentId === "object"
                          ? alert.shipmentId.shipmentNumber
                          : alert.shipmentId}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {typeof alert.truckId === "object"
                          ? alert.truckId.truckNumber
                          : alert.truckId}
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

                  <div className="flex items-center gap-3">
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

      {/* Modals and Drawers */}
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

<!-- Original message ID: 2f2641e3-9176-499d-aa59-0564dc2ff517 -->

### 19. ChatGPT response — 2026-12-21 13:21:55 BDT

ঠিক আছে। নিচে `TemperaturePage.tsx`-এর সম্পূর্ণ corrected code দিলাম। আগের design, chart, statistics, readings table, alerts, pagination, modal এবং drawer—সব রাখা হয়েছে।

এই version-এ:
- API response-এর সঠিক `readings` ও `alerts` property ব্যবহার করেছি।
- ভুল React type annotation সরিয়েছি।
- `LucideIcon` ব্যবহার করেছি।
- Truck ও Shipment populated reference নিরাপদে handle করেছি।
- Pagination প্রতি page-এ সর্বোচ্চ ১০টি data দেখাবে।

## Step 1 — সম্পূর্ণ `TemperaturePage.tsx`

ফাইলের আগের সব code মুছে নিচের code paste করো।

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
  Thermometer,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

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

  const getVisiblePages = () => {
    const half = Math.floor(MAX_VISIBLE_PAGES / 2);

    let start = Math.max(1, page - half);
    let end = Math.min(
      totalPages,
      start + MAX_VISIBLE_PAGES - 1
    );

    if (end - start + 1 < MAX_VISIBLE_PAGES) {
      start = Math.max(1, end - MAX_VISIBLE_PAGES + 1);
    }

    return Array.from(
      { length: Math.max(0, end - start + 1) },
      (_, index) => start + index
    );
  };

  if (total === 0 || totalPages <= 1) {
    if (total === 0) return null;

    return (
      <div className="border-t border-slate-200 px-4 py-4 dark:border-slate-800">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Showing {startItem}-{endItem} of {total} results
        </p>
      </div>
    );
  }

  const buttonClass =
    "flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Showing{" "}
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          {startItem}-{endItem}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          {total}
        </span>{" "}
        results
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
          disabled={page <= 1}
          onClick={() => onPageChange(1)}
          title="First page"
        >
          <ChevronsLeft size={16} />
        </button>

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={16} />
          <span className="ml-1 hidden sm:inline">
            Previous
          </span>
        </button>

        {getVisiblePages().map((pageNumber) => (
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
                : "border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {pageNumber}
          </button>
        ))}

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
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
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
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

interface StatCardProps {
  title: string;
  value: number | string;
  description: string;
  icon: LucideIcon;
  iconClass: string;
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconClass,
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {value}
          </h3>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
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
// POPULATED REFERENCE HELPERS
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

      <div className="flex h-56 items-end gap-2 overflow-x-auto border-b border-l border-slate-200 px-3 dark:border-slate-700">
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
// MAIN TEMPERATURE PAGE
// =========================================

export default function TemperaturePage() {
  const [readingPage, setReadingPage] = useState(1);
  const [alertPage, setAlertPage] = useState(1);

  const [isCreateModalOpen, setIsCreateModalOpen] =
    useState(false);

  const [selectedAlertId, setSelectedAlertId] =
    useState<string | null>(null);

  // =========================================
  // READINGS QUERY
  // =========================================

  const {
    data: readingData,
    isLoading: isReadingsLoading,
    isError: hasReadingError,
  } = useGetTemperatureReadingsQuery({
    page: readingPage,
    limit: PAGE_LIMIT,
  });

  // =========================================
  // CHART READINGS QUERY
  // =========================================

  const {
    data: chartReadingData,
    isLoading: isChartLoading,
  } = useGetTemperatureReadingsQuery({
    page: 1,
    limit: 10,
  });

  // =========================================
  // ALERTS QUERY
  // =========================================

  const {
    data: alertData,
    isLoading: isAlertsLoading,
    isError: hasAlertError,
  } = useGetTemperatureAlertsQuery({
    page: alertPage,
    limit: PAGE_LIMIT,
  });

  // =========================================
  // OPEN ALERT COUNT
  // =========================================

  const { data: openAlertData } =
    useGetTemperatureAlertsQuery({
      page: 1,
      limit: 1,
      status: "OPEN",
    });

  // =========================================
  // ACKNOWLEDGED ALERT COUNT
  // =========================================

  const { data: acknowledgedAlertData } =
    useGetTemperatureAlertsQuery({
      page: 1,
      limit: 1,
      status: "ACKNOWLEDGED",
    });

  // =========================================
  // RESPONSE DATA
  // =========================================

  const readings: TemperatureReading[] =
    readingData?.readings ?? [];

  const alerts: TemperatureAlert[] =
    alertData?.alerts ?? [];

  const chartReadings: TemperatureReading[] =
    chartReadingData?.readings ?? [];

  const totalReadings =
    readingData?.pagination?.total ?? 0;

  const totalAlerts =
    alertData?.pagination?.total ?? 0;

  const openAlerts =
    openAlertData?.pagination?.total ?? 0;

  const acknowledgedAlerts =
    acknowledgedAlertData?.pagination?.total ?? 0;

  // =========================================
  // ABNORMAL READING COUNT
  // =========================================

  const abnormalReadings = useMemo(
    () =>
      readings.filter(
        (reading) => reading.condition !== "NORMAL"
      ).length,
    [readings]
  );

  // =========================================
  // PAGINATION HANDLERS
  // =========================================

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

  // =========================================
  // AFTER READING CREATED
  // =========================================

  const handleReadingCreated = () => {
    setReadingPage(1);
    setAlertPage(1);
  };

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* HEADER */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Thermometer
              className="text-blue-600"
              size={25}
            />

            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Temperature Monitoring
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Monitor shipment temperatures and manage
            temperature alerts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Record Temperature
        </button>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Readings"
          value={totalReadings}
          description="Recorded temperature readings"
          icon={Activity}
          iconClass="bg-blue-50 text-blue-600 dark:bg-blue-500/10"
        />

        <StatCard
          title="Abnormal Readings"
          value={abnormalReadings}
          description="On the current readings page"
          icon={AlertTriangle}
          iconClass="bg-red-50 text-red-600 dark:bg-red-500/10"
        />

        <StatCard
          title="Open Alerts"
          value={openAlerts}
          description="Alerts awaiting acknowledgement"
          icon={AlertTriangle}
          iconClass="bg-amber-50 text-amber-600 dark:bg-amber-500/10"
        />

        <StatCard
          title="Acknowledged Alerts"
          value={acknowledgedAlerts}
          description="Alerts awaiting resolution"
          icon={CheckCircle2}
          iconClass="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10"
        />
      </div>

      {/* TEMPERATURE CHART */}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Temperature Trend
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Latest 10 temperature readings
            </p>
          </div>

          <TrendingUp
            className="text-blue-600"
            size={21}
          />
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

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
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
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/60">
                  <tr>
                    <th className="px-5 py-3">
                      Shipment
                    </th>

                    <th className="px-5 py-3">
                      Truck
                    </th>

                    <th className="px-5 py-3">
                      Temperature
                    </th>

                    <th className="px-5 py-3">
                      Required Range
                    </th>

                    <th className="px-5 py-3">
                      Condition
                    </th>

                    <th className="px-5 py-3">
                      Source
                    </th>

                    <th className="px-5 py-3">
                      Recorded At
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {readings.map((reading) => (
                    <tr
                      key={reading._id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-4 font-medium text-slate-800 dark:text-slate-200">
                        {getShipmentNumber(
                          reading.shipmentId
                        )}
                      </td>

                      <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                        {getTruckNumber(reading.truckId)}
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-800 dark:text-slate-200">
                        {formatTemperature(
                          reading.temperatureCelsius
                        )}
                      </td>

                      <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                        {getTemperatureRangeLabel(
                          reading.minAllowedCelsius,
                          reading.maxAllowedCelsius
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <ConditionBadge
                          condition={reading.condition}
                        />
                      </td>

                      <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                        {reading.source}
                      </td>

                      <td className="px-5 py-4 text-slate-500 dark:text-slate-400">
                        {formatTemperatureDate(
                          reading.recordedAt
                        )}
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

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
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
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {alerts.map((alert) => (
                <button
                  key={alert._id}
                  type="button"
                  onClick={() =>
                    setSelectedAlertId(alert._id)
                  }
                  className="flex w-full flex-col gap-3 p-5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/40 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="mt-1 rounded-lg bg-red-50 p-2 text-red-600 dark:bg-red-500/10">
                      {alert.condition === "ABOVE_RANGE" ? (
                        <TrendingUp size={19} />
                      ) : (
                        <TrendingDown size={19} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {getAlertShipmentNumber(
                          alert.shipmentId
                        )}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {getAlertTruckNumber(alert.truckId)}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {formatTemperature(
                          alert.temperatureCelsius
                        )}

                        {" · "}

                        Deviation:{" "}
                        {formatTemperature(
                          alert.deviationCelsius
                        )}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                        <Clock size={12} />

                        {formatTemperatureDate(
                          alert.triggeredAt
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <ConditionBadge
                      condition={alert.condition}
                    />

                    <AlertStatusBadge
                      status={alert.status}
                    />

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

      {/* CREATE READING MODAL */}

      {isCreateModalOpen && (
        <CreateTemperatureReadingModal
          onClose={() => setIsCreateModalOpen(false)}
          onCreated={handleReadingCreated}
        />
      )}

      {/* ALERT DETAILS DRAWER */}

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

Terminal-এ `apps/web` folder-এ গিয়ে চালাও:

```bash
npm run build
```

<badge color="success">এই ধাপের লক্ষ্য</badge>

আগের `TemperaturePage.tsx`-এর errors ঠিক হওয়া।

এরপর শুধু build output পাঠাও অথবা `done` বলো। তারপর আমরা `TemperatureAlertDetailsDrawer.tsx`-এর সম্পূর্ণ code ঠিক করব।

<!-- Original message ID: 2b259fae-7d44-4c2b-b6b0-3ac02e0a9426 -->

### 20. User prompt / input — 2026-12-21 13:28:12 BDT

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
  Thermometer,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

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

  const getVisiblePages = () => {
    const half = Math.floor(MAX_VISIBLE_PAGES / 2);

    let start = Math.max(1, page - half);
    let end = Math.min(
      totalPages,
      start + MAX_VISIBLE_PAGES - 1
    );

    if (end - start + 1 < MAX_VISIBLE_PAGES) {
      start = Math.max(1, end - MAX_VISIBLE_PAGES + 1);
    }

    return Array.from(
      { length: Math.max(0, end - start + 1) },
      (_, index) => start + index
    );
  };

  if (total === 0 || totalPages <= 1) {
    if (total === 0) return null;

    return (
      <div className="border-t border-slate-200 px-4 py-4 dark:border-slate-800">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Showing {startItem}-{endItem} of {total} results
        </p>
      </div>
    );
  }

  const buttonClass =
    "flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Showing{" "}
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          {startItem}-{endItem}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          {total}
        </span>{" "}
        results
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
          disabled={page <= 1}
          onClick={() => onPageChange(1)}
          title="First page"
        >
          <ChevronsLeft size={16} />
        </button>

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={16} />
          <span className="ml-1 hidden sm:inline">
            Previous
          </span>
        </button>

        {getVisiblePages().map((pageNumber) => (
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
                : "border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {pageNumber}
          </button>
        ))}

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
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
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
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

interface StatCardProps {
  title: string;
  value: number | string;
  description: string;
  icon: LucideIcon;
  iconClass: string;
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconClass,
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {value}
          </h3>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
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
// POPULATED REFERENCE HELPERS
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

      <div className="flex h-56 items-end gap-2 overflow-x-auto border-b border-l border-slate-200 px-3 dark:border-slate-700">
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
// MAIN TEMPERATURE PAGE
// =========================================

export default function TemperaturePage() {
  const [readingPage, setReadingPage] = useState(1);
  const [alertPage, setAlertPage] = useState(1);

  const [isCreateModalOpen, setIsCreateModalOpen] =
    useState(false);

  const [selectedAlertId, setSelectedAlertId] =
    useState<string | null>(null);

  // =========================================
  // READINGS QUERY
  // =========================================

  const {
    data: readingData,
    isLoading: isReadingsLoading,
    isError: hasReadingError,
  } = useGetTemperatureReadingsQuery({
    page: readingPage,
    limit: PAGE_LIMIT,
  });

  // =========================================
  // CHART READINGS QUERY
  // =========================================

  const {
    data: chartReadingData,
    isLoading: isChartLoading,
  } = useGetTemperatureReadingsQuery({
    page: 1,
    limit: 10,
  });

  // =========================================
  // ALERTS QUERY
  // =========================================

  const {
    data: alertData,
    isLoading: isAlertsLoading,
    isError: hasAlertError,
  } = useGetTemperatureAlertsQuery({
    page: alertPage,
    limit: PAGE_LIMIT,
  });

  // =========================================
  // OPEN ALERT COUNT
  // =========================================

  const { data: openAlertData } =
    useGetTemperatureAlertsQuery({
      page: 1,
      limit: 1,
      status: "OPEN",
    });

  // =========================================
  // ACKNOWLEDGED ALERT COUNT
  // =========================================

  const { data: acknowledgedAlertData } =
    useGetTemperatureAlertsQuery({
      page: 1,
      limit: 1,
      status: "ACKNOWLEDGED",
    });

  // =========================================
  // RESPONSE DATA
  // =========================================

  const readings: TemperatureReading[] =
    readingData?.readings ?? [];

  const alerts: TemperatureAlert[] =
    alertData?.alerts ?? [];

  const chartReadings: TemperatureReading[] =
    chartReadingData?.readings ?? [];

  const totalReadings =
    readingData?.pagination?.total ?? 0;

  const totalAlerts =
    alertData?.pagination?.total ?? 0;

  const openAlerts =
    openAlertData?.pagination?.total ?? 0;

  const acknowledgedAlerts =
    acknowledgedAlertData?.pagination?.total ?? 0;

  // =========================================
  // ABNORMAL READING COUNT
  // =========================================

  const abnormalReadings = useMemo(
    () =>
      readings.filter(
        (reading) => reading.condition !== "NORMAL"
      ).length,
    [readings]
  );

  // =========================================
  // PAGINATION HANDLERS
  // =========================================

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

  // =========================================
  // AFTER READING CREATED
  // =========================================

  const handleReadingCreated = () => {
    setReadingPage(1);
    setAlertPage(1);
  };

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* HEADER */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Thermometer
              className="text-blue-600"
              size={25}
            />

            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Temperature Monitoring
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Monitor shipment temperatures and manage
            temperature alerts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Record Temperature
        </button>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Readings"
          value={totalReadings}
          description="Recorded temperature readings"
          icon={Activity}
          iconClass="bg-blue-50 text-blue-600 dark:bg-blue-500/10"
        />

        <StatCard
          title="Abnormal Readings"
          value={abnormalReadings}
          description="On the current readings page"
          icon={AlertTriangle}
          iconClass="bg-red-50 text-red-600 dark:bg-red-500/10"
        />

        <StatCard
          title="Open Alerts"
          value={openAlerts}
          description="Alerts awaiting acknowledgement"
          icon={AlertTriangle}
          iconClass="bg-amber-50 text-amber-600 dark:bg-amber-500/10"
        />

        <StatCard
          title="Acknowledged Alerts"
          value={acknowledgedAlerts}
          description="Alerts awaiting resolution"
          icon={CheckCircle2}
          iconClass="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10"
        />
      </div>

      {/* TEMPERATURE CHART */}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Temperature Trend
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Latest 10 temperature readings
            </p>
          </div>

          <TrendingUp
            className="text-blue-600"
            size={21}
          />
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

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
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
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/60">
                  <tr>
                    <th className="px-5 py-3">
                      Shipment
                    </th>

                    <th className="px-5 py-3">
                      Truck
                    </th>

                    <th className="px-5 py-3">
                      Temperature
                    </th>

                    <th className="px-5 py-3">
                      Required Range
                    </th>

                    <th className="px-5 py-3">
                      Condition
                    </th>

                    <th className="px-5 py-3">
                      Source
                    </th>

                    <th className="px-5 py-3">
                      Recorded At
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {readings.map((reading) => (
                    <tr
                      key={reading._id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-4 font-medium text-slate-800 dark:text-slate-200">
                        {getShipmentNumber(
                          reading.shipmentId
                        )}
                      </td>

                      <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                        {getTruckNumber(reading.truckId)}
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-800 dark:text-slate-200">
                        {formatTemperature(
                          reading.temperatureCelsius
                        )}
                      </td>

                      <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                        {getTemperatureRangeLabel(
                          reading.minAllowedCelsius,
                          reading.maxAllowedCelsius
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <ConditionBadge
                          condition={reading.condition}
                        />
                      </td>

                      <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                        {reading.source}
                      </td>

                      <td className="px-5 py-4 text-slate-500 dark:text-slate-400">
                        {formatTemperatureDate(
                          reading.recordedAt
                        )}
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

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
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
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {alerts.map((alert) => (
                <button
                  key={alert._id}
                  type="button"
                  onClick={() =>
                    setSelectedAlertId(alert._id)
                  }
                  className="flex w-full flex-col gap-3 p-5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/40 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="mt-1 rounded-lg bg-red-50 p-2 text-red-600 dark:bg-red-500/10">
                      {alert.condition === "ABOVE_RANGE" ? (
                        <TrendingUp size={19} />
                      ) : (
                        <TrendingDown size={19} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {getAlertShipmentNumber(
                          alert.shipmentId
                        )}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {getAlertTruckNumber(alert.truckId)}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {formatTemperature(
                          alert.temperatureCelsius
                        )}

                        {" · "}

                        Deviation:{" "}
                        {formatTemperature(
                          alert.deviationCelsius
                        )}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                        <Clock size={12} />

                        {formatTemperatureDate(
                          alert.triggeredAt
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <ConditionBadge
                      condition={alert.condition}
                    />

                    <AlertStatusBadge
                      status={alert.status}
                    />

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

      {/* CREATE READING MODAL */}

      {isCreateModalOpen && (
        <CreateTemperatureReadingModal
          onClose={() => setIsCreateModalOpen(false)}
          onCreated={handleReadingCreated}
        />
      )}

      {/* ALERT DETAILS DRAWER */}

      {selectedAlertId && (
        <TemperatureAlertDetailsDrawer
          alertId={selectedAlertId}
          onClose={() => setSelectedAlertId(null)}
        />
      )}
    </div>
  );
}

desing to sundor holo na...desing ager motoi rakho sada and refatch button o dekhao...sudu pagination add kore daow

<!-- Original message ID: 6a593a3e-53b4-4571-b220-162b8fe44b15 -->

### 21. ChatGPT response — 2026-12-21 13:28:14 BDT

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
