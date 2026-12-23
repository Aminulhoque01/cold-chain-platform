                      <td className="px-5 py-4">
                        <div className="space-y-1.5">
                          <ResourceBadge
                            resourceType={log.resourceType}
                          />

                          <p className="max-w-40 truncate font-mono text-[11px] text-slate-400">
                            {log.resourceId}
                          </p>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-slate-700">
                          <User
                            size={15}
                            className="shrink-0 text-slate-400"
                          />

                          <span className="max-w-32 truncate">
                            {log.actor}
                          </span>
                        </div>
                      </td>

                      <td className="max-w-xs px-5 py-4">
                        <p className="line-clamp-2 text-slate-600">
                          {log.description}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                        <div className="flex items-center gap-1.5">
                          <Clock
                            size={14}
                            className="shrink-0 text-slate-400"
                          />

                          {formatDate(log.createdAt)}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedLog(log)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Eye size={15} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              page={currentPage}
              total={totalLogs}
              limit={PAGE_LIMIT}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </section>

      {/* DETAILS DRAWER */}

      {selectedLog && (
        <AuditLogDetailsDrawer
          log={selectedLog}
          onClose={() => setSelectedLog(null)}
        />
      )}
    </div>
  );
}
</CodeBlock>

### এই Page-এ তিনটি API কীভাবে কাজ করছে

| API | ব্যবহার |
|---|---|
| `getAuditLogs` | Main table, filters ও pagination |
| `getAuditLogsByResource` | View Details → Related Resource History |
| `getAuditLogsByAction` | View Details → Same Action History |

**এখন শুধু এই ফাইলটি save করে `npm run build` চালাও (`apps/web` folder থেকে)।**

কোনো TypeScript error এলে error message পাঠাবে। Build successful হলে পরের ধাপে Route ও Sidebar integration করব।

একটি বিষয়: Action ও Resource detail endpoint-এ backend pagination নেই, তাই drawer-এ action history-এর সর্বোচ্চ ১০টি record দেখানো হচ্ছে, তবে total matching events-ও দেখানো হচ্ছে।

<!-- Original message ID: 926b79c3-c561-4439-9faf-53137779af10 -->

### 34. User prompt / input — 2026-12-21 16:39:35 BDT

done

<!-- Original message ID: 69dffeda-c037-4e26-805e-8278ab49f633 -->

### 35. ChatGPT response — 2026-12-21 16:39:36 BDT

চমৎকার! Audit Logs Page তৈরি হয়ে গেছে।

এবার **Step 7: Route Integration** করব।

প্রথমে তোমার `apps/web/src/App.tsx` ফাইলের সম্পূর্ণ code পাঠাও। তোমার existing routing structure ঠিক রেখে Audit Logs route যোগ করব। এরপর Sidebar navigation-এ যুক্ত করব।

<!-- Original message ID: 3f055100-1fa0-4036-a148-6d136e88386b -->

### 36. User prompt / input — 2026-12-21 16:40:05 BDT

import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router";

import {
  
  ClipboardList,
   
} from "lucide-react";

import AppLayout from "./components/layout/AppLayout";
import ModulePlaceholder from "./components/common/ModulePlaceholder";

