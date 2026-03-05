import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import PolicyLayout from "../../layout/PolicyLayout";
import "./policy.css";
import {
  FaUser,
  FaHome,
  FaMoneyBillWave,
  FaCalendar,
  FaShieldAlt,
  FaCheckCircle,
  FaExclamationTriangle,
  FaFileAlt
} from "react-icons/fa";

function CreatePolicy() {
  const navigate = useNavigate();
  const [premiumPreview, setPremiumPreview] = useState("0.00");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    identifier: "",
    policy_group: "",
    property_value: "",
    date_of_construction: "",
    assets_value: "",
    coverage_percentage: "",
    start_date: "",
    end_date: ""
  });

  useEffect(() => {
    const property = parseFloat(formData.property_value) || 0;
    const assets = parseFloat(formData.assets_value) || 0;
    const coverage = parseFloat(formData.coverage_percentage) || 0;

    const total = property + assets;
    const coverageAmount = total * (coverage / 100);
    const premium = coverageAmount * 0.02;

    setPremiumPreview(premium.toFixed(2));
  }, [
    formData.property_value,
    formData.assets_value,
    formData.coverage_percentage
  ]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear error for this field
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.identifier) newErrors.identifier = "Customer identifier is required";
    if (!formData.policy_group) newErrors.policy_group = "Policy group is required";
    if (!formData.property_value) newErrors.property_value = "Property value is required";
    if (!formData.assets_value) newErrors.assets_value = "Assets value is required";
    if (!formData.coverage_percentage) newErrors.coverage_percentage = "Coverage is required";
    if (!formData.date_of_construction) newErrors.date_of_construction = "Construction date is required";
    if (!formData.start_date) newErrors.start_date = "Start date is required";
    if (!formData.end_date) newErrors.end_date = "End date is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      showNotification("error", "Please fill all required fields");
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://127.0.0.1:5000/create-policy",
        formData,
        {
          headers: {
            Authorization: "Bearer " + token
          }
        }
      );

      showNotification("success", "✅ Policy created successfully!");

      setTimeout(() => {
        navigate("/policy/view");
      }, 2000);

    } catch (error) {
      const errorMsg = error.response?.data?.message || "Error creating policy";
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
    }, 4000);
  };

  const policyGroups = [
    { value: "Standard Home", icon: "🏠", color: "#667eea" },
    { value: "Premium Home", icon: "🏡", color: "#43a047" },
    { value: "Luxury Villa", icon: "🏰", color: "#fb8c00" },
    { value: "Apartment", icon: "🏢", color: "#00acc1" }
  ];

  return (
    <PolicyLayout>
      <div className="create-policy-container">
        {/* Header */}
        <div className="policy-page-header">
          <div className="header-left">
            <div className="header-icon-wrapper">
              <FaFileAlt />
            </div>
            <div>
              <h1>Create New Policy</h1>
              <p>Fill in the details to create a new insurance policy</p>
            </div>
          </div>
        </div>

        {/* Form Card */}
        <div className="policy-form-card">
          {/* Customer Info Section */}
          <div className="form-section">
            <div className="section-header">
              <FaUser className="section-icon" />
              <h3>Customer Information</h3>
            </div>

            <div className="form-grid-2">
              <div className="input-group">
                <label>
                  <FaUser /> Customer ID or Username *
                </label>
                <input
                  name="identifier"
                  value={formData.identifier}
                  placeholder="Enter Customer ID or Username"
                  onChange={handleChange}
                  className={errors.identifier ? "error" : ""}
                />
                {errors.identifier && (
                  <span className="error-text">
                    <FaExclamationTriangle /> {errors.identifier}
                  </span>
                )}
              </div>

              <div className="input-group">
                <label>
                  <FaShieldAlt /> Policy Group *
                </label>
                <select
                  name="policy_group"
                  value={formData.policy_group}
                  onChange={handleChange}
                  className={errors.policy_group ? "error" : ""}
                >
                  <option value="">-- Select Policy Group --</option>
                  {policyGroups.map((group) => (
                    <option key={group.value} value={group.value}>
                      {group.icon} {group.value}
                    </option>
                  ))}
                </select>
                {errors.policy_group && (
                  <span className="error-text">
                    <FaExclamationTriangle /> {errors.policy_group}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Property Details Section */}
          <div className="form-section">
            <div className="section-header">
              <FaHome className="section-icon" />
              <h3>Property Details</h3>
            </div>

            <div className="form-grid-3">
              <div className="input-group">
                <label>
                  <FaHome /> Property Value (₹) *
                </label>
                <input
                  type="number"
                  name="property_value"
                  value={formData.property_value}
                  placeholder="Enter property value"
                  onChange={handleChange}
                  className={errors.property_value ? "error" : ""}
                />
                {errors.property_value && (
                  <span className="error-text">
                    <FaExclamationTriangle /> {errors.property_value}
                  </span>
                )}
              </div>

              <div className="input-group">
                <label>
                  <FaMoneyBillWave /> Assets Value (₹) *
                </label>
                <input
                  type="number"
                  name="assets_value"
                  value={formData.assets_value}
                  placeholder="Enter assets value"
                  onChange={handleChange}
                  className={errors.assets_value ? "error" : ""}
                />
                {errors.assets_value && (
                  <span className="error-text">
                    <FaExclamationTriangle /> {errors.assets_value}
                  </span>
                )}
              </div>

              <div className="input-group">
                <label>
                  <FaCalendar /> Date of Construction *
                </label>
                <input
                  type="date"
                  name="date_of_construction"
                  value={formData.date_of_construction}
                  onChange={handleChange}
                  className={errors.date_of_construction ? "error" : ""}
                />
                {errors.date_of_construction && (
                  <span className="error-text">
                    <FaExclamationTriangle /> {errors.date_of_construction}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Coverage Section */}
          <div className="form-section">
            <div className="section-header">
              <FaShieldAlt className="section-icon" />
              <h3>Coverage Details</h3>
            </div>

            <div className="form-grid-3">
              <div className="input-group">
                <label>
                  <FaShieldAlt /> Coverage Percentage *
                </label>
                <select
                  name="coverage_percentage"
                  value={formData.coverage_percentage}
                  onChange={handleChange}
                  className={errors.coverage_percentage ? "error" : ""}
                >
                  <option value="">-- Select Coverage --</option>
                  <option value="60">60% Coverage</option>
                  <option value="70">70% Coverage</option>
                  <option value="80">80% Coverage</option>
                  <option value="90">90% Coverage</option>
                  <option value="100">100% Full Coverage</option>
                </select>
                {errors.coverage_percentage && (
                  <span className="error-text">
                    <FaExclamationTriangle /> {errors.coverage_percentage}
                  </span>
                )}
              </div>

              <div className="input-group">
                <label>
                  <FaCalendar /> Policy Start Date *
                </label>
                <input
                  type="date"
                  name="start_date"
                  value={formData.start_date}
                  onChange={handleChange}
                  className={errors.start_date ? "error" : ""}
                />
                {errors.start_date && (
                  <span className="error-text">
                    <FaExclamationTriangle /> {errors.start_date}
                  </span>
                )}
              </div>

              <div className="input-group">
                <label>
                  <FaCalendar /> Policy End Date *
                </label>
                <input
                  type="date"
                  name="end_date"
                  value={formData.end_date}
                  onChange={handleChange}
                  className={errors.end_date ? "error" : ""}
                />
                {errors.end_date && (
                  <span className="error-text">
                    <FaExclamationTriangle /> {errors.end_date}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Premium Preview */}
          <div className="premium-preview-card">
            <div className="premium-content">
              <div className="premium-icon">
                <FaMoneyBillWave />
              </div>
              <div>
                <h4>Estimated Annual Premium</h4>
                <p className="premium-amount">₹ {premiumPreview}</p>
                <span className="premium-note">
                  Premium is calculated at 2% of coverage amount
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="form-actions">
            <button
              type="button"
              className="btn-cancel"
              onClick={() => navigate("/policy/dashboard")}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn-submit"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Creating Policy...
                </>
              ) : (
                <>
                  <FaCheckCircle /> Create Policy
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </PolicyLayout>
  );
}

export default CreatePolicy;