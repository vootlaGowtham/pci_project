import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import ManagerLayout from "../layout/ManagerLayout";
import "../styles/ManagerViewPolicies.css";
import {
  FaArrowLeft,
  FaUser,
  FaFileAlt,
  FaDollarSign,
  FaCalendar,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaInfoCircle,
  FaHistory
} from "react-icons/fa";

function ManagerClaimDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchClaim = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://127.0.0.1:5000/get-claim/${id}`,
        {
          headers: {
            Authorization: "Bearer " + token
          }
        }
      );

      setClaim(res.data);
      setLoading(false);

    } catch (error) {
      console.error("Error fetching claim:", error);
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchClaim();
  }, [fetchClaim]);

  const getStatusIcon = (status) => {
    const icons = {
      Pending: <FaClock />,
      Approved: <FaCheckCircle />,
      Rejected: <FaTimesCircle />
    };
    return icons[status] || <FaFileAlt />;
  };

  const getStatusColor = (status) => {
    const colors = {
      Pending: "#fb8c00",
      Approved: "#43a047",
      Rejected: "#f44336"
    };
    return colors[status] || "#667eea";
  };

  if (loading) {
    return (
      <ManagerLayout>
        <div className="loading-container-manager">
          <div className="spinner-large-manager"></div>
          <p>Loading claim details...</p>
        </div>
      </ManagerLayout>
    );
  }

  if (!claim) {
    return (
      <ManagerLayout>
        <div className="empty-state-manager">
          <FaFileAlt className="empty-icon-manager" />
          <h3>Claim Not Found</h3>
          <p>The requested claim could not be found</p>
          <button className="btn-primary-manager" onClick={() => navigate("/manager/view-claims")}>
            Back to Claims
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
          <button className="back-btn-manager" onClick={() => navigate("/manager/view-claims")}>
            <FaArrowLeft /> Back to Claims
          </button>
          <div className="header-content-manager">
            <div className="header-icon-wrapper-manager">
              <FaFileAlt />
            </div>
            <div>
              <h1>Claim {claim.claim_number}</h1>
              <p>Complete claim information and processing history</p>
            </div>
          </div>
          <div 
            className="status-badge-large-manager"
            style={{ 
              color: getStatusColor(claim.status),
              borderColor: getStatusColor(claim.status)
            }}
          >
            {getStatusIcon(claim.status)}
            {claim.status}
          </div>
        </div>

        {/* Details Grid */}
        <div className="details-grid-manager">
          {/* Claim Information */}
          <div className="detail-card-manager">
            <div className="detail-card-header-manager">
              <FaFileAlt className="card-icon-manager" style={{ color: "#667eea" }} />
              <h3>Claim Information</h3>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Claim Number:</span>
              <span className="detail-value-manager">{claim.claim_number}</span>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Claim Type:</span>
              <span className="detail-value-manager">{claim.claim_type}</span>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Incident Date:</span>
              <span className="detail-value-manager">
                {new Date(claim.incident_date).toLocaleDateString('en-IN')}
              </span>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Claim Filed Date:</span>
              <span className="detail-value-manager">
                {new Date(claim.claim_date).toLocaleDateString('en-IN')}
              </span>
            </div>
          </div>

          {/* Customer Information */}
          <div className="detail-card-manager">
            <div className="detail-card-header-manager">
              <FaUser className="card-icon-manager" style={{ color: "#43a047" }} />
              <h3>Customer Information</h3>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Customer Name:</span>
              <span className="detail-value-manager">{claim.customer_name}</span>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Contact Number:</span>
              <span className="detail-value-manager">{claim.contact_number}</span>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Email:</span>
              <span className="detail-value-manager">{claim.email || "N/A"}</span>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Address:</span>
              <span className="detail-value-manager">{claim.address}</span>
            </div>
          </div>

          {/* Policy Information */}
          <div className="detail-card-manager">
            <div className="detail-card-header-manager">
              <FaInfoCircle className="card-icon-manager" style={{ color: "#fb8c00" }} />
              <h3>Policy Information</h3>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Policy ID:</span>
              <span className="detail-value-manager">#{claim.policy_id}</span>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Policy Group:</span>
              <span className="detail-value-manager">{claim.policy_group}</span>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Premium Amount:</span>
              <span className="detail-value-manager">
                ₹ {claim.premium_amount?.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Policy Period:</span>
              <span className="detail-value-manager">
                {new Date(claim.policy_start_date).toLocaleDateString('en-IN')} to {new Date(claim.policy_end_date).toLocaleDateString('en-IN')}
              </span>
            </div>
          </div>

          {/* Financial Details */}
          <div className="detail-card-manager premium-card-manager">
            <div className="detail-card-header-manager">
              <FaDollarSign className="card-icon-manager" style={{ color: "#00897b" }} />
              <h3>Financial Details</h3>
            </div>
            <div className="detail-row-manager">
              <span className="detail-label-manager">Claimed Amount:</span>
              <span className="detail-value-manager highlight">
                ₹ {claim.claim_amount?.toLocaleString('en-IN')}
              </span>
            </div>
            {claim.approved_amount && (
              <div className="detail-row-manager">
                <span className="detail-label-manager">Approved Amount:</span>
                <span className="detail-value-manager highlight bold">
                  ₹ {claim.approved_amount?.toLocaleString('en-IN')}
                </span>
              </div>
            )}
            {claim.processed_date && (
              <div className="detail-row-manager">
                <span className="detail-label-manager">Processed Date:</span>
                <span className="detail-value-manager">
                  {new Date(claim.processed_date).toLocaleDateString('en-IN')}
                </span>
              </div>
            )}
            {claim.processed_by_username && (
              <div className="detail-row-manager">
                <span className="detail-label-manager">Processed By:</span>
                <span className="detail-value-manager">{claim.processed_by_username}</span>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="detail-card-manager" style={{ gridColumn: "1 / -1" }}>
            <div className="detail-card-header-manager">
              <FaInfoCircle className="card-icon-manager" style={{ color: "#9c27b0" }} />
              <h3>Incident Description</h3>
            </div>
            <div className="premium-note-manager" style={{ textAlign: "left", fontStyle: "normal" }}>
              {claim.description}
            </div>
          </div>

          {/* Rejection Reason (if rejected) */}
          {claim.status === "Rejected" && claim.rejection_reason && (
            <div className="detail-card-manager" style={{ gridColumn: "1 / -1", background: "linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%)", borderLeft: "5px solid #f44336" }}>
              <div className="detail-card-header-manager">
                <FaTimesCircle className="card-icon-manager" style={{ color: "#f44336" }} />
                <h3>Rejection Reason</h3>
              </div>
              <div className="premium-note-manager" style={{ textAlign: "left", fontStyle: "normal", color: "#c62828", fontWeight: "500" }}>
                {claim.rejection_reason}
              </div>
            </div>
          )}

          {/* Claim History */}
          {claim.logs && claim.logs.length > 0 && (
            <div className="detail-card-manager" style={{ gridColumn: "1 / -1" }}>
              <div className="detail-card-header-manager">
                <FaHistory className="card-icon-manager" style={{ color: "#00acc1" }} />
                <h3>Claim History</h3>
              </div>
              <div style={{ padding: "20px 0" }}>
                {claim.logs.map((log, index) => (
                  <div key={log.log_id} style={{ 
                    display: "flex", 
                    gap: "20px", 
                    marginBottom: index !== claim.logs.length - 1 ? "25px" : "0",
                    position: "relative"
                  }}>
                    {index !== claim.logs.length - 1 && (
                      <div style={{
                        position: "absolute",
                        left: "20px",
                        top: "50px",
                        width: "2px",
                        height: "calc(100% - 30px)",
                        background: "#e0e0e0"
                      }}></div>
                    )}
                    <div style={{
                      width: "40px",
                      height: "40px",
                      background: log.new_status === "Pending" ? "#fb8c00" : log.new_status === "Approved" ? "#43a047" : "#f44336",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "1.2rem",
                      color: "white",
                      flexShrink: 0,
                      zIndex: 1
                    }}>
                      {log.new_status === "Pending" && <FaClock />}
                      {log.new_status === "Approved" && <FaCheckCircle />}
                      {log.new_status === "Rejected" && <FaTimesCircle />}
                    </div>
                    <div style={{ flex: 1, padding: "15px", background: "#f8f9fa", borderRadius: "10px" }}>
                      <h4 style={{ fontSize: "1rem", color: "#333", marginBottom: "8px" }}>
                        Status changed to {log.new_status}
                      </h4>
                      <p style={{ fontSize: "0.9rem", color: "#666", marginBottom: "8px" }}>
                        {log.comments}
                      </p>
                      <small style={{ fontSize: "0.8rem", color: "#999" }}>
                        By {log.changed_by_username} on {new Date(log.changed_at).toLocaleString('en-IN')}
                      </small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </ManagerLayout>
  );
}

export default ManagerClaimDetails;