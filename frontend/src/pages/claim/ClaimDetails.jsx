import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import ClaimLayout from "../../layout/ClaimLayout";
import "./claim.css";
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

function ClaimDetails() {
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
      <ClaimLayout>
        <div className="loading-container-claim">
          <div className="spinner-large-claim"></div>
          <p>Loading claim details...</p>
        </div>
      </ClaimLayout>
    );
  }

  if (!claim) {
    return (
      <ClaimLayout>
        <div className="empty-state-claim">
          <FaFileAlt className="empty-icon-claim" />
          <h3>Claim Not Found</h3>
          <p>The requested claim could not be found</p>
          <button className="btn-primary-claim" onClick={() => navigate("/claim/view")}>
            Back to Claims
          </button>
        </div>
      </ClaimLayout>
    );
  }

  return (
    <ClaimLayout>
      <div className="claim-details-container">
        {/* Header */}
        <div className="details-header-claim">
          <button className="back-btn-claim" onClick={() => navigate("/claim/view")}>
            <FaArrowLeft /> Back to Claims
          </button>
          <div className="header-content-claim">
            <div className="header-icon-wrapper-claim">
              <FaFileAlt />
            </div>
            <div>
              <h1>Claim {claim.claim_number}</h1>
              <p>Complete claim information and processing history</p>
            </div>
          </div>
          <div 
            className="status-badge-large-claim"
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
        <div className="details-grid-claim">
          {/* Claim Information */}
          <div className="detail-card-claim">
            <div className="detail-card-header-claim">
              <FaFileAlt className="card-icon-claim" style={{ color: "#667eea" }} />
              <h3>Claim Information</h3>
            </div>
            <div className="detail-row-claim">
              <span className="detail-label-claim">Claim Number:</span>
              <span className="detail-value-claim">{claim.claim_number}</span>
            </div>
            <div className="detail-row-claim">
              <span className="detail-label-claim">Claim Type:</span>
              <span className="detail-value-claim">{claim.claim_type}</span>
            </div>
            <div className="detail-row-claim">
              <span className="detail-label-claim">Incident Date:</span>
              <span className="detail-value-claim">
                {new Date(claim.incident_date).toLocaleDateString('en-IN')}
              </span>
            </div>
            <div className="detail-row-claim">
              <span className="detail-label-claim">Claim Filed Date:</span>
              <span className="detail-value-claim">
                {new Date(claim.claim_date).toLocaleDateString('en-IN')}
              </span>
            </div>
          </div>

          {/* Customer Information */}
          <div className="detail-card-claim">
            <div className="detail-card-header-claim">
              <FaUser className="card-icon-claim" style={{ color: "#43a047" }} />
              <h3>Customer Information</h3>
            </div>
            <div className="detail-row-claim">
              <span className="detail-label-claim">Customer Name:</span>
              <span className="detail-value-claim">{claim.customer_name}</span>
            </div>
            <div className="detail-row-claim">
              <span className="detail-label-claim">Contact Number:</span>
              <span className="detail-value-claim">{claim.contact_number}</span>
            </div>
            <div className="detail-row-claim">
              <span className="detail-label-claim">Email:</span>
              <span className="detail-value-claim">{claim.email || "N/A"}</span>
            </div>
            <div className="detail-row-claim">
              <span className="detail-label-claim">Address:</span>
              <span className="detail-value-claim">{claim.address}</span>
            </div>
          </div>

          {/* Policy Information */}
          <div className="detail-card-claim">
            <div className="detail-card-header-claim">
              <FaInfoCircle className="card-icon-claim" style={{ color: "#fb8c00" }} />
              <h3>Policy Information</h3>
            </div>
            <div className="detail-row-claim">
              <span className="detail-label-claim">Policy ID:</span>
              <span className="detail-value-claim">#{claim.policy_id}</span>
            </div>
            <div className="detail-row-claim">
              <span className="detail-label-claim">Policy Group:</span>
              <span className="detail-value-claim">{claim.policy_group}</span>
            </div>
            <div className="detail-row-claim">
              <span className="detail-label-claim">Premium Amount:</span>
              <span className="detail-value-claim">
                ₹ {claim.premium_amount?.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="detail-row-claim">
              <span className="detail-label-claim">Policy Period:</span>
              <span className="detail-value-claim">
                {new Date(claim.policy_start_date).toLocaleDateString('en-IN')} to {new Date(claim.policy_end_date).toLocaleDateString('en-IN')}
              </span>
            </div>
          </div>

          {/* Financial Details */}
          <div className="detail-card-claim financial-card-claim">
            <div className="detail-card-header-claim">
              <FaDollarSign className="card-icon-claim" style={{ color: "#00897b" }} />
              <h3>Financial Details</h3>
            </div>
            <div className="detail-row-claim">
              <span className="detail-label-claim">Claimed Amount:</span>
              <span className="detail-value-claim highlight">
                ₹ {claim.claim_amount?.toLocaleString('en-IN')}
              </span>
            </div>
            {claim.approved_amount && (
              <div className="detail-row-claim">
                <span className="detail-label-claim">Approved Amount:</span>
                <span className="detail-value-claim highlight bold">
                  ₹ {claim.approved_amount?.toLocaleString('en-IN')}
                </span>
              </div>
            )}
            {claim.processed_date && (
              <div className="detail-row-claim">
                <span className="detail-label-claim">Processed Date:</span>
                <span className="detail-value-claim">
                  {new Date(claim.processed_date).toLocaleDateString('en-IN')}
                </span>
              </div>
            )}
            {claim.processed_by_username && (
              <div className="detail-row-claim">
                <span className="detail-label-claim">Processed By:</span>
                <span className="detail-value-claim">{claim.processed_by_username}</span>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="detail-card-claim full-width-claim">
            <div className="detail-card-header-claim">
              <FaInfoCircle className="card-icon-claim" style={{ color: "#9c27b0" }} />
              <h3>Incident Description</h3>
            </div>
            <div className="description-text-claim">
              {claim.description}
            </div>
          </div>

          {/* Rejection Reason (if rejected) */}
          {claim.status === "Rejected" && claim.rejection_reason && (
            <div className="detail-card-claim full-width-claim rejection-card-claim">
              <div className="detail-card-header-claim">
                <FaTimesCircle className="card-icon-claim" style={{ color: "#f44336" }} />
                <h3>Rejection Reason</h3>
              </div>
              <div className="rejection-text-claim">
                {claim.rejection_reason}
              </div>
            </div>
          )}

          {/* Claim History */}
          {claim.logs && claim.logs.length > 0 && (
            <div className="detail-card-claim full-width-claim">
              <div className="detail-card-header-claim">
                <FaHistory className="card-icon-claim" style={{ color: "#00acc1" }} />
                <h3>Claim History</h3>
              </div>
              <div className="claim-history-timeline">
                {claim.logs.map((log) => (
                  <div key={log.log_id} className="timeline-item">
                    <div className="timeline-icon">
                      {log.new_status === "Pending" && <FaClock />}
                      {log.new_status === "Approved" && <FaCheckCircle />}
                      {log.new_status === "Rejected" && <FaTimesCircle />}
                    </div>
                    <div className="timeline-content">
                      <h4>Status changed to {log.new_status}</h4>
                      <p>{log.comments}</p>
                      <small>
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
    </ClaimLayout>
  );
}

export default ClaimDetails;