import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import PolicyLayout from "../../layout/PolicyLayout";
import "./policy.css";
import {
  FaArrowLeft,
  FaUser,
  FaFileAlt,
  FaHome,
  FaMoneyBillWave,
  FaCalendar,
  FaShieldAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaClock
} from "react-icons/fa";

function PolicyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [policy, setPolicy] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchPolicy = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://127.0.0.1:5000/get-policies?search=${id}`,
        {
          headers: {
            Authorization: "Bearer " + token
          }
        }
      );

      if (res.data.length > 0) {
        setPolicy(res.data[0]);
      }
      setLoading(false);

    } catch (error) {
      console.error("Error fetching policy:", error);
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchPolicy();
  }, [fetchPolicy]);

  const getStatusIcon = (status) => {
    const icons = {
      Pending: <FaClock />,
      Active: <FaCheckCircle />,
      Rejected: <FaTimesCircle />,
      Expired: <FaTimesCircle />
    };
    return icons[status] || <FaFileAlt />;
  };

  const getStatusColor = (status) => {
    const colors = {
      Pending: "#fb8c00",
      Active: "#43a047",
      Rejected: "#f44336",
      Expired: "#757575"
    };
    return colors[status] || "#667eea";
  };

  if (loading) {
    return (
      <PolicyLayout>
        <div className="loading-container">
          <div className="spinner-large"></div>
          <p>Loading policy details...</p>
        </div>
      </PolicyLayout>
    );
  }

  if (!policy) {
    return (
      <PolicyLayout>
        <div className="empty-state">
          <FaFileAlt className="empty-icon" />
          <h3>Policy Not Found</h3>
          <p>The requested policy could not be found</p>
          <button className="btn-primary" onClick={() => navigate("/policy/view")}>
            Back to Policies
          </button>
        </div>
      </PolicyLayout>
    );
  }

  return (
    <PolicyLayout>
      <div className="policy-details-container">
        {/* Header */}
        <div className="details-header">
          <button className="back-btn" onClick={() => navigate("/policy/view")}>
            <FaArrowLeft /> Back to Policies
          </button>
          <div className="header-content">
            <div className="header-icon-wrapper">
              <FaFileAlt />
            </div>
            <div>
              <h1>Policy #{policy.policy_id}</h1>
              <p>Complete policy information and details</p>
            </div>
          </div>
          <div 
            className="status-badge-large"
            style={{ 
              color: getStatusColor(policy.status),
              borderColor: getStatusColor(policy.status)
            }}
          >
            {getStatusIcon(policy.status)}
            {policy.status}
          </div>
        </div>

        {/* Details Grid */}
        <div className="details-grid">
          {/* Customer Information */}
          <div className="detail-card">
            <div className="detail-card-header">
              <FaUser className="card-icon" style={{ color: "#667eea" }} />
              <h3>Customer Information</h3>
            </div>
            <div className="detail-row">
              <span className="detail-label">Customer Name:</span>
              <span className="detail-value">{policy.customer_name}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Customer ID:</span>
              <span className="detail-value">#{policy.customer_id}</span>
            </div>
          </div>

          {/* Policy Information */}
          <div className="detail-card">
            <div className="detail-card-header">
              <FaFileAlt className="card-icon" style={{ color: "#43a047" }} />
              <h3>Policy Information</h3>
            </div>
            <div className="detail-row">
              <span className="detail-label">Policy ID:</span>
              <span className="detail-value">#{policy.policy_id}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Policy Group:</span>
              <span className="detail-value">{policy.policy_group}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Construction Date:</span>
              <span className="detail-value">
                {new Date(policy.date_of_construction).toLocaleDateString('en-IN')}
              </span>
            </div>
          </div>

          {/* Property Details */}
          <div className="detail-card">
            <div className="detail-card-header">
              <FaHome className="card-icon" style={{ color: "#fb8c00" }} />
              <h3>Property Details</h3>
            </div>
            <div className="detail-row">
              <span className="detail-label">Property Value:</span>
              <span className="detail-value highlight">
                ₹ {policy.property_value?.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Assets Value:</span>
              <span className="detail-value highlight">
                ₹ {policy.assets_value?.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Total Value:</span>
              <span className="detail-value highlight bold">
                ₹ {(parseFloat(policy.property_value) + parseFloat(policy.assets_value)).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Coverage Details */}
          <div className="detail-card">
            <div className="detail-card-header">
              <FaShieldAlt className="card-icon" style={{ color: "#00acc1" }} />
              <h3>Coverage Details</h3>
            </div>
            <div className="detail-row">
              <span className="detail-label">Coverage Percentage:</span>
              <span className="detail-value">{policy.coverage_percentage}%</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Coverage Amount:</span>
              <span className="detail-value highlight">
                ₹ {((parseFloat(policy.property_value) + parseFloat(policy.assets_value)) * (policy.coverage_percentage / 100)).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Premium Details */}
          <div className="detail-card premium-card">
            <div className="detail-card-header">
              <FaMoneyBillWave className="card-icon" style={{ color: "#43a047" }} />
              <h3>Premium Information</h3>
            </div>
            <div className="premium-amount-display">
              <span className="premium-label">Annual Premium</span>
              <span className="premium-value">
                ₹ {policy.premium_amount?.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="premium-note">
              Premium calculated at 2% of coverage amount
            </div>
          </div>

          {/* Policy Duration */}
          <div className="detail-card">
            <div className="detail-card-header">
              <FaCalendar className="card-icon" style={{ color: "#e91e63" }} />
              <h3>Policy Duration</h3>
            </div>
            <div className="detail-row">
              <span className="detail-label">Start Date:</span>
              <span className="detail-value">
                {new Date(policy.start_date).toLocaleDateString('en-IN', { 
                  day: 'numeric', 
                  month: 'long', 
                  year: 'numeric' 
                })}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">End Date:</span>
              <span className="detail-value">
                {new Date(policy.end_date).toLocaleDateString('en-IN', { 
                  day: 'numeric', 
                  month: 'long', 
                  year: 'numeric' 
                })}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Duration:</span>
              <span className="detail-value">
                {Math.ceil((new Date(policy.end_date) - new Date(policy.start_date)) / (1000 * 60 * 60 * 24))} days
              </span>
            </div>
          </div>
        </div>
      </div>
    </PolicyLayout>
  );
}

export default PolicyDetails;