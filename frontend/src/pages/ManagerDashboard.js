import React, { useEffect, useState } from "react";
import axios from "axios";
import ManagerLayout from "../layout/ManagerLayout";

function ManagerDashboard() {

  const [stats, setStats] = useState({
    total_customers: 0,
    total_policies: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://127.0.0.1:5000/manager-stats",
        {
          headers: { Authorization: "Bearer " + token }
        }
      );

      setStats(res.data);

    } catch (error) {
      console.log("Dashboard Error:", error);
    }
  };

  return (
    <ManagerLayout>

      <h2>Overview</h2>

      <div style={{ display: "flex", gap: "20px", marginTop: "20px" }}>

        <div style={cardStyle}>
          <h3>Total Customers</h3>
          <p>{stats.total_customers}</p>
        </div>

        <div style={cardStyle}>
          <h3>Total Policies</h3>
          <p>{stats.total_policies}</p>
        </div>

      </div>

    </ManagerLayout>
  );
}

const cardStyle = {
  background: "white",
  padding: "20px",
  borderRadius: "8px",
  flex: 1,
  boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
  textAlign: "center",
  fontSize: "20px"
};

export default ManagerDashboard;