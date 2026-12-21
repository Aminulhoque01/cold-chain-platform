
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
