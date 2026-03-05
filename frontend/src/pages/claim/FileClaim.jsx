import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import ClaimLayout from "../../layout/ClaimLayout";
import "./claim.css";
import {
  FaFileAlt,
  FaSearch,
  FaDollarSign,
  FaCalendar,
  FaExclamationTriangle,
  FaCheckCircle,
  FaTimesCircle
} from "react-icons/fa";

function FileClaim() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    policy_id: "",
    claim_type: "",
    claim_amount: "",
    incident_date: "",
    description: ""
  });

  const [policies, setPolicies] = useState([]);
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [searchPolicy, setSearchPolicy] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchActivePolicies();
  }, []);

  const fetchActivePolicies = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `http://127.0.0.1:5000/get-active-policies?search=${searchPolicy}`,
        {
          headers: {
            Authorization: "Bearer " + token
          }
        }
      );
      setPolicies(res.data);
    } catch (error) {
      console.error("Error fetching policies:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ""
      });
    }
  };

  const handlePolicySelect = (policy) => {
    setFormData({
      ...formData,
      policy_id: policy.policy_id
    });
    setSelectedPolicy(policy);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.policy_id) {
      newErrors.policy_id = "Please select a policy";
    }

    if (!formData.claim_type) {
      newErrors.claim_type = "Claim type is required";
    }

    if (!formData.claim_amount) {
      newErrors.claim_amount = "Claim amount is required";
    } else if (parseFloat(formData.claim_amount) <= 0) {
      newErrors.claim_amount = "Claim amount must be greater than 0";
    }

    if (!formData.incident_date) {
      newErrors.incident_date = "Incident date is required";
    }

    if (!formData.description || formData.description.trim().length < 10) {
      newErrors.description = "Description must be at least 10 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showNotification("error", "Please fix all errors");
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      const response = await axios.post(
        "http://127.0.0.1:5000/file-claim",
        formData,
        {
          headers: {
            Authorization: "Bearer " + token,
            "Content-Type": "application/json"
          }
        }
      );

      showNotification("success", `✅ Claim filed successfully! Claim Number: ${response.data.claim_number}`);

      setTimeout(() => {
        navigate("/claim/view");
      }, 2000);

    } catch (error) {
      console.error("File claim error:", error);
      const errorMsg = error.response?.data?.message || "Error filing claim";
      showNotification("error", `❌ ${errorMsg}`);
    } finally {
      setLoading(false);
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
    }, 5000);
  };

  const claimTypes = [
    { value: "Property Damage", icon: "🏠" },
    { value: "Fire", icon: "🔥" },
    { value: "Theft", icon: "🔓" },
    { value: "Natural Disaster", icon: "🌪️" },
    { value: "Water Damage", icon: "💧" },
    { value: "Other", icon: "📋" }
  ];

  return (
    <ClaimLayout>
      <div className="file-claim-container">
        <div className="claim-page-header">
          <div className="header-left">
            <div className="header-icon-wrapper-claim">
              <FaFileAlt />
            </div>
            <div>
              <h1>File New Claim</h1>
              <p>Submit a new insurance claim for processing</p>
            </div>
          </div>
        </div>

        <div className="file-claim-form-wrapper">
          <form onSubmit={handleSubmit} className="claim-form">
            
            {/* Policy Selection */}
            <div className="form-section-claim">
              <h3 className="section-title-claim">
                <span className="section-icon-claim">🔍</span>
                Select Policy
              </h3>

              <div className="policy-search">
                <FaSearch className="search-icon-inline" />
                <input
                  type="text"
                  placeholder="Search by Policy ID or Customer Name"
                  value={searchPolicy}
                  onChange={(e) => setSearchPolicy(e.target.value)}
                  onKeyUp={fetchActivePolicies}
                />
              </div>

              {selectedPolicy ? (
                <div className="selected-policy-card">
                  <div className="policy-info">
                    <h4>Selected Policy</h4>
                    <p><strong>Policy ID:</strong> #{selectedPolicy.policy_id}</p>
                    <p><strong>Customer:</strong> {selectedPolicy.customer_name}</p>
                    <p><strong>Policy Group:</strong> {selectedPolicy.policy_group}</p>
                    <p><strong>Premium:</strong> ₹ {selectedPolicy.premium_amount?.toLocaleString('en-IN')}</p>
                  </div>
                  <button
                    type="button"
                    className="btn-change-policy"
                    onClick={() => setSelectedPolicy(null)}
                  >
                    Change Policy
                  </button>
                </div>
              ) : (
                <div className="policy-list">
                  {policies.length === 0 ? (
                    <p className="no-policies">No active policies found</p>
                  ) : (
                    policies.slice(0, 5).map((policy) => (
                      <div
                        key={policy.policy_id}
                        className="policy-item"
                        onClick={() => handlePolicySelect(policy)}
                      >
                        <div className="policy-item-icon">📋</div>
                        <div className="policy-item-details">
                          <h4>Policy #{policy.policy_id}</h4>
                          <p>{policy.customer_name} - {policy.policy_group}</p>
                        </div>
                        <button type="button" className="btn-select-policy">Select</button>
                      </div>
                    ))
                  )}
                </div>
              )}
              {errors.policy_id && (
                <span className="error-text">
                  <FaTimesCircle /> {errors.policy_id}
                </span>
              )}
            </div>

            {/* Claim Details */}
            <div className="form-section-claim">
              <h3 className="section-title-claim">
                <span className="section-icon-claim">📝</span>
                Claim Details
              </h3>

              <div className="form-grid-2-claim">
                <div className="input-group-claim">
                  <label>
                    <FaFileAlt /> Claim Type *
                  </label>
                  <select
                    name="claim_type"
                    value={formData.claim_type}
                    onChange={handleChange}
                    className={errors.claim_type ? "error" : ""}
                  >
                    <option value="">-- Select Claim Type --</option>
                    {claimTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.icon} {type.value}
                      </option>
                    ))}
                  </select>
                  {errors.claim_type && (
                    <span className="error-text">
                      <FaTimesCircle /> {errors.claim_type}
                    </span>
                  )}
                </div>

                <div className="input-group-claim">
                  <label>
                    <FaDollarSign /> Claim Amount (₹) *
                  </label>
                  <input
                    type="number"
                    name="claim_amount"
                    placeholder="Enter claim amount"
                    value={formData.claim_amount}
                    onChange={handleChange}
                    className={errors.claim_amount ? "error" : ""}
                  />
                  {errors.claim_amount && (
                    <span className="error-text">
                      <FaTimesCircle /> {errors.claim_amount}
                    </span>
                  )}
                </div>

                <div className="input-group-claim">
                  <label>
                    <FaCalendar /> Incident Date *
                  </label>
                  <input
                    type="date"
                    name="incident_date"
                    value={formData.incident_date}
                    onChange={handleChange}
                    max={new Date().toISOString().split('T')[0]}
                    className={errors.incident_date ? "error" : ""}
                  />
                  {errors.incident_date && (
                    <span className="error-text">
                      <FaTimesCircle /> {errors.incident_date}
                    </span>
                  )}
                </div>
              </div>

              <div className="input-group-claim">
                <label>
                  <FaExclamationTriangle /> Description *
                </label>
                <textarea
                  name="description"
                  placeholder="Describe the incident in detail (minimum 10 characters)"
                  value={formData.description}
                  onChange={handleChange}
                  rows="5"
                  className={errors.description ? "error" : ""}
                />
                {errors.description && (
                  <span className="error-text">
                    <FaTimesCircle /> {errors.description}
                  </span>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="form-actions-claim">
              <button
                type="button"
                className="btn-cancel-claim"
                onClick={() => navigate("/claim/dashboard")}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-submit-claim"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Filing Claim...
                  </>
                ) : (
                  <>
                    <FaCheckCircle /> File Claim
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="info-box-claim">
            <div className="info-icon-claim">💡</div>
            <div className="info-content-claim">
              <h4>Important Note</h4>
              <p>Make sure all information is accurate. Once submitted, the claim will be reviewed by our team within 3-5 business days.</p>
            </div>
          </div>
        </div>
      </div>
    </ClaimLayout>
  );
}

export default FileClaim;