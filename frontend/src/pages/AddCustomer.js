import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import ManagerLayout from "../layout/ManagerLayout";
import "../styles/AddCustomer.css";
import {
  FaUser,
  FaLock,
  FaIdCard,
  FaPhone,
  FaMapMarkerAlt,
  FaEnvelope,
  FaCity,
  FaMapPin,
  FaVenusMars,
  FaShieldAlt,
  FaTimesCircle,
  FaUserPlus
} from "react-icons/fa";

function AddCustomer() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    name: "",
    contact: "",
    address: "",
    email: "",
    city: "",
    state: "",
    pin_code: "",
    id_proof_type: "",
    id_proof_number: "",
    gender: "",
    policy_plan_type: ""
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ""
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Username validation
    if (!formData.username.trim()) {
      newErrors.username = "Username is required";
    } else if (formData.username.length < 3) {
      newErrors.username = "Username must be at least 3 characters";
    }

    // Password validation
    if (!formData.password.trim()) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = "Full name is required";
    }

    // Contact validation
    if (!formData.contact.trim()) {
      newErrors.contact = "Contact number is required";
    } else if (!/^\d{10}$/.test(formData.contact)) {
      newErrors.contact = "Contact must be 10 digits";
    }

    // Address validation
    if (!formData.address.trim()) {
      newErrors.address = "Address is required";
    }

    // Email validation (optional but must be valid if provided)
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }

    // PIN code validation (optional but must be valid if provided)
    if (formData.pin_code && !/^\d{6}$/.test(formData.pin_code)) {
      newErrors.pin_code = "PIN code must be 6 digits";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showNotification("error", "Please fix the errors in the form");
      return;
    }

    const token = localStorage.getItem("token");
    
    if (!token) {
      showNotification("error", "You are not logged in");
      navigate("/");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "http://127.0.0.1:5000/add-customer",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      console.log("Success response:", response.data);
      showNotification("success", "✅ Customer created successfully!");

      // Reset form
      setFormData({
        username: "",
        password: "",
        name: "",
        contact: "",
        address: "",
        email: "",
        city: "",
        state: "",
        pin_code: "",
        id_proof_type: "",
        id_proof_number: "",
        gender: "",
        policy_plan_type: ""
      });

      // Navigate to view customers after 2 seconds
      setTimeout(() => {
        navigate("/manager/view-customers");
      }, 2000);

    } catch (error) {
      console.error("Full error:", error);
      
      let errorMessage = "Error creating customer";
      
      if (error.response) {
        errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
      } else if (error.request) {
        errorMessage = "No response from server. Please check if backend is running.";
      } else {
        errorMessage = error.message;
      }
      
      showNotification("error", `❌ ${errorMessage}`);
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

  // Indian States
  const indianStates = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
    "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
    "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
    "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
  ];

  // ID Proof Types
  const idProofTypes = [
    "Aadhaar Card", "PAN Card", "Driving License", "Voter ID", "Passport"
  ];

  // Policy Plan Types - MATCHES DATABASE ENUM (Home, Apartment, Villa)
  const policyPlanTypes = [
    { value: "Home", icon: "🏠", label: "Home Insurance" },
    { value: "Apartment", icon: "🏢", label: "Apartment Insurance" },
    { value: "Villa", icon: "🏡", label: "Villa Insurance" }
  ];

  return (
    <ManagerLayout>
      <div className="add-customer-container">
        <div className="page-header">
          <div className="header-left">
            <div className="header-icon-wrapper">
              <FaUserPlus />
            </div>
            <div>
              <h1>Add New Customer</h1>
              <p>Create a new customer account in the system</p>
            </div>
          </div>
        </div>

        <div className="form-wrapper">
          <form onSubmit={handleSubmit} className="customer-form">
            
            {/* Account Information */}
            <div className="form-section">
              <h3 className="section-title">
                <span className="section-icon">🔐</span>
                Account Information
              </h3>

              <div className="form-grid-2">
                <div className="input-group">
                  <label><FaUser /> Username *</label>
                  <input
                    name="username"
                    type="text"
                    placeholder="Enter username"
                    value={formData.username}
                    onChange={handleChange}
                    className={errors.username ? "error" : ""}
                  />
                  {errors.username && (
                    <span className="error-text">
                      <FaTimesCircle /> {errors.username}
                    </span>
                  )}
                </div>

                <div className="input-group">
                  <label><FaLock /> Password *</label>
                  <div className="password-wrapper">
                    <input
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter password (min 6 chars)"
                      value={formData.password}
                      onChange={handleChange}
                      className={errors.password ? "error" : ""}
                    />
                    <button
                      type="button"
                      className="toggle-password"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? "👁️" : "👁️‍🗨️"}
                    </button>
                  </div>
                  {errors.password && (
                    <span className="error-text">
                      <FaTimesCircle /> {errors.password}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Personal Information */}
            <div className="form-section">
              <h3 className="section-title">
                <span className="section-icon">👤</span>
                Personal Information
              </h3>

              <div className="form-grid-2">
                <div className="input-group">
                  <label><FaIdCard /> Full Name *</label>
                  <input
                    name="name"
                    type="text"
                    placeholder="Enter full name"
                    value={formData.name}
                    onChange={handleChange}
                    className={errors.name ? "error" : ""}
                  />
                  {errors.name && (
                    <span className="error-text">
                      <FaTimesCircle /> {errors.name}
                    </span>
                  )}
                </div>

                <div className="input-group">
                  <label><FaVenusMars /> Gender</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                  >
                    <option value="">-- Select Gender --</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="input-group">
                  <label><FaPhone /> Contact Number *</label>
                  <input
                    name="contact"
                    type="tel"
                    placeholder="Enter 10-digit number"
                    value={formData.contact}
                    onChange={handleChange}
                    maxLength="10"
                    className={errors.contact ? "error" : ""}
                  />
                  {errors.contact && (
                    <span className="error-text">
                      <FaTimesCircle /> {errors.contact}
                    </span>
                  )}
                </div>

                <div className="input-group">
                  <label><FaEnvelope /> Email Address</label>
                  <input
                    name="email"
                    type="email"
                    placeholder="Enter email address"
                    value={formData.email}
                    onChange={handleChange}
                    className={errors.email ? "error" : ""}
                  />
                  {errors.email && (
                    <span className="error-text">
                      <FaTimesCircle /> {errors.email}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Address Information */}
            <div className="form-section">
              <h3 className="section-title">
                <span className="section-icon">📍</span>
                Address Information
              </h3>

              <div className="input-group">
                <label><FaMapMarkerAlt /> Address *</label>
                <textarea
                  name="address"
                  placeholder="Enter complete address"
                  value={formData.address}
                  onChange={handleChange}
                  rows="3"
                  className={errors.address ? "error" : ""}
                />
                {errors.address && (
                  <span className="error-text">
                    <FaTimesCircle /> {errors.address}
                  </span>
                )}
              </div>

              <div className="form-grid-3">
                <div className="input-group">
                  <label><FaCity /> City</label>
                  <input
                    name="city"
                    type="text"
                    placeholder="Enter city"
                    value={formData.city}
                    onChange={handleChange}
                  />
                </div>

                <div className="input-group">
                  <label><FaMapMarkerAlt /> State</label>
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                  >
                    <option value="">-- Select State --</option>
                    {indianStates.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="input-group">
                  <label><FaMapPin /> PIN Code</label>
                  <input
                    name="pin_code"
                    type="text"
                    placeholder="Enter 6-digit PIN"
                    value={formData.pin_code}
                    onChange={handleChange}
                    maxLength="6"
                    className={errors.pin_code ? "error" : ""}
                  />
                  {errors.pin_code && (
                    <span className="error-text">
                      <FaTimesCircle /> {errors.pin_code}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* ID Proof Information */}
            <div className="form-section">
              <h3 className="section-title">
                <span className="section-icon">🆔</span>
                ID Proof Information
              </h3>

              <div className="form-grid-2">
                <div className="input-group">
                  <label><FaIdCard /> ID Proof Type</label>
                  <select
                    name="id_proof_type"
                    value={formData.id_proof_type}
                    onChange={handleChange}
                  >
                    <option value="">-- Select ID Type --</option>
                    {idProofTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="input-group">
                  <label><FaIdCard /> ID Proof Number</label>
                  <input
                    name="id_proof_number"
                    type="text"
                    placeholder="Enter ID proof number"
                    value={formData.id_proof_number}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Policy Plan Type - FIXED TO MATCH DATABASE ENUM */}
            <div className="form-section">
              <h3 className="section-title">
                <span className="section-icon">🏠</span>
                Policy Plan Preference
              </h3>

              <div className="input-group">
                <label><FaShieldAlt /> Policy Plan Type</label>
                <select
                  name="policy_plan_type"
                  value={formData.policy_plan_type}
                  onChange={handleChange}
                >
                  <option value="">Select Plan Type (Optional)</option>
                  {policyPlanTypes.map((plan) => (
                    <option key={plan.value} value={plan.value}>
                      {plan.icon} {plan.label}
                    </option>
                  ))}
                </select>
                <p className="input-hint">
                  This is optional and can be changed later. Choose the type of property insurance.
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="form-actions">
              <button
                type="button"
                className="btn-cancel"
                onClick={() => navigate("/manager/dashboard")}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Creating Customer...
                  </>
                ) : (
                  <>
                    <FaUserPlus /> Create Customer
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="info-box">
            <div className="info-icon">💡</div>
            <div className="info-content">
              <h4>Important Note</h4>
              <p>Fields marked with * are required. Policy plan preference is optional and can be changed later.</p>
            </div>
          </div>
        </div>
      </div>
    </ManagerLayout>
  );
}

export default AddCustomer;