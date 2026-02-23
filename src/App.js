import React, { useState, useEffect, useCallback } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/colors.css";
import "./styles/global.css";
import "./styles/responsive.css";

// Components
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import ProtectedRoute from "./components/ProtectedRoute";

// Pages
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import AddProduct from "./pages/AddProduct";
import EditProduct from "./pages/EditProduct";
import Categories from "./pages/Categories";
import SubCategories from "./pages/SubCategories";
import Users from "./pages/Users";
import ComingSoon from "./pages/ComingSoon";

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [isAuthenticated, setIsAuthenticated] = useState(
    localStorage.getItem("isAuthenticated") === "true"
  );

  // Define handleLogout early so it can be used in useEffect
  const handleLogout = useCallback(() => {
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("tokenExpiration");
    setIsAuthenticated(false);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (mobile) {
        setSidebarCollapsed(true); // Auto-collapse on mobile
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Check token expiration periodically
  useEffect(() => {
    const checkTokenExpiration = () => {
      const tokenExpiration = localStorage.getItem("tokenExpiration");
      const isAuth = localStorage.getItem("isAuthenticated") === "true";

      if (isAuth && tokenExpiration) {
        const currentTime = new Date().getTime();
        const expirationTime = parseInt(tokenExpiration, 10);

        if (currentTime > expirationTime) {
          // Token has expired, logout user
          handleLogout();
        }
      }
    };

    // Check immediately on mount
    checkTokenExpiration();

    // Check every minute
    const interval = setInterval(checkTokenExpiration, 60000);

    return () => clearInterval(interval);
  }, [handleLogout]);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  const closeSidebar = useCallback(() => {
    if (isMobile) {
      setSidebarCollapsed(true);
    }
  }, [isMobile]);

  const handleLogin = useCallback((user) => {
    setIsAuthenticated(true);
  }, []);

  const getMainStyle = useCallback(() => {
    if (isMobile) {
      return {
        backgroundColor: "var(--bg-secondary)",
        marginLeft: 0,
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        width: "100%",
      };
    }
    return {
      backgroundColor: "var(--bg-secondary)",
      marginLeft: sidebarCollapsed ? "70px" : "280px",
      width: sidebarCollapsed ? "calc(100% - 70px)" : "calc(100% - 280px)",
      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    };
  }, [isMobile, sidebarCollapsed]);

  return (
    <Router>
      <Routes>
        {/* Public Route - Login */}
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Login onLogin={handleLogin} />
            )
          }
        />

        {/* Root redirect */}
        <Route
          path="/"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Protected Routes */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <div className="app">
                <Sidebar
                  collapsed={sidebarCollapsed}
                  onToggle={toggleSidebar}
                  onItemClick={closeSidebar}
                  isMobile={isMobile}
                />

                <div className="main-content" style={getMainStyle()}>
                  <Header
                    onToggleSidebar={toggleSidebar}
                    sidebarCollapsed={sidebarCollapsed}
                    isMobile={isMobile}
                    onLogout={handleLogout}
                  />

                  <div className="content-area">
                    <Routes>
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/products" element={<Products />} />
                      <Route path="/products/add" element={<AddProduct />} />
                      <Route
                        path="/products/edit/:id"
                        element={<EditProduct />}
                      />
                      <Route path="/categories" element={<Categories />} />
                      <Route
                        path="/sub-categories"
                        element={<SubCategories />}
                      />
                      <Route path="/users" element={<Users />} />
                      <Route
                        path="/customers"
                        element={<ComingSoon title="Customer Management" />}
                      />
                      <Route
                        path="/orders"
                        element={<ComingSoon title="Order Management" />}
                      />
                      <Route
                        path="/reports"
                        element={<ComingSoon title="Reports & Analytics" />}
                      />
                      <Route
                        path="/settings"
                        element={<ComingSoon title="Settings" />}
                      />
                    </Routes>
                  </div>
                </div>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
