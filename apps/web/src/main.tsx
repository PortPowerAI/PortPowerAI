
import React from "react";
import ReactDOM from "react-dom/client";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import FleetDashboard from "./pages/FleetDashboard";
import VesselDetailsPage from "./pages/VesselDetailsPage";
import EquipmentManagementPage from "./pages/EquipmentManagementPage";
import VesselArrivalsPage from "./pages/VesselArrivalsPage";
import OperationsDashboard from "./pages/OperationsDashboard";
import PlanningCalendar from "./pages/PlanningCalendar";

import PortWorkspace from "./components/PortWorkspace";
import ProtectedRoute from "./components/ProtectedRoute";
import BerthManagementPage from "./pages/BerthManagementPage";

import "./index.css";

ReactDOM.createRoot(
  document.getElementById("root")!
).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/gulfport/berths" element={<PortWorkspace key="gulfport" port="gulfport"><BerthManagementPage port="gulfport" /></PortWorkspace>} />
        <Route path="/miami/berths" element={<PortWorkspace key="miami" port="miami"><BerthManagementPage port="miami" /></PortWorkspace>} />
        {/* Default route */}
        <Route
          path="/"
          element={<Navigate to="/miami" replace />}
        />

        {/* Login page */}
        <Route
          path="/login"
          element={<LoginPage />}
        />

        {/* ========================= */}
        {/* GULFPORT ROUTES */}
        {/* ========================= */}

        {/* Gulfport Map Dashboard */}
        <Route
          path="/gulfport"
          element={
            <FleetDashboard region="gulfport" view="map" />
          }
        />

        {/* Gulfport Vessel List */}
        <Route
          path="/gulfport/vessels"
          element={
            <FleetDashboard region="gulfport" view="list" />
          }
        />

        {/* Gulfport Equipment Management */}
        <Route
          path="/gulfport/equipment"
          element={
            <PortWorkspace key="gulfport" port="gulfport">
              <EquipmentManagementPage port="gulfport" />
            </PortWorkspace>
          }
        />

        {/* Gulfport Vessel Arrivals */}
        <Route
          path="/gulfport/arrivals"
          element={
            <PortWorkspace key="gulfport" port="gulfport">
              <VesselArrivalsPage port="gulfport" />
            </PortWorkspace>
          }
        />

        {/* ========================= */}
        {/* MIAMI ROUTES */}
        {/* ========================= */}

        {/* Miami Map Dashboard */}
        <Route
          path="/miami"
          element={
            <FleetDashboard region="miami" view="map" />
          }
        />

        {/* Miami Vessel List */}
        <Route
          path="/miami/vessels"
          element={
            <FleetDashboard region="miami" view="list" />
          }
        />

        {/* Miami Equipment Management */}
        <Route
          path="/miami/equipment"
          element={
            <PortWorkspace key="miami" port="miami">
              <EquipmentManagementPage port="miami" />
            </PortWorkspace>
          }
        />

        {/* Miami Vessel Arrivals */}
        <Route
          path="/miami/arrivals"
          element={
            <PortWorkspace key="miami" port="miami">
              <VesselArrivalsPage port="miami" />
            </PortWorkspace>
          }
        />

        <Route path="/miami/planning" element={<PortWorkspace key="miami" port="miami"><PlanningCalendar port="miami" /></PortWorkspace>} />
        <Route path="/gulfport/planning" element={<PortWorkspace key="gulfport" port="gulfport"><PlanningCalendar port="gulfport" /></PortWorkspace>} />

        {/* ========================= */}
        {/* OPERATIONS ROUTES */}
        {/* ========================= */}

        {/* Gulfport Operations Demo */}
        <Route path="/operations" element={<Navigate to="/miami/planning" replace />} />
        <Route path="/operations/legacy" element={<ProtectedRoute port="gulfport"><OperationsDashboard /></ProtectedRoute>} />

        {/* Vessel Details */}
        <Route
          path="/vessels/:mmsi"
          element={<VesselDetailsPage />}
        />

        {/* Unknown routes */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
