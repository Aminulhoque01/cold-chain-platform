
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router";

import {
  AlertTriangle,
  ClipboardList,
  Route as RouteIcon,
  Truck,
} from "lucide-react";

import AppLayout from "./components/layout/AppLayout";
import ModulePlaceholder from "./components/common/ModulePlaceholder";
import DashboardPage from "./pages/DashboardPage";
import ShipmentPage from "./pages/ShipmentPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />

          <Route
            path="shipments"
            element={<ShipmentPage />}
          />

          <Route
            path="trucks"
            element={
              <ModulePlaceholder
                title="Truck Management"
                description="Monitor truck availability, temperature compatibility and reserved capacity."
                icon={Truck}
              />
            }
          />

          <Route
            path="emergencies"
            element={
              <ModulePlaceholder
                title="Emergency Management"
                description="Report disruptions, review emergency details and manage triage queues."
                icon={AlertTriangle}
              />
            }
          />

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
