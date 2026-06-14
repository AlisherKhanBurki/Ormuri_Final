import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import "./Contribute.css";

const Validate = () => {
  const [validatorStatus, setValidatorStatus] = useState("none");
  const [isUserValidator, setIsUserValidator] = useState(false);
  const [pendingContributions, setPendingContributions] = useState({
    text: [],
    audio: [],
  });
  const [activeTab, setActiveTab] = useState("text");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: "", text: "" });

  const { selectedLanguage, user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const fetchPendingContributions = useCallback(async () => {
    try {
      const response = await axios.get("/api/validations/pending", {
        params: { language: selectedLanguage._id },
      });
      setPendingContributions(response.data.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching contributions:", error);
      setLoading(false);
    }
  }, [selectedLanguage]);

  useEffect(() => {
    const initializePage = async () => {
      if (!selectedLanguage) {
        navigate("/languages");
        return;
      }

      // Refresh user data to get latest role/validatorStatus
      const freshUser = await refreshUser();
      const currentUser = freshUser || user;

      setValidatorStatus(currentUser?.validatorStatus || "none");

      // Check if user is a validator (based on fresh data)
      const userIsValidator =
        currentUser?.role === "validator" ||
        currentUser?.role === "admin" ||
        currentUser?.role === "super_admin";

      setIsUserValidator(userIsValidator);

      if (userIsValidator) {
        fetchPendingContributions();
      } else {
        setLoading(false);
      }
    };

    initializePage();
  }, [
    selectedLanguage,
    navigate,
    refreshUser,
    user,
    fetchPendingContributions,
  ]);

  const handleBecomeValidator = async () => {
    try {
      await axios.post("/api/validations/request");
      setValidatorStatus("pending");
      setMessage({
        type: "success",
        text: "Request submitted! Please wait for admin approval.",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to submit request",
      });
    }
  };

  const handleValidation = async (id, type, status) => {
    try {
      await axios.post(`/api/validations/${type}/${id}`, { status });
      setMessage({
        type: "success",
        text: `Contribution ${status} successfully!`,
      });
      fetchPendingContributions();
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message || "Failed to validate contribution",
      });
    }
  };

  if (!selectedLanguage) return null;

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading">Loading...</div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="container">
          <div className="contribute-header">
            <h1>Validate Contributions</h1>
            <p className="subtitle">
              Language: <strong>{selectedLanguage.name}</strong>
            </p>
            <div className="contribute-nav">
              <button
                className="btn btn-secondary"
                onClick={() => navigate("/contribute/write")}
              >
                Go to Write
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => navigate("/contribute/speak")}
              >
                Go to Speak
              </button>
            </div>
          </div>

          {!isUserValidator && (
            <div className={`validator-status ${validatorStatus}`}>
              {validatorStatus === "none" && (
                <>
                  <h2>Become a Validator</h2>
                  <p>You need to be a validator to access this page.</p>
                  <button
                    className="btn btn-primary"
                    onClick={handleBecomeValidator}
                  >
                    Request Validator Access
                  </button>
                </>
              )}
              {validatorStatus === "pending" && (
                <>
                  <h2>Request Pending</h2>
                  <p>
                    Your validator request is pending approval from an
                    administrator.
                  </p>
                  <p>Please check back later.</p>
                </>
              )}
              {validatorStatus === "rejected" && (
                <>
                  <h2>Request Rejected</h2>
                  <p>Your validator request was rejected.</p>
                  <button
                    className="btn btn-primary"
                    onClick={handleBecomeValidator}
                  >
                    Request Again
                  </button>
                </>
              )}
              {validatorStatus === "approved" && (
                <>
                  <h2>Validator Status Issue</h2>
                  <p>
                    Your validator status is approved but there seems to be an
                    issue.
                  </p>
                  <p>Please try logging out and logging back in.</p>
                </>
              )}
            </div>
          )}

          {isUserValidator && (
            <div className="validation-section">
              <div className="validator-status approved">
                <h3>✅ You are a validator</h3>
                <p>Review and validate contributions below</p>
              </div>

              <div className="validation-tabs">
                <button
                  className={`tab-button ${
                    activeTab === "text" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("text")}
                >
                  Text ({pendingContributions.text.length})
                </button>
                <button
                  className={`tab-button ${
                    activeTab === "audio" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("audio")}
                >
                  Audio ({pendingContributions.audio.length})
                </button>
              </div>

              {message.text && (
                <div
                  className={message.type === "success" ? "success" : "error"}
                >
                  {message.text}
                </div>
              )}

              {activeTab === "text" && (
                <div className="validation-list">
                  {pendingContributions.text.length === 0 ? (
                    <div className="empty-state">
                      <h3>No pending text contributions</h3>
                      <p>All text contributions have been validated!</p>
                    </div>
                  ) : (
                    pendingContributions.text.map((contribution) => (
                      <div key={contribution._id} className="validation-item">
                        <div className="validation-item-header">
                          <div className="contribution-info">
                            <p className="contribution-text">
                              {contribution.text}
                            </p>
                            {contribution.translation && (
                              <p className="translation">
                                Translation: {contribution.translation}
                              </p>
                            )}
                            <p className="contribution-meta">
                              Contributed by:{" "}
                              {contribution.contributedBy?.username}
                            </p>
                          </div>
                          <div className="validation-actions">
                            <button
                              className="btn btn-success"
                              onClick={() =>
                                handleValidation(
                                  contribution._id,
                                  "text",
                                  "validated",
                                )
                              }
                            >
                              ✓ Approve
                            </button>
                            <button
                              className="btn btn-danger"
                              onClick={() =>
                                handleValidation(
                                  contribution._id,
                                  "text",
                                  "rejected",
                                )
                              }
                            >
                              ✗ Reject
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === "audio" && (
                <div className="validation-list">
                  {pendingContributions.audio.length === 0 ? (
                    <div className="empty-state">
                      <h3>No pending audio contributions</h3>
                      <p>All audio contributions have been validated!</p>
                    </div>
                  ) : (
                    pendingContributions.audio.map((contribution) => (
                      <div key={contribution._id} className="validation-item">
                        <div className="validation-item-header">
                          <div className="contribution-info">
                            <p className="contribution-text">
                              {contribution.textContribution?.text}
                            </p>
                            <audio
                              controls
                              src={contribution.audioUrl}
                              style={{ width: "100%", marginTop: "12px" }}
                            />
                            <p className="contribution-meta">
                              Contributed by:{" "}
                              {contribution.contributedBy?.username}
                            </p>
                          </div>
                          <div className="validation-actions">
                            <button
                              className="btn btn-success"
                              onClick={() =>
                                handleValidation(
                                  contribution._id,
                                  "audio",
                                  "validated",
                                )
                              }
                            >
                              ✓ Approve
                            </button>
                            <button
                              className="btn btn-danger"
                              onClick={() =>
                                handleValidation(
                                  contribution._id,
                                  "audio",
                                  "rejected",
                                )
                              }
                            >
                              ✗ Reject
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Validate;
