import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import ManagerLayout from "../layout/ManagerLayout";
import "../styles/ManagerViewCustomers.css";
import {
  FaSearch,
  FaUsers,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaIdCard,
  FaCheckCircle,
  FaTrash,
  FaEdit,
  FaBan
} from "react-icons/fa";

function ViewCustomers() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [searchName, setSearchName] = useState("");
  const [searchAddress, setSearchAddress] = useState("");
  const [searchId, setSearchId] = useState("");
  const [searchStatus, setSearchStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");

      // Build URL with parameters
      const params = [];
      
      if (searchName.trim()) {
        params.push(`search_name=${encodeURIComponent(searchName.trim())}`);
      }
      if (searchAddress.trim()) {
        params.push(`search_address=${encodeURIComponent(searchAddress.trim())}`);
      }
      if (searchId.trim()) {
        params.push(`search_id=${encodeURIComponent(searchId.trim())}`);
      }
      if (searchStatus) {
        params.push(`search_status=${encodeURIComponent(searchStatus)}`);
      }

      let url = "http://127.0.0.1:5000/view-customers";
      if (params.length > 0) {
        url += "?" + params.join("&");
      }

      console.log("Fetching customers with URL:", url);

      const res = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      console.log("Customers received:", res.data);
      setCustomers(res.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching customers:", error);
      alert("Error loading customers: " + (error.response?.data?.message || error.message));
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []); // Load all customers initially

  const handleSearch = () => {
    fetchCustomers();
  };

  const handleClear = () => {
    setSearchName("");
    setSearchAddress("");
    setSearchId("");
    setSearchStatus("");
    // Fetch all customers after clearing
    setTimeout(() => {
      fetchCustomers();
    }, 100);
  };

  // FR 3.1: Edit customer
  const handleEdit = (customerId) => {
    navigate(`/manager/edit-customer/${customerId}`);
  };

  // FR 3.2: Inactivate customer
  const handleInactivate = async (customerId) => {
    if (!window.confirm("Are you sure you want to inactivate this customer account?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://127.0.0.1:5000/inactivate-customer/${customerId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("✅ Customer account inactivated successfully!");
      fetchCustomers();
    } catch (error) {
      console.error("Inactivate error:", error);
      alert("Error inactivating customer: " + (error.response?.data?.message || error.message));
    }
  };

  // Activate customer (bonus)
  const handleActivate = async (customerId) => {
    if (!window.confirm("Are you sure you want to activate this customer account?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://127.0.0.1:5000/activate-customer/${customerId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("✅ Customer account activated successfully!");
      fetchCustomers();
    } catch (error) {
      console.error("Activate error:", error);
      alert("Error activating customer: " + (error.response?.data?.message || error.message));
    }
  };

  const handleDelete = async (customerId) => {
    if (!window.confirm("Are you sure you want to delete this customer? This action cannot be undone.")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await axios.delete(
        `http://127.0.0.1:5000/delete-customer/${customerId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("✅ Customer deleted successfully!");
      fetchCustomers();
    } catch (error) {
      console.error("Delete error:", error);
      alert("Error deleting customer: " + (error.response?.data?.message || error.message));
    }
  };

  return (
    <ManagerLayout>
      <div className="manager-view-customers-container">
        {/* Header */}
        <div className="view-customers-header">
          <div className="header-left">
            <div className="header-icon">
              <FaUsers />
            </div>
            <div>
              <h1>View Customers</h1>
              <p>Search and manage all registered customers</p>
            </div>
          </div>
          <div className="header-stats">
            <div className="stat-badge">
              <span className="stat-number">{customers.length}</span>
              <span className="stat-label">Total Customers</span>
            </div>
          </div>
        </div>

        {/* Search Filters */}
        <div className="search-filters-card">
          <div className="filter-row">
            <div className="search-input-group">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search by customer name..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="search-input"
              />
            </div>

            <div className="search-input-group">
              <FaMapMarkerAlt className="search-icon" />
              <input
                type="text"
                placeholder="Search by address..."
                value={searchAddress}
                onChange={(e) => setSearchAddress(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="search-input"
              />
            </div>

            <div className="search-input-group">
              <FaIdCard className="search-icon" />
              <input
                type="number"
                placeholder="Search by customer ID..."
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="search-input"
              />
            </div>

            <div className="search-input-group">
              <FaCheckCircle className="search-icon" />
              <select
                value={searchStatus}
                onChange={(e) => setSearchStatus(e.target.value)}
                className="search-select"
              >
                <option value="">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <button className="search-button" onClick={handleSearch}>
              <FaSearch /> Search
            </button>

            <button className="clear-button" onClick={handleClear}>
              Clear
            </button>
          </div>
        </div>

        {/* Customers Table */}
        <div className="customers-table-card">
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading customers...</p>
            </div>
          ) : customers.length === 0 ? (
            <div className="empty-state">
              <FaUsers className="empty-icon" />
              <h3>No Customers Found</h3>
              <p>
                {searchName || searchAddress || searchId || searchStatus
                  ? "No customers match your search criteria" 
                  : "No customers registered yet"}
              </p>
              {(searchName || searchAddress || searchId || searchStatus) && (
                <button className="search-button" onClick={handleClear}>
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="customers-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Contact</th>
                    <th>Email</th>
                    <th>Address</th>
                    <th>City</th>
                    <th>State</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer.customer_id}>
                      <td>#{customer.customer_id}</td>
                      <td>
                        <div className="customer-name-cell">
                          <div className="avatar">
                            {customer.customer_name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <strong>{customer.customer_name}</strong>
                            <p className="username">@{customer.username}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="contact-cell">
                          <FaPhone /> {customer.contact_number}
                        </div>
                      </td>
                      <td>
                        <div className="email-cell">
                          <FaEnvelope /> {customer.email || "N/A"}
                        </div>
                      </td>
                      <td>{customer.address}</td>
                      <td>{customer.city || "N/A"}</td>
                      <td>{customer.state || "N/A"}</td>
                      <td>
                        <span className={`status-badge ${customer.status.toLowerCase()}`}>
                          {customer.status}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          {/* FR 3.1: Edit Button */}
                          <button
                            className="edit-btn"
                            onClick={() => handleEdit(customer.customer_id)}
                            title="Edit Customer"
                          >
                            <FaEdit />
                          </button>
                          
                          {/* FR 3.2: Inactivate/Activate Button */}
                          {customer.status === "Active" ? (
                            <button
                              className="inactivate-btn"
                              onClick={() => handleInactivate(customer.customer_id)}
                              title="Inactivate Customer"
                            >
                              <FaBan />
                            </button>
                          ) : (
                            <button
                              className="activate-btn"
                              onClick={() => handleActivate(customer.customer_id)}
                              title="Activate Customer"
                            >
                              <FaCheckCircle />
                            </button>
                          )}
                          
                          {/* Delete Button */}
                          <button
                            className="delete-btn"
                            onClick={() => handleDelete(customer.customer_id)}
                            title="Delete Customer"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </ManagerLayout>
  );
}

export default ViewCustomers;