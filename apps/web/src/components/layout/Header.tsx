
import {
  Menu,
  Search,
  Snowflake,
} from "lucide-react";

import { useLocation } from "react-router";

import type { ApiStatus } from "../../redux/types/api.types";

interface HeaderProps {
  onMenuClick: () => void;
  apiStatus: ApiStatus;
}

const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/shipments": "Shipment Management",
  "/trucks": "Truck Management",
  "/emergencies": "Emergency Center",
  "/rescue": "Rescue Planner",
  "/audit-logs": "Audit Logs",
};

const apiStatusConfig = {
  connected: {
    label: "API Connected",
    color: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },

  disconnected: {
    label: "API Offline",
    color: "border-red-200 bg-red-50 text-red-700",
    dot: "bg-red-500",
  },

  checking: {
    label: "Checking API",
    color: "border-amber-200 bg-amber-50 text-amber-700",
    dot: "bg-amber-500 animate-pulse",
  },
};

export default function Header({
  onMenuClick,
  apiStatus,
}: HeaderProps) {
  const { pathname } = useLocation();

  const title =
    pageTitles[pathname] ?? "Operations Workspace";

  const status = apiStatusConfig[apiStatus];

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">

      {/* Left section */}
      <div className="flex min-w-0 items-center gap-3">

        {/* Mobile menu */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open sidebar"
          className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 md:hidden"
        >
          <Menu size={20} />
        </button>

        {/* Page title */}
        <div className="min-w-0">
          <div className="hidden items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400 sm:flex">
            <span>Workspace</span>
            <span>/</span>

            <span className="text-cyan-700">
              {title}
            </span>
          </div>

          <h2 className="mt-0.5 truncate text-[17px] font-bold tracking-tight text-slate-900 sm:text-lg">
            {title}
          </h2>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-2 sm:gap-3">

        {/* Workspace label */}
        <div className="hidden h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 lg:flex">
          <Search
            size={15}
            className="text-slate-400"
          />

          <span className="text-xs text-slate-400">
            Operations workspace
          </span>
        </div>

        {/* Dynamic API status */}
        <div
          role="status"
          aria-live="polite"
          title={status.label}
          className={`flex h-10 items-center gap-2 rounded-xl border px-2.5 transition-colors sm:px-3 ${status.color}`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${status.dot}`}
          />

          <span className="text-[10px] font-bold sm:text-[11px]">
            <span className="sm:hidden">
              {apiStatus === "connected"
                ? "Online"
                : apiStatus === "disconnected"
                  ? "Offline"
                  : "Checking"}
            </span>

            <span className="hidden sm:inline">
              {status.label}
            </span>
          </span>
        </div>

        {/* Brand icon */}
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-800 to-slate-950 text-cyan-300 shadow-sm shadow-slate-900/10">
          <Snowflake size={20} />
        </div>
      </div>
    </header>
  );
}
