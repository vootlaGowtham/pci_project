import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import ManagerLayout from "../layout/ManagerLayout";
import "../styles/AddCustomer.css";

function EditCustomer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    customer_name: "",
    contact_number: "",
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

  useEffect(() => {
    fetchCustomer();
  }, [id]);

  const fetchCustomer = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `http://127.0.0.1:5000/get-customer/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setFormData({
        customer_name: res.data.customer_name || "",
        contact_number: res.data.contact_number || "",
        address: res.data.address || "",
        email: res.data.email || "",
        city: res.data.city || "",
        state: res.data.state || "",
        pin_code: res.data.pin_code || "",
        id_proof_type: res.data.id_proof_type || "",
        id_proof_number: res.data.id_proof_number || "",
        gender: res.data.gender || "",
        policy_plan_type: res.data.policy_plan_type || ""
      });

      setLoading(false);
    } catch (error) {
      console.error("Error fetching customer:", error);
      alert("Error loading customer details");
      navigate("/manager/view-customers");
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
    setSubmitting(true);

    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://127.0.0.1:5000/edit-customer/${id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("✅ Customer details updated successfully!");
      navigate("/manager/view-customers");
    } catch (error) {
      console.error("Error updating customer:", error);
      alert(error.response?.data?.message || "Error updating customer");
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <ManagerLayout>
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading customer details...</p>
        </div>
      </ManagerLayout>
    );
  }

  return (
    <ManagerLayout>
      <div className="add-customer-container">
        <div className="form-header">
          <h2>📝 Edit Customer Details</h2>
          <p>Update customer information (Customer ID cannot be changed)</p>
        </div>

        <form onSubmit={handleSubmit} className="customer-form">
          {/* Basic Information */}
          <div className="form-section">
            <h3>Basic Information</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="customer_name"
                  value={formData.customer_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Contact Number *</label>
                <input
                  type="tel"
                  name="contact_number"
                  value={formData.contact_number}
                  onChange={handleChange}
                  pattern="[0-9]{10}"
                  maxLength="10"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Gender</label>
                <select name="gender" value={formData.gender} onChange={handleChange}>
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </div>

          {/* Address Information */}
          <div className="form-section">
            <h3>Address Information</h3>
            <div className="form-group">
              <label>Address *</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows="3"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>City</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>State</label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>PIN Code</label>
                <input
                  type="text"
                  name="pin_code"
                  value={formData.pin_code}
                  onChange={handleChange}
                  pattern="[0-9]{6}"
                  maxLength="6"
                />
              </div>
            </div>
          </div>

          {/* ID Proof Information */}
          <div className="form-section">
            <h3>ID Proof Information</h3>
            <div className="form-row">
              <div className="form-group">
                <label>ID Proof Type</label>
                <select
                  name="id_proof_type"
                  value={formData.id_proof_type}
                  onChange={handleChange}
                >
                  <option value="">Select ID Type</option>
                  <option value="Aadhar">Aadhar Card</option>
                  <option value="PAN">PAN Card</option>
                  <option value="Passport">Passport</option>
                  <option value="Driving License">Driving License</option>
                  <option value="Voter ID">Voter ID</option>
                </select>
              </div>

              <div className="form-group">
                <label>ID Proof Number</label>
                <input
                  type="text"
                  name="id_proof_number"
                  value={formData.id_proof_number}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Policy Plan */}
        <div className="form-section">
  <h3>Policy Information</h3>
  <div className="form-group">
    <label>Policy Plan Type</label>
    <select
      name="policy_plan_type"
      value={formData.policy_plan_type || ""}
      onChange={handleChange}
    >
      <option value="">Select Plan Type (Optional)</option>
      <option value="Basic">Basic</option>
      <option value="Standard">Standard</option>
      <option value="Premium">Premium</option>
    </select>
  </div>
</div>

          {/* Action Buttons */}
          <div className="form-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={() => navigate("/manager/view-customers")}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="submit-btn" disabled={submitting}>
              {submitting ? "Updating..." : "Update Customer"}
            </button>
          </div>
        </form>
      </div>
    </ManagerLayout>
  );
}

export default EditCustomer;