import DashboardPage from "./pages/DashboardPage";
import ShipmentPage from "./pages/ShipmentPage";
import TruckPage from "./pages/trucksPage";
import EmergencyPage from "./pages/EmergencyPage";
import RescuePage from "./pages/RescuePage";
import TemperaturePage from "./pages/TemperaturePage";
 

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          {/* Dashboard */}
          <Route
            index
            element={<DashboardPage />}
          />

          {/* Shipments */}
          <Route
            path="shipments"
            element={<ShipmentPage />}
          />
           {/* Emergency Management */}
          <Route
            path="emergencies"
            element={<EmergencyPage />}
          />
          
          {/* Truck Management */}
          <Route
            path="trucks"
            element={<TruckPage />}
          />

          <Route
          path="temperature"
          element={<TemperaturePage />}
          />
         

          {/* Rescue Planner */}
          <Route
            path="rescue"
            element={
             <RescuePage />
            }
          />

          {/* Audit Logs */}
          <Route
            path="audit-logs"
            element={
              <ModulePlaceholder
                title="Audit Logs"
                description="Review shipment, truck, emergency and rescue operation history."
                icon={ClipboardList}
              />
            }
          />

          {/* 404 */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

<!-- Original message ID: b414f61f-7f5d-49e2-8dee-5b892e60ff8b -->

### 37. ChatGPT response — 2026-12-21 16:40:07 BDT

তোমার `App.tsx`-এ Audit Logs-এর জন্য Placeholder সরিয়ে আসল `AuditLogsPage` যুক্ত করব।

`apps/web/src/App.tsx` ফাইলটি সম্পূর্ণ replace করো।

<CodeBlock language="tsx" editable>
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router";

import AppLayout from "./components/layout/AppLayout";

import DashboardPage from "./pages/DashboardPage";
import ShipmentPage from "./pages/ShipmentPage";
import TruckPage from "./pages/trucksPage";
import EmergencyPage from "./pages/EmergencyPage";
import RescuePage from "./pages/RescuePage";
import TemperaturePage from "./pages/TemperaturePage";
import AuditLogsPage from "./pages/AuditLogsPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          {/* Dashboard */}
          <Route
            index
            element={<DashboardPage />}
          />

          {/* Shipments */}
          <Route
            path="shipments"
            element={<ShipmentPage />}
          />

          {/* Emergency Management */}
          <Route
            path="emergencies"
            element={<EmergencyPage />}
          />

          {/* Truck Management */}
          <Route
            path="trucks"
            element={<TruckPage />}
          />

          {/* Temperature Monitoring */}
          <Route
            path="temperature"
            element={<TemperaturePage />}
          />

          {/* Rescue Planner */}
          <Route
            path="rescue"
            element={<RescuePage />}
          />

          {/* Audit Logs */}
          <Route
            path="audit-logs"
            element={<AuditLogsPage />}
          />

          {/* 404 */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
</CodeBlock>

এখন `/audit-logs` URL-এ গেলে সরাসরি Audit Logs Page দেখা যাবে।

**এখন save করে `done` বলো।** এরপর `Sidebar.tsx` বা তোমার Sidebar-এর মূল component দেখে navigation link যুক্ত করব।

<!-- Original message ID: c7f8c427-4ff4-45ea-87e0-613f7592c526 -->

### 38. User prompt / input — 2026-12-21 16:40:36 BDT

done

<!-- Original message ID: dd7813ea-e5e7-4ecd-a4a4-c86eac3bff5b -->

### 39. ChatGPT response — 2026-12-21 16:40:38 BDT

চমৎকার। এবার **Step 8: Sidebar Navigation Integration**।

তোমার `apps/web/src/components/layout/` folder-এর Sidebar component-এর code পাঠাও (যেমন `Sidebar.tsx`)।

আমি existing navigation design ঠিক রেখে **Audit Logs** menu item যুক্ত করব, icon হিসেবে `ClipboardList` ব্যবহার করব।

<!-- Original message ID: 501ef586-f5db-470e-abc2-a528f7a63c64 -->

### 40. User prompt / input — 2026-12-21 16:41:08 BDT

import type { LucideIcon } from "lucide-react";

import {
  Activity,
  AlertTriangle,
  Boxes,
  ClipboardList,
  LayoutDashboard,
  Package,
  Route,
  Snowflake,
  Thermometer,
  Truck,
  X,
} from "lucide-react";

import { NavLink } from "react-router";

import type { ApiStatus } from "../../redux/types/api.types";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  apiStatus: ApiStatus;
}

interface NavigationItem {
  label: string;
  path: string;
  icon: LucideIcon;
  end?: boolean;
}

// Navigation configuration
const navigationGroups: {
  title: string;
  items: NavigationItem[];
}[] = [
  {
    title: "Overview",
    items: [
      {
        label: "Dashboard",
        path: "/",
        icon: LayoutDashboard,
        end: true,
      },
    ],
  },

  {
    title: "Operations",
    items: [
      {
        label: "Shipments",
        path: "/shipments",
        icon: Package,
      },
      {
        label: "Truck Management",
        path: "/trucks",
        icon: Truck,
      },
      {
        label: "Emergency Management",
        path: "/emergencies",
        icon: AlertTriangle,
      },
      {
        label: "Rescue Planner",
        path: "/rescue",
        icon: Route,
      },
    ],
  },

  {
    title: "Monitoring",
    items: [
      {
        label: "Temperature Monitoring",
        path: "/temperature",
        icon: Thermometer,
      },
      {
        label: "Audit Logs",
        path: "/audit-logs",
        icon: ClipboardList,
      },
    ],
  },
];

// Backend connection status configuration
const apiStatusConfig: Record<
  ApiStatus,
  {
    label: string;
    description: string;
    dot: string;
    text: string;
    border: string;
    background: string;
  }
> = {
  connected: {
    label: "Connected",
    description: "Backend is responding",
    dot: "bg-emerald-400",
    text: "text-emerald-300",
    border: "border-emerald-400/10",
    background: "bg-emerald-400/[0.06]",
  },

  disconnected: {
    label: "Disconnected",
    description: "Backend unavailable",
    dot: "bg-red-400",
    text: "text-red-300",
    border: "border-red-400/10",
    background: "bg-red-400/[0.06]",
  },

  checking: {
    label: "Checking",
    description: "Checking backend health",
    dot: "bg-amber-400 animate-pulse",
    text: "text-amber-300",
    border: "border-amber-400/10",
    background: "bg-amber-400/[0.06]",
  },
};

export default function Sidebar({
  isOpen,
  onClose,
  apiStatus,
}: SidebarProps) {
  const status = apiStatusConfig[apiStatus];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-white/[0.07] bg-[#0b1424] text-white transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-[82px] shrink-0 items-center justify-between border-b border-white/[0.07] px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-300 to-sky-500 text-slate-950 shadow-lg shadow-cyan-500/20">
              <Snowflake size={25} strokeWidth={2.2} />
            </div>

            <div>
              <h1 className="text-[15px] font-extrabold tracking-[0.12em] text-white">
                RAJTECH
              </h1>

              <p className="mt-0.5 text-[10px] font-medium tracking-[0.16em] text-slate-400">
                COLD CHAIN OPS
              </p>
            </div>
          </div>

          {/* Mobile close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white md:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* Workspace label */}
        <div className="px-6 pb-2 pt-7">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
              Main workspace
            </span>

            <Boxes size={15} className="text-slate-500" />
          </div>
        </div>

        {/* Navigation */}
        <nav
          aria-label="Main navigation"
          className="custom-scrollbar flex-1 space-y-7 overflow-y-auto px-4 py-4"
        >
          {navigationGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.end}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `group relative flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-medium transition-all duration-200 ${
                          isActive
                            ? "bg-cyan-400/[0.12] text-cyan-300 shadow-inner shadow-cyan-300/[0.03]"
                            : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {/* Active indicator */}
                          {isActive && (
                            <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-cyan-400" />
                          )}

                          <Icon
                            size={18}
                            strokeWidth={isActive ? 2.2 : 1.8}
                            className={
                              isActive
                                ? "text-cyan-300"
                                : "text-slate-500 group-hover:text-slate-200"
                            }
                          />

                          <span className="flex-1">
                            {item.label}
                          </span>
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Cold-chain temperature profiles */}
        <div className="mx-4 mb-4 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4">
          <div className="flex items-center gap-2">
            <Snowflake
              size={16}
              className="text-cyan-300"
            />

            <p className="text-xs font-semibold text-slate-200">
              Cold-chain profiles
            </p>
          </div>

          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">
                Frozen
              </span>

              <span className="font-semibold text-cyan-300">
                -20°C
              </span>
            </div>

            <div className="h-px bg-white/[0.07]" />

            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">
                Chilled
              </span>

              <span className="font-semibold text-emerald-300">
                2–8°C
              </span>
            </div>
          </div>
        </div>

        {/* Backend connection status */}
        <div className="border-t border-white/[0.07] px-5 py-4">
          <div
            role="status"
            aria-live="polite"
            className={`flex items-center gap-3 rounded-xl border p-3 transition-colors duration-200 ${status.border} ${status.background}`}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-slate-300">
              <Activity size={17} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold text-slate-200">
                  Backend connection
                </p>

                <span
                  className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
                />
              </div>

              <p className={`mt-1 text-[10px] font-semibold ${status.text}`}>
                {status.label}
              </p>

              <p className="mt-0.5 text-[9px] text-slate-500">
                {status.description}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

<!-- Original message ID: d19eb945-a182-4d3f-8c1b-fc49a7f0bd0c -->

### 41. ChatGPT response — 2026-12-21 16:41:09 BDT

তোমার Sidebar code-এ দেখলাম, **Audit Logs navigation আগেই সঠিকভাবে যুক্ত করা আছে।** নতুন করে কোনো পরিবর্তন প্রয়োজন নেই।

এই অংশটি ঠিক আছে:

```tsx
{
  label: "Audit Logs",
  path: "/audit-logs",
  icon: ClipboardList,
},
```

এখন সব integration মিলিয়ে পরীক্ষা করো।

1. `apps/web` folder থেকে `npm run build` চালাও।
2. Build successful হলে frontend চালু করো।
3. Sidebar থেকে **Audit Logs** ক্লিক করো।
4. Pagination, filters, Refresh এবং View Details পরীক্ষা করো।

বিশেষ করে View Details থেকে Related Resource History ও Same Action History load হচ্ছে কি না দেখবে।

কোনো error পেলে পাঠাও।

<!-- Original message ID: 72a67908-9aa8-47bd-8d86-30ed34accaf0 -->

### 42. User prompt / input — 2026-12-21 16:54:44 BDT

done

<!-- Original message ID: ddd0594b-70fa-42ed-90e7-080d9647c7bd -->

### 43. ChatGPT response — 2026-12-21 16:54:53 BDT

চমৎকার! তাহলে Audit Logs-এর Frontend Integration সম্পন্ন।

<badge color="success">Audit Logs Integration Complete</badge>

এখন আমাদের পরবর্তী কাজ:

**Emergency Management UI উন্নত করা।**

এখানে কাজ করব Emergency list, severity, triage score, filters, pagination, emergency details এবং status management নিয়ে।

প্রথমে `apps/web/src/pages/EmergencyPage.tsx`-এর সম্পূর্ণ code পাঠাও। Existing design ও functionality ঠিক রেখে পরবর্তী উন্নয়ন শুরু করব।

<!-- Original message ID: fc301a29-64e2-48cb-b3cb-931f5e460228 -->

### 44. User prompt / input — 2026-12-21 16:56:05 BDT

import { useEffect, useState, type FormEvent } from "react";

import {
  ShieldAlert,
  Plus,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Truck,
  Package,
  Clock,
  AlertCircle,
   
  LoaderCircle,
  Eye,
  XCircle,
  Activity,
  ClipboardList,
} from "lucide-react";
import type { Emergency, EmergencySeverity, EmergencyStatus } from "../redux/types/emergency.types";
import { useGetEmergenciesQuery, useGetTriageQueueQuery } from "../redux/api/emergencyApi";
import { emergencyReasonLabels, emergencySeverityLabels, emergencySeverityStyles, emergencyStatusLabels, emergencyStatusStyles, formatEmergencyDate, getEmergencyAge, getEmergencyApiErrorMessage,getEmergencyShipmentId } from "../utils/emergency.utils";
import EmergencyDetailsDrawer from "../components/emergencies/EmergencyDetailsDrawer";
import CreateEmergencyModal from "../components/emergencies/CreateEmergencyModal";

 

 

const PAGE_SIZE = 10;

const severityOptions: EmergencySeverity[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
];

const statusOptions: EmergencyStatus[] = [
  "REPORTED",
  "INVESTIGATING",
  "ACTION_REQUIRED",
  "RESOLVED",
  "CANCELLED",
];

const EmergencyPage = () => {
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);

  // Search
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  // Filters
  const [statusFilter, setStatusFilter] = useState<
    EmergencyStatus | "ALL"
  >("ALL");

  const [severityFilter, setSeverityFilter] = useState<
    EmergencySeverity | "ALL"
  >("ALL");

  // Modal and drawer
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const [selectedEmergencyId, setSelectedEmergencyId] =
    useState<string | null>(null);

  // Server-side list query
  const queryParams = {
    page: currentPage,
    limit: PAGE_SIZE,

    ...(appliedSearch
      ? { search: appliedSearch }
      : {}),

    ...(statusFilter !== "ALL"
      ? { status: statusFilter }
      : {}),

    ...(severityFilter !== "ALL"
      ? { severity: severityFilter }
      : {}),
  };

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetEmergenciesQuery(queryParams);

  // Entire active emergency queue for dashboard metrics
  const {
    data: triageQueue = [],
    isLoading: isTriageLoading,
  } = useGetTriageQueueQuery(undefined, {
    pollingInterval: 30000,
    refetchOnReconnect: true,
  });

  const emergencies = data?.emergencies ?? [];
  const pagination = data?.pagination;

  const totalEmergencies = pagination?.total ?? 0;
  
  
  const totalPages = pagination?.totalPages ?? 0;

  const startItem =
    totalEmergencies === 0
      ? 0
      : (currentPage - 1) * PAGE_SIZE + 1;

  const endItem = Math.min(
    currentPage * PAGE_SIZE,
    totalEmergencies
  );

  // Dashboard metrics
  const activeCount = triageQueue.length;

  const criticalCount = triageQueue.filter(
    (emergency) => emergency.severity === "CRITICAL"
  ).length;

  const actionRequiredCount = triageQueue.filter(
    (emergency) => emergency.status === "ACTION_REQUIRED"
  ).length;

  // Keep the page valid if records are removed externally.
  useEffect(() => {
    if (
      !isLoading &&
      totalPages > 0 &&
      currentPage > totalPages
    ) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, isLoading, totalPages]);

  // Search
  const handleSearch = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setAppliedSearch(searchInput.trim());
    setCurrentPage(1);
  };

  // Status filter
  const handleStatusChange = (value: string) => {
    setStatusFilter(value as EmergencyStatus | "ALL");
    setCurrentPage(1);
  };

  // Severity filter
  const handleSeverityChange = (value: string) => {
    setSeverityFilter(value as EmergencySeverity | "ALL");
    setCurrentPage(1);
  };

  // Reset filters
  const handleResetFilters = () => {
    setSearchInput("");
    setAppliedSearch("");
    setStatusFilter("ALL");
    setSeverityFilter("ALL");
    setCurrentPage(1);
  };

  // Pagination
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

  const getPageNumbers = () => {
    if (totalPages <= 5) {
      return Array.from(
        { length: totalPages },
        (_, index) => index + 1
      );
    }

    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, start + 4);

    if (end - start < 4) {
      start = Math.max(1, end - 4);
    }

    return Array.from(
      { length: end - start + 1 },
      (_, index) => start + index
    );
  };

  // Open details
  const handleOpenDetails = (emergency: Emergency) => {
    setSelectedEmergencyId(emergency._id);
  };

  // Close details
  const handleCloseDetails = () => {
    setSelectedEmergencyId(null);
  };

  // Filter indicator
  const hasActiveFilters =
    Boolean(appliedSearch) ||
    statusFilter !== "ALL" ||
    severityFilter !== "ALL";

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-red-700">
            <ShieldAlert size={17} />
            Incident operations
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Emergency Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor shipment disruptions, assess incidents and coordinate recovery.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={isFetching ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
          >
            <Plus size={17} />
            Report emergency
          </button>
        </div>
      </section>

      {/* Summary cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Total emergencies */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total emergencies
            </p>

            <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700">
              <ClipboardList size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isLoading ? "—" : totalEmergencies}
        
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Matching current filters
          </p>
        </div>

        {/* Active emergencies */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Active incidents
            </p>

            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
              <Activity size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isTriageLoading ? "—" : activeCount}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Excludes resolved and cancelled
          </p>
        </div>

        {/* Critical emergencies */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Critical incidents
            </p>

            <div className="rounded-xl bg-red-50 p-2.5 text-red-700">
              <AlertCircle size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isTriageLoading ? "—" : criticalCount}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            In active triage queue
          </p>
        </div>

        {/* Action required */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Action required
            </p>

            <div className="rounded-xl bg-amber-50 p-2.5 text-amber-700">
              <ShieldAlert size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isTriageLoading ? "—" : actionRequiredCount}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Awaiting operational action
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4">
          <h2 className="font-semibold text-slate-900">
            Emergency directory
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Search incidents and filter by operational status and severity.
          </p>
        </div>

        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          {/* Search */}
          <form
            onSubmit={handleSearch}
            className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row"
          >
            <div className="relative min-w-0 flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={searchInput}
                onChange={(event) =>
                  setSearchInput(event.target.value)
                }
                placeholder="Emergency ID, shipment, truck or description..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              />
            </div>

            <button
              type="submit"
              disabled={isFetching}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Search size={16} />
              Search
            </button>
          </form>

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(event) =>
              handleStatusChange(event.target.value)
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
          >
            <option value="ALL">All statuses</option>

            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {emergencyStatusLabels[status]}
              </option>
            ))}
          </select>

          {/* Severity filter */}
          <select
            value={severityFilter}
            onChange={(event) =>
              handleSeverityChange(event.target.value)
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
          >
            <option value="ALL">All severities</option>

            {severityOptions.map((severity) => (
              <option key={severity} value={severity}>
                {emergencySeverityLabels[severity]}
              </option>
            ))}
          </select>

          {/* Reset */}
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <XCircle size={16} />
            Reset
          </button>
        </div>

        {/* Active filter indicators */}
        {hasActiveFilters && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Active filters:</span>

            {appliedSearch && (
              <span className="rounded-full bg-cyan-50 px-3 py-1 font-medium text-cyan-700">
                Search: {appliedSearch}
              </span>
            )}

            {statusFilter !== "ALL" && (
              <span className="rounded-full bg-blue-50 px-3 py-1 font-medium text-blue-700">
                Status: {emergencyStatusLabels[statusFilter]}
              </span>
            )}

            {severityFilter !== "ALL" && (
              <span className="rounded-full bg-red-50 px-3 py-1 font-medium text-red-700">
                Severity: {emergencySeverityLabels[severityFilter]}
              </span>
            )}
          </div>
        )}
      </section>

      {/* Emergency table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-slate-900">
              Reported emergencies
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Showing up to {PAGE_SIZE} emergencies per page
            </p>
          </div>

          {isFetching && !isLoading && (
            <span className="inline-flex items-center gap-2 text-xs font-medium text-cyan-700">
              <LoaderCircle
                size={14}
                className="animate-spin"
              />
              Updating records...
            </span>
          )}
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <LoaderCircle
              size={32}
              className="animate-spin text-cyan-600"
            />

            <p className="text-sm text-slate-500">
              Loading emergency records...
            </p>
          </div>
        )}

        {/* Error state */}
        {isError && !isLoading && (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <AlertCircle
              size={36}
              className="text-red-500"
            />

            <h3 className="mt-3 font-semibold text-slate-900">
              Failed to load emergencies
            </h3>

            <p className="mt-2 max-w-md text-sm text-slate-500">
              {getEmergencyApiErrorMessage(error)}
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !isError && emergencies.length === 0 && (
          <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
            <div className="rounded-2xl bg-slate-100 p-4 text-slate-400">
              <ShieldAlert size={32} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-900">
              No emergencies found
            </h3>

            <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">
              {hasActiveFilters
                ? "No emergency records match your search or selected filters. Try changing the filters."
                : "No emergency reports are available. New incidents will appear here when reported."}
            </p>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Clear filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                <Plus size={16} />
                Report emergency
              </button>
            )}
          </div>
        )}

        {/* Data table */}
        {!isLoading && !isError && emergencies.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-4">Emergency</th>
                    <th className="px-5 py-4">Shipment</th>
                    <th className="px-5 py-4">Severity</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Affected cargo</th>
                    <th className="px-5 py-4">Reported</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {emergencies.map((emergency) => {
                    const shipment =
                      typeof emergency.shipmentId === "string"
                        ? null
                        : emergency.shipmentId;

                    const totalAffectedPallets =
                      emergency.affectedTrucks.reduce(
                        (total, truck) =>
                          total + truck.palletCount,
                        0
                      );

                    return (
                      <tr
                        key={emergency._id}
                        className="transition hover:bg-slate-50/80"
                      >
                        {/* Emergency */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                              <ShieldAlert size={19} />
                            </div>

                            <div className="max-w-52">
                              <p className="text-sm font-semibold text-slate-900">
                                {emergencyReasonLabels[emergency.reason]}
                              </p>

                              <p className="mt-1 truncate text-xs text-slate-400">
                                ID: {emergency._id.slice(-8)}
                              </p>

                              <p className="mt-1 max-w-48 truncate text-xs text-slate-500">
                                {emergency.description}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Shipment */}
                        <td className="px-5 py-4">
                        {shipment ? (
                            <>
                            <p className="text-sm font-semibold text-slate-900">
                                {shipment.shipmentNumber}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                                {shipment.customerName}
                            </p>

                            <p className="mt-1 text-[11px] text-slate-400">
                                {shipment.priority} priority
                            </p>
                            </>
                        ) : (
                            <p className="font-mono text-xs text-slate-500">
                            {getEmergencyShipmentId(emergency.shipmentId)}
                            </p>
                        )}
                        </td>

                        {/* Severity */}
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                              emergencySeverityStyles[emergency.severity]
                            }`}
                          >
                            {emergencySeverityLabels[emergency.severity]}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                              emergencyStatusStyles[emergency.status]
                            }`}
                          >
                            {emergencyStatusLabels[emergency.status]}
                          </span>
                        </td>

                        {/* Affected cargo */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                            <Truck
                              size={15}
                              className="text-slate-400"
                            />

                            {emergency.affectedTrucks.length}
                            {" trucks"}
                          </div>

                          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                            <Package size={13} />
                            {totalAffectedPallets} pallets
                          </p>
                        </td>

                        {/* Reported */}
                        <td className="px-5 py-4">
                          <p className="text-xs font-semibold text-slate-800">
                            {formatEmergencyDate(emergency.createdAt)}
                          </p>

                          <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
                            <Clock size={12} />
                            {getEmergencyAge(emergency.createdAt)}
                          </p>

                          <p className="mt-1 text-[11px] text-slate-400">
                            By {emergency.reportedBy}
                          </p>
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-4">
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenDetails(emergency)
                              }
                              title="View emergency details"
                              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-700"
                            >
                              <Eye size={15} />
                              Details
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col justify-between gap-4 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-sm text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-800">
                  {startItem}–{endItem}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-800">
                  {totalEmergencies}
                </span>{" "}
                emergencies
              </p>

              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  title="First page"
                  disabled={currentPage === 1 || isFetching}
                  onClick={() => handlePageChange(1)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronsLeft size={16} />
                </button>

                <button
                  type="button"
                  title="Previous page"
                  disabled={currentPage === 1 || isFetching}
                  onClick={() =>
                    handlePageChange(currentPage - 1)
                  }
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                </button>

                {getPageNumbers().map((page) => (
                  <button
                    key={page}
                    type="button"
                    disabled={isFetching}
                    onClick={() => handlePageChange(page)}
                    className={`min-w-9 rounded-lg px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      currentPage === page
                        ? "bg-cyan-700 text-white shadow-sm"
                        : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  title="Next page"
                  disabled={
                    currentPage >= totalPages || isFetching
                  }
                  onClick={() =>
                    handlePageChange(currentPage + 1)
                  }
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={16} />
                </button>

                <button
                  type="button"
                  title="Last page"
                  disabled={
                    currentPage >= totalPages || isFetching
                  }
                  onClick={() =>
                    handlePageChange(totalPages)
                  }
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronsRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Create emergency modal */}
      {isCreateModalOpen && (
        <CreateEmergencyModal
          onClose={() => setIsCreateModalOpen(false)}
        />
      )}

      {/* Emergency details drawer */}
      {selectedEmergencyId && (
        <EmergencyDetailsDrawer
          emergencyId={selectedEmergencyId}
          onClose={handleCloseDetails}
        />
      )}
    </div>
  );
};

