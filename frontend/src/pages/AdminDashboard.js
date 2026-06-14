import React, { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState({});
  const [pendingValidators, setPendingValidators] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [contactRequests, setContactRequests] = useState([]);
  const [newLanguage, setNewLanguage] = useState({
    name: "",
    code: "",
    description: "",
    hasLearningModel: false,
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, validatorsRes, languagesRes, contactsRes] =
        await Promise.all([
          axios.get("/api/admin/dashboard"),
          axios.get("/api/admin/validators/pending"),
          axios.get("/api/admin/languages"),
          axios.get("/api/admin/contact-requests"),
        ]);

      setStats(statsRes.data.data);
      setPendingValidators(validatorsRes.data.data);
      setLanguages(languagesRes.data.data);
      setContactRequests(contactsRes.data.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setLoading(false);
    }
  };

  const handleValidatorAction = async (userId, action) => {
    try {
      await axios.post(`/api/admin/validators/${userId}/${action}`);
      setMessage({
        type: "success",
        text: `Validator ${action}d successfully!`,
      });
      fetchDashboardData();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Action failed",
      });
    }
  };

  const handleAddLanguage = async (e) => {
    e.preventDefault();
    try {
      await axios.post("/api/admin/languages", newLanguage);
      setMessage({ type: "success", text: "Language added successfully!" });
      setNewLanguage({
        name: "",
        code: "",
        description: "",
        hasLearningModel: false,
      });
      fetchDashboardData();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to add language",
      });
    }
  };

  const handleUpdateLanguage = async (id, updates) => {
    try {
      await axios.put(`/api/admin/languages/${id}`, updates);
      setMessage({ type: "success", text: "Language updated successfully!" });
      fetchDashboardData();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to update language",
      });
    }
  };

  const handleUpdateContactRequest = async (id, status) => {
    try {
      await axios.put(`/api/admin/contact-requests/${id}`, { status });
      setMessage({ type: "success", text: "Request updated successfully!" });
      fetchDashboardData();
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to update request",
      });
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading">Loading dashboard...</div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="page admin-page">
        <div className="container">
          <h1 className="page-title">Admin Dashboard</h1>

          {message.text && (
            <div className={`alert ${message.type}`}>{message.text}</div>
          )}

          <div className="admin-tabs">
            <button
              className={`tab-btn ${activeTab === "overview" ? "active" : ""}`}
              onClick={() => setActiveTab("overview")}
            >
              Overview
            </button>
            <button
              className={`tab-btn ${
                activeTab === "validators" ? "active" : ""
              }`}
              onClick={() => setActiveTab("validators")}
            >
              Validators ({stats.pendingValidators})
            </button>
            <button
              className={`tab-btn ${activeTab === "languages" ? "active" : ""}`}
              onClick={() => setActiveTab("languages")}
            >
              Languages
            </button>
            <button
              className={`tab-btn ${activeTab === "requests" ? "active" : ""}`}
              onClick={() => setActiveTab("requests")}
            >
              Contact Requests ({stats.pendingContacts})
            </button>
          </div>

          {activeTab === "overview" && (
            <div className="overview-section">
              <div className="stats-grid">
                <div className="stat-card">
                  <h3>Total Users</h3>
                  <p className="stat-number">{stats.totalUsers}</p>
                </div>
                <div className="stat-card">
                  <h3>Total Languages</h3>
                  <p className="stat-number">{stats.totalLanguages}</p>
                </div>
                <div className="stat-card">
                  <h3>Pending Validators</h3>
                  <p className="stat-number">{stats.pendingValidators}</p>
                </div>
                <div className="stat-card">
                  <h3>Pending Contacts</h3>
                  <p className="stat-number">{stats.pendingContacts}</p>
                </div>
                <div className="stat-card">
                  <h3>Pending Text Validations</h3>
                  <p className="stat-number">{stats.pendingTextValidations}</p>
                </div>
                <div className="stat-card">
                  <h3>Pending Audio Validations</h3>
                  <p className="stat-number">{stats.pendingAudioValidations}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "validators" && (
            <div className="validators-section">
              <h2>Pending Validator Requests</h2>
              {pendingValidators.length === 0 ? (
                <p className="empty-message">No pending validator requests</p>
              ) : (
                <div className="table-container">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Registered</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingValidators.map((validator) => (
                        <tr key={validator._id}>
                          <td>{validator.username}</td>
                          <td>{validator.email}</td>
                          <td>
                            {new Date(validator.createdAt).toLocaleDateString()}
                          </td>
                          <td>
                            <button
                              className="btn btn-success btn-sm"
                              onClick={() =>
                                handleValidatorAction(validator._id, "approve")
                              }
                            >
                              Approve
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() =>
                                handleValidatorAction(validator._id, "reject")
                              }
                            >
                              Reject
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === "languages" && (
            <div className="languages-section">
              <div className="card">
                <h2>Add New Language</h2>
                <form onSubmit={handleAddLanguage}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Language Name *</label>
                      <input
                        type="text"
                        value={newLanguage.name}
                        onChange={(e) =>
                          setNewLanguage({
                            ...newLanguage,
                            name: e.target.value,
                          })
                        }
                        required
                        placeholder="e.g., Ormuri"
                      />
                    </div>
                    <div className="form-group">
                      <label>Language Code *</label>
                      <input
                        type="text"
                        value={newLanguage.code}
                        onChange={(e) =>
                          setNewLanguage({
                            ...newLanguage,
                            code: e.target.value.toUpperCase(),
                          })
                        }
                        required
                        placeholder="e.g., ORM"
                        maxLength="5"
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      value={newLanguage.description}
                      onChange={(e) =>
                        setNewLanguage({
                          ...newLanguage,
                          description: e.target.value,
                        })
                      }
                      rows="3"
                      placeholder="Brief description of the language..."
                    />
                  </div>
                  <div className="form-group checkbox-group">
                    <label>
                      <input
                        type="checkbox"
                        checked={newLanguage.hasLearningModel}
                        onChange={(e) =>
                          setNewLanguage({
                            ...newLanguage,
                            hasLearningModel: e.target.checked,
                          })
                        }
                      />
                      <span>Has Learning Model</span>
                    </label>
                  </div>
                  <button type="submit" className="btn btn-primary">
                    Add Language
                  </button>
                </form>
              </div>

              <div className="card">
                <h2>Existing Languages</h2>
                <div className="table-container">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Code</th>
                        <th>Learning Model</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {languages.map((language) => (
                        <tr key={language._id}>
                          <td>{language.name}</td>
                          <td>{language.code}</td>
                          <td>{language.hasLearningModel ? "✅" : "❌"}</td>
                          <td>
                            <span
                              className={`status-badge ${
                                language.isActive ? "active" : "inactive"
                              }`}
                            >
                              {language.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td>
                            <button
                              className="btn btn-sm"
                              onClick={() =>
                                handleUpdateLanguage(language._id, {
                                  isActive: !language.isActive,
                                })
                              }
                            >
                              {language.isActive ? "Deactivate" : "Activate"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === "requests" && (
            <div className="requests-section">
              <h2>Language Inclusion Requests</h2>
              {contactRequests.length === 0 ? (
                <p className="empty-message">No contact requests</p>
              ) : (
                <div className="requests-list">
                  {contactRequests.map((request) => (
                    <div key={request._id} className="request-card card">
                      <div className="request-header">
                        <h3>{request.languageName}</h3>
                        <span className={`status-badge ${request.status}`}>
                          {request.status}
                        </span>
                      </div>
                      <p className="request-message">{request.message}</p>
                      <div className="request-meta">
                        <span>By: {request.user?.username}</span>
                        <span>
                          Date:{" "}
                          {new Date(request.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      {request.status === "pending" && (
                        <div className="request-actions">
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() =>
                              handleUpdateContactRequest(
                                request._id,
                                "reviewed"
                              )
                            }
                          >
                            Mark as Reviewed
                          </button>
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() =>
                              handleUpdateContactRequest(
                                request._id,
                                "completed"
                              )
                            }
                          >
                            Mark as Completed
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() =>
                              handleUpdateContactRequest(
                                request._id,
                                "rejected"
                              )
                            }
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
