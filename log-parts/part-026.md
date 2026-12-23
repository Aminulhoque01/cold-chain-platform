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

<!-- Original message ID: c8dedc44-6f53-4f3a-9191-393542dbc3b6 -->

### 63. ChatGPT response — 2026-12-21 17:11:33 BDT

তোমার existing types ঠিক রেখেই pagination ও filtering-এর types যোগ করছি। কোনো existing interface বাদ দিচ্ছি না।

## Step 4: `shipment.types.ts`

Path: `apps/web/src/redux/types/shipment.types.ts`

আগের code সম্পূর্ণ replace করো।

<CodeBlock language="typescript" editable>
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

// =========================================
// TRUCK TYPES
// =========================================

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

// =========================================
// REQUEST TYPES
// =========================================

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

// =========================================
// SHIPMENT LIST FILTER PARAMETERS
// =========================================

export interface GetShipmentsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: ShipmentStatus;
  priority?: ShipmentPriority;
}

// =========================================
// PAGINATION
// =========================================

export interface ShipmentPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

// =========================================
// PAGINATED SHIPMENT RESULT
// =========================================

export interface ShipmentListResult {
  shipments: Shipment[];
  pagination: ShipmentPagination;
}

// =========================================
// PAGINATED API RESPONSE
// =========================================

export interface PaginatedShipmentApiResponse {
  success: boolean;
  message: string;
  data: Shipment[];
  pagination: ShipmentPagination;
}

// =========================================
// LIFECYCLE TYPES
// =========================================

export interface ShipmentLifecycleResult {
  shipment: Shipment;

  releasedReservations: {
    truckId: string;
    truckNumber: string;
    palletCount: number;
  }[];

  message: string;
}

// =========================================
// STANDARD API RESPONSE
// =========================================

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
</CodeBlock>

### নতুন যেসব types যুক্ত হলো

| Type | কাজ |
|---|---|
| `GetShipmentsParams` | Search, status, priority ও pagination parameters |
| `ShipmentPagination` | Total pages এবং navigation information |
| `ShipmentListResult` | Frontend-এর transformed response |
| `PaginatedShipmentApiResponse` | Backend-এর actual response |

এখন Frontend server-side pagination support করার জন্য প্রস্তুত।

**ফাইলটি save করে `done` বলো।** এরপর `shipmentApi.ts` সম্পূর্ণ update করব।

<!-- Original message ID: 1704444e-8f5e-4f0d-a371-8125ed275897 -->

### 64. User prompt / input — 2026-12-21 17:12:05 BDT

done

<!-- Original message ID: 490ae41f-3563-4b2b-b90c-55147a0075be -->

### 65. ChatGPT response — 2026-12-21 17:12:09 BDT

চমৎকার। এবার **Step 5: `shipmentApi.ts` Update**।

এখানে existing Create, Update lifecycle, Allocate, Cancel, Deliver এবং Compatible Trucks API সব ঠিক থাকবে। শুধু `getShipments`-কে server-side pagination ও filtering support করাব।

ফাইলটি সম্পূর্ণ replace করো:

`apps/web/src/redux/api/shipmentApi.ts`

<CodeBlock language="typescript" editable>
import {
  ApiResponse,
  CancelShipmentRequest,
  CompatibleTruck,
  CreateShipmentRequest,
  DeliverShipmentRequest,
  Shipment,
  ShipmentLifecycleResult,
  GetShipmentsParams,
  ShipmentListResult,
  PaginatedShipmentApiResponse,
} from "../types/shipment.types";

import { baseApi } from "./baseApi";

export const shipmentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // =========================================
    // GET: Shipments with Pagination and Filters
    // =========================================

    getShipments: builder.query<
      ShipmentListResult,
      GetShipmentsParams | void
    >({
      query: (params) => ({
        url: "/shipments",
        method: "GET",
        params: {
          page: 1,
          limit: 10,
          ...(params ?? {}),
        },
      }),

      transformResponse: (
        response: PaginatedShipmentApiResponse
      ): ShipmentListResult => ({
        shipments: response.data,
        pagination: response.pagination,
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.shipments.map((shipment) => ({
                type: "Shipments" as const,
                id: shipment._id,
              })),
              {
                type: "Shipments" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "Shipments" as const,
                id: "LIST",
              },
            ],
    }),

    // =========================================
    // GET: Single Shipment
    // =========================================

    getShipmentById: builder.query<Shipment, string>({
      query: (id) => `/shipments/${id}`,

      transformResponse: (
        response: ApiResponse<Shipment>
      ) => response.data,

      providesTags: (_result, _error, id) => [
        {
          type: "Shipments",
          id,
        },
      ],
    }),

    // =========================================
    // POST: Create Shipment
    // =========================================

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
        {
          type: "Shipments",
          id: "LIST",
        },
        "Dashboard",
      ],
    }),

    // =========================================
    // GET: Compatible Trucks
    // =========================================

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

    // =========================================
    // POST: Allocate Shipment
    // =========================================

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
        {
          type: "Shipments",
          id: arg.shipmentId,
        },
        {
          type: "Shipments",
          id: "LIST",
        },
        "Trucks",
        "Dashboard",
      ],
    }),

    // =========================================
    // PATCH: Cancel Shipment
    // =========================================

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
        {
          type: "Shipments",
          id: arg.shipmentId,
        },
        {
          type: "Shipments",
          id: "LIST",
        },
        "Trucks",
        "Dashboard",
      ],
    }),

    // =========================================
    // PATCH: Deliver Shipment
    // =========================================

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
        {
          type: "Shipments",
          id: arg.shipmentId,
        },
        {
          type: "Shipments",
          id: "LIST",
        },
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
</CodeBlock>