export default EmergencyPage;

<!-- Original message ID: 3fe1cb42-12c4-4fd0-ba11-b979ecc0b09c -->

### 45. ChatGPT response — 2026-12-21 16:56:12 BDT

তোমার `EmergencyPage.tsx` দেখে বুঝলাম, অনেক functionality ইতিমধ্যে তৈরি আছে। তাই পুরো Page নতুন করে পরিবর্তন করার প্রয়োজন নেই।

বর্তমানে যেগুলো আছে:
- Emergency listing ও server-side pagination
- Search, status এবং severity filter
- Refresh button
- Total, Active, Critical ও Action Required statistics
- Create Emergency modal
- Emergency Details drawer
- Loading, error ও empty states

**এখন যে উন্নয়নগুলো করা উচিত:**

1. Triage Score ও priority ranking দেখানো।
2. Emergency table-এ triage অনুযায়ী priority indicator যোগ করা।
3. Emergency details-এ status transition এবং action history যাচাই করা।
4. Audit Logs-এর সঙ্গে Emergency details-এর সম্পর্ক দেখানো।

প্রথমে Triage Score সঠিকভাবে integrate করার জন্য তোমার এই ফাইলটি পাঠাও:

`apps/web/src/redux/types/emergency.types.ts`

ওটা দেখে প্রয়োজন হলে পরবর্তী ধাপে `emergencyApi.ts` যাচাই করব। তোমার বর্তমান white design এবং functionality বজায় রেখেই এগোব।

<!-- Original message ID: 227cb53a-1cf7-4cd5-9622-0467f9a24739 -->

### 46. User prompt / input — 2026-12-21 16:59:46 BDT

export type EmergencyReason =
  | "TRUCK_BREAKDOWN"
  | "TEMPERATURE_DEVIATION"
  | "ROUTE_BLOCKAGE"
  | "VEHICLE_ACCIDENT"
  | "POWER_FAILURE"
  | "WEATHER_DISRUPTION"
  | "OTHER";

export type EmergencySeverity =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";

export type EmergencyStatus =
  | "REPORTED"
  | "INVESTIGATING"
  | "ACTION_REQUIRED"
  | "RESOLVED"
  | "CANCELLED";

export type ShipmentPriority =
  | "LOW"
  | "NORMAL"
  | "HIGH"
  | "CRITICAL";

export type ShipmentStatus =
  | "PENDING"
  | "BOOKED"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "DISRUPTED"
  | "CANCELLED";

export type TruckStatus =
  | "AVAILABLE"
  | "IN_TRANSIT"
  | "MAINTENANCE"
  | "DISABLED";

// Populated shipment information
export interface EmergencyShipmentSummary {
  _id: string;
  shipmentNumber: string;
  customerName: string;
  status: ShipmentStatus;
  priority: ShipmentPriority;
}

// Populated truck information
export interface EmergencyTruckSummary {
  _id: string;
  truckNumber: string;
  status: TruckStatus;
  currentLocation?: {
    hubId: string;
    latitude?: number;
    longitude?: number;
  };
}

// Affected truck information
export interface EmergencyAffectedTruck {
  truckId: string | EmergencyTruckSummary;
  truckNumber: string;
  palletCount: number;
}

// Main emergency interface
export interface Emergency {
  _id: string;
  shipmentId: string | EmergencyShipmentSummary;
  affectedTrucks: EmergencyAffectedTruck[];

  reason: EmergencyReason;
  severity: EmergencySeverity;
  status: EmergencyStatus;

  description: string;
  reportedBy: string;

  resolvedAt?: string | null;
  resolutionNotes?: string | null;

  physicalTransferConfirmedAt?: string | null;
  physicalTransferConfirmedBy?: string | null;
  physicalTransferReference?: string | null;
  physicalTransferNotes?: string | null;

  createdAt: string;
  updatedAt: string;
}

// Create emergency request
export interface CreateEmergencyRequest {
  shipmentId: string;

  affectedTrucks: {
    truckId: string;
    palletCount: number;
  }[];

  reason: EmergencyReason;
  severity: EmergencySeverity;
  description: string;
  reportedBy?: string;
}

// Update emergency request
export interface UpdateEmergencyRequest {
  severity?: EmergencySeverity;
  status?: EmergencyStatus;
  description?: string;
  resolutionNotes?: string;
}

// Physical transfer confirmation request
export interface ConfirmPhysicalTransferRequest {
  confirmedBy: string;
  transferReference: string;
  notes: string;
}

