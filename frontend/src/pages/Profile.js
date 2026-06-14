import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import "./Profile.css";

const Profile = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [profile, setProfile] = useState({
    age: "",
    gender: "",
    education: "",
    nativeSpeaker: false,
    languages: [],
    proficiency: "",
    location: {
      country: "",
      region: "",
      city: "",
    },
    bio: "",
  });

  const [newLanguage, setNewLanguage] = useState("");

  // Fetch profile on mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get("/api/profile");
        if (response.data.success && response.data.data.profile) {
          setProfile({
            age: response.data.data.profile.age || "",
            gender: response.data.data.profile.gender || "",
            education: response.data.data.profile.education || "",
            nativeSpeaker: response.data.data.profile.nativeSpeaker || false,
            languages: response.data.data.profile.languages || [],
            proficiency: response.data.data.profile.proficiency || "",
            location: response.data.data.profile.location || {
              country: "",
              region: "",
              city: "",
            },
            bio: response.data.data.profile.bio || "",
          });
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      }
    };

    fetchProfile();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name === "nativeSpeaker") {
      setProfile((prev) => ({
        ...prev,
        nativeSpeaker: checked,
      }));
    } else if (name.startsWith("location.")) {
      const field = name.split(".")[1];
      setProfile((prev) => ({
        ...prev,
        location: {
          ...prev.location,
          [field]: value,
        },
      }));
    } else {
      setProfile((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleAddLanguage = () => {
    if (newLanguage.trim() && !profile.languages.includes(newLanguage.trim())) {
      setProfile((prev) => ({
        ...prev,
        languages: [...prev.languages, newLanguage.trim()],
      }));
      setNewLanguage("");
    }
  };

  const handleRemoveLanguage = (lang) => {
    setProfile((prev) => ({
      ...prev,
      languages: prev.languages.filter((l) => l !== lang),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await axios.put("/api/profile", profile);

      if (response.data.success) {
        setMessageType("success");
        setMessage("Profile updated successfully!");

        // Update user context
        updateUser({
          ...user,
          profile: response.data.data.profile,
        });

        setTimeout(() => {
          setMessage("");
        }, 3000);
      }
    } catch (error) {
      setMessageType("error");
      setMessage(error.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="page profile-page">
        <div className="profile-container">
          <div className="profile-header">
            <h1>👤 My Profile</h1>
            <p className="profile-subtitle">
              Complete your profile to help validators and researchers identify
              you better
            </p>
          </div>

          {message && (
            <div className={`alert alert-${messageType}`}>{message}</div>
          )}

          <form onSubmit={handleSubmit} className="profile-form">
            {/* Basic Info Section */}
            <section className="form-section">
              <h2 className="section-title">Basic Information</h2>

              <div className="form-group">
                <label htmlFor="age">Age</label>
                <input
                  type="number"
                  id="age"
                  name="age"
                  value={profile.age}
                  onChange={handleInputChange}
                  min="13"
                  max="120"
                  placeholder="Enter your age"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="gender">Gender</label>
                  <select
                    id="gender"
                    name="gender"
                    value={profile.gender}
                    onChange={handleInputChange}
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                    <option value="prefer_not_to_say">Prefer not to say</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="education">Education Level</label>
                  <select
                    id="education"
                    name="education"
                    value={profile.education}
                    onChange={handleInputChange}
                  >
                    <option value="">Select education level</option>
                    <option value="primary">Primary School</option>
                    <option value="secondary">Secondary School</option>
                    <option value="high_school">High School</option>
                    <option value="bachelor">Bachelor's Degree</option>
                    <option value="master">Master's Degree</option>
                    <option value="phd">PhD</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="form-group checkbox-group">
                <label htmlFor="nativeSpeaker">
                  <input
                    type="checkbox"
                    id="nativeSpeaker"
                    name="nativeSpeaker"
                    checked={profile.nativeSpeaker}
                    onChange={handleInputChange}
                  />
                  <span>I am a native speaker of Ormuri</span>
                </label>
              </div>
            </section>

            {/* Language Section */}
            <section className="form-section">
              <h2 className="section-title">Language Information</h2>

              <div className="form-group">
                <label htmlFor="proficiency">Ormuri Proficiency Level</label>
                <select
                  id="proficiency"
                  name="proficiency"
                  value={profile.proficiency}
                  onChange={handleInputChange}
                >
                  <option value="">Select proficiency</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                  <option value="fluent">Fluent</option>
                </select>
              </div>

              <div className="form-group">
                <label>Other Languages Spoken</label>
                <div className="language-input-group">
                  <input
                    type="text"
                    value={newLanguage}
                    onChange={(e) => setNewLanguage(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddLanguage();
                      }
                    }}
                    placeholder="Type a language name and press Enter"
                  />
                  <button
                    type="button"
                    className="btn btn-small"
                    onClick={handleAddLanguage}
                  >
                    Add
                  </button>
                </div>

                {profile.languages.length > 0 && (
                  <div className="language-tags">
                    {profile.languages.map((lang) => (
                      <div key={lang} className="language-tag">
                        <span>{lang}</span>
                        <button
                          type="button"
                          className="tag-remove"
                          onClick={() => handleRemoveLanguage(lang)}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Location Section */}
            <section className="form-section">
              <h2 className="section-title">Location</h2>

              <div className="form-group">
                <label htmlFor="country">Country</label>
                <input
                  type="text"
                  id="country"
                  name="location.country"
                  value={profile.location.country}
                  onChange={handleInputChange}
                  placeholder="Enter your country"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="region">Region/State</label>
                  <input
                    type="text"
                    id="region"
                    name="location.region"
                    value={profile.location.region}
                    onChange={handleInputChange}
                    placeholder="Enter your region or state"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="city">City</label>
                  <input
                    type="text"
                    id="city"
                    name="location.city"
                    value={profile.location.city}
                    onChange={handleInputChange}
                    placeholder="Enter your city"
                  />
                </div>
              </div>
            </section>

            {/* Bio Section */}
            <section className="form-section">
              <h2 className="section-title">About You</h2>

              <div className="form-group">
                <label htmlFor="bio">Bio (max 500 characters)</label>
                <textarea
                  id="bio"
                  name="bio"
                  value={profile.bio}
                  onChange={handleInputChange}
                  placeholder="Tell us about yourself, your interest in Ormuri, or why you want to contribute..."
                  rows="5"
                  maxLength="500"
                />
                <p className="char-count">
                  {profile.bio.length}/500 characters
                </p>
              </div>
            </section>

            {/* Action Buttons */}
            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? "Saving..." : "Save Profile"}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate("/languages")}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default Profile;
