import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./ManagerLayout.css";
import { FaClipboardList } from "react-icons/fa"; 
import {
  FaHome,
  FaUserPlus,
  FaUsers,
  FaFileAlt,
  FaChartBar,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaBell,
  FaUserCircle,
  FaSearch,
  FaCog
} from "react-icons/fa";

function ManagerLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const role = localStorage.getItem("role");
  const username = localStorage.getItem("username") || "Manager";

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const menuItems = [
    {
      path: "/manager/dashboard",
      icon: <FaHome />,
      label: "Dashboard",
      color: "#667eea"
    },
    {
      path: "/manager/add-customer",
      icon: <FaUserPlus />,
      label: "Add Customer",
      color: "#43a047"
    },
    {
      path: "/manager/view-customers",
      icon: <FaUsers />,
      label: "View Customers",
      color: "#fb8c00"
    },
    {
      path: "/manager/view-policies",
      icon: <FaFileAlt />,
      label: "View Policies",
      color: "#00acc1"
    },
    
    {
      path: "/manager/view-claims",
      icon: <FaFileAlt />,
      label: "View Claims",
      color: "#ff5722"
    },
    {
      path: "/manager/reports",
      icon: <FaChartBar />,
      label: "Reports",
      color: "#e91e63"
    }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="manager-layout">
      {/* Sidebar */}
      <aside className={`manager-sidebar ${sidebarOpen ? "open" : "closed"}`}>
        {/* Sidebar Header */}
        <div className="sidebar-header">
          <div className="logo-container">
            <div className="logo-icon">🏠</div>
            {sidebarOpen && <div className="logo-text">PCI Insurance</div>}
          </div>
        </div>

        {/* User Info Card */}
        {sidebarOpen && (
          <div className="user-info-card">
            <div className="user-avatar">
              <FaUserCircle />
            </div>
            <div className="user-details">
              <h4>{username}</h4>
              <span className="user-role">{role}</span>
            </div>
          </div>
        )}

        {/* Navigation Menu */}
        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`nav-item ${isActive(item.path) ? "active" : ""}`}
              style={{
                "--item-color": item.color
              }}
            >
              <span className="nav-icon" style={{ color: item.color }}>
                {item.icon}
              </span>
              {sidebarOpen && <span className="nav-label">{item.label}</span>}
              {isActive(item.path) && <span className="active-indicator"></span>}
            </button>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="sidebar-footer">
          {sidebarOpen && (
            <button className="settings-btn" onClick={() => navigate("/manager/settings")}>
              <FaCog /> Settings
            </button>
          )}
          <button className="logout-btn" onClick={handleLogout}>
            <FaSignOutAlt />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className={`manager-main ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
        {/* Top Navbar */}
        <header className="manager-navbar">
          <div className="navbar-left">
            <button
              className="sidebar-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <FaTimes /> : <FaBars />}
            </button>
            <div className="page-title">
              <h1>Manager Portal</h1>
              <p className="breadcrumb">
                {location.pathname.split("/").filter(Boolean).join(" / ")}
              </p>
            </div>
          </div>

          <div className="navbar-right">
            {/* Search Bar */}
            <div className="search-container">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search..."
                className="search-input"
              />
            </div>

            {/* Notifications */}
            <button className="icon-btn notification-btn">
              <FaBell />
              <span className="badge">3</span>
            </button>

            {/* Profile Dropdown */}
            <div className="profile-dropdown">
              <button
                className="profile-btn"
                onClick={() => setShowProfileMenu(!showProfileMenu)}
              >
                <FaUserCircle className="profile-icon" />
                <span className="profile-name">{username}</span>
              </button>

              {showProfileMenu && (
                <div className="profile-menu">
                  <div className="profile-menu-header">
                    <FaUserCircle />
                    <div>
                      <strong>{username}</strong>
                      <p>{role}</p>
                    </div>
                  </div>
                  <div className="profile-menu-divider"></div>
                  <button onClick={() => navigate("/manager/profile")}>
                    <FaUserCircle /> My Profile
                  </button>
                  <button onClick={() => navigate("/manager/settings")}>
                    <FaCog /> Settings
                  </button>
                  <div className="profile-menu-divider"></div>
                  <button onClick={handleLogout} className="logout-menu-item">
                    <FaSignOutAlt /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="manager-content">
          {children}
        </div>

        {/* Footer */}
        <footer className="manager-footer">
          <p>© 2026 PCI Insurance - Manager Portal</p>
          <div className="footer-links">
            <a href="#privacy">Privacy Policy</a>
            <a href="#terms">Terms of Service</a>
            <a href="#support">Support</a>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default ManagerLayout;