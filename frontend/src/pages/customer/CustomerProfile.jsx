import React, { useEffect, useState } from "react";
import axios from "axios";
import CustomerLayout from "../../layout/CustomerLayout";
import "./customer.css";
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaCity,
  FaMapPin,
  FaEdit,
  FaSave,
  FaTimes,
  FaCheckCircle,
  FaShieldAlt,
  FaCalendar
} from "react-icons/fa";

function CustomerProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    contact_number: "",
    address: "",
    email: "",
    city: "",
    state: "",
    pin_code: ""
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://127.0.0.1:5000/customer-profile",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setProfile(res.data);
      setFormData({
        contact_number: res.data.contact_number || "",
        address: res.data.address || "",
        email: res.data.email || "",
        city: res.data.city || "",
        state: res.data.state || "",
        pin_code: res.data.pin_code || ""
      });
      setLoading(false);

    } catch (error) {
      console.error("Error fetching profile:", error);
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const token = localStorage.getItem("token");

      await axios.put(
        "http://127.0.0.1:5000/update-customer-profile",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      showNotification("success", "✅ Profile updated successfully!");
      setEditing(false);
      fetchProfile();

    } catch (error) {
      console.error("Update profile error:", error);
      showNotification("error", `❌ ${error.response?.data?.message || "Error updating profile"}`);
    } finally {
      setSaving(false);
    }
  };

  const showNotification = (type, message) => {
    const notification = document.createElement("div");
    notification.className = `notification-customer ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => notification.classList.add("show"), 10);

    setTimeout(() => {
      notification.classList.remove("show");
      setTimeout(() => document.body.removeChild(notification), 300);
    }, 3000);
  };

  const indianStates = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
    "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
    "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
    "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
  ];

  if (loading) {
    return (
      <CustomerLayout>
        <div className="customer-loading">
          <div className="loading-spinner-large"></div>
          <p>Loading your profile...</p>
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <div className="customer-profile-page">
        {/* Page Header */}
        <div className="page-header-customer">
          <div className="header-content-left">
            <div className="header-icon-customer" style={{ background: "linear-gradient(135deg, #9c27b0 0%, #ba68c8 100%)" }}>
              <FaUser />
            </div>
            <div>
              <h1>My Profile</h1>
              <p>Manage your personal information</p>
            </div>
          </div>
          {!editing && (
            <button 
              className="btn-primary-customer"
              onClick={() => setEditing(true)}
            >
              <FaEdit /> Edit Profile
            </button>
          )}
        </div>

        <div className="profile-content-grid">
          {/* Profile Card */}
          <div className="profile-card-main">
            <div className="profile-avatar-section">
              <div className="profile-avatar-large">
                {profile.customer_name?.charAt(0).toUpperCase()}
              </div>
              <div className="profile-badge">
                <FaShieldAlt /> Verified
              </div>
            </div>

            <div className="profile-info-section">
              <h2>{profile.customer_name}</h2>
              <p className="profile-username">@{profile.username}</p>
              
              <div className="profile-meta">
                <div className="meta-item">
                  <FaCalendar />
                  <span>Member since {new Date(profile.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span>
                </div>
                {profile.policy_plan_type && (
                  <div className="meta-item">
                    <FaShieldAlt />
                    <span>{profile.policy_plan_type} Plan</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Profile Details */}
          <div className="profile-details-card">
            {editing ? (
              <form onSubmit={handleSubmit}>
                <div className="profile-section-header">
                  <h3>Edit Profile Information</h3>
                </div>

                <div className="form-grid-profile">
                  <div className="form-group-customer">
                    <label><FaPhone /> Contact Number</label>
                    <input
                      type="tel"
                      name="contact_number"
                      value={formData.contact_number}
                      onChange={handleChange}
                      maxLength="10"
                      placeholder="Enter 10-digit number"
                    />
                  </div>

                  <div className="form-group-customer">
                    <label><FaEnvelope /> Email Address</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="your.email@example.com"
                    />
                  </div>

                  <div className="form-group-customer full-width">
                    <label><FaMapMarkerAlt /> Address</label>
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      rows="3"
                      placeholder="Enter your complete address"
                    />
                  </div>

                  <div className="form-group-customer">
                    <label><FaCity /> City</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="Enter city"
                    />
                  </div>

                  <div className="form-group-customer">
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

                  <div className="form-group-customer">
                    <label><FaMapPin /> PIN Code</label>
                    <input
                      type="text"
                      name="pin_code"
                      value={formData.pin_code}
                      onChange={handleChange}
                      maxLength="6"
                      placeholder="6-digit PIN"
                    />
                  </div>
                </div>

                <div className="profile-actions">
                  <button 
                    type="button"
                    className="btn-secondary-customer"
                    onClick={() => {
                      setEditing(false);
                      setFormData({
                        contact_number: profile.contact_number || "",
                        address: profile.address || "",
                        email: profile.email || "",
                        city: profile.city || "",
                        state: profile.state || "",
                        pin_code: profile.pin_code || ""
                      });
                    }}
                    disabled={saving}
                  >
                    <FaTimes /> Cancel
                  </button>
                  <button 
                    type="submit"
                    className="btn-primary-customer"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : <><FaSave /> Save Changes</>}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="profile-section-header">
                  <h3>Contact Information</h3>
                </div>

                <div className="profile-info-list">
                  <div className="info-item">
                    <div className="info-icon">
                      <FaPhone />
                    </div>
                    <div className="info-content">
                      <span className="info-label">Phone Number</span>
                      <span className="info-value">{profile.contact_number || "Not provided"}</span>
                    </div>
                  </div>

                  <div className="info-item">
                    <div className="info-icon">
                      <FaEnvelope />
                    </div>
                    <div className="info-content">
                      <span className="info-label">Email Address</span>
                      <span className="info-value">{profile.email || "Not provided"}</span>
                    </div>
                  </div>

                  <div className="info-item">
                    <div className="info-icon">
                      <FaMapMarkerAlt />
                    </div>
                    <div className="info-content">
                      <span className="info-label">Address</span>
                      <span className="info-value">{profile.address || "Not provided"}</span>
                    </div>
                  </div>

                  <div className="info-item">
                    <div className="info-icon">
                      <FaCity />
                    </div>
                    <div className="info-content">
                      <span className="info-label">City</span>
                      <span className="info-value">{profile.city || "Not provided"}</span>
                    </div>
                  </div>

                  <div className="info-item">
                    <div className="info-icon">
                      <FaMapMarkerAlt />
                    </div>
                    <div className="info-content">
                      <span className="info-label">State</span>
                      <span className="info-value">{profile.state || "Not provided"}</span>
                    </div>
                  </div>

                  <div className="info-item">
                    <div className="info-icon">
                      <FaMapPin />
                    </div>
                    <div className="info-content">
                      <span className="info-label">PIN Code</span>
                      <span className="info-value">{profile.pin_code || "Not provided"}</span>
                    </div>
                  </div>
                </div>

                {profile.gender && (
                  <>
                    <div className="profile-section-header">
                      <h3>Additional Information</h3>
                    </div>
                    <div className="profile-info-list">
                      <div className="info-item">
                        <div className="info-icon">
                          <FaUser />
                        </div>
                        <div className="info-content">
                          <span className="info-label">Gender</span>
                          <span className="info-value">{profile.gender}</span>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </>
            )}
          </div>

          {/* Account Security Card */}
          <div className="security-card">
            <div className="security-header">
              <div className="security-icon">
                <FaShieldAlt />
              </div>
              <div>
                <h3>Account Security</h3>
                <p>Your account is secure and protected</p>
              </div>
            </div>

            <div className="security-items">
              <div className="security-item">
                <FaCheckCircle className="check-icon" />
                <div>
                  <strong>Email Verification</strong>
                  <p>Your email is verified</p>
                </div>
              </div>
              <div className="security-item">
                <FaCheckCircle className="check-icon" />
                <div>
                  <strong>Account Active</strong>
                  <p>Your account is active</p>
                </div>
              </div>
              <div className="security-item">
                <FaCheckCircle className="check-icon" />
                <div>
                  <strong>Secure Connection</strong>
                  <p>SSL encrypted connection</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
}

export default CustomerProfile;