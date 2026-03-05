import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import PolicyLayout from "../../layout/PolicyLayout";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts";
import "./policy.css";
import {
  FaFileAlt,
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
  FaPlus,
  FaEye,
  FaChartLine
} from "react-icons/fa";

function PolicyDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total_policies: 0,
    pending_policies: 0,
    active_policies: 0,
    expired_policies: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://127.0.0.1:5000/policy-stats",
        {
          headers: {
            Authorization: "Bearer " + token
          }
        }
      );

      setStats(res.data);
      setLoading(false);

    } catch (error) {
      console.error("Error fetching stats:", error);
      setLoading(false);
    }
  };

  const barChartData = [
    { name: "Total", value: stats.total_policies, fill: "#667eea" },
    { name: "Pending", value: stats.pending_policies, fill: "#fb8c00" },
    { name: "Active", value: stats.active_policies, fill: "#43a047" },
    { name: "Expired", value: stats.expired_policies, fill: "#f44336" }
  ];

  const pieChartData = [
    { name: "Pending", value: stats.pending_policies, color: "#fb8c00" },
    { name: "Active", value: stats.active_policies, color: "#43a047" },
    { name: "Expired", value: stats.expired_policies, color: "#f44336" }
  ];

  const statCards = [
    {
      title: "Total Policies",
      value: stats.total_policies,
      icon: <FaFileAlt />,
      color: "#667eea",
      bgColor: "#e8eaf6"
    },
    {
      title: "Pending Approval",
      value: stats.pending_policies,
      icon: <FaClock />,
      color: "#fb8c00",
      bgColor: "#fff3e0"
    },
    {
      title: "Active Policies",
      value: stats.active_policies,
      icon: <FaCheckCircle />,
      color: "#43a047",
      bgColor: "#e8f5e9"
    },
    {
      title: "Expired Policies",
      value: stats.expired_policies,
      icon: <FaTimesCircle />,
      color: "#f44336",
      bgColor: "#ffebee"
    }
  ];

  return (
    <PolicyLayout>
      <div className="dashboard-container">
        {/* Header */}
        <div className="dashboard-header">
          <div className="header-left">
            <div className="header-icon-wrapper">
              <FaChartLine />
            </div>
            <div>
              <h1>Policy Dashboard</h1>
              <p>Overview of all insurance policies and statistics</p>
            </div>
          </div>
          <div className="header-actions">
            <button className="btn-primary" onClick={() => navigate("/policy/create")}>
              <FaPlus /> Create Policy
            </button>
            <button className="btn-secondary" onClick={() => navigate("/policy/view")}>
              <FaEye /> View All
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          {statCards.map((card, index) => (
            <div 
              key={index} 
              className="stat-card"
              style={{ 
                borderLeftColor: card.color,
                background: `linear-gradient(135deg, ${card.bgColor} 0%, white 100%)`
              }}
            >
              <div className="stat-icon" style={{ backgroundColor: card.color }}>
                {card.icon}
              </div>
              <div className="stat-content">
                <h3>{card.title}</h3>
                <p className="stat-value">
                  {loading ? "..." : card.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="charts-container">
          {/* Bar Chart */}
          <div className="chart-card">
            <div className="chart-header">
              <h3>Policy Statistics</h3>
              <span className="chart-subtitle">Distribution of policies by status</span>
            </div>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={barChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" stroke="#666" />
                  <YAxis stroke="#666" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "#fff", 
                      border: "none", 
                      borderRadius: "10px",
                      boxShadow: "0 5px 15px rgba(0,0,0,0.1)"
                    }}
                  />
                  <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                    {barChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Pie Chart */}
          <div className="chart-card">
            <div className="chart-header">
              <h3>Policy Status Breakdown</h3>
              <span className="chart-subtitle">Percentage distribution</span>
            </div>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "#fff", 
                      border: "none", 
                      borderRadius: "10px",
                      boxShadow: "0 5px 15px rgba(0,0,0,0.1)"
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions-section">
          <h3>Quick Actions</h3>
          <div className="quick-actions-grid">
            <button 
              className="action-card" 
              onClick={() => navigate("/policy/create")}
              style={{ borderTopColor: "#667eea" }}
            >
              <FaPlus className="action-icon" style={{ color: "#667eea" }} />
              <h4>Create New Policy</h4>
              <p>Start a new insurance policy</p>
            </button>
            <button 
              className="action-card" 
              onClick={() => navigate("/policy/view?status=Pending")}
              style={{ borderTopColor: "#fb8c00" }}
            >
              <FaClock className="action-icon" style={{ color: "#fb8c00" }} />
              <h4>Review Pending</h4>
              <p>Approve or reject policies</p>
            </button>
            <button 
              className="action-card" 
              onClick={() => navigate("/policy/view")}
              style={{ borderTopColor: "#43a047" }}
            >
              <FaEye className="action-icon" style={{ color: "#43a047" }} />
              <h4>View All Policies</h4>
              <p>Browse complete policy list</p>
            </button>
          </div>
        </div>
      </div>
    </PolicyLayout>
  );
}

export default PolicyDashboard;