### এখন Shipment API কীভাবে ব্যবহার করবে

```tsx
// First page
useGetShipmentsQuery({
  page: 1,
  limit: 10,
});

// Search
useGetShipmentsQuery({
  page: 1,
  limit: 10,
  search: "customer",
});

// Status filter
useGetShipmentsQuery({
  page: 1,
  limit: 10,
  status: "IN_TRANSIT",
});

// Priority filter
useGetShipmentsQuery({
  page: 1,
  limit: 10,
  priority: "HIGH",
});
```

Response থেকে data পাওয়া যাবে:

```tsx
const shipments = data?.shipments ?? [];
const pagination = data?.pagination;
```

**একটি গুরুত্বপূর্ণ পরিবর্তন:** আগে `useGetShipmentsQuery()` সরাসরি array দিত। এখন এটি `{ shipments, pagination }` দেবে। অন্য কোনো component এই hook ব্যবহার করলে সেটিও পরে update করতে হবে।

এখন ফাইলটি save করে `done` বলো। এরপর সম্পূর্ণ `ShipmentPage.tsx`-এ pagination যুক্ত করব।

<!-- Original message ID: 724c53fa-300b-46de-b6e2-f34f3a858419 -->

### 66. User prompt / input — 2026-12-21 17:13:11 BDT

done

<!-- Original message ID: 223f028e-1232-47ec-9e72-b3cf8044386f -->

### 67. ChatGPT response — 2026-12-21 17:13:18 BDT

চমৎকার। এবার **Step 6: Complete `ShipmentPage.tsx` with Server-side Pagination**।

তোমার আগের design বজায় রাখছি। শুধু pagination এবং backend-based filtering যুক্ত হচ্ছে।

এই সংস্করণে থাকবে:
- প্রতি পেজে ১০টি shipment।
- First, Previous, numbered pages, Next, Last।
- Server-side Search।
- Status ও Priority filter।
- Filter পরিবর্তন করলে page 1-এ ফিরে যাবে।
- Refresh button।
- Existing Metric Cards, Shipment Details Drawer ও Create Modal।
- Loading, Error এবং Empty states।

**Path:** `apps/web/src/pages/ShipmentPage.tsx`

আগের সম্পূর্ণ code replace করো।

<CodeBlock language="tsx" editable>
import { useEffect, useMemo, useState, type FormEvent } from "react";

import {
  AlertCircle,
  ArrowDownUp,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CirclePlus,
  Filter,
  LoaderCircle,
  Package,
  RefreshCw,
  Search,
  Truck,
  X,
} from "lucide-react";

import { useGetShipmentsQuery } from "../redux/api/shipmentApi";

import type {
  Shipment,
  ShipmentPriority,
  ShipmentStatus,
  GetShipmentsParams,
} from "../redux/types/shipment.types";

import ShipmentFormModal from "../components/shipments/ShipmentFormModal";
import ShipmentDetailsDrawer from "../components/shipments/ShipmentDetailsDrawer";

import {
  formatDate,
  getApiErrorMessage,
  priorityStyles,
  shipmentStatusStyles,
} from "../utils/shipment.utils";

const PAGE_SIZE = 10;
const MAX_VISIBLE_PAGES = 5;

type StatusFilter = "ALL" | ShipmentStatus;
type PriorityFilter = "ALL" | ShipmentPriority;

const statusFilters: StatusFilter[] = [
  "ALL",
  "PENDING",
  "BOOKED",
  "IN_TRANSIT",
  "DISRUPTED",
  "DELIVERED",
  "CANCELLED",
];

// =========================================
// STATUS BADGE
// =========================================

