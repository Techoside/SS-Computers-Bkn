import React, { useState, useEffect } from "react";
import { Navbar, Nav, Dropdown } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "./Header.css";

const Header = ({ onToggleSidebar, collapsed, onLogout }) => {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const navigate = useNavigate();

  // Get user name from localStorage or use default
  const getUserName = () => {
    return localStorage.getItem("userName") || "Admin User";
  };

  // Get initials from user name
  const getInitials = (name) => {
    if (!name) return "AU";
    const nameParts = name.trim().split(/\s+/);
    if (nameParts.length === 1) {
      return nameParts[0].substring(0, 2).toUpperCase();
    }
    return (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase();
  };

  const userName = getUserName();
  const userInitials = getInitials(userName);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    }
    navigate("/login");
  };

  const getHeaderStyle = () => {
    return {
      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    };
  };

  return (
    <Navbar className="header-navbar" style={getHeaderStyle()} expand="lg">
      {/* Sidebar Toggle Button - Visible on Mobile */}
      <button
        className="sidebar-toggle me-2 me-md-3"
        onClick={onToggleSidebar}
        aria-label="Toggle Sidebar"
      >
        <i className="fas fa-bars"></i>
      </button>

      <div className="d-flex align-items-center flex-grow-1">
        <Navbar.Brand
          className="header-brand"
          onClick={() => navigate("/dashboard")}
          style={{ cursor: "pointer" }}
        >
          <i className="fas fa-desktop me-2"></i>
          <span>{isMobile ? "SS Computer" : "SS Computer Admin Panel"}</span>
        </Navbar.Brand>
      </div>

      <Nav className="ms-auto d-flex align-items-center">
        {/* User Profile */}
        <Dropdown>
          <Dropdown.Toggle variant="link" className="user-profile-toggle">
            <div className="user-avatar me-2">{userInitials}</div>
            <span className="user-name d-none d-md-inline">{userName}</span>
            <i className="fas fa-chevron-down ms-1 ms-md-2"></i>
          </Dropdown.Toggle>
          <Dropdown.Menu align="end" className="user-menu">
            <Dropdown.Header>
              <strong>{userName}</strong>
              <small className="d-block text-muted">
                {localStorage.getItem("userEmail") || "admin@sscomputer.com"}
              </small>
            </Dropdown.Header>
            <Dropdown.Divider />
            <Dropdown.Item>
              <i className="fas fa-user me-2"></i>
              Profile Settings
            </Dropdown.Item>
            <Dropdown.Item>
              <i className="fas fa-cog me-2"></i>
              Account Settings
            </Dropdown.Item>
            <Dropdown.Item>
              <i className="fas fa-question-circle me-2"></i>
              Help & Support
            </Dropdown.Item>
            <Dropdown.Divider />
            <Dropdown.Item onClick={handleLogout} className="text-danger">
              <i className="fas fa-sign-out-alt me-2"></i>
              Logout
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </Nav>
    </Navbar>
  );
};

export default Header;