// Physical transfer response
export interface PhysicalTransferResult {
  emergency: Emergency;
  shipment: {
    _id: string;
    shipmentNumber: string;
    status: ShipmentStatus;
    [key: string]: unknown;
  };
  message: string;
}

// Triage emergency
export interface TriageEmergency extends Emergency {
  triageScore: number;
  triageRank: number;
}

// Pagination and filtering parameters
export interface GetEmergenciesParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: EmergencyStatus;
  severity?: EmergencySeverity;
}

// Pagination information
export interface EmergencyPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Paginated emergency list
export interface EmergencyListResult {
  emergencies: Emergency[];
  pagination: EmergencyPagination;
}

// Standard API response
export interface EmergencyApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// Paginated API response
export interface PaginatedEmergencyApiResponse {
  success: boolean;
  message: string;
  data: Emergency[];
  pagination: EmergencyPagination;
}

// Triage API response
export interface TriageApiResponse {
  success: boolean;
  message: string;
  data: TriageEmergency[];
  pagination: {
    total: number;
  };
}

<!-- Original message ID: da5c7371-64f2-430b-b805-4bb470af9db4 -->

### 47. ChatGPT response — 2026-12-21 16:59:48 BDT

তোমার `emergency.types.ts` দেখে বুঝলাম, **Triage Score এবং Triage Rank-এর TypeScript types আগে থেকেই তৈরি আছে।** নতুন type যোগ করার প্রয়োজন নেই।

বিশেষভাবে:

```ts
export interface TriageEmergency extends Emergency {
  triageScore: number;
  triageRank: number;
}
```

আমরা এখন এগুলো Emergency Management UI-তে ব্যবহার করব।

পরবর্তী কাজ:
- Emergency list-এর সঙ্গে Triage Queue-এর data মিলিয়ে নেওয়া।
- প্রতিটি Emergency-এর Triage Score ও Rank দেখানো।
- Highest-priority emergency সহজে শনাক্ত করা।
- Existing statistics ও pagination ঠিক রাখা।

**এখন `apps/web/src/redux/api/emergencyApi.ts`-এর সম্পূর্ণ code পাঠাও।**

আগে API response এবং data transformation যাচাই করব, তারপর `EmergencyPage.tsx`-এ প্রয়োজনীয় পরিবর্তন করব।

<!-- Original message ID: 3b5eb228-0b0a-4451-9228-0ee174733d90 -->

### 48. User prompt / input — 2026-12-21 17:00:15 BDT

import { baseApi } from "./baseApi";

import type {
  Emergency,
  EmergencyApiResponse,
  CreateEmergencyRequest,
  UpdateEmergencyRequest,
  ConfirmPhysicalTransferRequest,
  PhysicalTransferResult,
  TriageEmergency,
  TriageApiResponse,
  GetEmergenciesParams,
  EmergencyListResult,
  PaginatedEmergencyApiResponse,
} from "../types/emergency.types";

