import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate, useSearchParams } from "react-router-dom";
import PolicyLayout from "../../layout/PolicyLayout";
import "./policy.css";
import {
  FaSearch,
  FaFilter,
  FaEye,
  FaCheckCircle,
  FaTimesCircle,
  FaChevronLeft,
  FaChevronRight,
  FaFileAlt
} from "react-icons/fa";

function ViewPolicies() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [policies, setPolicies] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(searchParams.get("status") || "");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const fetchPolicies = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://127.0.0.1:5000/get-policies?search=${search}&status=${status}&page=${page}`,
        {
          headers: {
            Authorization: "Bearer " + token
          }
        }
      );

      setPolicies(res.data);
      setLoading(false);

    } catch (error) {
      if (error.response && error.response.status === 401) {
        alert("Session expired. Please login again.");
        localStorage.clear();
        window.location.href = "/";
      }
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    fetchPolicies();
  }, [fetchPolicies]);

  const updateStatus = async (policy_id, newStatus) => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        "http://127.0.0.1:5000/update-policy-status",
        {
          policy_id: policy_id,
          status: newStatus
        },
        {
          headers: {
            Authorization: "Bearer " + token
          }
        }
      );

      showNotification("success", `✅ Policy ${newStatus === "Active" ? "approved" : "rejected"} successfully!`);
      fetchPolicies();

    } catch (error) {
      showNotification("error", "❌ Error updating policy status");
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
      Pending: { color: "#fb8c00", bg: "#fff3e0", icon: <FaFileAlt /> },
      Active: { color: "#43a047", bg: "#e8f5e9", icon: <FaCheckCircle /> },
      Rejected: { color: "#f44336", bg: "#ffebee", icon: <FaTimesCircle /> },
      Expired: { color: "#757575", bg: "#f5f5f5", icon: <FaTimesCircle /> }
    };

    const config = statusConfig[status] || statusConfig.Pending;

    return (
      <span 
        className="status-badge-new" 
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
    <PolicyLayout>
      <div className="view-policies-container">
        {/* Header */}
        <div className="policy-page-header">
          <div className="header-left">
            <div className="header-icon-wrapper">
              <FaFileAlt />
            </div>
            <div>
              <h1>All Policies</h1>
              <p>View, search, and manage all insurance policies</p>
            </div>
          </div>
        </div>

        {/* Filters Card */}
        <div className="filters-card">
          <div className="filter-group">
            <div className="search-wrapper">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search by Policy ID or Customer Name"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-input-modern"
              />
            </div>

            <div className="select-wrapper">
              <FaFilter className="filter-icon" />
              <select 
                value={status} 
                onChange={(e) => setStatus(e.target.value)}
                className="filter-select-modern"
              >
                <option value="">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Active">Active</option>
                <option value="Rejected">Rejected</option>
                <option value="Expired">Expired</option>
              </select>
            </div>

            <button 
              className="btn-filter" 
              onClick={() => { setPage(1); fetchPolicies(); }}
            >
              <FaFilter /> Apply Filters
            </button>
          </div>
        </div>

        {/* Policies Table */}
        <div className="table-card">
          {loading ? (
            <div className="loading-state">
              <div className="spinner-large"></div>
              <p>Loading policies...</p>
            </div>
          ) : policies.length === 0 ? (
            <div className="empty-state">
              <FaFileAlt className="empty-icon" />
              <h3>No Policies Found</h3>
              <p>Try adjusting your search or filter criteria</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="modern-table">
                <thead>
                  <tr>
                    <th>Policy ID</th>
                    <th>Customer Name</th>
                    <th>Policy Group</th>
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
                          className="link-button"
                          onClick={() => navigate(`/policy/details/${policy.policy_id}`)}
                        >
                          #{policy.policy_id}
                        </button>
                      </td>
                      <td className="customer-cell">
                        <div className="customer-avatar">
                          {policy.customer_name.charAt(0).toUpperCase()}
                        </div>
                        {policy.customer_name}
                      </td>
                      <td>{policy.policy_group}</td>
                      <td className="amount-cell">
                        ₹ {policy.premium_amount?.toLocaleString('en-IN')}
                      </td>
                      <td>{new Date(policy.start_date).toLocaleDateString('en-IN')}</td>
                      <td>{new Date(policy.end_date).toLocaleDateString('en-IN')}</td>
                      <td>{getStatusBadge(policy.status)}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="btn-icon view"
                            onClick={() => navigate(`/policy/details/${policy.policy_id}`)}
                            title="View Details"
                          >
                            <FaEye />
                          </button>
                          {policy.status === "Pending" && (
                            <>
                              <button
                                className="btn-icon approve"
                                onClick={() => updateStatus(policy.policy_id, "Active")}
                                title="Approve Policy"
                              >
                                <FaCheckCircle />
                              </button>
                              <button
                                className="btn-icon reject"
                                onClick={() => updateStatus(policy.policy_id, "Rejected")}
                                title="Reject Policy"
                              >
                                <FaTimesCircle />
                              </button>
                            </>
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
          {!loading && policies.length > 0 && (
            <div className="pagination-modern">
              <button 
                className="pagination-btn"
                disabled={page === 1} 
                onClick={() => setPage(page - 1)}
              >
                <FaChevronLeft /> Previous
              </button>

              <span className="page-info">
                Page <strong>{page}</strong>
              </span>

              <button 
                className="pagination-btn"
                disabled={policies.length < 10}
                onClick={() => setPage(page + 1)}
              >
                Next <FaChevronRight />
              </button>
            </div>
          )}
        </div>
      </div>
    </PolicyLayout>
  );
}

export default ViewPolicies;