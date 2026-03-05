import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import ProtectedRoute from "./pages/ProtectedRoute";

// Manager Routes
import ManagerDashboard from "./pages/ManagerDashboard";
import AddCustomer from "./pages/AddCustomer";
import ViewCustomers from "./pages/ViewCustomers";
import ManagerViewPolicies from "./pages/ManagerViewPolicies";
import ManagerPolicyDetails from "./pages/ManagerPolicyDetails";
import ManagerViewClaims from "./pages/ManagerViewClaims";
import ManagerClaimDetails from "./pages/ManagerClaimDetails";

// Policy Processor Routes
import CreatePolicy from "./pages/policy/CreatePolicy";
import ViewPolicies from "./pages/policy/ViewPolicies";
import PolicyDashboard from "./pages/policy/PolicyDashboard";
import PolicyDetails from "./pages/policy/PolicyDetails";
import PolicyViewCustomers from "./pages/policy/PolicyViewCustomers";

// Claim Processor Routes
import ClaimDashboard from "./pages/claim/ClaimDashboard";
import FileClaim from "./pages/claim/FileClaim";
import ViewClaims from "./pages/claim/ViewClaims";
import ClaimDetails from "./pages/claim/ClaimDetails";
import ClaimViewCustomers from "./pages/claim/ClaimViewCustomers";

// Customer Routes
import CustomerDashboard from "./pages/customer/CustomerDashboard";
import CustomerPolicies from "./pages/customer/CustomerPolicies";
import CustomerClaims from "./pages/customer/CustomerClaims";
import CustomerProfile from "./pages/customer/CustomerProfile";
import EditCustomer from "./pages/EditCustomer";
import PolicyRenewals from "./pages/policy/PolicyRenewals";



function App() {
  return (
    <Router>
      <Routes>
        {/* PUBLIC ROUTES */}
        <Route path="/" element={<Login />} />

        {/* MANAGER ROUTES */}
        <Route
          path="/manager/dashboard"
          element={
            <ProtectedRoute allowedRoles={["Manager"]}>
              <ManagerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manager/add-customer"
          element={
            <ProtectedRoute allowedRoles={["Manager"]}>
              <AddCustomer />
            </ProtectedRoute>
          }
        />
        <Route path="/policy/renewals" element={<PolicyRenewals />} />
        <Route
          path="/manager/view-customers"
          element={
            <ProtectedRoute allowedRoles={["Manager"]}>
              <ViewCustomers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manager/view-policies"
          element={
            <ProtectedRoute allowedRoles={["Manager"]}>
              <ManagerViewPolicies />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manager/policy-details/:id"
          element={
            <ProtectedRoute allowedRoles={["Manager"]}>
              <ManagerPolicyDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manager/view-claims"
          element={
            <ProtectedRoute allowedRoles={["Manager"]}>
              <ManagerViewClaims />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manager/claim-details/:id"
          element={
            <ProtectedRoute allowedRoles={["Manager"]}>
              <ManagerClaimDetails />
            </ProtectedRoute>
          }
        />

        {/* POLICY PROCESSOR ROUTES */}
        <Route
          path="/policy/dashboard"
          element={
            <ProtectedRoute allowedRoles={["PolicyProcessor"]}>
              <PolicyDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/policy/create"
          element={
            <ProtectedRoute allowedRoles={["PolicyProcessor"]}>
              <CreatePolicy />
            </ProtectedRoute>
          }
        />
        <Route
          path="/policy/view"
          element={
            <ProtectedRoute allowedRoles={["PolicyProcessor"]}>
              <ViewPolicies />
            </ProtectedRoute>
          }
        />
        <Route
          path="/policy/details/:id"
          element={
            <ProtectedRoute allowedRoles={["PolicyProcessor"]}>
              <PolicyDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/policy/view-customers"
          element={
            <ProtectedRoute allowedRoles={["PolicyProcessor"]}>
              <PolicyViewCustomers />
            </ProtectedRoute>
          }
        />

        {/* CLAIM PROCESSOR ROUTES */}
        <Route
          path="/claim/dashboard"
          element={
            <ProtectedRoute allowedRoles={["ClaimProcessor"]}>
              <ClaimDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/claim/file"
          element={
            <ProtectedRoute allowedRoles={["ClaimProcessor"]}>
              <FileClaim />
            </ProtectedRoute>
          }
        />
        <Route
          path="/claim/view"
          element={
            <ProtectedRoute allowedRoles={["ClaimProcessor"]}>
              <ViewClaims />
            </ProtectedRoute>
          }
        />
        <Route
          path="/claim/details/:id"
          element={
            <ProtectedRoute allowedRoles={["ClaimProcessor"]}>
              <ClaimDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/claim/view-customers"
          element={
            <ProtectedRoute allowedRoles={["ClaimProcessor"]}>
              <ClaimViewCustomers />
            </ProtectedRoute>
          }
        />

        {/* CUSTOMER ROUTES */}
        <Route
          path="/customer/dashboard"
          element={
            <ProtectedRoute allowedRoles={["Customer"]}>
              <CustomerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/policies"
          element={
            <ProtectedRoute allowedRoles={["Customer"]}>
              <CustomerPolicies />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/claims"
          element={
            <ProtectedRoute allowedRoles={["Customer"]}>
              <CustomerClaims />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/profile"
          element={
            <ProtectedRoute allowedRoles={["Customer"]}>
              <CustomerProfile />
            </ProtectedRoute>
          }
        />
        <Route
  path="/manager/edit-customer/:id"
  element={
    <ProtectedRoute allowedRoles={["Manager"]}>
      <EditCustomer />
    </ProtectedRoute>
   }
   />

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;