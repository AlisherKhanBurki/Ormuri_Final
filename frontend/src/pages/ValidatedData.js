import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import "./Dataset.css";

const ValidatedData = () => {
  const [validatedData, setValidatedData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  const { selectedLanguage } = useAuth();
  const navigate = useNavigate();

  const fetchValidatedData = useCallback(async () => {
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        includeAll: showAll.toString(),
      };
      if (selectedLanguage) {
        params.language = selectedLanguage._id;
      }

      const response = await axios.get("/api/dataset/validated", { params });
      setValidatedData(response.data.data);
      setPagination((prev) => ({
        ...prev,
        total: response.data.pagination.total,
        pages: response.data.pagination.pages,
      }));
      setLoading(false);
    } catch (error) {
      console.error("Error fetching validated data:", error);
      setLoading(false);
    }
  }, [selectedLanguage, pagination.page, pagination.limit, showAll]);

  const fetchStats = useCallback(async () => {
    try {
      const params = selectedLanguage ? { language: selectedLanguage._id } : {};
      const response = await axios.get("/api/dataset/stats", { params });
      setStats(response.data.data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  }, [selectedLanguage]);

  useEffect(() => {
    fetchValidatedData();
    fetchStats();
  }, [fetchValidatedData, fetchStats]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      setPagination((prev) => ({ ...prev, page: newPage }));
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading">Loading validated data...</div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="container">
          <div className="dataset-header">
            <h1>Validated Dataset</h1>
            <p className="subtitle">
              {selectedLanguage
                ? `Language: ${selectedLanguage.name}`
                : "All Languages"}
            </p>
            <div className="dataset-nav">
              <button
                className="btn btn-primary"
                onClick={() => navigate("/dataset/download")}
              >
                📥 Download Dataset
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => navigate("/languages")}
              >
                Back to Languages
              </button>
            </div>
          </div>

          {stats && (
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">🎵</div>
                <div className="stat-value">{stats.totalValidatedAudio}</div>
                <div className="stat-label">Validated Audio</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⏳</div>
                <div className="stat-value">{stats.totalPendingAudio || 0}</div>
                <div className="stat-label">Pending Audio</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📝</div>
                <div className="stat-value">{stats.totalValidatedText}</div>
                <div className="stat-label">Validated Text</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">👥</div>
                <div className="stat-value">{stats.uniqueSpeakers}</div>
                <div className="stat-label">Unique Speakers</div>
              </div>
            </div>
          )}

          {stats &&
            (stats.totalPendingAudio > 0 || stats.totalPendingText > 0) && (
              <div className="pending-notice card">
                <p>
                  <strong>📋 Pending Validation:</strong> You have{" "}
                  {stats.totalPendingAudio || 0} audio and{" "}
                  {stats.totalPendingText || 0} text contributions waiting for
                  validation.
                </p>
                <div className="pending-actions">
                  <button
                    className="btn btn-secondary"
                    onClick={() => navigate("/contribute/validate")}
                  >
                    Go to Validate Page
                  </button>
                  <label className="toggle-label">
                    <input
                      type="checkbox"
                      checked={showAll}
                      onChange={(e) => {
                        setShowAll(e.target.checked);
                        setPagination((prev) => ({ ...prev, page: 1 }));
                      }}
                    />
                    Show all contributions (including pending)
                  </label>
                </div>
              </div>
            )}

          {validatedData.length === 0 ? (
            <div className="empty-state card">
              <h2>
                {showAll ? "No contributions yet" : "No validated data yet"}
              </h2>
              {stats && stats.totalPendingAudio > 0 ? (
                <>
                  <p>
                    You have <strong>{stats.totalPendingAudio}</strong> audio
                    contributions waiting for validation. Go to the Validate
                    page to approve them.
                  </p>
                  <div className="empty-actions">
                    <button
                      className="btn btn-primary"
                      onClick={() => navigate("/contribute/validate")}
                    >
                      Validate Contributions
                    </button>
                    <button
                      className="btn btn-secondary"
                      onClick={() => {
                        setShowAll(true);
                        setPagination((prev) => ({ ...prev, page: 1 }));
                      }}
                    >
                      Show All Contributions
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p>
                    There are no audio recordings available. Contribute and
                    validate data to build the dataset!
                  </p>
                  <button
                    className="btn btn-primary"
                    onClick={() => navigate("/contribute/speak")}
                  >
                    Contribute Audio
                  </button>
                </>
              )}
            </div>
          ) : (
            <>
              <div className="validated-list">
                {validatedData.map((item, index) => (
                  <div
                    key={item.id}
                    className={`validated-item card ${item.validationStatus === "pending" ? "pending-item" : ""}`}
                  >
                    <div className="item-header">
                      <span className="item-number">
                        #{(pagination.page - 1) * pagination.limit + index + 1}
                      </span>
                      <div className="item-header-right">
                        {showAll && (
                          <span
                            className={`status-badge status-${item.validationStatus}`}
                          >
                            {item.validationStatus === "validated"
                              ? "✓ Validated"
                              : item.validationStatus === "pending"
                                ? "⏳ Pending"
                                : "✗ Rejected"}
                          </span>
                        )}
                        <span className="item-language">
                          {item.metadata.language}
                        </span>
                      </div>
                    </div>

                    <div className="item-content">
                      <div className="item-text-section">
                        <label>Text:</label>
                        <p className="item-text">{item.text}</p>
                        {item.translation && (
                          <>
                            <label>Translation:</label>
                            <p className="item-translation">
                              {item.translation}
                            </p>
                          </>
                        )}
                      </div>

                      <div className="item-audio-section">
                        <label>
                          Audio ({item.audioFormat?.toUpperCase()}):
                        </label>
                        <audio controls src={item.audioUrl}>
                          Your browser does not support the audio element.
                        </audio>
                      </div>
                    </div>

                    <div className="item-metadata">
                      <div className="metadata-row">
                        <span className="metadata-label">Language:</span>
                        <span className="metadata-value">
                          {item.metadata.language} ({item.metadata.languageCode}
                          )
                        </span>
                      </div>
                      <div className="metadata-row">
                        <span className="metadata-label">Dialect:</span>
                        <span className="metadata-value">
                          {item.metadata.dialect || "Standard"}
                        </span>
                      </div>
                      <div className="metadata-row">
                        <span className="metadata-label">Speaker ID:</span>
                        <span className="metadata-value">
                          {item.metadata.anonymousSpeakerId || "N/A"}
                        </span>
                      </div>
                      <div className="metadata-row">
                        <span className="metadata-label">Validator:</span>
                        <span className="metadata-value">
                          {item.metadata.validatorUsername || "N/A"}
                        </span>
                      </div>
                      <div className="metadata-row">
                        <span className="metadata-label">Validated:</span>
                        <span className="metadata-value">
                          {item.metadata.validatedAt
                            ? new Date(
                                item.metadata.validatedAt,
                              ).toLocaleDateString()
                            : "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {pagination.pages > 1 && (
                <div className="pagination">
                  <button
                    className="btn btn-secondary"
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                  >
                    Previous
                  </button>
                  <span className="page-info">
                    Page {pagination.page} of {pagination.pages} (
                    {pagination.total} items)
                  </span>
                  <button
                    className="btn btn-secondary"
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page === pagination.pages}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default ValidatedData;
