import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import "./Contribute.css";

const Speak = () => {
  const [pendingTexts, setPendingTexts] = useState([]);
  const [currentTextIndex, setCurrentTextIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [dialect, setDialect] = useState("");

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const { selectedLanguage } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!selectedLanguage) {
      navigate("/languages");
      return;
    }
    fetchPendingTexts();
  }, [selectedLanguage, navigate]);

  const fetchPendingTexts = async () => {
    try {
      const response = await axios.get("/api/contributions/text/pending", {
        params: { language: selectedLanguage._id },
      });
      setPendingTexts(response.data.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching texts:", error);
      setLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Try to use WAV format if supported, fallback to webm
      const mimeType = MediaRecorder.isTypeSupported("audio/wav")
        ? "audio/wav"
        : MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : "audio/webm";

      mediaRecorderRef.current = new MediaRecorder(stream, { mimeType });
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: mimeType,
        });
        setAudioBlob(audioBlob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (error) {
      alert("Error accessing microphone: " + error.message);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSubmit = async () => {
    if (!audioBlob) {
      alert("Please record audio first");
      return;
    }

    setSubmitting(true);
    setMessage({ type: "", text: "" });

    const formData = new FormData();
    formData.append("audio", audioBlob, "recording.wav");
    formData.append("language", selectedLanguage._id);
    formData.append("textContribution", pendingTexts[currentTextIndex]._id);
    formData.append("dialect", dialect);

    try {
      await axios.post("/api/contributions/audio", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setMessage({ type: "success", text: "Audio submitted successfully!" });
      setAudioBlob(null);

      // Move to next text or refresh
      if (currentTextIndex < pendingTexts.length - 1) {
        setCurrentTextIndex(currentTextIndex + 1);
      } else {
        fetchPendingTexts();
        setCurrentTextIndex(0);
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to submit audio",
      });
    }

    setSubmitting(false);
  };

  const handleSkip = () => {
    if (currentTextIndex < pendingTexts.length - 1) {
      setCurrentTextIndex(currentTextIndex + 1);
      setAudioBlob(null);
      setMessage({ type: "", text: "" });
    }
  };

  if (!selectedLanguage) return null;

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading">Loading texts...</div>
      </>
    );
  }

  if (pendingTexts.length === 0) {
    return (
      <>
        <Navbar />
        <div className="page">
          <div className="container">
            <div className="contribute-header">
              <h1>Speak - Record Audio</h1>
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
                  onClick={() => navigate("/contribute/validate")}
                >
                  Go to Validate
                </button>
              </div>
            </div>
            <div className="card">
              <h2>No texts available</h2>
              <p>
                There are no validated texts available for recording at the
                moment.
              </p>
              <p>Please check back later or contribute text first.</p>
            </div>
          </div>
        </div>
      </>
    );
  }

  const currentText = pendingTexts[currentTextIndex];

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="container">
          <div className="contribute-header">
            <h1>Speak - Record Audio</h1>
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
                onClick={() => navigate("/contribute/validate")}
              >
                Go to Validate
              </button>
            </div>
          </div>

          <div className="card contribute-card">
            <div className="progress-indicator">
              Text {currentTextIndex + 1} of {pendingTexts.length}
            </div>

            <div className="text-display">
              <h2>Read this text:</h2>
              <p className="display-text">{currentText.text}</p>
              {currentText.translation && (
                <p className="translation">
                  Translation: {currentText.translation}
                </p>
              )}
            </div>

            <div className="dialect-section">
              <label htmlFor="dialect">Dialect (optional):</label>
              <input
                type="text"
                id="dialect"
                value={dialect}
                onChange={(e) => setDialect(e.target.value)}
                placeholder="e.g., Kaniguram, Baraki Barak, etc."
                className="dialect-input"
              />
            </div>

            <div className="recording-section">
              {!isRecording && !audioBlob && (
                <button
                  className="btn btn-primary btn-large"
                  onClick={startRecording}
                >
                  🎤 Start Recording
                </button>
              )}

              {isRecording && (
                <button
                  className="btn btn-danger btn-large"
                  onClick={stopRecording}
                >
                  ⏹️ Stop Recording
                </button>
              )}

              {audioBlob && !isRecording && (
                <div className="audio-controls">
                  <audio controls src={URL.createObjectURL(audioBlob)} />
                  <div className="button-group">
                    <button
                      className="btn btn-success"
                      onClick={handleSubmit}
                      disabled={submitting}
                    >
                      {submitting ? "Submitting..." : "Submit Recording"}
                    </button>
                    <button
                      className="btn btn-secondary"
                      onClick={() => setAudioBlob(null)}
                    >
                      Record Again
                    </button>
                    <button className="btn" onClick={handleSkip}>
                      Skip
                    </button>
                  </div>
                </div>
              )}
            </div>

            {message.text && (
              <div className={message.type === "success" ? "success" : "error"}>
                {message.text}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Speak;
