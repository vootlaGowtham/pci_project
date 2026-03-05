import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./CustomerLayout.css";
import {
  FaHome,
  FaFileAlt,
  FaExclamationCircle,
  FaUser,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaBell,
  FaShieldAlt,
  FaPhone,
  FaEnvelope
} from "react-icons/fa";

function CustomerLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [customerName, setCustomerName] = useState("");

  useEffect(() => {
    const name = localStorage.getItem("customer_name") || localStorage.getItem("username") || "Customer";
    setCustomerName(name);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const menuItems = [
    {
      path: "/customer/dashboard",
      icon: <FaHome />,
      label: "Home",
      description: "Overview & Quick Actions"
    },
    {
      path: "/customer/policies",
      icon: <FaFileAlt />,
      label: "My Policies",
      description: "View your insurance policies"
    },
    {
      path: "/customer/claims",
      icon: <FaExclamationCircle />,
      label: "My Claims",
      description: "Track your claims"
    },
    {
      path: "/customer/profile",
      icon: <FaUser />,
      label: "Profile",
      description: "Manage your account"
    }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="customer-layout">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="customer-overlay" 
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`customer-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="customer-sidebar-header">
          <div className="customer-logo">
            <div className="logo-shield">
              <FaShieldAlt />
            </div>
            <div className="logo-text">
              <h2>Pci Home Insurance</h2>
              <p>Insurance Portal</p>
            </div>
          </div>
          <button 
            className="sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
          >
            <FaTimes />
          </button>
        </div>

        <div className="customer-user-card">
          <div className="user-avatar-large">
            {customerName.charAt(0).toUpperCase()}
          </div>
          <h3>{customerName}</h3>
          <p className="user-email">{localStorage.getItem("username")}</p>
        </div>

        <nav className="customer-nav">
          {menuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => {
                navigate(item.path);
                setSidebarOpen(false);
              }}
              className={`customer-nav-item ${isActive(item.path) ? "active" : ""}`}
            >
              <div className="nav-item-icon">{item.icon}</div>
              <div className="nav-item-content">
                <span className="nav-item-label">{item.label}</span>
                <span className="nav-item-description">{item.description}</span>
              </div>
            </button>
          ))}
        </nav>

        <div className="customer-sidebar-footer">
          <div className="support-card">
            <div className="support-icon">
              <FaPhone />
            </div>
            <div>
              <h4>Need Help?</h4>
              <p>24/7 Customer Support</p>
              <a href="tel:1800-123-4567">1800-123-4567</a>
            </div>
          </div>
          <button className="logout-btn-customer" onClick={handleLogout}>
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="customer-main">
        {/* Top Navbar */}
        <header className="customer-navbar">
          <div className="navbar-left">
            <button
              className="menu-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <FaBars />
            </button>
            <div className="navbar-brand">
              <FaShieldAlt className="brand-icon" />
              <span className="brand-name"> Pci Home Insurance</span>
            </div>
          </div>

          <div className="navbar-right">
            <button className="navbar-icon-btn">
              <FaBell />
              <span className="notification-badge">3</span>
            </button>

            <div className="navbar-profile">
              <button 
                className="profile-trigger"
                onClick={() => setShowProfileMenu(!showProfileMenu)}
              >
                <div className="profile-avatar">
                  {customerName.charAt(0).toUpperCase()}
                </div>
                <span className="profile-name">{customerName}</span>
              </button>

              {showProfileMenu && (
                <div className="profile-dropdown">
                  <div className="dropdown-header">
                    <div className="dropdown-avatar">
                      {customerName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <strong>{customerName}</strong>
                      <p>{localStorage.getItem("username")}</p>
                    </div>
                  </div>
                  <div className="dropdown-divider"></div>
                  <button onClick={() => navigate("/customer/profile")}>
                    <FaUser /> My Profile
                  </button>
                  <button onClick={() => navigate("/customer/policies")}>
                    <FaFileAlt /> My Policies
                  </button>
                  <div className="dropdown-divider"></div>
                  <button onClick={handleLogout} className="logout-item">
                    <FaSignOutAlt /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="customer-content">
          {children}
        </div>

        {/* Footer */}
        <footer className="customer-footer">
          <div className="footer-content">
            <div className="footer-section">
              <h4>Pci Home Insurance</h4>
              <p>Protecting what matters most to you</p>
            </div>
            <div className="footer-section">
              <h4>Quick Links</h4>
              <a href="#terms">Terms & Conditions</a>
              <a href="#privacy">Privacy Policy</a>
              <a href="#faq">FAQ</a>
            </div>
            <div className="footer-section">
              <h4>Contact Us</h4>
              <p><FaPhone /> 1800-123-4567</p>
              <p><FaEnvelope /> support@pcihomeinsurance.com</p>
            </div>
          </div>
          <div className="footer-bottom">
            <p>© 2026 Pci Home Insurance. All rights reserved.</p>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default CustomerLayout;