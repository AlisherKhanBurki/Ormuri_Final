import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import "./Contribute.css";

const Write = () => {
  const [text, setText] = useState("");
  const [translation, setTranslation] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const { selectedLanguage } = useAuth();
  const navigate = useNavigate();

  if (!selectedLanguage) {
    navigate("/languages");
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      await axios.post("/api/contributions/text", {
        language: selectedLanguage._id,
        text,
        translation,
      });

      setMessage({
        type: "success",
        text: "Text contribution submitted successfully!",
      });
      setText("");
      setTranslation("");
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to submit contribution",
      });
    }

    setLoading(false);
  };

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="container">
          <div className="contribute-header">
            <h1>Write Text Contribution</h1>
            <p className="subtitle">
              Language: <strong>{selectedLanguage.name}</strong>
            </p>
            <div className="contribute-nav">
              <button
                className="btn btn-secondary"
                onClick={() => navigate("/contribute/speak")}
              >
                Go to Speak
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => navigate("/contribute/validate")}
              >
                Go to Validate
              </button>
            </div>
          </div>

          <div className="card contribute-card">
            <h2>Add New Text</h2>
            <p>Write a sentence or phrase in {selectedLanguage.name}</p>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Text in {selectedLanguage.name} *</label>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  required
                  rows="4"
                  placeholder={`Enter text in ${selectedLanguage.name}...`}
                />
              </div>

              <div className="form-group">
                <label>English Translation (Optional)</label>
                <textarea
                  value={translation}
                  onChange={(e) => setTranslation(e.target.value)}
                  rows="3"
                  placeholder="Enter English translation..."
                />
              </div>

              {message.text && (
                <div
                  className={message.type === "success" ? "success" : "error"}
                >
                  {message.text}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? "Submitting..." : "Submit Contribution"}
              </button>
            </form>
          </div>

          <div className="info-section">
            <h3>Guidelines</h3>
            <ul>
              <li>
                Write clear and correct sentences in {selectedLanguage.name}
              </li>
              <li>Provide English translations when possible</li>
              <li>Your contributions will be reviewed by validators</li>
              <li>
                Validated contributions will be used for learning materials
              </li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
};

export default Write;
