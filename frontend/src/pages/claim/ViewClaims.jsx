import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate, useSearchParams } from "react-router-dom";
import ClaimLayout from "../../layout/ClaimLayout";
import "./claim.css";
import {
  FaSearch,
  FaFilter,
  FaEye,
  FaCheckCircle,
  FaTimesCircle,
  FaChevronLeft,
  FaChevronRight,
  FaFileAlt,
  FaClock,
  FaEdit
} from "react-icons/fa";

function ViewClaims() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [claims, setClaims] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(searchParams.get("status") || "");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [statusForm, setStatusForm] = useState({
    status: "",
    approved_amount: "",
    rejection_reason: "",
    comments: ""
  });

  const fetchClaims = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Session expired. Please login again.");
        navigate("/");
        return;
      }

      const res = await axios.get(
        `http://127.0.0.1:5000/get-claims`,
        {
          params: {
            search: search,
            status: status,
            page: page
          },
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setClaims(res.data);
      setLoading(false);

    } catch (error) {
      console.error("Fetch claims error:", error);
      setLoading(false);
      
      if (error.response?.status === 401) {
        alert("Session expired. Please login again.");
        localStorage.clear();
        navigate("/");
      } else {
        setError(error.response?.data?.message || "Error fetching claims");
      }
    }
  }, [search, status, page, navigate]);

  useEffect(() => {
    fetchClaims();
  }, [fetchClaims]);

  const openStatusModal = (claim) => {
    setSelectedClaim(claim);
    setStatusForm({
      status: claim.status === "Pending" ? "" : claim.status,
      approved_amount: claim.approved_amount || claim.claim_amount,
      rejection_reason: claim.rejection_reason || "",
      comments: ""
    });
    setShowStatusModal(true);
  };

  const closeStatusModal = () => {
    setShowStatusModal(false);
    setSelectedClaim(null);
    setStatusForm({
      status: "",
      approved_amount: "",
      rejection_reason: "",
      comments: ""
    });
  };

  const handleStatusUpdate = async () => {
    if (!statusForm.status) {
      alert("Please select a status");
      return;
    }

    if (statusForm.status === "Approved" && !statusForm.approved_amount) {
      alert("Please enter approved amount");
      return;
    }

    if (statusForm.status === "Rejected" && !statusForm.rejection_reason) {
      alert("Please enter rejection reason");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await axios.put(
        "http://127.0.0.1:5000/update-claim-status",
        {
          claim_id: selectedClaim.claim_id,
          status: statusForm.status,
          approved_amount: statusForm.approved_amount || null,
          rejection_reason: statusForm.rejection_reason || null,
          comments: statusForm.comments
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      showNotification("success", `✅ Claim ${statusForm.status.toLowerCase()} successfully!`);
      closeStatusModal();
      fetchClaims();

    } catch (error) {
      console.error("Update claim error:", error);
      showNotification("error", `❌ ${error.response?.data?.message || "Error updating claim"}`);
    }
  };

  const showNotification = (type, message) => {
    const notification = document.createElement("div");
    notification.className = `notification ${type}`;
    notification.innerHTML = `
      <div class="notification-content">
        ${type === "success" 
          ? '<span class="notification-icon success-icon">✓</span>' 
          : '<span class="notification-icon error-icon">✕</span>'
        }
        <span>${message}</span>
      </div>
    `;
    document.body.appendChild(notification);

    setTimeout(() => notification.classList.add("show"), 10);

    setTimeout(() => {
      notification.classList.remove("show");
      setTimeout(() => document.body.removeChild(notification), 300);
    }, 3000);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      Pending: { color: "#fb8c00", bg: "#fff3e0", icon: <FaClock /> },
      Approved: { color: "#43a047", bg: "#e8f5e9", icon: <FaCheckCircle /> },
      Rejected: { color: "#f44336", bg: "#ffebee", icon: <FaTimesCircle /> }
    };

    const config = statusConfig[status] || statusConfig.Pending;

    return (
      <span 
        className="status-badge-claim" 
        style={{ 
          color: config.color, 
          backgroundColor: config.bg,
          border: `1px solid ${config.color}30`
        }}
      >
        {config.icon}
        {status}
      </span>
    );
  };

  return (
    <ClaimLayout>
      <div className="view-claims-container">
        {/* Header */}
        <div className="claim-page-header">
          <div className="header-left">
            <div className="header-icon-wrapper-claim">
              <FaFileAlt />
            </div>
            <div>
              <h1>All Claims</h1>
              <p>View and manage all insurance claims</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-card-claim">
          <div className="filter-group-claim">
            <div className="search-wrapper-claim">
              <FaSearch className="search-icon-claim" />
              <input
                type="text"
                placeholder="Search by Claim Number or Customer Name"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-input-claim"
              />
            </div>

            <div className="select-wrapper-claim">
              <FaFilter className="filter-icon-claim" />
              <select 
                value={status} 
                onChange={(e) => setStatus(e.target.value)}
                className="filter-select-claim"
              >
                <option value="">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <button 
              className="btn-filter-claim" 
              onClick={() => { setPage(1); fetchClaims(); }}
            >
              <FaFilter /> Apply Filters
            </button>
          </div>
        </div>

        {/* Claims Table */}
        <div className="table-card-claim">
          {error && (
            <div className="error-banner">
              <FaTimesCircle /> {error}
              <button onClick={fetchClaims}>Retry</button>
            </div>
          )}

          {loading ? (
            <div className="loading-state-claim">
              <div className="spinner-large-claim"></div>
              <p>Loading claims...</p>
            </div>
          ) : claims.length === 0 ? (
            <div className="empty-state-claim">
              <FaFileAlt className="empty-icon-claim" />
              <h3>No Claims Found</h3>
              <p>
                {search || status 
                  ? "Try adjusting your search or filter criteria" 
                  : "No claims have been filed yet"}
              </p>
              {(search || status) && (
                <button 
                  className="btn-primary-claim"
                  onClick={() => {
                    setSearch("");
                    setStatus("");
                    setPage(1);
                  }}
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="table-wrapper-claim">
              <table className="modern-table-claim">
                <thead>
                  <tr>
                    <th>Claim Number</th>
                    <th>Customer</th>
                    <th>Policy ID</th>
                    <th>Claim Type</th>
                    <th>Claim Amount</th>
                    <th>Approved Amount</th>
                    <th>Incident Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {claims.map((claim) => (
                    <tr key={claim.claim_id}>
                      <td>
                        <button
                          className="link-button-claim"
                          onClick={() => navigate(`/claim/details/${claim.claim_id}`)}
                        >
                          {claim.claim_number}
                        </button>
                      </td>
                      <td className="customer-cell-claim">
                        <div className="customer-avatar-claim">
                          {claim.customer_name?.charAt(0).toUpperCase() || "?"}
                        </div>
                        {claim.customer_name || "N/A"}
                      </td>
                      <td>#{claim.policy_id}</td>
                      <td>{claim.claim_type}</td>
                      <td className="amount-cell-claim">
                        ₹ {claim.claim_amount ? parseFloat(claim.claim_amount).toLocaleString('en-IN') : "0"}
                      </td>
                      <td className="amount-cell-claim approved">
                        {claim.approved_amount 
                          ? `₹ ${parseFloat(claim.approved_amount).toLocaleString('en-IN')}` 
                          : "-"}
                      </td>
                      <td>{claim.incident_date ? new Date(claim.incident_date).toLocaleDateString('en-IN') : "N/A"}</td>
                      <td>{getStatusBadge(claim.status)}</td>
                      <td>
                        <div className="action-buttons-claim">
                          <button
                            className="btn-icon-claim view"
                            onClick={() => navigate(`/claim/details/${claim.claim_id}`)}
                            title="View Details"
                          >
                            <FaEye />
                          </button>
                          {claim.status === "Pending" && (
                            <button
                              className="btn-icon-claim edit"
                              onClick={() => openStatusModal(claim)}
                              title="Update Status"
                            >
                              <FaEdit />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!loading && !error && claims.length > 0 && (
            <div className="pagination-claim">
              <button 
                className="pagination-btn-claim"
                disabled={page === 1} 
                onClick={() => setPage(page - 1)}
              >
                <FaChevronLeft /> Previous
              </button>

              <span className="page-info-claim">
                Page <strong>{page}</strong>
              </span>

              <button 
                className="pagination-btn-claim"
                disabled={claims.length < 10}
                onClick={() => setPage(page + 1)}
              >
                Next <FaChevronRight />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Status Update Modal */}
      {showStatusModal && (
        <div className="modal-overlay" onClick={closeStatusModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Update Claim Status</h3>
              <button className="modal-close" onClick={closeStatusModal}>×</button>
            </div>

            <div className="modal-body">
              <p className="modal-claim-info">
                <strong>Claim:</strong> {selectedClaim?.claim_number}<br />
                <strong>Customer:</strong> {selectedClaim?.customer_name}<br />
                <strong>Amount:</strong> ₹ {selectedClaim?.claim_amount?.toLocaleString('en-IN')}
              </p>

              <div className="input-group-claim">
                <label>New Status *</label>
                <select
                  value={statusForm.status}
                  onChange={(e) => setStatusForm({...statusForm, status: e.target.value})}
                >
                  <option value="">-- Select Status --</option>
                  <option value="Approved">✅ Approve</option>
                  <option value="Rejected">❌ Reject</option>
                </select>
              </div>

              {statusForm.status === "Approved" && (
                <div className="input-group-claim">
                  <label>Approved Amount (₹) *</label>
                  <input
                    type="number"
                    placeholder="Enter approved amount"
                    value={statusForm.approved_amount}
                    onChange={(e) => setStatusForm({...statusForm, approved_amount: e.target.value})}
                    max={selectedClaim?.claim_amount}
                  />
                  <small>Maximum: ₹ {selectedClaim?.claim_amount?.toLocaleString('en-IN')}</small>
                </div>
              )}

              {statusForm.status === "Rejected" && (
                <div className="input-group-claim">
                  <label>Rejection Reason *</label>
                  <textarea
                    placeholder="Enter reason for rejection"
                    value={statusForm.rejection_reason}
                    onChange={(e) => setStatusForm({...statusForm, rejection_reason: e.target.value})}
                    rows="3"
                  />
                </div>
              )}

              <div className="input-group-claim">
                <label>Comments</label>
                <textarea
                  placeholder="Additional comments (optional)"
                  value={statusForm.comments}
                  onChange={(e) => setStatusForm({...statusForm, comments: e.target.value})}
                  rows="2"
                />
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-cancel-claim" onClick={closeStatusModal}>
                Cancel
              </button>
              <button className="btn-submit-claim" onClick={handleStatusUpdate}>
                Update Status
              </button>
            </div>
          </div>
        </div>
      )}
    </ClaimLayout>
  );
}

export default ViewClaims;