export const emergencyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET: Emergencies with pagination, search and filters
    getEmergencies: builder.query<
      EmergencyListResult,
      GetEmergenciesParams | void
    >({
      query: (params) => ({
        url: "/emergencies",
        method: "GET",
        params: params ?? {
          page: 1,
          limit: 10,
        },
      }),

      transformResponse: (
        response: PaginatedEmergencyApiResponse
      ): EmergencyListResult => ({
        emergencies: response.data,
        pagination: response.pagination,
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.emergencies.map((emergency) => ({
                type: "Emergencies" as const,
                id: emergency._id,
              })),
              {
                type: "Emergencies" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "Emergencies" as const,
                id: "LIST",
              },
            ],
    }),

    // GET: Single emergency
    getEmergencyById: builder.query<Emergency, string>({
      query: (id) => ({
        url: `/emergencies/${id}`,
        method: "GET",
      }),

      transformResponse: (
        response: EmergencyApiResponse<Emergency>
      ) => response.data,

      providesTags: (_result, _error, id) => [
        {
          type: "Emergencies",
          id,
        },
      ],
    }),

    // GET: Prioritized emergency triage queue
    getTriageQueue: builder.query<TriageEmergency[], void>({
      query: () => ({
        url: "/emergencies/triage",
        method: "GET",
      }),

      transformResponse: (
        response: TriageApiResponse
      ) => response.data,

      providesTags: [
        {
          type: "Emergencies",
          id: "TRIAGE",
        },
      ],
    }),

    // POST: Create emergency
    createEmergency: builder.mutation<
      Emergency,
      CreateEmergencyRequest
    >({
      query: (body) => ({
        url: "/emergencies",
        method: "POST",
        body,
      }),

      transformResponse: (
        response: EmergencyApiResponse<Emergency>
      ) => response.data,

      invalidatesTags: [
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

    // PATCH: Update emergency
    updateEmergency: builder.mutation<
      Emergency,
      {
        id: string;
        body: UpdateEmergencyRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/emergencies/${id}`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: EmergencyApiResponse<Emergency>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "Emergencies",
          id: arg.id,
        },
        {
          type: "Emergencies",
          id: "LIST",
        },
        {
          type: "Emergencies",
          id: "TRIAGE",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),

    // PATCH: Confirm physical cargo transfer
    confirmPhysicalTransfer: builder.mutation<
      PhysicalTransferResult,
      {
        id: string;
        body: ConfirmPhysicalTransferRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/emergencies/${id}/confirm-transfer`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: EmergencyApiResponse<PhysicalTransferResult>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "Emergencies",
          id: arg.id,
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
        {
          type: "RescuePlans",
          id: "LIST",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetEmergenciesQuery,
  useGetEmergencyByIdQuery,
  useGetTriageQueueQuery,
  useCreateEmergencyMutation,
  useUpdateEmergencyMutation,
  useConfirmPhysicalTransferMutation,
} = emergencyApi;

<!-- Original message ID: b84b3a51-2e3c-41ae-9342-32e882cfb748 -->

### 49. ChatGPT response — 2026-12-21 17:00:31 BDT

তোমার `emergencyApi.ts` একদম ঠিক আছে। **এখানে কোনো পরিবর্তন করতে হবে না।**

বিশেষ করে এই endpoint ইতিমধ্যে Triage Score ও Rank নিয়ে আসছে:

```ts
getTriageQueue: builder.query<TriageEmergency[], void>({
  query: () => ({
    url: "/emergencies/triage",
    method: "GET",
  }),

  transformResponse: (response: TriageApiResponse) =>
    response.data,
}),
```

এখন শুধু `EmergencyPage.tsx`-এ Triage Score ও Rank দেখাব।

## Step 1: Triage data mapping

`EmergencyPage.tsx`-এ এই লাইনটি খুঁজে বের করো:

```tsx
const activeCount = triageQueue.length;
```

এর ঠিক নিচে যোগ করো:

```tsx
// Map triage data by emergency ID
const triageById = new Map(
  triageQueue.map((emergency) => [
    emergency._id,
    emergency,
  ] as const)
);
```

## Step 2: Table row-তে Triage data নাও

এই অংশটি খুঁজে বের করো:

```tsx
{emergencies.map((emergency) => {
  const shipment =
    typeof emergency.shipmentId === "string"
      ? null
      : emergency.shipmentId;
```

`const shipment`-এর আগে যোগ করো:

```tsx
const triageInfo = triageById.get(emergency._id);
```

## Step 3: Table header

Emergency table-এর `<thead>`-এ Severity-এর পরে এই column যোগ করো:

```tsx
<th className="px-5 py-4">Triage Priority</th>
```

## Step 4: Table body

Severity-এর `<td>`-এর পর এই নতুন `<td>` যোগ করো:

```tsx
{/* Triage Priority */}
<td className="px-5 py-4">
  {isTriageLoading ? (
    <span className="text-xs text-slate-400">
      Loading...
    </span>
  ) : triageInfo ? (
    <div className="space-y-1.5">
      <span className="inline-flex rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700">
        Rank #{triageInfo.triageRank}
      </span>

      <p className="text-xs font-semibold text-slate-600">
        Score: {triageInfo.triageScore}
      </p>
    </div>
  ) : (
    <span className="text-xs text-slate-400">
      Not in active queue
    </span>
  )}
</td>
```

এতে Emergency table-এ এমন তথ্য দেখা যাবে:

| Emergency | Triage Rank | Score |
|---|---:|---:|
| Emergency A | #1 | 105 |
| Emergency B | #2 | 85 |
| Emergency C | #3 | 65 |

উপরের সংখ্যাগুলো শুধু উদাহরণ; বাস্তবে Backend থেকে পাওয়া score ও rank দেখাবে।

**এখন শুধু এই পরিবর্তনগুলো করে `npm run build` চালাও (`apps/web` থেকে)।** কোনো error এলে পাঠাও।

<!-- Original message ID: 6d923796-70de-4f88-a9f5-8e44ebf9d211 -->

### 50. User prompt / input — 2026-12-21 17:00:57 BDT

full codes daow thik kore

<!-- Original message ID: f6ef1cf9-ba34-4430-857d-fb2305e3bfd2 -->

### 51. ChatGPT response — 2026-12-21 17:01:04 BDT

অবশ্যই। এবার সম্পূর্ণ `EmergencyPage.tsx` দিচ্ছি। তোমার আগের design, search, filters, pagination, Refresh button, modal এবং details drawer সব ঠিক থাকবে।

নতুন করে যুক্ত হচ্ছে:

- Triage Rank
- Triage Score
- Active queue থেকে Priority information
- Triage loading state
- Table-এ নতুন **Triage Priority** column

**ফাইল:** `apps/web/src/pages/EmergencyPage.tsx`

আগের সম্পূর্ণ code replace করে নিচের code বসাও।

<CodeBlock language="tsx" editable>
import { useEffect, useMemo, useState, type FormEvent } from "react";

import {
  ShieldAlert,
  Plus,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Truck,
  Package,
  Clock,
  AlertCircle,
  LoaderCircle,
  Eye,
  XCircle,
  Activity,
  ClipboardList,
  Award,
} from "lucide-react";

import type {
  Emergency,
  EmergencySeverity,
  EmergencyStatus,
} from "../redux/types/emergency.types";

import {
  useGetEmergenciesQuery,
  useGetTriageQueueQuery,
} from "../redux/api/emergencyApi";

import {
  emergencyReasonLabels,
  emergencySeverityLabels,
  emergencySeverityStyles,
  emergencyStatusLabels,
  emergencyStatusStyles,
  formatEmergencyDate,
  getEmergencyAge,
  getEmergencyApiErrorMessage,
  getEmergencyShipmentId,
} from "../utils/emergency.utils";

import EmergencyDetailsDrawer from "../components/emergencies/EmergencyDetailsDrawer";
import CreateEmergencyModal from "../components/emergencies/CreateEmergencyModal";

const PAGE_SIZE = 10;

const severityOptions: EmergencySeverity[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
];

const statusOptions: EmergencyStatus[] = [
  "REPORTED",
  "INVESTIGATING",
  "ACTION_REQUIRED",
  "RESOLVED",
  "CANCELLED",
];

// =========================================
// TRIAGE SCORE STYLES
// =========================================

function getTriageRankStyles(rank: number): string {
  if (rank === 1) {
    return "bg-red-50 text-red-700 ring-red-200";
  }

  if (rank <= 3) {
    return "bg-amber-50 text-amber-700 ring-amber-200";
  }

  return "bg-blue-50 text-blue-700 ring-blue-200";
}

// =========================================
// MAIN PAGE
// =========================================

const EmergencyPage = () => {
  // =========================================
  // STATE
  // =========================================

  const [currentPage, setCurrentPage] = useState(1);

  // Search
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  // Filters
  const [statusFilter, setStatusFilter] = useState<
    EmergencyStatus | "ALL"
  >("ALL");

  const [severityFilter, setSeverityFilter] = useState<
    EmergencySeverity | "ALL"
  >("ALL");

  // Modal and drawer
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const [selectedEmergencyId, setSelectedEmergencyId] =
    useState<string | null>(null);

  // =========================================
  // EMERGENCY LIST QUERY
  // =========================================

  const queryParams = useMemo(
    () => ({
      page: currentPage,
      limit: PAGE_SIZE,

      ...(appliedSearch
        ? { search: appliedSearch }
        : {}),

      ...(statusFilter !== "ALL"
        ? { status: statusFilter }
        : {}),

      ...(severityFilter !== "ALL"
        ? { severity: severityFilter }
        : {}),
    }),
    [
      currentPage,
      appliedSearch,
      statusFilter,
      severityFilter,
    ]
  );

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetEmergenciesQuery(queryParams);

  // =========================================
  // TRIAGE QUEUE QUERY
  // =========================================

  const {
    data: triageQueue = [],
    isLoading: isTriageLoading,
    isFetching: isTriageFetching,
    refetch: refetchTriage,
  } = useGetTriageQueueQuery(undefined, {
    pollingInterval: 30000,
    refetchOnReconnect: true,
  });

  // =========================================
  // RESPONSE DATA
  // =========================================

  const emergencies = data?.emergencies ?? [];
  const pagination = data?.pagination;

  const totalEmergencies = pagination?.total ?? 0;
  const totalPages = pagination?.totalPages ?? 0;

  const startItem =
    totalEmergencies === 0
      ? 0
      : (currentPage - 1) * PAGE_SIZE + 1;

  const endItem = Math.min(
    currentPage * PAGE_SIZE,
    totalEmergencies
  );

  // =========================================
  // TRIAGE DATA MAPPING
  // =========================================

  const triageById = useMemo(
    () =>
      new Map(
        triageQueue.map((emergency) => [
          emergency._id,
          emergency,
        ] as const)
      ),
    [triageQueue]
  );

  // =========================================
  // DASHBOARD METRICS
  // =========================================

  const activeCount = triageQueue.length;

  const criticalCount = useMemo(
    () =>
      triageQueue.filter(
        (emergency) => emergency.severity === "CRITICAL"
      ).length,
    [triageQueue]
  );

  const actionRequiredCount = useMemo(
    () =>
      triageQueue.filter(
        (emergency) => emergency.status === "ACTION_REQUIRED"
      ).length,
    [triageQueue]
  );

  const highestPriorityEmergency = useMemo(
    () =>
      [...triageQueue].sort(
        (a, b) => a.triageRank - b.triageRank
      )[0],
    [triageQueue]
  );

  // =========================================
  // KEEP PAGE VALID
  // =========================================

  useEffect(() => {
    if (
      !isLoading &&
      currentPage > Math.max(totalPages, 1)
    ) {
      setCurrentPage(Math.max(totalPages, 1));
    }
  }, [currentPage, isLoading, totalPages]);

  // =========================================
  // SEARCH
  // =========================================

  const handleSearch = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setAppliedSearch(searchInput.trim());
    setCurrentPage(1);
  };

  // =========================================
  // FILTER HANDLERS
  // =========================================

  const handleStatusChange = (value: string) => {
    setStatusFilter(value as EmergencyStatus | "ALL");
    setCurrentPage(1);
  };

  const handleSeverityChange = (value: string) => {
    setSeverityFilter(value as EmergencySeverity | "ALL");
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setAppliedSearch("");
    setStatusFilter("ALL");
    setSeverityFilter("ALL");
    setCurrentPage(1);
  };

  // =========================================
  // REFRESH
  // =========================================

  const handleRefresh = () => {
    refetch();
    refetchTriage();
  };

  const isRefreshing = isFetching || isTriageFetching;

  // =========================================
  // PAGINATION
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

  const getPageNumbers = () => {
    if (totalPages <= 5) {
      return Array.from(
        { length: totalPages },
        (_, index) => index + 1
      );
    }

    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, start + 4);

    if (end - start < 4) {
      start = Math.max(1, end - 4);
    }

    return Array.from(
      { length: end - start + 1 },
      (_, index) => start + index
    );
  };

  // =========================================
  // DETAILS
  // =========================================

  const handleOpenDetails = (emergency: Emergency) => {
    setSelectedEmergencyId(emergency._id);
  };

  const handleCloseDetails = () => {
    setSelectedEmergencyId(null);
  };

  // =========================================
  // FILTER STATUS
  // =========================================

  const hasActiveFilters =
    Boolean(appliedSearch) ||
    statusFilter !== "ALL" ||
    severityFilter !== "ALL";

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="space-y-6">
      {/* ===================================== */}
      {/* PAGE HEADER */}
      {/* ===================================== */}

      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-red-700">
            <ShieldAlert size={17} />
            Incident operations
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Emergency Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor shipment disruptions, assess incidents and coordinate recovery.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={isRefreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
          >
            <Plus size={17} />
            Report emergency
          </button>
        </div>
      </section>

      {/* ===================================== */}
      {/* SUMMARY CARDS */}
      {/* ===================================== */}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Total emergencies */}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total emergencies
            </p>

            <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700">
              <ClipboardList size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isLoading ? "—" : totalEmergencies}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Matching current filters
          </p>
        </div>

        {/* Active emergencies */}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Active incidents
            </p>

            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
              <Activity size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isTriageLoading ? "—" : activeCount}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Excludes resolved and cancelled
          </p>
        </div>

        {/* Critical emergencies */}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Critical incidents
            </p>

            <div className="rounded-xl bg-red-50 p-2.5 text-red-700">
              <AlertCircle size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isTriageLoading ? "—" : criticalCount}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            In active triage queue
          </p>
        </div>

        {/* Action required */}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Action required
            </p>

            <div className="rounded-xl bg-amber-50 p-2.5 text-amber-700">
              <ShieldAlert size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isTriageLoading ? "—" : actionRequiredCount}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Awaiting operational action
          </p>
        </div>
      </section>

      {/* ===================================== */}
      {/* HIGHEST PRIORITY EMERGENCY */}
      {/* ===================================== */}

      {!isTriageLoading && highestPriorityEmergency && (
        <section className="rounded-2xl border border-red-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-red-50 p-3 text-red-600">
                <Award size={22} />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold text-slate-900">
                    Highest Priority Emergency
                  </h2>

                  <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700">
                    Rank #1
                  </span>
                </div>

                <p className="mt-1 text-sm text-slate-600">
                  {emergencyReasonLabels[highestPriorityEmergency.reason]}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Emergency ID: {highestPriorityEmergency._id}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div>
                <p className="text-xs text-slate-500">
                  Triage Score
                </p>

                <p className="mt-1 text-xl font-bold text-red-600">
                  {highestPriorityEmergency.triageScore}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Severity
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {emergencySeverityLabels[highestPriorityEmergency.severity]}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedEmergencyId(highestPriorityEmergency._id)
                }
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700"
              >
                <Eye size={15} />
                View emergency
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ===================================== */}
      {/* FILTERS */}
      {/* ===================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4">
          <h2 className="font-semibold text-slate-900">
            Emergency directory
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Search incidents and filter by operational status and severity.
          </p>
        </div>

        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          {/* Search */}

          <form
            onSubmit={handleSearch}
            className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row"
          >
            <div className="relative min-w-0 flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={searchInput}
                onChange={(event) =>
                  setSearchInput(event.target.value)
                }
                placeholder="Emergency ID, shipment, truck or description..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              />
            </div>

            <button
              type="submit"
              disabled={isFetching}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Search size={16} />
              Search
            </button>
          </form>

          {/* Status filter */}

          <select
            value={statusFilter}
            onChange={(event) =>
              handleStatusChange(event.target.value)
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
          >
            <option value="ALL">All statuses</option>

            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {emergencyStatusLabels[status]}
              </option>
            ))}
          </select>

          {/* Severity filter */}

          <select
            value={severityFilter}
            onChange={(event) =>
              handleSeverityChange(event.target.value)
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
          >
            <option value="ALL">All severities</option>

            {severityOptions.map((severity) => (
              <option key={severity} value={severity}>
                {emergencySeverityLabels[severity]}
              </option>
            ))}
          </select>

          {/* Reset */}

          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <XCircle size={16} />
            Reset
          </button>
        </div>

        {/* Active filter indicators */}

        {hasActiveFilters && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Active filters:</span>

            {appliedSearch && (
              <span className="rounded-full bg-cyan-50 px-3 py-1 font-medium text-cyan-700">
                Search: {appliedSearch}
              </span>
            )}

            {statusFilter !== "ALL" && (
              <span className="rounded-full bg-blue-50 px-3 py-1 font-medium text-blue-700">
                Status: {emergencyStatusLabels[statusFilter]}
              </span>
            )}

            {severityFilter !== "ALL" && (
              <span className="rounded-full bg-red-50 px-3 py-1 font-medium text-red-700">
                Severity: {emergencySeverityLabels[severityFilter]}
              </span>
            )}
          </div>
        )}
      </section>

      {/* ===================================== */}
      {/* EMERGENCY TABLE */}
      {/* ===================================== */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-slate-900">
              Reported emergencies
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Showing up to {PAGE_SIZE} emergencies per page
            </p>
          </div>

          {isFetching && !isLoading && (
            <span className="inline-flex items-center gap-2 text-xs font-medium text-cyan-700">
              <LoaderCircle
                size={14}
                className="animate-spin"
              />
              Updating records...
            </span>
          )}
        </div>

        {/* Loading */}

        {isLoading && (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <LoaderCircle
              size={32}
              className="animate-spin text-cyan-600"
            />

            <p className="text-sm text-slate-500">
              Loading emergency records...
            </p>
          </div>
        )}

        {/* Error */}

        {isError && !isLoading && (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <AlertCircle
              size={36}
              className="text-red-500"
            />

            <h3 className="mt-3 font-semibold text-slate-900">
              Failed to load emergencies
            </h3>

            <p className="mt-2 max-w-md text-sm text-slate-500">
              {getEmergencyApiErrorMessage(error)}
            </p>

            <button
              type="button"
              onClick={handleRefresh}
              className="mt-4 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty state */}

        {!isLoading &&
          !isError &&
          emergencies.length === 0 && (
            <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
              <div className="rounded-2xl bg-slate-100 p-4 text-slate-400">
                <ShieldAlert size={32} />
              </div>

              <h3 className="mt-4 font-semibold text-slate-900">
                No emergencies found
              </h3>

              <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">
                {hasActiveFilters
                  ? "No emergency records match your search or selected filters. Try changing the filters."
                  : "No emergency reports are available. New incidents will appear here when reported."}
              </p>

              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-4 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Clear filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(true)}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-700"
                >
                  <Plus size={16} />
                  Report emergency
                </button>
              )}
            </div>
          )}

        {/* Data table */}

        {!isLoading && !isError && emergencies.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1200px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-4">
                      Emergency
                    </th>

                    <th className="px-5 py-4">
                      Shipment
                    </th>

                    <th className="px-5 py-4">
                      Severity
                    </th>

                    <th className="px-5 py-4">
                      Triage Priority
                    </th>

                    <th className="px-5 py-4">
                      Status
                    </th>

                    <th className="px-5 py-4">
                      Affected cargo
                    </th>

                    <th className="px-5 py-4">
                      Reported
                    </th>

                    <th className="px-5 py-4 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {emergencies.map((emergency) => {
                    const shipment =
                      typeof emergency.shipmentId === "string"
                        ? null
                        : emergency.shipmentId;

                    const triageInfo = triageById.get(
                      emergency._id
                    );

                    const totalAffectedPallets =
                      emergency.affectedTrucks.reduce(
                        (total, truck) =>
                          total + truck.palletCount,
                        0
                      );

                    return (
                      <tr
                        key={emergency._id}
                        className="transition hover:bg-slate-50/80"
                      >
                        {/* Emergency */}

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                              <ShieldAlert size={19} />
                            </div>

                            <div className="max-w-52">
                              <p className="text-sm font-semibold text-slate-900">
                                {emergencyReasonLabels[emergency.reason]}
                              </p>

                              <p className="mt-1 truncate text-xs text-slate-400">
                                ID: {emergency._id.slice(-8)}
                              </p>

                              <p className="mt-1 max-w-48 truncate text-xs text-slate-500">
                                {emergency.description}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Shipment */}

                        <td className="px-5 py-4">
                          {shipment ? (
                            <>
                              <p className="text-sm font-semibold text-slate-900">
                                {shipment.shipmentNumber}
                              </p>

                              <p className="mt-1 text-xs text-slate-500">
                                {shipment.customerName}
                              </p>

                              <p className="mt-1 text-[11px] text-slate-400">
                                {shipment.priority} priority
                              </p>
                            </>
                          ) : (
                            <p className="font-mono text-xs text-slate-500">
                              {getEmergencyShipmentId(
                                emergency.shipmentId
                              )}
                            </p>
                          )}
                        </td>

                        {/* Severity */}

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                              emergencySeverityStyles[
                                emergency.severity
                              ]
                            }`}
                          >
                            {emergencySeverityLabels[
                              emergency.severity
                            ]}
                          </span>
                        </td>

                        {/* Triage Priority */}

                        <td className="px-5 py-4">
                          {isTriageLoading ? (
                            <div className="flex items-center gap-2 text-xs text-slate-400">
                              <LoaderCircle
                                size={13}
                                className="animate-spin"
                              />
                              Loading...
                            </div>
                          ) : triageInfo ? (
                            <div className="space-y-1.5">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${getTriageRankStyles(
                                  triageInfo.triageRank
                                )}`}
                              >
                                Rank #{triageInfo.triageRank}
                              </span>

                              <p className="text-xs font-semibold tabular-nums text-slate-700">
                                Score: {triageInfo.triageScore}
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">
                              Not in active queue
                            </span>
                          )}
                        </td>

                        {/* Status */}

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                              emergencyStatusStyles[
                                emergency.status
                              ]
                            }`}
                          >
                            {emergencyStatusLabels[
                              emergency.status
                            ]}
                          </span>
                        </td>

                        {/* Affected cargo */}

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                            <Truck
                              size={15}
                              className="text-slate-400"
                            />

                            {emergency.affectedTrucks.length}
                            {" trucks"}
                          </div>

                          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                            <Package size={13} />
                            {totalAffectedPallets} pallets
                          </p>
                        </td>

                        {/* Reported */}

                        <td className="px-5 py-4">
                          <p className="text-xs font-semibold text-slate-800">
                            {formatEmergencyDate(
                              emergency.createdAt
                            )}
                          </p>

                          <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
                            <Clock size={12} />
                            {getEmergencyAge(
                              emergency.createdAt
                            )}
                          </p>

                          <p className="mt-1 text-[11px] text-slate-400">
                            By {emergency.reportedBy}
                          </p>
                        </td>

                        {/* Actions */}

                        <td className="px-5 py-4">
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenDetails(emergency)
                              }
                              title="View emergency details"
                              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-700"
                            >
                              <Eye size={15} />
                              Details
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* ================================= */}
            {/* PAGINATION */}
            {/* ================================= */}

            <div className="flex flex-col justify-between gap-4 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-sm text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-800">
                  {startItem}–{endItem}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-800">
                  {totalEmergencies}
                </span>{" "}
                emergencies
              </p>

              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  title="First page"
                  disabled={currentPage === 1 || isFetching}
                  onClick={() => handlePageChange(1)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronsLeft size={16} />
                </button>

                <button
                  type="button"
                  title="Previous page"
                  disabled={currentPage === 1 || isFetching}
                  onClick={() =>
                    handlePageChange(currentPage - 1)
                  }
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                </button>

                {getPageNumbers().map((page) => (
                  <button
                    key={page}
                    type="button"
                    disabled={isFetching}
                    onClick={() => handlePageChange(page)}
                    aria-current={
                      currentPage === page ? "page" : undefined
                    }
                    className={`min-w-9 rounded-lg px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      currentPage === page
                        ? "bg-cyan-700 text-white shadow-sm"
                        : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  title="Next page"
                  disabled={
                    currentPage >= totalPages || isFetching
                  }
                  onClick={() =>
                    handlePageChange(currentPage + 1)
                  }
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={16} />
                </button>

                <button
                  type="button"
                  title="Last page"
                  disabled={
                    currentPage >= totalPages || isFetching
                  }
                  onClick={() =>
                    handlePageChange(totalPages)
                  }
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronsRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* ===================================== */}
      {/* CREATE EMERGENCY MODAL */}
      {/* ===================================== */}

      {isCreateModalOpen && (
        <CreateEmergencyModal
          onClose={() => setIsCreateModalOpen(false)}
        />
      )}

      {/* ===================================== */}
      {/* EMERGENCY DETAILS DRAWER */}
      {/* ===================================== */}

      {selectedEmergencyId && (
        <EmergencyDetailsDrawer
          emergencyId={selectedEmergencyId}
          onClose={handleCloseDetails}
        />
      )}
    </div>
  );
};

