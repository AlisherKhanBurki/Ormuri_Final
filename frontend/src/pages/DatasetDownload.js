import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import "./Dataset.css";

const DatasetDownload = () => {
  const [stats, setStats] = useState(null);
  const [languages, setLanguages] = useState([]);
  const [selectedLang, setSelectedLang] = useState("");
  const [format, setFormat] = useState("json");
  const [downloading, setDownloading] = useState(false);
  const [downloadType, setDownloadType] = useState("full");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: "", text: "" });

  const { selectedLanguage, isValidator, user } = useAuth();
  const navigate = useNavigate();

  const fetchStats = useCallback(async (langId) => {
    try {
      const params = langId ? { language: langId } : {};
      const response = await axios.get("/api/dataset/stats", { params });
      setStats(response.data.data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  }, []);

  useEffect(() => {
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

    fetchLanguages();
    if (selectedLanguage) {
      setSelectedLang(selectedLanguage._id);
      fetchStats(selectedLanguage._id);
    } else {
      fetchStats();
    }
  }, [selectedLanguage, fetchStats]);

  useEffect(() => {
    fetchStats(selectedLang);
  }, [selectedLang, fetchStats]);

  const handleDownload = async () => {
    const canDownloadFull =
      user?.role === "admin" || user?.role === "super_admin" || isValidator;

    if (downloadType === "full" && !canDownloadFull) {
      setMessage({
        type: "error",
        text: "Full dataset download requires validator or admin access.",
      });
      return;
    }

    setDownloading(true);
    setMessage({ type: "", text: "" });

    try {
      const endpoint =
        downloadType === "full"
          ? "/api/dataset/download"
          : "/api/dataset/download-metadata";

      const params = { format };
      if (selectedLang) {
        params.language = selectedLang;
      }

      const response = await axios.get(endpoint, {
        params,
        responseType: "blob",
      });

      // Check if response is an error (JSON) instead of blob
      const contentType = response.headers["content-type"];
      if (contentType && contentType.includes("application/json")) {
        // It's a JSON error response
        const text = await response.data.text();
        const errorData = JSON.parse(text);
        throw new Error(errorData.message || "Download failed");
      }

      // Create download link
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;

      // Set filename based on content-disposition or default
      const contentDisposition = response.headers["content-disposition"];
      let filename = "dataset";
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="(.+)"/);
        if (match) filename = match[1];
      } else {
        const ext = downloadType === "full" ? "zip" : format;
        const langName =
          languages.find((l) => l._id === selectedLang)?.name || "all";
        filename = `${langName.toLowerCase()}_dataset.${ext}`;
      }

      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setMessage({
        type: "success",
        text: "Download started successfully!",
      });
    } catch (error) {
      console.error("Download error:", error);

      // Handle blob error responses
      let errorMessage = "Failed to download dataset";
      if (error.response?.data instanceof Blob) {
        try {
          const text = await error.response.data.text();
          const errorData = JSON.parse(text);
          errorMessage = errorData.message || errorMessage;
        } catch (e) {
          // Couldn't parse error
        }
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      // Add helpful hint if no validated data
      if (
        errorMessage.includes("No validated data") ||
        stats?.totalValidatedAudio === 0
      ) {
        errorMessage =
          "No validated audio data available. Please validate audio contributions first in the Validate page.";
      }

      setMessage({
        type: "error",
        text: errorMessage,
      });
    }

    setDownloading(false);
  };

  const canDownloadFull =
    user?.role === "admin" || user?.role === "super_admin" || isValidator;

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
          <div className="dataset-header">
            <h1>Download Dataset</h1>
            <p className="subtitle">
              Download validated audio and text data for research and
              development
            </p>
            <div className="dataset-nav">
              <button
                className="btn btn-secondary"
                onClick={() => navigate("/dataset/view")}
              >
                📋 View Dataset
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
            <div className="stats-summary card">
              <h3>Dataset Statistics</h3>
              <div className="stats-inline">
                <span>
                  <strong>{stats.totalValidatedAudio}</strong> audio files
                </span>
                <span>•</span>
                <span>
                  <strong>{stats.uniqueSpeakers}</strong> unique speakers
                </span>
                <span>•</span>
                <span>
                  <strong>{stats.languagesWithData?.length || 0}</strong>{" "}
                  languages
                </span>
              </div>
            </div>
          )}

          <div className="download-options card">
            <h2>Download Options</h2>

            <div className="form-group">
              <label>Language</label>
              <select
                value={selectedLang}
                onChange={(e) => setSelectedLang(e.target.value)}
              >
                <option value="">All Languages</option>
                {languages.map((lang) => (
                  <option key={lang._id} value={lang._id}>
                    {lang.name} ({lang.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Download Type</label>
              <div className="radio-group">
                <label
                  className={`radio-option ${downloadType === "full" ? "selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="downloadType"
                    value="full"
                    checked={downloadType === "full"}
                    onChange={(e) => setDownloadType(e.target.value)}
                    disabled={!canDownloadFull}
                  />
                  <div className="radio-content">
                    <span className="radio-title">
                      📦 Full Dataset (ZIP)
                      {!canDownloadFull && (
                        <span className="badge badge-warning">
                          Validator Access Required
                        </span>
                      )}
                    </span>
                    <span className="radio-desc">
                      Includes audio files (WAV), metadata, and transcriptions
                    </span>
                  </div>
                </label>
                <label
                  className={`radio-option ${downloadType === "metadata" ? "selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="downloadType"
                    value="metadata"
                    checked={downloadType === "metadata"}
                    onChange={(e) => setDownloadType(e.target.value)}
                  />
                  <div className="radio-content">
                    <span className="radio-title">📄 Metadata Only</span>
                    <span className="radio-desc">
                      Text transcriptions and metadata without audio files
                    </span>
                  </div>
                </label>
              </div>
            </div>

            <div className="form-group">
              <label>Metadata Format</label>
              <div className="radio-group horizontal">
                <label
                  className={`radio-option small ${format === "json" ? "selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="format"
                    value="json"
                    checked={format === "json"}
                    onChange={(e) => setFormat(e.target.value)}
                  />
                  <span>JSON</span>
                </label>
                <label
                  className={`radio-option small ${format === "csv" ? "selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="format"
                    value="csv"
                    checked={format === "csv"}
                    onChange={(e) => setFormat(e.target.value)}
                  />
                  <span>CSV</span>
                </label>
              </div>
            </div>

            {message.text && (
              <div className={message.type === "success" ? "success" : "error"}>
                {message.text}
              </div>
            )}

            <button
              className="btn btn-primary btn-download"
              onClick={handleDownload}
              disabled={downloading || stats?.totalValidatedAudio === 0}
            >
              {downloading ? (
                <>
                  <span className="spinner"></span> Preparing Download...
                </>
              ) : (
                <>📥 Download Dataset</>
              )}
            </button>
          </div>

          <div className="dataset-info card">
            <h3>Dataset Contents</h3>
            <p>The full dataset download includes:</p>
            <ul>
              <li>
                <strong>audio/</strong> - Directory with WAV audio files
                (numbered sequentially)
              </li>
              <li>
                <strong>metadata.json/csv</strong> - Complete metadata for each
                entry
              </li>
              <li>
                <strong>transcriptions.txt</strong> - Simple text file with
                parallel text
              </li>
              <li>
                <strong>README.md</strong> - Dataset documentation
              </li>
            </ul>

            <h4>Metadata Fields</h4>
            <table className="metadata-table">
              <thead>
                <tr>
                  <th>Field</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>file</td>
                  <td>Audio filename (e.g., 0001.wav)</td>
                </tr>
                <tr>
                  <td>text</td>
                  <td>Original text in the target language</td>
                </tr>
                <tr>
                  <td>translation</td>
                  <td>English translation (if available)</td>
                </tr>
                <tr>
                  <td>language</td>
                  <td>Language name</td>
                </tr>
                <tr>
                  <td>languageCode</td>
                  <td>ISO language code</td>
                </tr>
                <tr>
                  <td>dialect</td>
                  <td>Dialect or variety</td>
                </tr>
                <tr>
                  <td>anonymousSpeakerId</td>
                  <td>Anonymous identifier for the speaker</td>
                </tr>
                <tr>
                  <td>validatorId</td>
                  <td>ID of the validator (internal)</td>
                </tr>
                <tr>
                  <td>validatorUsername</td>
                  <td>Username of the validator</td>
                </tr>
                <tr>
                  <td>validatorAge</td>
                  <td>Age of the validator</td>
                </tr>
                <tr>
                  <td>validatorGender</td>
                  <td>Gender of the validator</td>
                </tr>
                <tr>
                  <td>validatorEducation</td>
                  <td>Education level of the validator</td>
                </tr>
                <tr>
                  <td>validatorNativeSpeaker</td>
                  <td>Whether validator is a native speaker</td>
                </tr>
                <tr>
                  <td>validatorProficiency</td>
                  <td>Validator proficiency level</td>
                </tr>
                <tr>
                  <td>validatorLocation</td>
                  <td>Validator location (city, region, country)</td>
                </tr>
                <tr>
                  <td>validatedAt</td>
                  <td>Validation timestamp</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

export default DatasetDownload;
