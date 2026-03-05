import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import CustomerLayout from "../../layout/CustomerLayout";
import "./customer.css";
import {
  FaFileAlt,
  FaCheckCircle,
  FaClock,
  FaTimesCircle,
  FaCalendar,
  FaDollarSign,
  FaShieldAlt,
  FaInfoCircle,
  FaChevronRight
} from "react-icons/fa";

function CustomerPolicies() {
  const navigate = useNavigate();
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPolicy, setSelectedPolicy] = useState(null);

  useEffect(() => {
    fetchPolicies();
  }, []);

  const fetchPolicies = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://127.0.0.1:5000/customer-policies",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setPolicies(res.data);
      setLoading(false);

    } catch (error) {
      console.error("Error fetching policies:", error);
      setLoading(false);
    }
  };

  const getStatusConfig = (status) => {
    const configs = {
      Active: {
        color: "#43a047",
        bg: "#e8f5e9",
        icon: <FaCheckCircle />
      },
      Pending: {
        color: "#fb8c00",
        bg: "#fff3e0",
        icon: <FaClock />
      },
      Expired: {
        color: "#999",
        bg: "#f5f5f5",
        icon: <FaTimesCircle />
      }
    };
    return configs[status] || configs.Pending;
  };

  if (loading) {
    return (
      <CustomerLayout>
        <div className="customer-loading">
          <div className="loading-spinner-large"></div>
          <p>Loading your policies...</p>
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <div className="customer-policies-page">
        {/* Page Header */}
        <div className="page-header-customer">
          <div className="header-content-left">
            <div className="header-icon-customer">
              <FaFileAlt />
            </div>
            <div>
              <h1>My Policies</h1>
              <p>View and manage all your insurance policies</p>
            </div>
          </div>
          <div className="header-stats-mini">
            <div className="mini-stat">
              <span className="mini-stat-value">{policies.length}</span>
              <span className="mini-stat-label">Total</span>
            </div>
            <div className="mini-stat">
              <span className="mini-stat-value">
                {policies.filter(p => p.status === "Active").length}
              </span>
              <span className="mini-stat-label">Active</span>
            </div>
          </div>
        </div>

        {/* Policies Grid */}
        {policies.length === 0 ? (
          <div className="empty-state-full">
            <div className="empty-icon-large">
              <FaFileAlt />
            </div>
            <h3>No Policies Found</h3>
            <p>You don't have any insurance policies yet</p>
            <button className="btn-primary-customer" onClick={() => navigate("/customer/dashboard")}>
              Back to Dashboard
            </button>
          </div>
        ) : (
          <div className="policies-grid-customer">
            {policies.map((policy) => {
              const statusConfig = getStatusConfig(policy.status);
              return (
                <div 
                  key={policy.policy_id} 
                  className="policy-card-customer"
                  onClick={() => setSelectedPolicy(policy)}
                >
                  <div className="policy-card-header">
                    <div className="policy-icon-badge">
                      <FaShieldAlt />
                    </div>
                    <span 
                      className="policy-status-badge"
                      style={{ 
                        background: statusConfig.bg,
                        color: statusConfig.color
                      }}
                    >
                      {statusConfig.icon}
                      {policy.status}
                    </span>
                  </div>

                  <div className="policy-card-body">
                    <h3>{policy.policy_group}</h3>
                    <p className="policy-id">Policy #{policy.policy_id}</p>

                    <div className="policy-details-grid">
                      <div className="policy-detail-item">
                        <div className="detail-icon">
                          <FaDollarSign />
                        </div>
                        <div>
                          <span className="detail-label">Premium</span>
                          <span className="detail-value">
                            ₹ {policy.premium_amount?.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>

                      <div className="policy-detail-item">
                        <div className="detail-icon">
                          <FaCalendar />
                        </div>
                        <div>
                          <span className="detail-label">Valid Until</span>
                          <span className="detail-value">
                            {new Date(policy.end_date).toLocaleDateString('en-IN', { 
                              day: '2-digit', 
                              month: 'short', 
                              year: 'numeric' 
                            })}
                          </span>
                        </div>
                      </div>

                      <div className="policy-detail-item">
                        <div className="detail-icon">
                          <FaInfoCircle />
                        </div>
                        <div>
                          <span className="detail-label">Coverage</span>
                          <span className="detail-value">{policy.coverage_percentage}%</span>
                        </div>
                      </div>

                      <div className="policy-detail-item">
                        <div className="detail-icon">
                          <FaShieldAlt />
                        </div>
                        <div>
                          <span className="detail-label">Property Value</span>
                          <span className="detail-value">
                            ₹ {policy.property_value?.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="policy-card-footer">
                    <button className="view-details-btn">
                      View Details <FaChevronRight />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Policy Details Modal */}
        {selectedPolicy && (
          <div className="modal-overlay-customer" onClick={() => setSelectedPolicy(null)}>
            <div className="modal-content-customer" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header-customer">
                <h2>Policy Details</h2>
                <button className="modal-close-btn" onClick={() => setSelectedPolicy(null)}>
                  ×
                </button>
              </div>

              <div className="modal-body-customer">
                <div className="policy-detail-section">
                  <div className="section-icon-badge">
                    <FaFileAlt />
                  </div>
                  <h3>Policy Information</h3>
                </div>

                <div className="detail-row-customer">
                  <span className="label">Policy ID</span>
                  <span className="value">#{selectedPolicy.policy_id}</span>
                </div>
                <div className="detail-row-customer">
                  <span className="label">Policy Group</span>
                  <span className="value">{selectedPolicy.policy_group}</span>
                </div>
                <div className="detail-row-customer">
                  <span className="label">Status</span>
                  <span className="value">
                    <span 
                      className="status-pill"
                      style={{ 
                        background: getStatusConfig(selectedPolicy.status).bg,
                        color: getStatusConfig(selectedPolicy.status).color
                      }}
                    >
                      {selectedPolicy.status}
                    </span>
                  </span>
                </div>

                <div className="policy-detail-section">
                  <div className="section-icon-badge">
                    <FaDollarSign />
                  </div>
                  <h3>Financial Details</h3>
                </div>

                <div className="detail-row-customer">
                  <span className="label">Property Value</span>
                  <span className="value highlight">₹ {selectedPolicy.property_value?.toLocaleString('en-IN')}</span>
                </div>
                <div className="detail-row-customer">
                  <span className="label">Assets Value</span>
                  <span className="value">₹ {selectedPolicy.assets_value?.toLocaleString('en-IN')}</span>
                </div>
                <div className="detail-row-customer">
                  <span className="label">Coverage</span>
                  <span className="value">{selectedPolicy.coverage_percentage}%</span>
                </div>
                <div className="detail-row-customer">
                  <span className="label">Premium Amount</span>
                  <span className="value highlight bold">₹ {selectedPolicy.premium_amount?.toLocaleString('en-IN')}</span>
                </div>

                <div className="policy-detail-section">
                  <div className="section-icon-badge">
                    <FaCalendar />
                  </div>
                  <h3>Policy Period</h3>
                </div>

                <div className="detail-row-customer">
                  <span className="label">Start Date</span>
                  <span className="value">
                    {new Date(selectedPolicy.start_date).toLocaleDateString('en-IN', { 
                      day: '2-digit', 
                      month: 'long', 
                      year: 'numeric' 
                    })}
                  </span>
                </div>
                <div className="detail-row-customer">
                  <span className="label">End Date</span>
                  <span className="value">
                    {new Date(selectedPolicy.end_date).toLocaleDateString('en-IN', { 
                      day: '2-digit', 
                      month: 'long', 
                      year: 'numeric' 
                    })}
                  </span>
                </div>
                <div className="detail-row-customer">
                  <span className="label">Created On</span>
                  <span className="value">
                    {new Date(selectedPolicy.created_at).toLocaleDateString('en-IN', { 
                      day: '2-digit', 
                      month: 'long', 
                      year: 'numeric' 
                    })}
                  </span>
                </div>
              </div>

              <div className="modal-footer-customer">
                <button className="btn-secondary-customer" onClick={() => setSelectedPolicy(null)}>
                  Close
                </button>
                {selectedPolicy.status === "Active" && (
                  <button 
                    className="btn-primary-customer"
                    onClick={() => {
                      navigate("/customer/claims");
                      setSelectedPolicy(null);
                    }}
                  >
                    File a Claim
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </CustomerLayout>
  );
}

export default CustomerPolicies;