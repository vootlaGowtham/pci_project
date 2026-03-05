import React from "react";

function Dashboard() {

  const role = localStorage.getItem("role");

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h2>Dashboard</h2>
      <h3>Role: {role}</h3>

      {role === "Manager" && <p>Manager Controls</p>}
      {role === "PolicyProcessor" && <p>Policy Processor Controls</p>}
      {role === "ClaimProcessor" && <p>Claim Processor Controls</p>}
      {role === "Customer" && <p>Customer Controls</p>}
      {role === "BookingClerk" && <p>Booking Clerk Controls</p>}
      {role === "Manager" && (
  <button onClick={() => window.location.href="/add-customer"}>
    Add Customer
  </button>
  
)}
    </div>
  );
}

export default Dashboard;