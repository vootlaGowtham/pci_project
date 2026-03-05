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

function ManagerViewPolicies() {
  const navigate = useNavigate();
  const [policies, setPolicies] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPolicies = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Session expired. Please login again.");
        navigate("/");
        return;
      }

      console.log("Fetching policies with params:", { search, status, page });

      const res = await axios.get(
        `http://127.0.0.1:5000/get-policies`,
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

      console.log("Policies response:", res.data);
      setPolicies(res.data);
      setLoading(false);

    } catch (error) {
      console.error("Fetch policies error:", error);
      console.error("Error response:", error.response);
      
      setLoading(false);
      
      if (error.response) {
        if (error.response.status === 401) {
          alert("Session expired. Please login again.");
          localStorage.clear();
          navigate("/");
        } else {
          setError(error.response.data?.message || "Error fetching policies");
        }
      } else if (error.request) {
        setError("No response from server. Please check if backend is running.");
      } else {
        setError(error.message);
      }
    }
  }, [search, status, page, navigate]);

  useEffect(() => {
    fetchPolicies();
  }, [fetchPolicies]);

  const getStatusBadge = (status) => {
    const statusConfig = {
      Pending: { color: "#fb8c00", bg: "#fff3e0", icon: <FaClock /> },
      Active: { color: "#43a047", bg: "#e8f5e9", icon: <FaCheckCircle /> },
      Rejected: { color: "#f44336", bg: "#ffebee", icon: <FaTimesCircle /> },
      Expired: { color: "#757575", bg: "#f5f5f5", icon: <FaTimesCircle /> }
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
              <h1>All Insurance Policies</h1>
              <p>View and monitor all customer insurance policies</p>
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
                placeholder="Search by Policy ID or Customer Name"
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
                <option value="Active">Active</option>
                <option value="Rejected">Rejected</option>
                <option value="Expired">Expired</option>
              </select>
            </div>

            <button 
              className="btn-filter-manager" 
              onClick={() => { setPage(1); fetchPolicies(); }}
            >
              <FaFilter /> Apply Filters
            </button>
          </div>
        </div>

        {/* Policies Table */}
        <div className="table-card-manager">
          {error && (
            <div className="error-banner">
              <FaTimesCircle /> {error}
              <button onClick={fetchPolicies}>Retry</button>
            </div>
          )}

          {loading ? (
            <div className="loading-state-manager">
              <div className="spinner-large-manager"></div>
              <p>Loading policies...</p>
            </div>
          ) : policies.length === 0 ? (
            <div className="empty-state-manager">
              <FaFileAlt className="empty-icon-manager" />
              <h3>No Policies Found</h3>
              <p>
                {search || status 
                  ? "Try adjusting your search or filter criteria" 
                  : "No policies have been created yet"}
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
                    <th>Policy ID</th>
                    <th>Customer Name</th>
                    <th>Policy Group</th>
                    <th>Property Value</th>
                    <th>Premium Amount</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {policies.map((policy) => (
                    <tr key={policy.policy_id}>
                      <td>
                        <button
                          className="link-button-manager"
                          onClick={() => navigate(`/manager/policy-details/${policy.policy_id}`)}
                        >
                          #{policy.policy_id}
                        </button>
                      </td>
                      <td className="customer-cell-manager">
                        <div className="customer-avatar-manager">
                          {policy.customer_name?.charAt(0).toUpperCase() || "?"}
                        </div>
                        {policy.customer_name || "N/A"}
                      </td>
                      <td>{policy.policy_group || "N/A"}</td>
                      <td className="amount-cell-manager">
                        ₹ {policy.property_value ? parseFloat(policy.property_value).toLocaleString('en-IN') : "0"}
                      </td>
                      <td className="amount-cell-manager premium">
                        ₹ {policy.premium_amount ? parseFloat(policy.premium_amount).toLocaleString('en-IN') : "0"}
                      </td>
                      <td>{policy.start_date ? new Date(policy.start_date).toLocaleDateString('en-IN') : "N/A"}</td>
                      <td>{policy.end_date ? new Date(policy.end_date).toLocaleDateString('en-IN') : "N/A"}</td>
                      <td>{getStatusBadge(policy.status)}</td>
                      <td>
                        <div className="action-buttons-manager">
                          <button
                            className="btn-icon-manager view"
                            onClick={() => navigate(`/manager/policy-details/${policy.policy_id}`)}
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
          {!loading && !error && policies.length > 0 && (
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
                disabled={policies.length < 10}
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

export default ManagerViewPolicies;