function StatusBadge({
  status,
}: {
  status: ShipmentStatus;
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1.5 text-[10px] font-bold ring-1 ring-inset ${shipmentStatusStyles[status]}`}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}

// =========================================
// PRIORITY BADGE
// =========================================

function PriorityBadge({
  priority,
}: {
  priority: ShipmentPriority;
}) {
  return (
    <span
      className={`inline-flex rounded-lg px-2.5 py-1.5 text-[10px] font-bold ${priorityStyles[priority]}`}
    >
      {priority}
    </span>
  );
}

// =========================================
// METRIC CARD
// =========================================

function MetricCard({
  title,
  value,
  icon: Icon,
  color,
  description,
}: {
  title: string;
  value: number;
  icon: typeof Package;
  color: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-500">
          {title}
        </p>

        <div className={`rounded-xl p-2.5 ${color}`}>
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
        {value}
      </p>

      <p className="mt-1 text-[10px] text-slate-400">
        {description}
      </p>
    </div>
  );
}

// =========================================
// SHIPMENT TABLE ROW
// =========================================

function ShipmentTableRow({
  shipment,
  onSelect,
}: {
  shipment: Shipment;
  onSelect: (id: string) => void;
}) {
  const allocationPercentage =
    shipment.palletCount > 0
      ? Math.min(
          100,
          (shipment.allocatedPallets / shipment.palletCount) * 100
        )
      : 0;

  return (
    <tr
      className="group cursor-pointer border-b border-slate-100 transition hover:bg-slate-50/80 last:border-b-0"
      onClick={() => onSelect(shipment._id)}
    >
      {/* Shipment */}

      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition group-hover:bg-cyan-50 group-hover:text-cyan-700">
            <Package size={19} />
          </div>

          <div className="min-w-0">
            <p className="whitespace-nowrap text-xs font-bold text-slate-900">
              {shipment.shipmentNumber}
            </p>

            <p className="mt-1 max-w-[180px] truncate text-[10px] text-slate-400">
              {shipment.customerName}
            </p>
          </div>
        </div>
      </td>

      {/* Cargo */}

      <td className="px-5 py-4">
        <p className="whitespace-nowrap text-xs font-semibold text-slate-700">
          {shipment.cargoType}
        </p>

        <p className="mt-1 text-[10px] text-slate-400">
          {shipment.palletCount} pallets
        </p>
      </td>

      {/* Route */}

      <td className="px-5 py-4">
        <div className="flex min-w-[175px] items-center gap-2">
          <span className="max-w-[76px] truncate text-[10px] font-semibold text-slate-700">
            {shipment.originHubId}
          </span>

          <ArrowDownUp
            size={13}
            className="shrink-0 text-slate-300"
          />

          <span className="max-w-[76px] truncate text-[10px] font-semibold text-slate-700">
            {shipment.destinationHubId}
          </span>
        </div>
      </td>

      {/* Allocation */}

      <td className="px-5 py-4">
        <div className="min-w-[105px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800">
              {shipment.allocatedPallets}/{shipment.palletCount}
            </span>

            <span className="text-[10px] text-slate-400">
              pallets
            </span>
          </div>

          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-cyan-500 transition-all"
              style={{
                width: `${allocationPercentage}%`,
              }}
            />
          </div>
        </div>
      </td>

      {/* Priority */}

      <td className="px-5 py-4">
        <PriorityBadge priority={shipment.priority} />
      </td>

      {/* Status */}

      <td className="px-5 py-4">
        <StatusBadge status={shipment.status} />
      </td>

      {/* Date */}

      <td className="px-5 py-4">
        <div className="flex items-center gap-1.5 whitespace-nowrap text-[10px] text-slate-500">
          <CalendarDays
            size={13}
            className="text-slate-400"
          />

          {shipment.createdAt
            ? formatDate(shipment.createdAt)
            : "N/A"}
        </div>
      </td>

      {/* View */}

      <td className="px-5 py-4 text-right">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onSelect(shipment._id);
          }}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-bold text-slate-600 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-800"
        >
          View

          <ChevronRight
            size={13}
            className="ml-1 inline"
          />
        </button>
      </td>
    </tr>
  );
}

// =========================================
// PAGINATION
// =========================================

function Pagination({
  page,
  totalPages,
  total,
  limit,
  isFetching,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  isFetching: boolean;
  onPageChange: (page: number) => void;
}) {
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
    <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <p className="text-[11px] text-slate-400">
        Showing{" "}
        <span className="font-semibold text-slate-700">
          {startItem}-{endItem}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-slate-700">
          {total}
        </span>{" "}
        shipments
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        {/* First page */}

        <button
          type="button"
          title="First page"
          disabled={page <= 1 || isFetching}
          onClick={() => onPageChange(1)}
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-50`}
        >
          <ChevronsLeft size={16} />
        </button>

        {/* Previous page */}

        <button
          type="button"
          title="Previous page"
          disabled={page <= 1 || isFetching}
          onClick={() => onPageChange(page - 1)}
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-50`}
        >
          <ChevronLeft size={16} />

          <span className="ml-1 hidden sm:inline">
            Previous
          </span>
        </button>

        {/* Page numbers */}

        {visiblePages.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            disabled={isFetching}
            onClick={() => onPageChange(pageNumber)}
            aria-current={
              page === pageNumber ? "page" : undefined
            }
            className={`${buttonClass} ${
              page === pageNumber
                ? "border-cyan-700 bg-cyan-700 text-white shadow-sm"
                : "border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {pageNumber}
          </button>
        ))}

        {/* Next page */}

        <button
          type="button"
          title="Next page"
          disabled={page >= totalPages || isFetching}
          onClick={() => onPageChange(page + 1)}
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-50`}
        >
          <span className="mr-1 hidden sm:inline">
            Next
          </span>

          <ChevronRight size={16} />
        </button>

        {/* Last page */}

        <button
          type="button"
          title="Last page"
          disabled={page >= totalPages || isFetching}
          onClick={() => onPageChange(totalPages)}
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-50`}
        >
          <ChevronsRight size={16} />
        </button>
      </div>
    </div>
  );
}

