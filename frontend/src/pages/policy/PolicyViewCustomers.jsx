import React, { useEffect, useState } from "react";
import axios from "axios";
import PolicyLayout from "../../layout/PolicyLayout";
import "../../styles/ManagerViewCustomers.css";
import {
  FaSearch,
  FaUsers,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt
} from "react-icons/fa";

function PolicyViewCustomers() {
  const [customers, setCustomers] = useState([]);
  const [searchName, setSearchName] = useState("");
  const [searchAddress, setSearchAddress] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");

      // Build URL with parameters
      let url = "http://127.0.0.1:5000/view-customers?";
      const params = [];
      
      if (searchName.trim()) {
        params.push(`search_name=${encodeURIComponent(searchName.trim())}`);
      }
      if (searchAddress.trim()) {
        params.push(`search_address=${encodeURIComponent(searchAddress.trim())}`);
      }

      url += params.join("&");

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
    // Fetch all customers after clearing
    setTimeout(() => {
      fetchCustomers();
    }, 100);
  };

  return (
    <PolicyLayout>
      <div className="manager-view-customers-container">
        {/* Header */}
        <div className="view-customers-header">
          <div className="header-left">
            <div className="header-icon">
              <FaUsers />
            </div>
            <div>
              <h1>View Customers</h1>
              <p>Search and view all registered customers</p>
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
                {searchName || searchAddress 
                  ? "No customers match your search criteria" 
                  : "No customers registered yet"}
              </p>
              {(searchName || searchAddress) && (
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
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </PolicyLayout>
  );
}

export default PolicyViewCustomers;