import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaHome } from 'react-icons/fa';
import "../styles/Login.css";

function Login() {
  const [showLogin, setShowLogin] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [captcha, setCaptcha] = useState("");
  const [generatedCaptcha, setGeneratedCaptcha] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  

  const navigate = useNavigate();

  // Home insurance images for slider
  const sliderImages = [
    {
      url: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200&q=80",
      title: "Protect Your Dream Home",
      subtitle: "Comprehensive coverage for your most valuable asset"
    },
    {
      url: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=1200&q=80",
      title: "Peace of Mind Guaranteed",
      subtitle: "24/7 support and instant claim processing"
    },
    {
      url: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1200&q=80",
      title: "Affordable Insurance Plans",
      subtitle: "Flexible premiums tailored to your needs"
    },
    {
      url: "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=1200&q=80",
      title: "Trusted by Thousands",
      subtitle: "Join our family of satisfied homeowners"
    },
    {
      url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80",
      title: "Complete Home Protection",
      subtitle: "From foundation to roof, we've got you covered"
    }
  ];

  // Auto-slide images every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % sliderImages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [sliderImages.length]);

  // Generate captcha on mount
  useEffect(() => {
    generateCaptcha();
  }, []);

  const generateCaptcha = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let result = "";
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setGeneratedCaptcha(result);
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!username || !password) {
      alert("⚠️ Please enter username and password");
      return;
    }

    if (captcha !== generatedCaptcha) {
      alert("❌ Captcha incorrect! Please try again.");
      generateCaptcha();
      setCaptcha("");
      return;
    }

    setIsLoading(true);

    try {
      console.log("🔐 Attempting login...");
      
      const response = await axios.post("http://127.0.0.1:5000/login", {
        username: username,
        password: password
      });

      console.log("✅ Login response:", response.data);

      const { access_token, role, customer_name } = response.data;

      // Validate token exists
      if (!access_token) {
        throw new Error("No access token received from server");
      }

      // Store authentication data
      localStorage.setItem("token", access_token);
      localStorage.setItem("role", role);
      localStorage.setItem("username", username);

      console.log("💾 Token saved:", access_token.substring(0, 50) + "...");
      console.log("💾 Role saved:", role);

      // Store customer name if provided (for Customer role)
      if (customer_name) {
        localStorage.setItem("customerName", customer_name);
        console.log("💾 Customer name saved:", customer_name);
      }

      // Verify storage
      const savedToken = localStorage.getItem("token");
      const savedRole = localStorage.getItem("role");
      
      if (!savedToken || !savedRole) {
        throw new Error("Failed to save authentication data to localStorage");
      }

      console.log("✅ Storage verified - Token and Role saved successfully");

      // Small delay to ensure storage is complete
      await new Promise(resolve => setTimeout(resolve, 100));

      // Role-based navigation
      const roleRoutes = {
        "Manager": "/manager/dashboard",
        "PolicyProcessor": "/policy/dashboard",
        "ClaimProcessor": "/claim/dashboard",
        "Customer": "/customer/dashboard"
      };

      const route = roleRoutes[role];

      if (route) {
        console.log(`🚀 Navigating to ${route} for role: ${role}`);
        navigate(route);
      } else {
        console.error("❌ Unknown role:", role);
        alert("⚠️ Unknown role detected. Please contact support.");
        localStorage.clear();
        navigate("/");
      }
    } catch (error) {
      console.error("❌ LOGIN ERROR:", error);
      
      let errorMessage = "Invalid credentials. Please try again.";
      
      if (error.response) {
        errorMessage = error.response.data?.message || errorMessage;
        console.error("Server error:", error.response.status, error.response.data);
      } else if (error.request) {
        errorMessage = "Cannot connect to server. Please check if backend is running.";
        console.error("Network error:", error.request);
      } else {
        errorMessage = error.message;
        console.error("Error:", error.message);
      }
      
      alert(`❌ ${errorMessage}`);
      generateCaptcha();
      setCaptcha("");
    } finally {
      setIsLoading(false);
    }
  };

  // LANDING PAGE VIEW
  if (!showLogin) {
    return (
      <div className="landing-container">
        {/* Hero Section with Image Slider */}
        <div className="hero-section">
          <div className="slider-container">
            {sliderImages.map((slide, index) => (
              <div
                key={index}
                className={`slide ${index === currentSlide ? "active" : ""}`}
                style={{ backgroundImage: `url(${slide.url})` }}
              >
                {/* Light gradient only at bottom for text readability */}
                <div className="slide-gradient"></div>
              </div>
            ))}
          </div>

          {/* Slider Navigation Dots */}
          <div className="slider-dots">
            {sliderImages.map((_, index) => (
              <span
                key={index}
                className={`dot ${index === currentSlide ? "active" : ""}`}
                onClick={() => setCurrentSlide(index)}
              ></span>
            ))}
          </div>

          {/* Hero Content */}
          <div className="hero-content">
            <div className="logo-section">
              <div className="logo-icon">
                <FaHome className="home-insurance-logo" />
              </div>
              <h1 className="brand-name">PCI Insurance</h1>
            </div>
            
            <h2 className="hero-heading">
              Your Home, Our Priority
            </h2>
            <p className="hero-subheading">
              Comprehensive home insurance solutions with seamless claim processing and 24/7 support
            </p>

            <button 
              className="cta-button"
              onClick={() => setShowLogin(true)}
            >
              Get Started →
            </button>
          </div>
        </div>

        {/* Features Section */}
        <div className="features-section">
          <h2 className="section-title">Why Choose PCI Insurance?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🏡</div>
              <h3>Complete Coverage</h3>
              <p>Property, assets, and liability protection</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🛡️</div>
              <h3>Secure & Safe</h3>
              <p>Bank-grade security for your data</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">👨‍💼</div>
              <h3>24/7 Support</h3>
              <p>Expert assistance whenever you need</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📈</div>
              <h3>Easy Claims</h3>
              <p>Fast and transparent claim process</p>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="stats-section">
          <div className="stat-item">
            <h3>50K+</h3>
            <p>Happy Customers</p>
          </div>
          <div className="stat-item">
            <h3>₹500Cr+</h3>
            <p>Claims Settled</p>
          </div>
          <div className="stat-item">
            <h3>24/7</h3>
            <p>Support Available</p>
          </div>
          <div className="stat-item">
            <h3>98%</h3>
            <p>Satisfaction Rate</p>
          </div>
        </div>

        {/* CTA Section */}
        <div className="cta-section">
          <h2>Ready to Protect Your Home?</h2>
          <p>Join thousands of satisfied homeowners today</p>
          <button 
            className="cta-button-secondary"
            onClick={() => setShowLogin(true)}
          >
            Login to Dashboard →
          </button>
        </div>

        {/* Footer */}
        <footer className="landing-footer">
          <p>© 2026 Property Claim Insurance. All rights reserved.</p>
        </footer>
      </div>
    );
  }

  // LOGIN FORM VIEW
  return (
    <div className="login-page">
      <div className="login-container">
        {/* Left Side - Sliding Images */}
        <div className="login-left">
          <div className="login-slider">
            {sliderImages.map((slide, index) => (
              <div
                key={index}
                className={`login-slide ${index === currentSlide ? "active" : ""}`}
                style={{ backgroundImage: `url(${slide.url})` }}
              >
                {/* Light gradient only at bottom */}
                <div className="login-slide-gradient"></div>
                <div className="login-slide-content">
                  <div className="slide-icon">
                    <FaHome style={{ fontSize: '48px', color: '#fff' }} />
                  </div>
                  <h2>{slide.title}</h2>
                  <p>{slide.subtitle}</p>
                </div>
              </div>
            ))}
          </div>

          <button 
            className="back-button"
            onClick={() => setShowLogin(false)}
          >
            ← Back to Home
          </button>
        </div>

        {/* Right Side - Login Form */}
        <div className="login-right">
          <div className="login-form-container">
            <div className="login-header">
              <div className="login-logo">
                <FaHome style={{ fontSize: '40px', color: '#4A90E2' }} />
              </div>
              <h1>Welcome Back</h1>
              <p>Login to access your insurance portal</p>
            </div>

            <form onSubmit={handleLogin} className="login-form">
              {/* Username */}
              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  disabled={isLoading}
                />
              </div>

              {/* Password */}
              <div className="form-group">
                <label>Password</label>
                <div className="password-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                  >
                    {showPassword ? "👁️" : "👁️‍🗨️"}
                  </button>
                </div>
              </div>

              {/* Captcha */}
              <div className="form-group">
                <label>Security Captcha</label>
                <div className="captcha-box">
                  <div className="captcha-display">{generatedCaptcha}</div>
                  <button
                    type="button"
                    className="refresh-captcha"
                    onClick={generateCaptcha}
                    title="Refresh Captcha"
                    disabled={isLoading}
                  >
                    🔄
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Enter captcha code"
                  value={captcha}
                  onChange={(e) => setCaptcha(e.target.value.toUpperCase())}
                  maxLength={6}
                  required
                  disabled={isLoading}
                />
              </div>

              {/* Submit Button */}
              <button 
                type="submit" 
                className="submit-button"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <span className="spinner"></span> Logging in...
                  </>
                ) : (
                  "Login →"
                )}
              </button>
            </form>

            {/* Demo Credentials */}
            <div className="demo-credentials">
              <p style={{ fontSize: "0.85rem", color: "#999", marginTop: "20px", textAlign: "center" }}>
                <strong>Demo Accounts:</strong><br />
                Manager: manager / password<br />
                Policy: policyprocessor / password<br />
                Claims: claimprocessor / password
              </p>
            </div>

            <div className="login-footer">
              <p>© 2026 PCI Insurance. Secure Login Portal</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;