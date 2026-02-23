import React from "react";
import { Navigate } from "react-router-dom";
import { isTokenValid, clearAuthData } from "../utils/auth";

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem("isAuthenticated") === "true";

  // Check if token is valid
  if (isAuthenticated && !isTokenValid()) {
    // Token has expired, clear all auth data
    clearAuthData();
    return <Navigate to="/login" replace />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
