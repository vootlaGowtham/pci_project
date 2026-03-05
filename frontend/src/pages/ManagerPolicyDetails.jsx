import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import ManagerLayout from "../layout/ManagerLayout";
import "../styles/ManagerViewPolicies.css";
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

function ManagerPolicyDetails() {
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
      <ManagerLayout>
        <div className="loading-container-manager">
          <div className="spinner-large-manager"></div>
          <p>Loading policy details...</p>
        </div>
      </ManagerLayout>
    );
  }

  if (!policy) {
    return (
      <ManagerLayout>
        <div className="empty-state-manager">
          <FaFileAlt className="empty-icon-manager" />
          <h3>Policy Not Found</h3>
          <p>The requested policy could not be found</p>
          <button className="btn-primary-manager" onClick={() => navigate("/manager/view-policies")}>
            Back to Policies
          </button>
        </div>
      </ManagerLayout>
    );
  }

  return (
    <ManagerLayout>
      <div className="manager-policy-details-container">
        {/* Header */}
        <div className="details-header-manager">
          <button className="back-btn-manager" onClick={() => navigate("/manager/view-policies")}>
            <FaArrowLeft /> Back to Policies
          </button>
          <div className="header-content-manager">
            <div className="header-icon-wrapper-manager">
              <FaFileAlt />
            </div>
            <div>
              <h1>Policy #{policy.policy_id}</h1>
              <p>Complete policy information and details</p>
            </div>
          </div>
          <div 
            className="status-badge-large-manager"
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
        <div className="details-grid-manager">
          {/* Customer Information */}
          <div className="detail-card-manager">
            <div className="detail-card-header-manager">
              <FaUser className="card-icon-manager" style={{ color: "#667eea" }} />
              <h3>Customer Information</h3>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Customer Name:</span>
              <span className="detail-value-manager">{policy.customer_name}</span>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Customer ID:</span>
              <span className="detail-value-manager">#{policy.customer_id}</span>
            </div>
          </div>

          {/* Policy Information */}
          <div className="detail-card-manager">
            <div className="detail-card-header-manager">
              <FaFileAlt className="card-icon-manager" style={{ color: "#43a047" }} />
              <h3>Policy Information</h3>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Policy ID:</span>
              <span className="detail-value-manager">#{policy.policy_id}</span>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Policy Group:</span>
              <span className="detail-value-manager">{policy.policy_group}</span>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Construction Date:</span>
              <span className="detail-value-manager">
                {new Date(policy.date_of_construction).toLocaleDateString('en-IN')}
              </span>
            </div>
          </div>

          {/* Property Details */}
          <div className="detail-card-manager">
            <div className="detail-card-header-manager">
              <FaHome className="card-icon-manager" style={{ color: "#fb8c00" }} />
              <h3>Property Details</h3>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Property Value:</span>
              <span className="detail-value-manager highlight">
                ₹ {policy.property_value?.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Assets Value:</span>
              <span className="detail-value-manager highlight">
                ₹ {policy.assets_value?.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Total Value:</span>
              <span className="detail-value-manager highlight bold">
                ₹ {(parseFloat(policy.property_value) + parseFloat(policy.assets_value)).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Coverage Details */}
          <div className="detail-card-manager">
            <div className="detail-card-header-manager">
              <FaShieldAlt className="card-icon-manager" style={{ color: "#00acc1" }} />
              <h3>Coverage Details</h3>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Coverage Percentage:</span>
              <span className="detail-value-manager">{policy.coverage_percentage}%</span>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Coverage Amount:</span>
              <span className="detail-value-manager highlight">
                ₹ {((parseFloat(policy.property_value) + parseFloat(policy.assets_value)) * (policy.coverage_percentage / 100)).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Premium Details */}
          <div className="detail-card-manager premium-card-manager">
            <div className="detail-card-header-manager">
              <FaMoneyBillWave className="card-icon-manager" style={{ color: "#43a047" }} />
              <h3>Premium Information</h3>
            </div>
            <div className="premium-amount-display-manager">
              <span className="premium-label-manager">Annual Premium</span>
              <span className="premium-value-manager">
                ₹ {policy.premium_amount?.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="premium-note-manager">
              Premium calculated at 2% of coverage amount
            </div>
          </div>

          {/* Policy Duration */}
          <div className="detail-card-manager">
            <div className="detail-card-header-manager">
              <FaCalendar className="card-icon-manager" style={{ color: "#e91e63" }} />
              <h3>Policy Duration</h3>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Start Date:</span>
              <span className="detail-value-manager">
                {new Date(policy.start_date).toLocaleDateString('en-IN', { 
                  day: 'numeric', 
                  month: 'long', 
                  year: 'numeric' 
                })}
              </span>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">End Date:</span>
              <span className="detail-value-manager">
                {new Date(policy.end_date).toLocaleDateString('en-IN', { 
                  day: 'numeric', 
                  month: 'long', 
                  year: 'numeric' 
                })}
              </span>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Duration:</span>
              <span className="detail-value-manager">
                {Math.ceil((new Date(policy.end_date) - new Date(policy.start_date)) / (1000 * 60 * 60 * 24))} days
              </span>
            </div>
          </div>
        </div>
      </div>
    </ManagerLayout>
  );
}

export default ManagerPolicyDetails;