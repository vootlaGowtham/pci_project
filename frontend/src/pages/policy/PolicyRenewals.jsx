import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import PolicyLayout from "../../layout/PolicyLayout";
import "../../styles/PolicyRenewals.css";
import {
  FaSearch,
  FaSync,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaCalendarAlt,
  FaMoneyBillWave
} from "react-icons/fa";

function PolicyRenewals() {
  const navigate = useNavigate();
  const [renewablePolicies, setRenewablePolicies] = useState([]);
  const [renewals, setRenewals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchPolicyId, setSearchPolicyId] = useState("");
  const [searchCustomerName, setSearchCustomerName] = useState("");
  const [activeTab, setActiveTab] = useState("renewable"); // renewable, renewals
  const [filterStatus, setFilterStatus] = useState("");

  useEffect(() => {
    if (activeTab === "renewable") {
      fetchRenewablePolicies();
    } else {
      fetchRenewals();
    }
  }, [activeTab, filterStatus]);

  const fetchRenewablePolicies = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const params = {};
      if (searchPolicyId) params.policy_id = searchPolicyId;
      if (searchCustomerName) params.customer_name = searchCustomerName;

      const res = await axios.get("http://127.0.0.1:5000/get-renewable-policies", {
        headers: { Authorization: `Bearer ${token}` },
        params
      });

      setRenewablePolicies(res.data);
    } catch (error) {
      console.error("Error fetching renewable policies:", error);
      alert(error.response?.data?.message || "Error loading renewable policies");
    } finally {
      setLoading(false);
    }
  };

  const fetchRenewals = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const params = {};
      if (filterStatus) params.status = filterStatus;

      const res = await axios.get("http://127.0.0.1:5000/get-renewals", {
        headers: { Authorization: `Bearer ${token}` },
        params
      });

      setRenewals(res.data);
    } catch (error) {
      console.error("Error fetching renewals:", error);
      alert(error.response?.data?.message || "Error loading renewals");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchRenewablePolicies();
  };

  const handleCreateRenewal = async (policyId) => {
    if (!window.confirm("Create renewal request for this policy?")) return;

    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        "http://127.0.0.1:5000/create-renewal",
        { policy_id: policyId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(`✅ ${res.data.message}\nRenewal Number: ${res.data.renewal_number}`);
      fetchRenewablePolicies();
      setActiveTab("renewals");
    } catch (error) {
      console.error("Error creating renewal:", error);
      alert(error.response?.data?.message || "Error creating renewal");
    }
  };

  const handleUpdateRenewalStatus = async (renewalId, status) => {
    if (!window.confirm(`${status} this renewal?`)) return;

    try {
      const token = localStorage.getItem("token");
      await axios.put(
        "http://127.0.0.1:5000/update-renewal-status",
        { renewal_id: renewalId, status },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(`✅ Renewal ${status.toLowerCase()} successfully!`);
      fetchRenewals();
    } catch (error) {
      console.error("Error updating renewal:", error);
      alert(error.response?.data?.message || "Error updating renewal status");
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      Pending: { color: "#ff9800", icon: <FaClock /> },
      Approved: { color: "#4caf50", icon: <FaCheckCircle /> },
      Rejected: { color: "#f44336", icon: <FaTimesCircle /> }
    };
    const badge = badges[status] || { color: "#999", icon: <FaClock /> };
    return (
      <span className="status-badge" style={{ backgroundColor: badge.color }}>
        {badge.icon} {status}
      </span>
    );
  };

  return (
    <PolicyLayout>
      <div className="renewals-container">
        <div className="page-header">
          <div className="header-left">
            <FaSync className="header-icon" />
            <div>
              <h1>Policy Renewals</h1>
              <p>Manage policy renewals and extensions</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button
            className={`tab ${activeTab === "renewable" ? "active" : ""}`}
            onClick={() => setActiveTab("renewable")}
          >
            Renewable Policies
          </button>
          <button
            className={`tab ${activeTab === "renewals" ? "active" : ""}`}
            onClick={() => setActiveTab("renewals")}
          >
            Renewal Requests
          </button>
        </div>

        {/* Renewable Policies Tab */}
        {activeTab === "renewable" && (
          <>
            {/* Search */}
            <div className="search-section">
              <div className="search-inputs">
                <input
                  type="text"
                  placeholder="Search by Policy ID..."
                  value={searchPolicyId}
                  onChange={(e) => setSearchPolicyId(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                />
                <input
                  type="text"
                  placeholder="Search by Customer Name..."
                  value={searchCustomerName}
                  onChange={(e) => setSearchCustomerName(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                />
                <button onClick={handleSearch} className="search-btn">
                  <FaSearch /> Search
                </button>
              </div>
            </div>

            {/* Renewable Policies List */}
            {loading ? (
              <div className="loading">Loading...</div>
            ) : (
              <div className="policies-grid">
                {renewablePolicies.length === 0 ? (
                  <div className="no-data">No renewable policies found</div>
                ) : (
                  renewablePolicies.map((policy) => (
                    <div key={policy.policy_id} className="policy-card">
                      <div className="card-header">
                        <h3>Policy #{policy.policy_id}</h3>
                        <span className={`expiry-badge ${policy.days_to_expiry <= 30 ? "urgent" : ""}`}>
                          {policy.days_to_expiry} days to expiry
                        </span>
                      </div>

                      <div className="card-body">
                        <div className="info-row">
                          <strong>Customer:</strong>
                          <span>{policy.customer_name}</span>
                        </div>
                        <div className="info-row">
                          <strong>Policy Group:</strong>
                          <span>{policy.policy_group}</span>
                        </div>
                        <div className="info-row">
                          <strong>Current Premium:</strong>
                          <span>₹{policy.premium_amount?.toLocaleString()}</span>
                        </div>
                        <div className="info-row">
                          <strong>Renewal Amount:</strong>
                          <span className="renewal-amount">
                            ₹{policy.renewal_amount?.toLocaleString()}
                          </span>
                        </div>
                        <div className="info-row">
                          <strong>End Date:</strong>
                          <span>{policy.end_date}</span>
                        </div>
                        <div className="info-row">
                          <strong>Renewal Count:</strong>
                          <span>{policy.renewal_count || 0}</span>
                        </div>
                      </div>

                      <div className="card-footer">
                        {policy.can_renew ? (
                          <button
                            className="renew-btn"
                            onClick={() => handleCreateRenewal(policy.policy_id)}
                          >
                            <FaSync /> Create Renewal
                          </button>
                        ) : (
                          <span className="info-text">
                            Can renew 60 days before expiry
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}

        {/* Renewal Requests Tab */}
        {activeTab === "renewals" && (
          <>
            {/* Filter */}
            <div className="filter-section">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="filter-select"
              >
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            {/* Renewals Table */}
            {loading ? (
              <div className="loading">Loading...</div>
            ) : (
              <div className="table-container">
                <table className="renewals-table">
                  <thead>
                    <tr>
                      <th>Renewal #</th>
                      <th>Policy ID</th>
                      <th>Customer</th>
                      <th>Original End</th>
                      <th>Renewal Period</th>
                      <th>Renewal Amount</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {renewals.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="no-data">
                          No renewal requests found
                        </td>
                      </tr>
                    ) : (
                      renewals.map((renewal) => (
                        <tr key={renewal.renewal_id}>
                          <td>{renewal.renewal_number}</td>
                          <td>#{renewal.policy_id}</td>
                          <td>{renewal.customer_name}</td>
                          <td>{renewal.original_end_date}</td>
                          <td>
                            {renewal.renewal_start_date} to {renewal.renewal_end_date}
                          </td>
                          <td>₹{renewal.renewal_amount?.toLocaleString()}</td>
                          <td>{getStatusBadge(renewal.status)}</td>
                          <td>
                            {renewal.status === "Pending" && (
                              <div className="action-buttons">
                                <button
                                  className="approve-btn"
                                  onClick={() =>
                                    handleUpdateRenewalStatus(renewal.renewal_id, "Approved")
                                  }
                                >
                                  <FaCheckCircle /> Approve
                                </button>
                                <button
                                  className="reject-btn"
                                  onClick={() =>
                                    handleUpdateRenewalStatus(renewal.renewal_id, "Rejected")
                                  }
                                >
                                  <FaTimesCircle /> Reject
                                </button>
                              </div>
                            )}
                            {renewal.status !== "Pending" && (
                              <span className="processed-text">
                                {renewal.processed_by_username}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </PolicyLayout>
  );
}

export default PolicyRenewals;