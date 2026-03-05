import React from "react";
import { useNavigate } from "react-router-dom";
import "./policy.css";

function PolicyLayout({ children }) {

  const navigate = useNavigate();

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="policy-container">

      <div className="policy-sidebar">
        <h2>Policy Panel</h2>

        <button onClick={() => navigate("/policy/dashboard")}>
          Dashboard
        </button>

        <button onClick={() => navigate("/policy/create")}>
          Create Policy
        </button>

        <button onClick={() => navigate("/policy/view")}>
          View Policies
        </button>

        <button onClick={() => navigate("/policy/renewals")}>
          Policy Renewals
        </button>

        <button onClick={() => navigate("/policy/view-customers")}>
          View Customers
        </button>

        <button className="logout-btn" onClick={logout}>
          Logout
        </button>
      </div>

      <div className="policy-main">
        {children}
      </div>

    </div>
  );
}

export default PolicyLayout;