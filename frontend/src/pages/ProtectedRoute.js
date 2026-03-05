import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // Check if user is authenticated
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // Check if user has required role
  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    // Redirect to appropriate dashboard based on their actual role
    const roleRedirects = {
      Manager: "/manager/dashboard",
      PolicyProcessor: "/policy/dashboard",
      ClaimProcessor: "/claim/dashboard",
      Customer: "/customer/dashboard"
    };

    const redirectPath = roleRedirects[role] || "/";
    return <Navigate to={redirectPath} replace />;
  }

  return children;
};

export default ProtectedRoute;