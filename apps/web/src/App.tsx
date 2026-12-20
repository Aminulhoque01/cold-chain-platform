
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router";

import {
  
  ClipboardList,
  Route as RouteIcon,
} from "lucide-react";

import AppLayout from "./components/layout/AppLayout";
import ModulePlaceholder from "./components/common/ModulePlaceholder";

import DashboardPage from "./pages/DashboardPage";
import ShipmentPage from "./pages/ShipmentPage";
import TruckPage from "./pages/trucksPage";
import EmergencyPage from "./pages/EmergencyPage";
 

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

          {/* Truck Management */}
          <Route
            path="trucks"
            element={<TruckPage />}
          />

          {/* Emergency Management */}
          <Route
            path="emergencies"
            element={<EmergencyPage />}
          />

          {/* Rescue Planner */}
          <Route
            path="rescue"
            element={
              <ModulePlaceholder
                title="Rescue Planner"
                description="Generate rescue recommendations, review plans, approve and execute rescue operations."
                icon={RouteIcon}
              />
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
