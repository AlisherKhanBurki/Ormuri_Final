import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Landing.css";

const Landing = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate("/languages");
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="landing-page">
      <div className="landing-content">
        <h1 className="landing-title">Preserve Endangered Languages</h1>
        <p className="landing-subtitle">
          Join us in preserving and learning endangered languages like Ormuri.
          Contribute your knowledge, validate content, and learn from our
          community.
        </p>
        <button
          className="btn btn-primary btn-large"
          onClick={handleGetStarted}
        >
          Get Started
        </button>
      </div>

      <div className="features">
        <div className="feature-card">
          <h3>Contribute</h3>
          <p>Write text and record audio in endangered languages</p>
        </div>
        <div className="feature-card">
          <h3>Validate</h3>
          <p>Help validate contributions from other users</p>
        </div>
        <div className="feature-card">
          <h3>Learn</h3>
          <p>Learn Ormuri with our AI-powered chatbot</p>
        </div>
      </div>
    </div>
  );
};

export default Landing;