// =========================================
// MAIN SHIPMENT PAGE
// =========================================

export default function ShipmentPage() {
  // =========================================
  // STATE
  // =========================================

  const [currentPage, setCurrentPage] = useState(1);

  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  const [priorityFilter, setPriorityFilter] =
    useState<PriorityFilter>("ALL");

  const [createModalOpen, setCreateModalOpen] =
    useState(false);

  const [selectedShipmentId, setSelectedShipmentId] =
    useState<string | null>(null);

  // =========================================
  // QUERY PARAMETERS
  // =========================================

  const queryParams = useMemo<GetShipmentsParams>(
    () => ({
      page: currentPage,
      limit: PAGE_SIZE,

      ...(appliedSearch
        ? { search: appliedSearch }
        : {}),

      ...(statusFilter !== "ALL"
        ? { status: statusFilter }
        : {}),

      ...(priorityFilter !== "ALL"
        ? { priority: priorityFilter }
        : {}),
    }),
    [
      currentPage,
      appliedSearch,
      statusFilter,
      priorityFilter,
    ]
  );

  // =========================================
  // SHIPMENT API QUERY
  // =========================================

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetShipmentsQuery(queryParams);

  // Backend response
  const shipments = data?.shipments ?? [];

  const pagination = data?.pagination;

  const totalShipments = pagination?.total ?? 0;

  const totalPages = pagination?.totalPages ?? 0;

  // =========================================
  // METRICS
  // =========================================

  // These status counts represent the currently
  // loaded page, while total represents all matches.

  const metrics = useMemo(() => {
    return {
      total: totalShipments,

      pending: shipments.filter(
        (item) => item.status === "PENDING"
      ).length,

      active: shipments.filter(
        (item) =>
          item.status === "BOOKED" ||
          item.status === "IN_TRANSIT"
      ).length,

      disrupted: shipments.filter(
        (item) => item.status === "DISRUPTED"
      ).length,
    };
  }, [shipments, totalShipments]);

  // =========================================
  // KEEP PAGE VALID
  // =========================================

  useEffect(() => {
    if (
      !isLoading &&
      totalPages > 0 &&
      currentPage > totalPages
    ) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, isLoading, totalPages]);

  // =========================================
  // SEARCH HANDLER
  // =========================================

  const handleSearch = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setAppliedSearch(searchInput.trim());
    setCurrentPage(1);
  };

  // =========================================
  // STATUS FILTER
  // =========================================

  const handleStatusChange = (status: StatusFilter) => {
    setStatusFilter(status);
    setCurrentPage(1);
  };

  // =========================================
  // PRIORITY FILTER
  // =========================================

  const handlePriorityChange = (
    priority: PriorityFilter
  ) => {
    setPriorityFilter(priority);
    setCurrentPage(1);
  };

  // =========================================
  // CLEAR FILTERS
  // =========================================

  const clearFilters = () => {
    setSearchInput("");
    setAppliedSearch("");
    setStatusFilter("ALL");
    setPriorityFilter("ALL");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    Boolean(appliedSearch) ||
    statusFilter !== "ALL" ||
    priorityFilter !== "ALL";

  // =========================================
  // REFRESH
  // =========================================

  const handleRefresh = () => {
    void refetch();
  };

  // =========================================
  // PAGINATION HANDLER
  // =========================================

  const handlePageChange = (page: number) => {
    if (
      page < 1 ||
      page > totalPages ||
      page === currentPage ||
      isFetching
    ) {
      return;
    }

    setCurrentPage(page);
  };

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="mx-auto max-w-[1500px] space-y-7">
      {/* ===================================== */}
      {/* PAGE HEADING */}
      {/* ===================================== */}

      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />

            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-700">
              Operations / Shipments
            </p>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Shipment Management
          </h1>

          <p className="mt-2 text-xs leading-5 text-slate-500 sm:text-sm">
            Manage cargo bookings, pallet allocation and
            shipment lifecycle operations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={isFetching ? "animate-spin" : ""}
            />

            Refresh
          </button>

          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0e7490] px-5 py-3 text-xs font-bold text-white shadow-lg shadow-cyan-900/10 transition hover:-translate-y-0.5 hover:bg-[#155e75]"
          >
            <CirclePlus size={16} />
            Create shipment
          </button>
        </div>
      </section>

      {/* ===================================== */}
      {/* METRIC CARDS */}
      {/* ===================================== */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total shipments"
          value={metrics.total}
          icon={Package}
          color="bg-blue-50 text-blue-700"
          description="Total matching backend records"
        />

        <MetricCard
          title="Pending bookings"
          value={metrics.pending}
          icon={CalendarDays}
          color="bg-amber-50 text-amber-700"
          description="On current page"
        />

        <MetricCard
          title="Active shipments"
          value={metrics.active}
          icon={Truck}
          color="bg-cyan-50 text-cyan-700"
          description="Booked and in-transit on current page"
        />

        <MetricCard
          title="Disrupted shipments"
          value={metrics.disrupted}
          icon={AlertCircle}
          color="bg-red-50 text-red-700"
          description="On current page"
        />
      </section>

      {/* ===================================== */}
      {/* MAIN SHIPMENT TABLE */}
      {/* ===================================== */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Table heading */}

        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              All shipments
            </h2>

            <p className="mt-1 text-[11px] text-slate-400">
              Showing {shipments.length} of {totalShipments} matching records
            </p>
          </div>

          {/* Search */}

          <form
            onSubmit={handleSearch}
            className="flex w-full gap-2 sm:max-w-[390px]"
          >
            <div className="relative min-w-0 flex-1">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={searchInput}
                onChange={(event) =>
                  setSearchInput(event.target.value)
                }
                placeholder="Search shipments, customers..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-xs outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-500/10"
              />
            </div>

            <button
              type="submit"
              disabled={isFetching}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0e7490] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#155e75] disabled:opacity-50"
            >
              <Search size={15} />
              <span className="hidden sm:inline">
                Search
              </span>
            </button>
          </form>
        </div>

        {/* Status tabs */}

        <div className="custom-scrollbar flex items-center gap-1 overflow-x-auto border-b border-slate-100 px-4 py-3 sm:px-6">
          {statusFilters.map((status) => {
            const active = statusFilter === status;

            return (
              <button
                key={status}
                type="button"
                onClick={() => handleStatusChange(status)}
                disabled={isFetching}
                className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-[10px] font-bold transition disabled:opacity-50 ${
                  active
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {status === "ALL"
                  ? "All shipments"
                  : status.replace(/_/g, " ")}
              </button>
            );
          })}
        </div>

        {/* Advanced filters */}

        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Filter size={15} />
            Advanced filters
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              disabled={isFetching}
              onChange={(event) =>
                handlePriorityChange(
                  event.target.value as PriorityFilter
                )
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[11px] font-semibold text-slate-600 outline-none focus:border-cyan-500 disabled:opacity-50"
            >
              <option value="ALL">All priorities</option>
              <option value="LOW">Low priority</option>
              <option value="NORMAL">Normal priority</option>
              <option value="HIGH">High priority</option>
              <option value="CRITICAL">Critical priority</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                disabled={isFetching}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2.5 text-[11px] font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                <X size={13} />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Updating indicator */}

        {isFetching && !isLoading && (
          <div className="flex items-center gap-2 border-b border-slate-100 bg-cyan-50/50 px-5 py-2.5 text-[10px] font-semibold text-cyan-700">
            <LoaderCircle
              size={13}
              className="animate-spin"
            />
            Updating shipment records...
          </div>
        )}

        {/* ================================= */}
        {/* LOADING */}
        {/* ================================= */}

        {isLoading && (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-slate-500">
            <LoaderCircle
              size={27}
              className="animate-spin text-cyan-700"
            />

            <p className="text-xs font-medium">
              Loading shipment records...
            </p>
          </div>
        )}

        {/* ================================= */}
        {/* API ERROR */}
        {/* ================================= */}

        {isError && !isLoading && (
          <div className="flex min-h-64 flex-col items-center justify-center p-6 text-center">
            <div className="rounded-2xl bg-red-50 p-4 text-red-600">
              <AlertCircle size={25} />
            </div>

            <h3 className="mt-4 text-sm font-bold text-slate-900">
              Unable to load shipments
            </h3>

            <p className="mt-2 max-w-md text-xs leading-5 text-slate-500">
              {getApiErrorMessage(error)}
            </p>

            <button
              type="button"
              onClick={handleRefresh}
              className="mt-5 rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white hover:bg-slate-700"
            >
              Try again
            </button>
          </div>
        )}

        {/* ================================= */}
        {/* EMPTY STATE */}
        {/* ================================= */}

        {!isLoading &&
          !isError &&
          shipments.length === 0 && (
            <div className="flex min-h-64 flex-col items-center justify-center p-6 text-center">
              <div className="rounded-2xl bg-slate-100 p-4 text-slate-400">
                <Package size={27} />
              </div>

              <h3 className="mt-4 text-sm font-bold text-slate-900">
                {hasActiveFilters
                  ? "No matching shipments"
                  : "No shipments found"}
              </h3>

              <p className="mt-2 max-w-sm text-xs leading-5 text-slate-500">
                {hasActiveFilters
                  ? "Try another search term or change your filters."
                  : "Create your first shipment to start managing cold-chain cargo."}
              </p>

              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 rounded-xl border border-slate-200 px-5 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Clear filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(true)}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-cyan-700 px-5 py-3 text-xs font-bold text-white"
                >
                  <CirclePlus size={15} />
                  Create shipment
                </button>
              )}
            </div>
          )}

        {/* ================================= */}
        {/* SHIPMENT TABLE */}
        {/* ================================= */}

        {!isLoading && !isError && shipments.length > 0 && (
          <>
            <div className="custom-scrollbar overflow-x-auto">
              <table className="w-full min-w-[1050px] border-collapse text-left">
                <thead className="bg-slate-50/80">
                  <tr>
                    {[
                      "Shipment",
                      "Cargo",
                      "Route",
                      "Allocation",
                      "Priority",
                      "Status",
                      "Created",
                      "Action",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-400"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {shipments.map((shipment) => (
                    <ShipmentTableRow
                      key={shipment._id}
                      shipment={shipment}
                      onSelect={setSelectedShipmentId}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}

            <Pagination
              page={currentPage}
              totalPages={totalPages}
              total={totalShipments}
              limit={PAGE_SIZE}
              isFetching={isFetching}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </section>

      {/* ===================================== */}
      {/* MODALS */}
      {/* ===================================== */}

      {createModalOpen && (
        <ShipmentFormModal
          onClose={() => setCreateModalOpen(false)}
        />
      )}

      {selectedShipmentId && (
        <ShipmentDetailsDrawer
          shipmentId={selectedShipmentId}
          onClose={() => setSelectedShipmentId(null)}
        />
      )}
    </div>
  );
}
</CodeBlock>

### গুরুত্বপূর্ণ: Metrics-এর একটি বিষয়

এই চারটি কার্ডে:

- Total shipments = Backend-এর সব matching records-এর total।
- Pending bookings = Current page-এর pending shipment।
- Active shipments = Current page-এর booked ও in-transit shipment।
- Disrupted shipments = Current page-এর disrupted shipment।

অর্থাৎ শেষের তিনটি কার্ড পুরো database-এর count নয়। Dashboard-এর মতো global accurate count চাইলে পরে আলাদা summary endpoint প্রয়োজন হবে।

### এখন Test করো

`apps/web` folder থেকে:

```bash
npm run build
```

Backend-এর নতুন code চালাতে project root থেকে:

```bash
docker compose up -d --build api
```

এরপর Postman-এ test:

```http
GET http://localhost:5000/api/shipments?page=1&limit=10
```

Frontend-এ পরীক্ষা করো: ১০টির বেশি shipment থাকলে Next/Previous ও numbered pagination কাজ করছে কি না, এবং Search ও Status/Priority filter একসঙ্গে কাজ করছে কি না।

**Build successful হলে `done` বলো।**

<!-- Original message ID: c778c36c-d009-4fbd-970f-4c383c8c656c -->

### 68. User prompt / input — 2026-12-21 17:15:50 BDT

import {
  ApiResponse,
  CancelShipmentRequest,
  CompatibleTruck,
  CreateShipmentRequest,
  DeliverShipmentRequest,
  Shipment,
  ShipmentLifecycleResult,
  GetShipmentsParams,
  ShipmentListResult,
  PaginatedShipmentApiResponse,
} from "../types/shipment.types";
ascha shimpment types e ato error dhorche kan?

<!-- Original message ID: 4788034b-bbfc-467f-b6b8-dd7f0227d577 -->

### 69. ChatGPT response — 2026-12-21 17:15:54 BDT

সম্ভবত তোমার TypeScript configuration-এ `verbatimModuleSyntax` enabled আছে। সে কারণে `shipment.types.ts` থেকে interface ও type-গুলো সাধারণ `import` দিয়ে আনলে error দেখাচ্ছে।

**সমাধান খুব সহজ।** `shipmentApi.ts`-এর import section এভাবে পরিবর্তন করো।

```ts
import { baseApi } from "./baseApi";

import type {
  ApiResponse,
  CancelShipmentRequest,
  CompatibleTruck,
  CreateShipmentRequest,
  DeliverShipmentRequest,
  Shipment,
  ShipmentLifecycleResult,
  GetShipmentsParams,
  ShipmentListResult,
  PaginatedShipmentApiResponse,
} from "../types/shipment.types";
```

এখানে `import type` ব্যবহার করেছি, কারণ এগুলো সব TypeScript types/interfaces; runtime JavaScript values নয়।

**`shipment.types.ts` ফাইল পরিবর্তন করার প্রয়োজন নেই।**

এভাবে save করে দেখো। তারপরও error থাকলে VS Code-এর Problems panel থেকে exact error messages পাঠাও। একসঙ্গে সবগুলো ঠিক করে দেব।

<!-- Original message ID: ceea54b1-ea02-471c-b2be-ff3015609957 -->

### 70. User prompt / input — 2026-12-21 17:18:27 BDT

kivabe error solve korbo?

<!-- Original message ID: 7198841e-1dc3-4495-8fcb-d727b49f11fb -->

### 71. ChatGPT response — 2026-12-21 17:18:30 BDT

এইভাবে ধাপে ধাপে করো। আশা করি TypeScript import errors ঠিক হয়ে যাবে।

### Step 1: `shipmentApi.ts` খোলো

এই import section সম্পূর্ণ remove করো:

```ts
import {
  ApiResponse,
  CancelShipmentRequest,
  CompatibleTruck,
  CreateShipmentRequest,
  DeliverShipmentRequest,
  Shipment,
  ShipmentLifecycleResult,
  GetShipmentsParams,
  ShipmentListResult,
  PaginatedShipmentApiResponse,
} from "../types/shipment.types";
```

### Step 2: নিচের code বসাও

```ts
import { baseApi } from "./baseApi";

import type {
  ApiResponse,
  CancelShipmentRequest,
  CompatibleTruck,
  CreateShipmentRequest,
  DeliverShipmentRequest,
  Shipment,
  ShipmentLifecycleResult,
  GetShipmentsParams,
  ShipmentListResult,
  PaginatedShipmentApiResponse,
} from "../types/shipment.types";
```

### Step 3: TypeScript restart করো

VS Code-এ:

1. `Ctrl + Shift + P` চাপো।
2. Search করো `TypeScript: Restart TS Server`।
3. Enter চাপো।

### Step 4: Build test করো

`apps/web` terminal-এ:

```bash
npm run build
```

<badge color="success">Expected result</badge> Import-related TypeScript errors চলে যাওয়ার কথা।

**তারপরও error থাকলে VS Code-এর Problems panel-এর screenshot অথবা সম্পূর্ণ error message পাঠাও।** সবগুলো error একসঙ্গে ঠিক করব।

<!-- Original message ID: 86d59d49-c553-4c25-b3d4-86ef9114ed41 -->

### 72. User prompt / input — 2026-12-21 17:20:35 BDT

Property 'filter' does not exist on type 'ShipmentListResult | never[]'.
  Property 'filter' does not exist on type 'ShipmentListResult'.ts(2339)
any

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
    data: shipments = [],
    isLoading: isLoadingShipments,
    isError: isShipmentError,
    error: shipmentError,
  } = useGetShipmentsQuery();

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
    selectedShipment && isValidTemperature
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
                    disabled={isLoadingShipments || isSubmitting}
                    className={fieldClass}
                  >
                    <option value="">
                      {isLoadingShipments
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

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${getTemperatureConditionStyle(
                          previewCondition!
                        )}`}
                      >
                        {getTemperatureConditionLabel(
                          previewCondition!
                        )}
                      </span>
                    </div>

                    {temperaturePreview.deviation > 0 && (
                      <p className="mt-3 text-xs font-semibold text-red-700">
                        Deviation: {temperaturePreview.deviation.toFixed(2)}°C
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

ei codes e to error dekhai...eitao solve kore full codes daow

<!-- Original message ID: 9ee8e4b2-fe46-4d44-bcaf-e09a4c35a352 -->

### 73. ChatGPT response — 2026-12-21 17:20:46 BDT

এই error-এর কারণ হলো আমরা `shipmentApi.ts`-এ pagination যুক্ত করার পর `useGetShipmentsQuery()`-এর return type পরিবর্তন করেছি।

আগে API সরাসরি `Shipment[]` দিত। এখন API দেয়:

```ts
{
  shipments: Shipment[];
  pagination: ShipmentPagination;
}
```

কিন্তু তোমার `CreateTemperatureReadingModal` এখনো পুরোনো array structure ব্যবহার করছে। তাই `shipments.filter()` কাজ করছে না।

আমি modal-টিও নতুন API structure অনুযায়ী update করে দিচ্ছি। এখানে shipment selector-এর জন্য প্রথম পেজে সর্বোচ্চ ১০০টি shipment load হবে, কারণ Backend-এর maximum limit ১০০।

## Complete fixed code

File: `apps/web/src/components/temperature/CreateTemperatureReadingModal.tsx`

আগের code সম্পূর্ণ replace করো।

<CodeBlock language="tsx" editable>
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
</CodeBlock>

### মূল সমাধানটি কী?

এই অংশটি সবচেয়ে গুরুত্বপূর্ণ:

```tsx
const {
  data: shipmentData,
  isLoading: isLoadingShipments,
} = useGetShipmentsQuery({
  page: 1,
  limit: 100,
});

const shipments = shipmentData?.shipments ?? [];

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
```

এখন `filter()` এবং `find()` দুটোই সঠিক Shipment array-এর ওপর কাজ করবে।

**একটি সীমাবদ্ধতা:** তোমার database-এ ১০০টির বেশি shipment থাকলে এই modal আপাতত প্রথম ১০০টি shipment থেকেই নির্বাচন করতে পারবে। ভবিষ্যতে চাইলে এখানে searchable shipment selector ও pagination যোগ করা যাবে।

এখন `apps/web` থেকে চালাও:

```bash
npm run build
```

অন্য কোনো error থাকলে সম্পূর্ণ error message পাঠাও।

<!-- Original message ID: 5d12c511-aad2-49d8-bb07-87789c79581c -->

### 74. User prompt / input — 2026-12-21 17:24:14 BDT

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

  const [severity, setSeverity] =
    useState<EmergencySeverity>("HIGH");

  const [description, setDescription] = useState("");

  const [reportedBy, setReportedBy] = useState("SYSTEM");

  const [validationError, setValidationError] = useState("");
  const [submissionError, setSubmissionError] = useState("");

  // Only shipments with allocated trucks can be selected.
  const eligibleShipments = shipments.filter(
    (shipment) =>
      shipment.status !== "CANCELLED" &&
      shipment.status !== "DELIVERED" &&
      shipment.allocations.length > 0
  );

  const selectedShipment: Shipment | undefined =
    eligibleShipments.find(
      (shipment) => shipment._id === shipmentId
    );

  // Change selected shipment
  const handleShipmentChange = (value: string) => {
    setShipmentId(value);
    setSelectedTrucks({});
    setValidationError("");
    setSubmissionError("");
  };

  // Select or deselect affected truck
  const handleTruckToggle = (
    truckId: string,
    allocatedPallets: number
  ) => {
    setSelectedTrucks((previous) => {
      const updated = { ...previous };

      if (
        Object.prototype.hasOwnProperty.call(updated, truckId)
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

  // Update affected pallet count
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

  // Submit emergency report
  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setValidationError("");
    setSubmissionError("");

    if (!selectedShipment) {
      setValidationError(
        "Please select a shipment with allocated trucks."
      );
      return;
    }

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

    const affectedTrucks: CreateEmergencyRequest["affectedTrucks"] = [];

    for (const [truckId, palletValue] of Object.entries(
      selectedTrucks
    )) {
      const allocation = selectedShipment.allocations.find(
        (item) => item.truckId === truckId
      );

      if (!allocation) {
        setValidationError(
          "An affected truck is not allocated to this shipment."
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

    if (affectedTrucks.length === 0) {
      setValidationError(
        "Please select at least one affected truck."
      );
      return;
    }

    const payload: CreateEmergencyRequest = {
      shipmentId: selectedShipment._id,
      affectedTrucks,
      reason,
      severity,
      description: description.trim(),
      reportedBy: reportedBy.trim() || "SYSTEM",
    };

    try {
      await createEmergency(payload).unwrap();
      onClose();
    } catch (error: unknown) {
      setSubmissionError(
        getEmergencyApiErrorMessage(error)
      );
    }
  };

  const displayedError =
    validationError || submissionError;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto p-3 sm:p-6">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        disabled={isSubmitting}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="emergency-form-title"
        className="relative my-auto w-full max-w-3xl overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-2xl"
      >
        {/* Header */}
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

        <form onSubmit={handleSubmit}>
          <div className="custom-scrollbar max-h-[68vh] space-y-6 overflow-y-auto px-6 py-6">
            {/* Error message */}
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

            {/* Shipment selection */}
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
                  disabled={isLoadingShipments || isSubmitting}
                  className={fieldClass}
                >
                  <option value="">
                    {isLoadingShipments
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

              {isShipmentsError && (
                <p className="mt-2 text-xs text-red-600">
                  {getEmergencyApiErrorMessage(shipmentsError)}
                </p>
              )}

              {!isLoadingShipments &&
                !isShipmentsError &&
                eligibleShipments.length === 0 && (
                  <p className="mt-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                    No eligible shipments with truck allocations were found.
                    Create and allocate a shipment first.
                  </p>
                )}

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
                      {selectedShipment.status.replaceAll("_", " ")}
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

            {/* Affected trucks */}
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
              ) : (
                <div className="space-y-3">
                  {selectedShipment.allocations.map(
                    (allocation) => {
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
                    }
                  )}
                </div>
              )}
            </section>

            {/* Emergency classification */}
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

            {/* Description */}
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

          {/* Footer */}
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

roperty 'filter' does not exist on type 'ShipmentListResult | never[]'.
  Property 'filter' does not exist on type 'ShipmentListResult'.ts(2339)
any
eikhane o error eita tao thik kore full codes daow

<!-- Original message ID: 79a5403f-f53b-4456-8439-7f1e2e3e38f6 -->

### 75. ChatGPT response — 2026-12-21 17:24:20 BDT

হ্যাঁ, `CreateEmergencyModal`-এও একই সমস্যা হয়েছে। কারণ `shipmentApi.ts` পরিবর্তনের পর `useGetShipmentsQuery()` এখন সরাসরি Array নয়, `ShipmentListResult` return করে।

আমি নিচের সম্পূর্ণ code-এ নতুন API structure অনুযায়ী ঠিক করে দিয়েছি।

**যে পরিবর্তনগুলো হয়েছে:**
- `shipmentData?.shipments ?? []` দিয়ে সঠিক Array নেওয়া।
- প্রথম ১০০টি shipment load করা।
- শুধু allocated truck-সহ eligible shipment দেখানো।
- শুধু positive pallet allocation-সহ truck দেখানো।
- Loading, fetching ও API error handling যোগ করা।
- বাকি validation, emergency creation এবং design আগের মতো রাখা হয়েছে।

## Complete fixed code

Path: `apps/web/src/components/emergencies/CreateEmergencyModal.tsx`

আগের code সম্পূর্ণ replace করো।

<CodeBlock language="tsx" editable>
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
