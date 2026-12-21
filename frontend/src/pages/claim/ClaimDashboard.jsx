import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import ClaimLayout from "../../layout/ClaimLayout";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts";
import "./claim.css";
import {
  FaFileAlt,
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
  FaPlus,
  FaEye,
  FaChartLine,
  FaDollarSign
} from "react-icons/fa";

function ClaimDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total_claims: 0,
    pending_claims: 0,
    approved_claims: 0,
    rejected_claims: 0,
    total_approved_amount: 0,
    total_claimed_amount: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://127.0.0.1:5000/claim-stats",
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
    { name: "Total", value: stats.total_claims, fill: "#667eea" },
    { name: "Pending", value: stats.pending_claims, fill: "#fb8c00" },
    { name: "Approved", value: stats.approved_claims, fill: "#43a047" },
    { name: "Rejected", value: stats.rejected_claims, fill: "#f44336" }
  ];

  const pieChartData = [
    { name: "Pending", value: stats.pending_claims, color: "#fb8c00" },
    { name: "Approved", value: stats.approved_claims, color: "#43a047" },
    { name: "Rejected", value: stats.rejected_claims, color: "#f44336" }
  ];

  const statCards = [
    {
      title: "Total Claims",
      value: stats.total_claims,
      icon: <FaFileAlt />,
      color: "#667eea",
      bgColor: "#e8eaf6"
    },
    {
      title: "Pending Claims",
      value: stats.pending_claims,
      icon: <FaClock />,
      color: "#fb8c00",
      bgColor: "#fff3e0"
    },
    {
      title: "Approved Claims",
      value: stats.approved_claims,
      icon: <FaCheckCircle />,
      color: "#43a047",
      bgColor: "#e8f5e9"
    },
    {
      title: "Rejected Claims",
      value: stats.rejected_claims,
      icon: <FaTimesCircle />,
      color: "#f44336",
      bgColor: "#ffebee"
    },
    {
      title: "Total Claimed Amount",
      value: `₹ ${stats.total_claimed_amount.toLocaleString('en-IN')}`,
      icon: <FaDollarSign />,
      color: "#9c27b0",
      bgColor: "#f3e5f5"
    },
    {
      title: "Total Approved Amount",
      value: `₹ ${stats.total_approved_amount.toLocaleString('en-IN')}`,
      icon: <FaCheckCircle />,
      color: "#00897b",
      bgColor: "#e0f2f1"
    }
  ];

  return (
    <ClaimLayout>
      <div className="claim-dashboard-container">
        {/* Header */}
        <div className="dashboard-header-claim">
          <div className="header-left">
            <div className="header-icon-wrapper-claim">
              <FaChartLine />
            </div>
            <div>
              <h1>Claims Dashboard</h1>
              <p>Overview of all insurance claims and statistics</p>
            </div>
          </div>
          <div className="header-actions">
            <button className="btn-primary-claim" onClick={() => navigate("/claim/file")}>
              <FaPlus /> File Claim
            </button>
            <button className="btn-secondary-claim" onClick={() => navigate("/claim/view")}>
              <FaEye /> View All
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid-claim">
          {statCards.map((card, index) => (
            <div 
              key={index} 
              className="stat-card-claim"
              style={{ 
                borderLeftColor: card.color,
                background: `linear-gradient(135deg, ${card.bgColor} 0%, white 100%)`
              }}
            >
              <div className="stat-icon-claim" style={{ backgroundColor: card.color }}>
                {card.icon}
              </div>
              <div className="stat-content-claim">
                <h3>{card.title}</h3>
                <p className="stat-value-claim">
                  {loading ? "..." : card.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="charts-container-claim">
          {/* Bar Chart */}
          <div className="chart-card-claim">
            <div className="chart-header-claim">
              <h3>Claim Statistics</h3>
              <span className="chart-subtitle">Distribution of claims by status</span>
            </div>
            <div className="chart-wrapper-claim">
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
          <div className="chart-card-claim">
            <div className="chart-header-claim">
              <h3>Claim Status Breakdown</h3>
              <span className="chart-subtitle">Percentage distribution</span>
            </div>
            <div className="chart-wrapper-claim">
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
        <div className="quick-actions-section-claim">
          <h3>Quick Actions</h3>
          <div className="quick-actions-grid-claim">
            <button 
              className="action-card-claim" 
              onClick={() => navigate("/claim/file")}
              style={{ borderTopColor: "#667eea" }}
            >
              <FaPlus className="action-icon-claim" style={{ color: "#667eea" }} />
              <h4>File New Claim</h4>
              <p>Submit a new insurance claim</p>
            </button>
            <button 
              className="action-card-claim" 
              onClick={() => navigate("/claim/view?status=Pending")}
              style={{ borderTopColor: "#fb8c00" }}
            >
              <FaClock className="action-icon-claim" style={{ color: "#fb8c00" }} />
              <h4>Review Pending</h4>
              <p>Process pending claims</p>
            </button>
            <button 
              className="action-card-claim" 
              onClick={() => navigate("/claim/view")}
              style={{ borderTopColor: "#43a047" }}
            >
              <FaEye className="action-icon-claim" style={{ color: "#43a047" }} />
              <h4>View All Claims</h4>
              <p>Browse complete claim list</p>
            </button>
          </div>
        </div>
      </div>
    </ClaimLayout>
  );
}

export default ClaimDashboard;

