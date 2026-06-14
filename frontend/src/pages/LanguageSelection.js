import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import "./LanguageSelection.css";

const LanguageSelection = () => {
  const [languages, setLanguages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [languageName, setLanguageName] = useState("");
  const [message, setMessage] = useState("");
  const [submitStatus, setSubmitStatus] = useState("");

  const { selectLanguage, selectedLanguage } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchLanguages();
  }, []);

  const fetchLanguages = async () => {
    try {
      const response = await axios.get("/api/languages");
      setLanguages(response.data.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching languages:", error);
      setLoading(false);
    }
  };

  const handleLanguageSelect = (language) => {
    selectLanguage(language);
  };

  const handleContribute = () => {
    if (!selectedLanguage) {
      alert("Please select a language first");
      return;
    }
    navigate("/contribute/write");
  };

  const handleLearn = () => {
    if (!selectedLanguage) {
      alert("Please select a language first");
      return;
    }

    if (selectedLanguage.hasLearningModel) {
      navigate("/learn/ormuri");
    } else {
      navigate("/learn/other");
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSubmitStatus("");

    try {
      await axios.post("/api/contact", { languageName, message });
      setSubmitStatus("success");
      setLanguageName("");
      setMessage("");
      setTimeout(() => setSubmitStatus(""), 3000);
    } catch (error) {
      setSubmitStatus("error");
      setTimeout(() => setSubmitStatus(""), 3000);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading">Loading languages...</div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="container">
          <h1 className="page-title">Select a Language</h1>

          <div className="languages-grid">
            {languages.map((language) => (
              <div
                key={language._id}
                className={`language-card ${
                  selectedLanguage?._id === language._id ? "selected" : ""
                }`}
                onClick={() => handleLanguageSelect(language)}
              >
                <h3>{language.name}</h3>
                <p className="language-code">{language.code}</p>
                {language.description && (
                  <p className="language-desc">{language.description}</p>
                )}
              </div>
            ))}
          </div>

          {selectedLanguage && (
            <div className="action-section">
              <h2>What would you like to do?</h2>
              <div className="action-buttons">
                <button className="btn btn-primary" onClick={handleContribute}>
                  Contribute to Language
                </button>
                <button className="btn btn-secondary" onClick={handleLearn}>
                  Learn Language
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => navigate("/dataset/view")}
                >
                  View Dataset
                </button>
              </div>
            </div>
          )}

          <div className="contact-section card">
            <h2>Request a New Language</h2>
            <p>
              Don't see your language? Let us know and we'll consider adding it!
            </p>

            <form onSubmit={handleContactSubmit}>
              <div className="form-group">
                <label>Language Name</label>
                <input
                  type="text"
                  value={languageName}
                  onChange={(e) => setLanguageName(e.target.value)}
                  required
                  placeholder="Enter language name"
                />
              </div>

              <div className="form-group">
                <label>Message</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  rows="4"
                  placeholder="Tell us why this language should be added..."
                />
              </div>

              {submitStatus === "success" && (
                <div className="success">Request submitted successfully!</div>
              )}
              {submitStatus === "error" && (
                <div className="error">
                  Failed to submit request. Please try again.
                </div>
              )}

              <button type="submit" className="btn btn-primary">
                Submit Request
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default LanguageSelection;
