import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./ClaimLayout.css";
import {
  FaHome,
  FaFileAlt,
  FaList,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaBell,
  FaUserCircle,
  FaCog,
  FaUsers  // ← ADD THIS
} from "react-icons/fa";

function ClaimLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const role = localStorage.getItem("role");
  const username = localStorage.getItem("username") || "ClaimProcessor";

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const menuItems = [
    {
      path: "/claim/dashboard",
      icon: <FaHome />,
      label: "Dashboard",
      color: "#667eea"
    },
    {
      path: "/claim/file",
      icon: <FaFileAlt />,
      label: "File Claim",
      color: "#43a047"
    },
    {
      path: "/claim/view",
      icon: <FaList />,
      label: "View Claims",
      color: "#fb8c00"
    },
    {
      path: "/claim/view-customers",
      icon: <FaUsers />,
      label: "View Customers",
      color: "#9c27b0"
    }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="claim-layout">
      {/* Sidebar */}
      <aside className={`claim-sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <div className="sidebar-header">
          <div className="logo-container">
            <div className="logo-icon">🛡️</div>
            {sidebarOpen && <div className="logo-text">PCI Claims</div>}
          </div>
        </div>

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

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`nav-item ${isActive(item.path) ? "active" : ""}`}
              style={{ "--item-color": item.color }}
            >
              <span className="nav-icon" style={{ color: item.color }}>
                {item.icon}
              </span>
              {sidebarOpen && <span className="nav-label">{item.label}</span>}
              {isActive(item.path) && <span className="active-indicator"></span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          {sidebarOpen && (
            <button className="settings-btn" onClick={() => navigate("/claim/settings")}>
              <FaCog /> Settings
            </button>
          )}
          <button className="logout-btn" onClick={handleLogout}>
            <FaSignOutAlt />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`claim-main ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
        <header className="claim-navbar">
          <div className="navbar-left">
            <button
              className="sidebar-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <FaTimes /> : <FaBars />}
            </button>
            <div className="page-title">
              <h1>Claim Processor Portal</h1>
              <p className="breadcrumb">
                {location.pathname.split("/").filter(Boolean).join(" / ")}
              </p>
            </div>
          </div>

          <div className="navbar-right">
            <button className="icon-btn notification-btn">
              <FaBell />
              <span className="badge">5</span>
            </button>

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
                  <button onClick={() => navigate("/claim/profile")}>
                    <FaUserCircle /> My Profile
                  </button>
                  <button onClick={() => navigate("/claim/settings")}>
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

        <div className="claim-content">{children}</div>

        <footer className="claim-footer">
          <p>© 2026 PCI Insurance - Claim Processor Portal</p>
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

export default ClaimLayout;