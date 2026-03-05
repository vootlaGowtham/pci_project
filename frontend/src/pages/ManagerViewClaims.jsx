import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import ManagerLayout from "../layout/ManagerLayout";
import "../styles/ManagerViewPolicies.css";
import {
  FaSearch,
  FaFilter,
  FaEye,
  FaCheckCircle,
  FaTimesCircle,
  FaChevronLeft,
  FaChevronRight,
  FaFileAlt,
  FaClock
} from "react-icons/fa";

function ManagerViewClaims() {
  const navigate = useNavigate();
  const [claims, setClaims] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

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

      console.log("Fetching claims with params:", { search, status, page });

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

      console.log("Claims response:", res.data);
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

  const getStatusBadge = (status) => {
    const statusConfig = {
      Pending: { color: "#fb8c00", bg: "#fff3e0", icon: <FaClock /> },
      Approved: { color: "#43a047", bg: "#e8f5e9", icon: <FaCheckCircle /> },
      Rejected: { color: "#f44336", bg: "#ffebee", icon: <FaTimesCircle /> }
    };

    const config = statusConfig[status] || statusConfig.Pending;

    return (
      <span 
        className="status-badge-manager" 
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
    <ManagerLayout>
      <div className="manager-view-policies-container">
        {/* Header */}
        <div className="manager-policies-header">
          <div className="header-left">
            <div className="header-icon-wrapper">
              <FaFileAlt />
            </div>
            <div>
              <h1>All Insurance Claims</h1>
              <p>View and monitor all customer insurance claims</p>
            </div>
          </div>
        </div>

        {/* Filters Card */}
        <div className="filters-card-manager">
          <div className="filter-group-manager">
            <div className="search-wrapper-manager">
              <FaSearch className="search-icon-manager" />
              <input
                type="text"
                placeholder="Search by Claim Number or Customer Name"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-input-manager"
              />
            </div>

            <div className="select-wrapper-manager">
              <FaFilter className="filter-icon-manager" />
              <select 
                value={status} 
                onChange={(e) => setStatus(e.target.value)}
                className="filter-select-manager"
              >
                <option value="">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <button 
              className="btn-filter-manager" 
              onClick={() => { setPage(1); fetchClaims(); }}
            >
              <FaFilter /> Apply Filters
            </button>
          </div>
        </div>

        {/* Claims Table */}
        <div className="table-card-manager">
          {error && (
            <div className="error-banner">
              <FaTimesCircle /> {error}
              <button onClick={fetchClaims}>Retry</button>
            </div>
          )}

          {loading ? (
            <div className="loading-state-manager">
              <div className="spinner-large-manager"></div>
              <p>Loading claims...</p>
            </div>
          ) : claims.length === 0 ? (
            <div className="empty-state-manager">
              <FaFileAlt className="empty-icon-manager" />
              <h3>No Claims Found</h3>
              <p>
                {search || status 
                  ? "Try adjusting your search or filter criteria" 
                  : "No claims have been filed yet"}
              </p>
              {(search || status) && (
                <button 
                  className="btn-primary-manager"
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
            <div className="table-wrapper-manager">
              <table className="modern-table-manager">
                <thead>
                  <tr>
                    <th>Claim Number</th>
                    <th>Customer Name</th>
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
                          className="link-button-manager"
                          onClick={() => navigate(`/manager/claim-details/${claim.claim_id}`)}
                        >
                          {claim.claim_number}
                        </button>
                      </td>
                      <td className="customer-cell-manager">
                        <div className="customer-avatar-manager">
                          {claim.customer_name?.charAt(0).toUpperCase() || "?"}
                        </div>
                        {claim.customer_name || "N/A"}
                      </td>
                      <td>#{claim.policy_id}</td>
                      <td>{claim.claim_type}</td>
                      <td className="amount-cell-manager">
                        ₹ {claim.claim_amount ? parseFloat(claim.claim_amount).toLocaleString('en-IN') : "0"}
                      </td>
                      <td className="amount-cell-manager premium">
                        {claim.approved_amount 
                          ? `₹ ${parseFloat(claim.approved_amount).toLocaleString('en-IN')}` 
                          : "-"}
                      </td>
                      <td>{claim.incident_date ? new Date(claim.incident_date).toLocaleDateString('en-IN') : "N/A"}</td>
                      <td>{getStatusBadge(claim.status)}</td>
                      <td>
                        <div className="action-buttons-manager">
                          <button
                            className="btn-icon-manager view"
                            onClick={() => navigate(`/manager/claim-details/${claim.claim_id}`)}
                            title="View Details"
                          >
                            <FaEye />
                          </button>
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
            <div className="pagination-manager">
              <button 
                className="pagination-btn-manager"
                disabled={page === 1} 
                onClick={() => setPage(page - 1)}
              >
                <FaChevronLeft /> Previous
              </button>

              <span className="page-info-manager">
                Page <strong>{page}</strong>
              </span>

              <button 
                className="pagination-btn-manager"
                disabled={claims.length < 10}
                onClick={() => setPage(page + 1)}
              >
                Next <FaChevronRight />
              </button>
            </div>
          )}
        </div>
      </div>
    </ManagerLayout>
  );
}

export default ManagerViewClaims;