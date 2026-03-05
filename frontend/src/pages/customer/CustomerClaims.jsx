import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import CustomerLayout from "../../layout/CustomerLayout";
import "./customer.css";
import {
  FaExclamationCircle,
  FaPlus,
  FaCheckCircle,
  FaClock,
  FaTimesCircle,
  FaFileAlt,
  FaCalendar,
  FaDollarSign,
  FaChevronRight
} from "react-icons/fa";

function CustomerClaims() {
  const navigate = useNavigate();
  const [claims, setClaims] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFileClaimModal, setShowFileClaimModal] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [formData, setFormData] = useState({
    policy_id: "",
    claim_type: "",
    claim_amount: "",
    incident_date: "",
    description: ""
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");

      const [claimsRes, policiesRes] = await Promise.all([
        axios.get("http://127.0.0.1:5000/customer-claims", {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get("http://127.0.0.1:5000/customer-policies", {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setClaims(claimsRes.data);
      setPolicies(policiesRes.data.filter(p => p.status === "Active"));
      setLoading(false);

    } catch (error) {
      console.error("Error fetching data:", error);
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://127.0.0.1:5000/customer-file-claim",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      showNotification("success", "✅ Claim filed successfully!");
      setShowFileClaimModal(false);
      setFormData({
        policy_id: "",
        claim_type: "",
        claim_amount: "",
        incident_date: "",
        description: ""
      });
      fetchData();

    } catch (error) {
      console.error("File claim error:", error);
      showNotification("error", `❌ ${error.response?.data?.message || "Error filing claim"}`);
    } finally {
      setSubmitting(false);
    }
  };

  const showNotification = (type, message) => {
    const notification = document.createElement("div");
    notification.className = `notification-customer ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => notification.classList.add("show"), 10);

    setTimeout(() => {
      notification.classList.remove("show");
      setTimeout(() => document.body.removeChild(notification), 300);
    }, 3000);
  };

  const getStatusConfig = (status) => {
    const configs = {
      Pending: {
        color: "#fb8c00",
        bg: "#fff3e0",
        icon: <FaClock />
      },
      Approved: {
        color: "#43a047",
        bg: "#e8f5e9",
        icon: <FaCheckCircle />
      },
      Rejected: {
        color: "#f44336",
        bg: "#ffebee",
        icon: <FaTimesCircle />
      }
    };
    return configs[status] || configs.Pending;
  };

  const claimTypes = [
    { value: "Property Damage", icon: "🏠" },
    { value: "Fire", icon: "🔥" },
    { value: "Theft", icon: "🔓" },
    { value: "Natural Disaster", icon: "🌪️" },
    { value: "Water Damage", icon: "💧" },
    { value: "Other", icon: "📋" }
  ];

  if (loading) {
    return (
      <CustomerLayout>
        <div className="customer-loading">
          <div className="loading-spinner-large"></div>
          <p>Loading your claims...</p>
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <div className="customer-claims-page">
        {/* Page Header */}
        <div className="page-header-customer">
          <div className="header-content-left">
            <div className="header-icon-customer" style={{ background: "linear-gradient(135deg, #fb8c00 0%, #ffa726 100%)" }}>
              <FaExclamationCircle />
            </div>
            <div>
              <h1>My Claims</h1>
              <p>Track and manage your insurance claims</p>
            </div>
          </div>
          <button 
            className="btn-primary-customer"
            onClick={() => setShowFileClaimModal(true)}
            disabled={policies.length === 0}
          >
            <FaPlus /> File New Claim
          </button>
        </div>

        {/* Claims Stats */}
        <div className="claims-stats-mini">
          <div className="stat-mini-card">
            <div className="stat-mini-icon" style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}>
              <FaFileAlt />
            </div>
            <div>
              <h3>{claims.length}</h3>
              <p>Total Claims</p>
            </div>
          </div>
          <div className="stat-mini-card">
            <div className="stat-mini-icon" style={{ background: "linear-gradient(135deg, #fb8c00 0%, #ffa726 100%)" }}>
              <FaClock />
            </div>
            <div>
              <h3>{claims.filter(c => c.status === "Pending").length}</h3>
              <p>Pending</p>
            </div>
          </div>
          <div className="stat-mini-card">
            <div className="stat-mini-icon" style={{ background: "linear-gradient(135deg, #43a047 0%, #66bb6a 100%)" }}>
              <FaCheckCircle />
            </div>
            <div>
              <h3>{claims.filter(c => c.status === "Approved").length}</h3>
              <p>Approved</p>
            </div>
          </div>
        </div>

        {/* Claims List */}
        {claims.length === 0 ? (
          <div className="empty-state-full">
            <div className="empty-icon-large">
              <FaExclamationCircle />
            </div>
            <h3>No Claims Filed</h3>
            <p>You haven't filed any insurance claims yet</p>
            {policies.length > 0 && (
              <button 
                className="btn-primary-customer"
                onClick={() => setShowFileClaimModal(true)}
              >
                <FaPlus /> File Your First Claim
              </button>
            )}
          </div>
        ) : (
          <div className="claims-list-customer">
            {claims.map((claim) => {
              const statusConfig = getStatusConfig(claim.status);
              return (
                <div 
                  key={claim.claim_id} 
                  className="claim-card-customer"
                  onClick={() => setSelectedClaim(claim)}
                >
                  <div className="claim-card-left">
                    <div className="claim-icon-badge">
                      <FaExclamationCircle />
                    </div>
                    <div className="claim-info">
                      <h3>{claim.claim_type}</h3>
                      <p className="claim-number">{claim.claim_number}</p>
                      <p className="claim-policy">Policy #{claim.policy_id} • {claim.policy_group}</p>
                    </div>
                  </div>

                  <div className="claim-card-center">
                    <div className="claim-detail-mini">
                      <FaDollarSign />
                      <div>
                        <span className="label">Claim Amount</span>
                        <span className="value">₹ {claim.claim_amount?.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                    <div className="claim-detail-mini">
                      <FaCalendar />
                      <div>
                        <span className="label">Filed On</span>
                        <span className="value">
                          {new Date(claim.claim_date).toLocaleDateString('en-IN', { 
                            day: '2-digit', 
                            month: 'short', 
                            year: 'numeric' 
                          })}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="claim-card-right">
                    <span 
                      className="claim-status-badge"
                      style={{ 
                        background: statusConfig.bg,
                        color: statusConfig.color
                      }}
                    >
                      {statusConfig.icon}
                      {claim.status}
                    </span>
                    <button className="view-claim-btn">
                      View Details <FaChevronRight />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* File Claim Modal */}
        {showFileClaimModal && (
          <div className="modal-overlay-customer" onClick={() => setShowFileClaimModal(false)}>
            <div className="modal-content-customer modal-large" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header-customer">
                <h2>File New Claim</h2>
                <button className="modal-close-btn" onClick={() => setShowFileClaimModal(false)}>
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="modal-body-customer">
                  <div className="form-group-customer">
                    <label>Select Policy *</label>
                    <select
                      name="policy_id"
                      value={formData.policy_id}
                      onChange={handleChange}
                      required
                    >
                      <option value="">-- Choose a policy --</option>
                      {policies.map((policy) => (
                        <option key={policy.policy_id} value={policy.policy_id}>
                          Policy #{policy.policy_id} - {policy.policy_group}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group-customer">
                    <label>Claim Type *</label>
                    <select
                      name="claim_type"
                      value={formData.claim_type}
                      onChange={handleChange}
                      required
                    >
                      <option value="">-- Select type --</option>
                      {claimTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.icon} {type.value}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-row-customer">
                    <div className="form-group-customer">
                      <label>Claim Amount (₹) *</label>
                      <input
                        type="number"
                        name="claim_amount"
                        placeholder="Enter amount"
                        value={formData.claim_amount}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="form-group-customer">
                      <label>Incident Date *</label>
                      <input
                        type="date"
                        name="incident_date"
                        value={formData.incident_date}
                        onChange={handleChange}
                        max={new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group-customer">
                    <label>Description *</label>
                    <textarea
                      name="description"
                      placeholder="Describe the incident in detail..."
                      value={formData.description}
                      onChange={handleChange}
                      rows="4"
                      required
                    />
                  </div>
                </div>

                <div className="modal-footer-customer">
                  <button 
                    type="button" 
                    className="btn-secondary-customer"
                    onClick={() => setShowFileClaimModal(false)}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn-primary-customer"
                    disabled={submitting}
                  >
                    {submitting ? "Filing..." : "File Claim"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Claim Details Modal */}
        {selectedClaim && (
          <div className="modal-overlay-customer" onClick={() => setSelectedClaim(null)}>
            <div className="modal-content-customer" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header-customer">
                <h2>Claim Details</h2>
                <button className="modal-close-btn" onClick={() => setSelectedClaim(null)}>
                  ×
                </button>
              </div>

              <div className="modal-body-customer">
                <div className="detail-row-customer">
                  <span className="label">Claim Number</span>
                  <span className="value">{selectedClaim.claim_number}</span>
                </div>
                <div className="detail-row-customer">
                  <span className="label">Claim Type</span>
                  <span className="value">{selectedClaim.claim_type}</span>
                </div>
                <div className="detail-row-customer">
                  <span className="label">Status</span>
                  <span className="value">
                    <span 
                      className="status-pill"
                      style={{ 
                        background: getStatusConfig(selectedClaim.status).bg,
                        color: getStatusConfig(selectedClaim.status).color
                      }}
                    >
                      {selectedClaim.status}
                    </span>
                  </span>
                </div>
                <div className="detail-row-customer">
                  <span className="label">Claim Amount</span>
                  <span className="value highlight">₹ {selectedClaim.claim_amount?.toLocaleString('en-IN')}</span>
                </div>
                {selectedClaim.approved_amount && (
                  <div className="detail-row-customer">
                    <span className="label">Approved Amount</span>
                    <span className="value highlight bold">₹ {selectedClaim.approved_amount?.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="detail-row-customer">
                  <span className="label">Incident Date</span>
                  <span className="value">
                    {new Date(selectedClaim.incident_date).toLocaleDateString('en-IN', { 
                      day: '2-digit', 
                      month: 'long', 
                      year: 'numeric' 
                    })}
                  </span>
                </div>
                <div className="detail-row-customer">
                  <span className="label">Filed On</span>
                  <span className="value">
                    {new Date(selectedClaim.claim_date).toLocaleDateString('en-IN', { 
                      day: '2-digit', 
                      month: 'long', 
                      year: 'numeric' 
                    })}
                  </span>
                </div>
                <div className="detail-row-customer">
                  <span className="label">Policy</span>
                  <span className="value">#{selectedClaim.policy_id} - {selectedClaim.policy_group}</span>
                </div>
                {selectedClaim.rejection_reason && (
                  <div className="rejection-reason-box">
                    <h4><FaTimesCircle /> Rejection Reason</h4>
                    <p>{selectedClaim.rejection_reason}</p>
                  </div>
                )}
              </div>

              <div className="modal-footer-customer">
                <button className="btn-secondary-customer" onClick={() => setSelectedClaim(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </CustomerLayout>
  );
}

export default CustomerClaims;