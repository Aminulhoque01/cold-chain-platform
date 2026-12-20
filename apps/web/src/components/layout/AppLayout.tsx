
import { useState } from "react";

import { Outlet } from "react-router";

import Sidebar from "./Sidebar";
import Header from "./Header";

import {
  useGetApiHealthQuery,
} from "../../redux/api/baseApi";

import type {
  ApiStatus,
} from "../../redux/types/api.types";

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const {
    isLoading,
    isError,
    isSuccess,
  } = useGetApiHealthQuery(undefined, {
    pollingInterval: 30000,
    refetchOnReconnect: true,
  });

  const apiStatus: ApiStatus = isLoading
    ? "checking"
    : isError
      ? "disconnected"
      : isSuccess
        ? "connected"
        : "checking";

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb]">

      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={closeSidebar}
        apiStatus={apiStatus}
      />

      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-[2px] md:hidden"
        />
      )}

      <div className="min-h-screen md:pl-[270px]">

        {/* Header */}
        <Header
          onMenuClick={() => setSidebarOpen(true)}
          apiStatus={apiStatus}
        />

        {/* Page content */}
        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="mx-auto flex max-w-[1600px] flex-col gap-1 border-t border-slate-200/70 px-6 py-5 text-[11px] text-slate-400 sm:flex-row sm:items-center sm:justify-between lg:px-8">

          <p>
            Rajtech Cold Chain Operations Platform
          </p>

          <p>
            Operations Workspace
          </p>
        </footer>
      </div>
    </div>
  );
}
