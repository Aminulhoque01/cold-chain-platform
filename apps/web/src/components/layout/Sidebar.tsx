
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
