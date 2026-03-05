import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import CustomerLayout from "../../layout/CustomerLayout";
import "./customer.css";
import {
  FaFileAlt,
  FaCheckCircle,
  FaClock,
  FaChartLine,
  FaPlus,
  FaArrowRight,
  FaShieldAlt,
  FaPhone,
  FaCalendar,
  FaDollarSign
} from "react-icons/fa";

function CustomerDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total_policies: 0,
    active_policies: 0,
    total_premium: 0,
    total_claims: 0,
    pending_claims: 0,
    approved_claims: 0
  });
  const [recentPolicies, setRecentPolicies] = useState([]);
  const [recentClaims, setRecentClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("token");

      const [statsRes, policiesRes, claimsRes] = await Promise.all([
        axios.get("http://127.0.0.1:5000/customer-stats", {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get("http://127.0.0.1:5000/customer-policies", {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get("http://127.0.0.1:5000/customer-claims", {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setStats(statsRes.data);
      setRecentPolicies(policiesRes.data.slice(0, 3));
      setRecentClaims(claimsRes.data.slice(0, 3));
      setLoading(false);

    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: "View Policies",
      description: "Browse all your insurance policies",
      icon: <FaFileAlt />,
      color: "#667eea",
      path: "/customer/policies"
    },
    {
      title: "File a Claim",
      description: "Submit a new insurance claim",
      icon: <FaPlus />,
      color: "#43a047",
      path: "/customer/claims"
    },
    {
      title: "Track Claims",
      description: "Check your claim status",
      icon: <FaClock />,
      color: "#fb8c00",
      path: "/customer/claims"
    },
    {
      title: "Contact Support",
      description: "Get help from our team",
      icon: <FaPhone />,
      color: "#f44336",
      path: "/customer/support"
    }
  ];

  const getStatusColor = (status) => {
    const colors = {
      Active: "#43a047",
      Pending: "#fb8c00",
      Expired: "#999",
      Approved: "#43a047",
      Rejected: "#f44336"
    };
    return colors[status] || "#999";
  };

  if (loading) {
    return (
      <CustomerLayout>
        <div className="customer-loading">
          <div className="loading-spinner-large"></div>
          <p>Loading your dashboard...</p>
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <div className="customer-dashboard">
        {/* Welcome Banner */}
        <div className="welcome-banner">
          <div className="welcome-content">
            <h1>Welcome Back! 👋</h1>
            <p>Here's what's happening with your insurance portfolio today</p>
          </div>
          <div className="welcome-illustration">
            <FaShieldAlt />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid-customer">
          <div className="stat-card-modern" style={{ borderTopColor: "#667eea" }}>
            <div className="stat-header">
              <div className="stat-icon" style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}>
                <FaFileAlt />
              </div>
              <div className="stat-trend positive">
                <FaChartLine /> +12%
              </div>
            </div>
            <div className="stat-body">
              <h3>{stats.total_policies}</h3>
              <p>Total Policies</p>
            </div>
            <div className="stat-footer">
              <span className="stat-detail">
                <FaCheckCircle style={{ color: "#43a047" }} />
                {stats.active_policies} Active
              </span>
            </div>
          </div>

          <div className="stat-card-modern" style={{ borderTopColor: "#43a047" }}>
            <div className="stat-header">
              <div className="stat-icon" style={{ background: "linear-gradient(135deg, #43a047 0%, #66bb6a 100%)" }}>
                <FaDollarSign />
              </div>
              <div className="stat-trend positive">
                <FaChartLine /> +8%
              </div>
            </div>
            <div className="stat-body">
              <h3>₹ {stats.total_premium.toLocaleString('en-IN')}</h3>
              <p>Total Premium</p>
            </div>
            <div className="stat-footer">
              <span className="stat-detail">
                <FaCalendar style={{ color: "#fb8c00" }} />
                Monthly Coverage
              </span>
            </div>
          </div>

          <div className="stat-card-modern" style={{ borderTopColor: "#fb8c00" }}>
            <div className="stat-header">
              <div className="stat-icon" style={{ background: "linear-gradient(135deg, #fb8c00 0%, #ffa726 100%)" }}>
                <FaClock />
              </div>
              <div className="stat-trend">
                {stats.pending_claims} Pending
              </div>
            </div>
            <div className="stat-body">
              <h3>{stats.total_claims}</h3>
              <p>Total Claims</p>
            </div>
            <div className="stat-footer">
              <span className="stat-detail">
                <FaCheckCircle style={{ color: "#43a047" }} />
                {stats.approved_claims} Approved
              </span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="section-header">
          <h2>Quick Actions</h2>
          <p>Everything you need, just a click away</p>
        </div>

        <div className="quick-actions-grid">
          {quickActions.map((action, index) => (
            <div
              key={index}
              className="quick-action-card"
              onClick={() => navigate(action.path)}
              style={{ "--action-color": action.color }}
            >
              <div className="action-icon-wrapper" style={{ background: `${action.color}15` }}>
                <div className="action-icon" style={{ color: action.color }}>
                  {action.icon}
                </div>
              </div>
              <h3>{action.title}</h3>
              <p>{action.description}</p>
              <button className="action-btn" style={{ color: action.color }}>
                Get Started <FaArrowRight />
              </button>
            </div>
          ))}
        </div>

        {/* Recent Policies & Claims */}
        <div className="dashboard-content-grid">
          {/* Recent Policies */}
          <div className="content-section">
            <div className="section-header">
              <h2>Recent Policies</h2>
              <button className="view-all-btn" onClick={() => navigate("/customer/policies")}>
                View All <FaArrowRight />
              </button>
            </div>

            {recentPolicies.length === 0 ? (
              <div className="empty-state-small">
                <FaFileAlt />
                <p>No policies found</p>
              </div>
            ) : (
              <div className="items-list">
                {recentPolicies.map((policy) => (
                  <div key={policy.policy_id} className="item-card">
                    <div className="item-header">
                      <div className="item-icon">
                        <FaFileAlt />
                      </div>
                      <div className="item-info">
                        <h4>{policy.policy_group}</h4>
                        <p>Policy #{policy.policy_id}</p>
                      </div>
                      <span 
                        className="item-status"
                        style={{ 
                          background: `${getStatusColor(policy.status)}15`,
                          color: getStatusColor(policy.status)
                        }}
                      >
                        {policy.status}
                      </span>
                    </div>
                    <div className="item-details">
                      <div className="detail-item">
                        <span className="detail-label">Premium</span>
                        <span className="detail-value">₹ {policy.premium_amount?.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Expires</span>
                        <span className="detail-value">
                          {new Date(policy.end_date).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Claims */}
          <div className="content-section">
            <div className="section-header">
              <h2>Recent Claims</h2>
              <button className="view-all-btn" onClick={() => navigate("/customer/claims")}>
                View All <FaArrowRight />
              </button>
            </div>

            {recentClaims.length === 0 ? (
              <div className="empty-state-small">
                <FaClock />
                <p>No claims filed yet</p>
              </div>
            ) : (
              <div className="items-list">
                {recentClaims.map((claim) => (
                  <div key={claim.claim_id} className="item-card">
                    <div className="item-header">
                      <div className="item-icon claim-icon">
                        <FaClock />
                      </div>
                      <div className="item-info">
                        <h4>{claim.claim_type}</h4>
                        <p>{claim.claim_number}</p>
                      </div>
                      <span 
                        className="item-status"
                        style={{ 
                          background: `${getStatusColor(claim.status)}15`,
                          color: getStatusColor(claim.status)
                        }}
                      >
                        {claim.status}
                      </span>
                    </div>
                    <div className="item-details">
                      <div className="detail-item">
                        <span className="detail-label">Amount</span>
                        <span className="detail-value">₹ {claim.claim_amount?.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Filed</span>
                        <span className="detail-value">
                          {new Date(claim.claim_date).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Help Banner */}
        <div className="help-banner">
          <div className="help-content">
            <div className="help-icon">
              <FaPhone />
            </div>
            <div>
              <h3>Need Help?</h3>
              <p>Our support team is available 24/7 to assist you</p>
            </div>
          </div>
          <button className="help-btn">
            Contact Support <FaArrowRight />
          </button>
        </div>
      </div>
    </CustomerLayout>
  );
}

export default CustomerDashboard;