export default EmergencyPage;
</CodeBlock>

### পরিবর্তনগুলো কীভাবে কাজ করবে

| UI | Data source |
|---|---|
| Emergency list | `GET /emergencies` |
| Triage Rank | `GET /emergencies/triage` |
| Triage Score | `GET /emergencies/triage` |
| Active incidents | Triage queue |
| Critical incidents | Triage queue |
| Action required | Triage queue |

একটি বিষয় খেয়াল রেখো: যেসব Emergency আর active triage queue-তে নেই, তাদের **Not in active queue** দেখাবে। তাদের Score বা Rank অনুমান করে দেখানো হবে না।

এছাড়া সর্বোচ্চ priority emergency আলাদা section-এ দেখাবে এবং প্রতি ৩০ সেকেন্ডে Triage Queue refresh হবে।

**এখন `apps/web` থেকে `npm run build` চালাও।** কোনো TypeScript error হলে সম্পূর্ণ error message পাঠাবে।

<!-- Original message ID: f28d9b66-3578-4d4e-a31b-15d3f42200c1 -->

### 52. User prompt / input — 2026-12-21 17:04:06 BDT

import { useMemo, useState } from "react";

import {
  AlertCircle,
  ArrowDownUp,
  CalendarDays,
  ChevronRight,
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

import ShipmentFormModal from "../components/shipments/ShipmentFormModal";


import {
  formatDate,
  getApiErrorMessage,
  priorityStyles,
  shipmentStatusStyles,
} from "../utils/shipment.utils";

import type {
  Shipment,
  ShipmentPriority,
  ShipmentStatus,
} from "../redux/types/shipment.types";
import ShipmentDetailsDrawer from "../components/shipments/ShipmentDetailsDrawer";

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

function StatusBadge({ status }: { status: ShipmentStatus }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1.5 text-[10px] font-bold ring-1 ring-inset ${shipmentStatusStyles[status]}`}
    >
      {status.replace("_", " ")}
    </span>
  );
}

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

          <ArrowDownUp size={13} className="shrink-0 text-slate-300" />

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
              className="h-full rounded-full bg-cyan-500"
              style={{ width: `${allocationPercentage}%` }}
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
          <CalendarDays size={13} className="text-slate-400" />

          {formatDate(shipment.createdAt)}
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

export default function ShipmentPage() {
  const {
    data: shipments = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetShipmentsQuery();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  const [priorityFilter, setPriorityFilter] =
    useState<PriorityFilter>("ALL");

  const [createModalOpen, setCreateModalOpen] = useState(false);

  const [selectedShipmentId, setSelectedShipmentId] =
    useState<string | null>(null);

  // Calculate metrics from real API data.
  const metrics = useMemo(() => {
    return {
      total: shipments.length,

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
  }, [shipments]);

  // Client-side filtering of the loaded API data.
  const filteredShipments = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return shipments.filter((shipment) => {
      const matchesSearch =
        !normalizedSearch ||
        shipment.shipmentNumber.toLowerCase().includes(normalizedSearch) ||
        shipment.customerName.toLowerCase().includes(normalizedSearch) ||
        shipment.cargoType.toLowerCase().includes(normalizedSearch) ||
        shipment.originHubId.toLowerCase().includes(normalizedSearch) ||
        shipment.destinationHubId.toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "ALL" ||
        shipment.status === statusFilter;

      const matchesPriority =
        priorityFilter === "ALL" ||
        shipment.priority === priorityFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority
      );
    });
  }, [shipments, search, statusFilter, priorityFilter]);

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setPriorityFilter("ALL");
  };

  return (
    <div className="mx-auto max-w-[1500px] space-y-7">
      {/* Page heading */}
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
            onClick={() => void refetch()}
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

      {/* Metric cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total shipments"
          value={metrics.total}
          icon={Package}
          color="bg-blue-50 text-blue-700"
          description="Shipments returned by backend"
        />

        <MetricCard
          title="Pending bookings"
          value={metrics.pending}
          icon={CalendarDays}
          color="bg-amber-50 text-amber-700"
          description="Awaiting truck allocation"
        />

        <MetricCard
          title="Active shipments"
          value={metrics.active}
          icon={Truck}
          color="bg-cyan-50 text-cyan-700"
          description="Booked and in-transit"
        />

        <MetricCard
          title="Disrupted shipments"
          value={metrics.disrupted}
          icon={AlertCircle}
          color="bg-red-50 text-red-700"
          description="Require emergency workflow"
        />
      </section>

      {/* Main shipment table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Table heading */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              All shipments
            </h2>

            <p className="mt-1 text-[11px] text-slate-400">
              Showing {filteredShipments.length} of {shipments.length} loaded records
            </p>
          </div>

          <div className="relative w-full sm:max-w-[290px]">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search shipments, customers..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-xs outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-500/10"
            />
          </div>
        </div>

        {/* Status tabs */}
        <div className="custom-scrollbar flex items-center gap-1 overflow-x-auto border-b border-slate-100 px-4 py-3 sm:px-6">
          {statusFilters.map((status) => {
            const active = statusFilter === status;

            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-[10px] font-bold transition ${
                  active
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {status === "ALL"
                  ? "All shipments"
                  : status.replace("_", " ")}
              </button>
            );
          })}
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Filter size={15} />
            Advanced filters
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) =>
                setPriorityFilter(e.target.value as PriorityFilter)
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[11px] font-semibold text-slate-600 outline-none focus:border-cyan-500"
            >
              <option value="ALL">All priorities</option>
              <option value="LOW">Low priority</option>
              <option value="NORMAL">Normal priority</option>
              <option value="HIGH">High priority</option>
              <option value="CRITICAL">Critical priority</option>
            </select>

            {(search || statusFilter !== "ALL" ||
              priorityFilter !== "ALL") && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2.5 text-[11px] font-semibold text-red-600 transition hover:bg-red-50"
              >
                <X size={13} />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Loading */}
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

        {/* API error */}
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
              onClick={() => void refetch()}
              className="mt-5 rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white hover:bg-slate-700"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty and filtered states */}
        {!isLoading && !isError && filteredShipments.length === 0 && (
          <div className="flex min-h-64 flex-col items-center justify-center p-6 text-center">
            <div className="rounded-2xl bg-slate-100 p-4 text-slate-400">
              <Package size={27} />
            </div>

            <h3 className="mt-4 text-sm font-bold text-slate-900">
              {shipments.length === 0
                ? "No shipments found"
                : "No matching shipments"}
            </h3>

            <p className="mt-2 max-w-sm text-xs leading-5 text-slate-500">
              {shipments.length === 0
                ? "Create your first shipment to start managing cold-chain cargo."
                : "Try another search term or change your filters."}
            </p>

            {shipments.length === 0 ? (
              <button
                type="button"
                onClick={() => setCreateModalOpen(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-cyan-700 px-5 py-3 text-xs font-bold text-white"
              >
                <CirclePlus size={15} />
                Create shipment
              </button>
            ) : (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-xl border border-slate-200 px-5 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* Desktop table */}
        {!isLoading && !isError && filteredShipments.length > 0 && (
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
                  {filteredShipments.map((shipment) => (
                    <ShipmentTableRow
                      key={shipment._id}
                      shipment={shipment}
                      onSelect={setSelectedShipmentId}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-[10px] text-slate-400">
                Showing {filteredShipments.length} shipment records
              </p>

              {isFetching && (
                <span className="inline-flex items-center gap-2 text-[10px] font-semibold text-cyan-700">
                  <LoaderCircle size={13} className="animate-spin" />
                  Updating data...
                </span>
              )}
            </div>
          </>
        )}
      </section>

      {/* Modals */}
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

shipment page kono pagination add kora nai...ei page o pagination add kora uchit

<!-- Original message ID: 26fb9ccb-cc65-440b-8342-c45587927b0e -->

### 53. ChatGPT response — 2026-12-21 17:04:11 BDT

হ্যাঁ, অবশ্যই। **Shipment Management Page-এও pagination থাকা উচিত।**

এখন তোমার code-এ `useGetShipmentsQuery()` দিয়ে সব shipment load হচ্ছে, তারপর frontend-এ search ও filter করা হচ্ছে। এতে data বেশি হলে performance সমস্যা হতে পারে।

আমরা আগের Truck ও Temperature page-এর মতো করব:

- প্রতি পেজে সর্বোচ্চ ১০টি shipment।
- First, Previous, numbered pages, Next, Last।
- Server-side pagination।
- Search, status ও priority filter pagination-এর সঙ্গে কাজ করবে।
- Filter পরিবর্তন করলে page 1-এ ফিরে যাবে।
- Refresh button ও existing design থাকবে।
- Statistics সম্ভব হলে backend-এর total data অনুযায়ী দেখাব, শুধু current page অনুযায়ী নয়।

**প্রথমে `apps/web/src/redux/api/shipmentApi.ts`-এর সম্পূর্ণ code পাঠাও।**

Backend pagination আগে থেকেই আছে কি না যাচাই করে তারপর প্রয়োজনীয় files-এর complete code দেব।

<!-- Original message ID: c044527c-8d8d-424f-ad81-92cf9ed45132 -->

### 54. User prompt / input — 2026-12-21 17:04:44 BDT

import type {
  ApiResponse,
  CancelShipmentRequest,
  CompatibleTruck,
  CreateShipmentRequest,
  DeliverShipmentRequest,
  Shipment,
  ShipmentLifecycleResult,
} from "../types/shipment.types";
import { baseApi } from "./baseApi";

export const shipmentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET: All shipments
    getShipments: builder.query<Shipment[], void>({
      query: () => "/shipments",

      transformResponse: (
        response: ApiResponse<Shipment[]>
      ) => response.data,

      providesTags: (result) =>
        result
          ? [
              ...result.map((shipment) => ({
                type: "Shipments" as const,
                id: shipment._id,
              })),
              { type: "Shipments" as const, id: "LIST" },
            ]
          : [{ type: "Shipments" as const, id: "LIST" }],
    }),

    // GET: Single shipment
    getShipmentById: builder.query<Shipment, string>({
      query: (id) => `/shipments/${id}`,

      transformResponse: (
        response: ApiResponse<Shipment>
      ) => response.data,

      providesTags: (_result, _error, id) => [
        { type: "Shipments", id },
      ],
    }),

    // POST: Create shipment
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
        { type: "Shipments", id: "LIST" },
        "Dashboard",
      ],
    }),

    // GET: Compatible trucks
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

    // POST: Allocate shipment
    // Backend automatically distributes pallets across trucks.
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
        { type: "Shipments", id: arg.shipmentId },
        { type: "Shipments", id: "LIST" },
        "Trucks",
        "Dashboard",
      ],
    }),

    // PATCH: Cancel shipment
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
        { type: "Shipments", id: arg.shipmentId },
        { type: "Shipments", id: "LIST" },
        "Trucks",
        "Dashboard",
      ],
    }),

    // PATCH: Deliver shipment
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
        { type: "Shipments", id: arg.shipmentId },
        { type: "Shipments", id: "LIST" },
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

<!-- Original message ID: 81a919d4-fc65-43ba-80f9-63afed81e045 -->

### 55. ChatGPT response — 2026-12-21 17:04:47 BDT

তোমার `shipmentApi.ts` দেখে নিশ্চিত হলাম, বর্তমানে Shipment API **server-side pagination ব্যবহার করছে না।**

এখনকার implementation:

```ts
getShipments: builder.query<Shipment[], void>({
  query: () => "/shipments",
  transformResponse: (response: ApiResponse<Shipment[]>) =>
    response.data,
}),
```

আমরা এটাকে server-side pagination-এ পরিবর্তন করব। এতে প্রতি request-এ সর্বোচ্চ ১০টি shipment আসবে। Search, Status ও Priority filter-ও backend থেকে কাজ করবে।

### পরবর্তী ধাপ

Backend-এর `shipment.controller.ts` এবং `shipment.service.ts` থেকে `getAllShipments` method দুটির code পাঠাও।

তারপর আমি একে একে সম্পূর্ণ code দেব:

1. Backend pagination ও filtering।
2. `shipment.types.ts` update।
3. `shipmentApi.ts` update।
4. সম্পূর্ণ `ShipmentPage.tsx` update।

তোমার বর্তমান white design, metric cards, shipment details drawer ও অন্যান্য functionality ঠিক থাকবে।

<!-- Original message ID: 3d2ac902-2833-4cbd-a2dd-d6f307bba99b -->

### 56. User prompt / input — 2026-12-21 17:06:00 BDT

import { Request, Response, NextFunction } from "express";

import ShipmentService from "./shipment.service";
import ShipmentLifecycleService from "./shipment.lifecycle.service";

class ShipmentController {
  // POST /api/shipments
  createShipment = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const shipment = await ShipmentService.createShipment(req.body);

      res.status(201).json({
        success: true,
        message: "Shipment created successfully",
        data: shipment,
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/shipments
  getAllShipments = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const shipments = await ShipmentService.getAllShipments();

      res.status(200).json({
        success: true,
        message: "Shipments retrieved successfully",
        data: shipments,
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/shipments/:id
  getShipmentById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const shipment = await ShipmentService.getShipmentById(
        req.params.id as string
      );

      res.status(200).json({
        success: true,
        message: "Shipment retrieved successfully",
        data: shipment,
      });
    } catch (error) {
      next(error);
    }
  };

  // PATCH /api/shipments/:id/cancel
  cancelShipment = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await ShipmentLifecycleService.cancelShipment(
          req.params.id as string,
          req.body
        );

      res.status(200).json({
        success: true,
        message: result.message,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  // PATCH /api/shipments/:id/deliver
  deliverShipment = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await ShipmentLifecycleService.deliverShipment(
          req.params.id as string,
          req.body
        );

      res.status(200).json({
        success: true,
        message: result.message,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new ShipmentController();


import Shipment from "./shipment.model";
import {
  ShipmentPriority,
} from "./shipment.interface";

interface CreateShipmentInput {
  shipmentNumber: string;
  customerName: string;
  cargoType: string;
  palletCount: number;

  requiredTemperatureRange: {
    minCelsius: number;
    maxCelsius: number;
  };

  originHubId: string;
  destinationHubId: string;

  priority?: ShipmentPriority;
}

class ShipmentService {
  // Create Shipment
  async createShipment(payload: CreateShipmentInput) {
    const existingShipment = await Shipment.findOne({
      shipmentNumber: payload.shipmentNumber,
    });

    if (existingShipment) {
      throw new Error("Shipment number already exists");
    }

    const shipment = await Shipment.create({
      ...payload,
      allocatedPallets: 0,
      allocations: [],
    });

    return shipment;
  }

  // Get All Shipments
  async getAllShipments() {
    return Shipment.find().sort({ createdAt: -1 });
  }

  // Get Shipment By ID
  async getShipmentById(id: string) {
    const shipment = await Shipment.findById(id);

    if (!shipment) {
      throw new Error("Shipment not found");
    }

    return shipment;
  }
}

export default new ShipmentService();

<!-- Original message ID: eba1f3c6-2a99-4243-bef4-40de92ce4e40 -->

### 57. ChatGPT response — 2026-12-21 17:06:10 BDT

তোমার Backend code দেখে নিশ্চিত হলাম, Shipment API-তে এখনো pagination বা filtering নেই। তাই শুধু Frontend-এ pagination যোগ করলে হবে না—আগে Backend update করতে হবে।

আমরা এই order-এ কাজ করব:

1. `shipment.service.ts` — pagination, search ও filters।
2. `shipment.controller.ts` — query parameter validation ও paginated response।
3. `shipment.types.ts` — pagination এবং filter types।
4. `shipmentApi.ts` — RTK Query integration।
5. `ShipmentPage.tsx` — server-side pagination ও existing design বজায় রেখে UI update।

প্রতি পেজে ১০টি shipment থাকবে। Search, Status ও Priority filter-ও server-side হবে।

## Step 1: `shipment.service.ts`

প্রথমে এই ফাইলটি সম্পূর্ণ replace করো।

Path: `apps/api/src/modules/shipment/shipment.service.ts`

<CodeBlock language="typescript" editable>
import Shipment from "./shipment.model";
import { ShipmentPriority } from "./shipment.interface";

interface CreateShipmentInput {
  shipmentNumber: string;
  customerName: string;
  cargoType: string;
  palletCount: number;

  requiredTemperatureRange: {
    minCelsius: number;
    maxCelsius: number;
  };

  originHubId: string;
  destinationHubId: string;

  priority?: ShipmentPriority;
}

export interface IGetShipmentsQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  priority?: string;
}

class ShipmentService {
  // Create Shipment
  async createShipment(payload: CreateShipmentInput) {
    const existingShipment = await Shipment.findOne({
      shipmentNumber: payload.shipmentNumber,
    });

    if (existingShipment) {
      throw new Error("Shipment number already exists");
    }

    const shipment = await Shipment.create({
      ...payload,
      allocatedPallets: 0,
      allocations: [],
    });

    return shipment;
  }

  // Get All Shipments with Pagination and Filters
  async getAllShipments(query: IGetShipmentsQuery = {}) {
    // Pagination
    const page = Math.max(1, Number(query.page) || 1);

    const limit = Math.min(
      100,
      Math.max(1, Number(query.limit) || 10)
    );

    const skip = (page - 1) * limit;

    // MongoDB filter
    const filter: Record<string, any> = {};

    // Search filter
    if (query.search?.trim()) {
      const escapedSearch = query.search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const searchRegex = new RegExp(escapedSearch, "i");

      filter.$or = [
        { shipmentNumber: searchRegex },
        { customerName: searchRegex },
        { cargoType: searchRegex },
        { originHubId: searchRegex },
        { destinationHubId: searchRegex },
      ];
    }

    // Status filter
    if (query.status) {
      filter.status = query.status;
    }

    // Priority filter
    if (query.priority) {
      filter.priority = query.priority;
    }

    // Fetch data and total count simultaneously
    const [shipments, total] = await Promise.all([
      Shipment.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Shipment.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      shipments,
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

  // Get Shipment By ID
  async getShipmentById(id: string) {
    const shipment = await Shipment.findById(id);

    if (!shipment) {
      throw new Error("Shipment not found");
    }

    return shipment;
  }
}

export default new ShipmentService();
</CodeBlock>

### এই Service-এ কী যুক্ত হলো?

| Feature | Behavior |
|---|---|
| Pagination | Default 10 records |
| Maximum limit | 100 records |
| Search | Shipment number, customer, cargo, origin ও destination |
| Status filter | PENDING, BOOKED, IN_TRANSIT ইত্যাদি |
| Priority filter | LOW, NORMAL, HIGH, CRITICAL |
| Sorting | সর্বশেষ shipment আগে |
| Total count | Filter অনুযায়ী মোট matching records |

এখন API থেকে response-এর ভিতরে `shipments` ও `pagination` পাওয়া যাবে।

**ফাইলটি save করে `done` বলো।** এরপর `shipment.controller.ts` সম্পূর্ণ update করব।

<!-- Original message ID: d08b89ee-6bac-43a8-bc6b-fa5aef16b8d3 -->

### 58. User prompt / input — 2026-12-21 17:07:00 BDT

done

<!-- Original message ID: ad8c1a03-3583-461b-9e27-65601cbf389c -->

### 59. ChatGPT response — 2026-12-21 17:07:08 BDT

চমৎকার। এবার **Step 2: `shipment.controller.ts`** update করব।

এখানে pagination ও filter query parameters validate হবে। Invalid status, priority, page বা limit পাঠালে API `400 Bad Request` দেবে।

ফাইলটি সম্পূর্ণ replace করো:

`apps/api/src/modules/shipment/shipment.controller.ts`

<CodeBlock language="typescript" editable>
import { Request, Response, NextFunction } from "express";

import ShipmentService from "./shipment.service";
import type { IGetShipmentsQuery } from "./shipment.service";

import ShipmentLifecycleService from "./shipment.lifecycle.service";
import AppError from "../../utils/AppError";

// =========================================
// VALID VALUES
// =========================================

const allowedStatuses = [
  "PENDING",
  "BOOKED",
  "IN_TRANSIT",
  "DISRUPTED",
  "DELIVERED",
  "CANCELLED",
];

const allowedPriorities = [
  "LOW",
  "NORMAL",
  "HIGH",
  "CRITICAL",
];

// =========================================
// QUERY VALIDATION HELPERS
// =========================================

const getQueryString = (
  value: unknown,
  fieldName: string
): string | undefined => {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== "string") {
    throw new AppError(
      `${fieldName} must be a string`,
      400
    );
  }

  return value.trim();
};

const getPositiveInteger = (
  value: unknown,
  fieldName: string,
  defaultValue: number
): number => {
  if (value === undefined) {
    return defaultValue;
  }

  if (
    typeof value !== "string" ||
    !/^\d+$/.test(value)
  ) {
    throw new AppError(
      `${fieldName} must be a positive integer`,
      400
    );
  }

  const parsedValue = Number(value);

  if (
    !Number.isSafeInteger(parsedValue) ||
    parsedValue < 1
  ) {
    throw new AppError(
      `${fieldName} must be a positive integer`,
      400
    );
  }

  return parsedValue;
};

// =========================================
// SHIPMENT CONTROLLER
// =========================================

class ShipmentController {
  // POST /api/shipments
  createShipment = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const shipment =
        await ShipmentService.createShipment(req.body);

      res.status(201).json({
        success: true,
        message: "Shipment created successfully",
        data: shipment,
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/shipments
  // Supports pagination, search, status and priority filters
  getAllShipments = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const {
        page,
        limit,
        search,
        status,
        priority,
      } = req.query;

      // Pagination validation
      const parsedPage = getPositiveInteger(
        page,
        "Page",
        1
      );

      const parsedLimit = getPositiveInteger(
        limit,
        "Limit",
        10
      );

      if (parsedLimit > 100) {
        throw new AppError(
          "Limit cannot exceed 100",
          400
        );
      }

      // Search validation
      const parsedSearch = getQueryString(
        search,
        "Search"
      );

      // Status validation
      const parsedStatus = getQueryString(
        status,
        "Status"
      );

      if (
        parsedStatus &&
        !allowedStatuses.includes(parsedStatus)
      ) {
        throw new AppError(
          "Invalid shipment status",
          400
        );
      }

      // Priority validation
      const parsedPriority = getQueryString(
        priority,
        "Priority"
      );

      if (
        parsedPriority &&
        !allowedPriorities.includes(parsedPriority)
      ) {
        throw new AppError(
          "Invalid shipment priority",
          400
        );
      }

      // Build query
      const query: IGetShipmentsQuery = {
        page: parsedPage,
        limit: parsedLimit,
        search: parsedSearch,
        status: parsedStatus,
        priority: parsedPriority,
      };

      const result =
        await ShipmentService.getAllShipments(query);

      res.status(200).json({
        success: true,
        message: "Shipments retrieved successfully",
        data: result.shipments,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/shipments/:id
  getShipmentById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const shipment =
        await ShipmentService.getShipmentById(
          req.params.id as string
        );

      res.status(200).json({
        success: true,
        message: "Shipment retrieved successfully",
        data: shipment,
      });
    } catch (error) {
      next(error);
    }
  };

  // PATCH /api/shipments/:id/cancel
  cancelShipment = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await ShipmentLifecycleService.cancelShipment(
          req.params.id as string,
          req.body
        );

      res.status(200).json({
        success: true,
        message: result.message,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  // PATCH /api/shipments/:id/deliver
  deliverShipment = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await ShipmentLifecycleService.deliverShipment(
          req.params.id as string,
          req.body
        );

      res.status(200).json({
        success: true,
        message: result.message,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new ShipmentController();
</CodeBlock>

### এখন API যেভাবে কাজ করবে

**১. Pagination**

```http
GET /api/shipments?page=1&limit=10
```

**২. Search**

```http
GET /api/shipments?page=1&limit=10&search=customer
```

**৩. Status filter**

```http
GET /api/shipments?page=1&limit=10&status=IN_TRANSIT
```

**৪. Priority filter**

```http
GET /api/shipments?page=1&limit=10&priority=HIGH
```

**৫. Combined filters**

```http
GET /api/shipments?page=1&limit=10&status=IN_TRANSIT&priority=HIGH&search=customer
```

Expected response structure:

```json
{
  "success": true,
  "message": "Shipments retrieved successfully",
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

এখন ফাইলটি save করে `apps/api` থেকে `npm run build` চালাও।

কোনো TypeScript error এলে পাঠাবে। Build successful হলে `done` বলো। এরপর Frontend types update করব।

<!-- Original message ID: 3c54edc5-fd88-45b1-bc09-dd5906f4f129 -->

### 60. User prompt / input — 2026-12-21 17:10:16 BDT

done

<!-- Original message ID: dafa82e6-c8c5-4623-8d8e-9786a944259b -->

### 61. ChatGPT response — 2026-12-21 17:10:17 BDT

চমৎকার! Backend-এর Shipment pagination, search ও filtering সম্পন্ন।

এবার **Step 3: Frontend TypeScript Types Update**।

আমাদের API response এখন `data` এবং `pagination` আলাদাভাবে return করছে। তাই Frontend types সেই অনুযায়ী update করতে হবে।

তোমার `apps/web/src/redux/types/shipment.types.ts` ফাইলের সম্পূর্ণ code পাঠাও। 기존 types ঠিক রেখে pagination interfaces যোগ করব।

<!-- Original message ID: e53b430e-3dcb-4e25-bd6c-74c467f5d3ee -->

### 62. User prompt / input — 2026-12-21 17:11:31 BDT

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
