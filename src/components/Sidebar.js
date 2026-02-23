import React, { useCallback } from "react";
import { NavLink } from "react-router-dom";
import "./Sidebar.css";

const Sidebar = ({ collapsed, onToggle, onItemClick, isMobile }) => {
  const handleLinkClick = useCallback(() => {
    if (onItemClick) {
      onItemClick();
    }
  }, [onItemClick]);

  const handleToggleClick = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (onToggle) {
        onToggle();
      }
    },
    [onToggle]
  );
  const menuItems = [
    {
      path: "/dashboard",
      icon: "fas fa-tachometer-alt",
      label: "Dashboard",
      active: true,
    },
    {
      path: "/products",
      icon: "fas fa-box",
      label: "Products",
    },
    {
      path: "/categories",
      icon: "fas fa-tags",
      label: "Categories",
    },
    {
      path: "/sub-categories",
      icon: "fas fa-layer-group",
      label: "Sub Category",
    },
    {
      path: "/users",
      icon: "fas fa-users",
      label: "Users",
    },
    // {
    //   path: "/billing",
    //   icon: "fas fa-file-invoice-dollar",
    //   label: "Billing",
    //   comingSoon: true,
    // },
    // {
    //   path: "/stocks",
    //   icon: "fas fa-warehouse",
    //   label: "Stocks",
    //   comingSoon: true,
    // },
    // {
    //   path: "/employee",
    //   icon: "fas fa-user-tie",
    //   label: "Employee",
    //   comingSoon: true,
    // },
    // {
    //   path: "/revenue",
    //   icon: "fas fa-chart-line",
    //   label: "Revenue/Selling",
    //   comingSoon: true,
    // },
    // {
    //   path: "/sale-purchase",
    //   icon: "fas fa-shopping-cart",
    //   label: "Sale/Purchase",
    //   comingSoon: true,
    // },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobile && !collapsed && (
        <div className="sidebar-backdrop" onClick={onItemClick}></div>
      )}

      <div
        className={`sidebar ${collapsed ? "collapsed" : ""} ${
          !collapsed && isMobile ? "show" : ""
        }`}
      >
        {/* Sidebar Header with Toggle Button */}
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <button
              className="sidebar-toggle-btn"
              onClick={handleToggleClick}
              aria-label="Toggle sidebar"
              type="button"
            >
              <i className="fas fa-bars"></i>
            </button>
            <NavLink
              to="/dashboard"
              className="brand-content"
              onClick={handleLinkClick}
            >
              <i className="fas fa-desktop"></i>
              {!collapsed && <span>SS Computer</span>}
            </NavLink>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="sidebar-nav">
          <ul className="nav flex-column">
            {menuItems.map((item, index) => (
              <li key={index} className="nav-item">
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""} ${
                      item.comingSoon ? "coming-soon" : ""
                    }`
                  }
                  title={collapsed ? item.label : ""}
                  onClick={handleLinkClick}
                >
                  <i className={item.icon}></i>
                  {!collapsed && (
                    <span className="nav-text">
                      {item.label}
                      {item.comingSoon && (
                        <small className="coming-soon-badge">Soon</small>
                      )}
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Sidebar Footer */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <i className="fas fa-user-circle"></i>
            {!collapsed && (
              <div className="user-info">
                <small>Admin User</small>
                <br />
                <small className="text-muted">Online</small>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default React.memo(Sidebar);
