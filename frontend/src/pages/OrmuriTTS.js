import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import "./Learn.css";

// Hugging Face TTS API configuration
const HUGGINGFACE_TTS_URL =
  process.env.REACT_APP_HUGGINGFACE_TTS_URL ||
  "https://api-inference.huggingface.co/models/YOUR_TTS_MODEL_NAME";
const HUGGINGFACE_API_KEY = process.env.REACT_APP_HUGGINGFACE_API_KEY || "";

const OrmuriTTS = () => {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const audioRef = useRef(null);
  const navigate = useNavigate();

  const handleSpeak = async () => {
    if (!text.trim() || loading) return;

    setLoading(true);
    setError("");
    setAudioUrl(null);

    try {
      // Call Hugging Face TTS endpoint expecting JSON with base64 audio
      const response = await axios.post(
        HUGGINGFACE_TTS_URL,
        { inputs: text },
        {
          headers: {
            Authorization: `Bearer ${HUGGINGFACE_API_KEY}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          timeout: 30000,
        },
      );

      // Extract base64 audio from response
      let audioBase64 = null;
      if (Array.isArray(response.data) && response.data.length > 0) {
        audioBase64 = response.data[0]?.audio;
      } else if (typeof response.data === "object" && response.data.audio) {
        audioBase64 = response.data.audio;
      }

      if (!audioBase64) {
        throw new Error(
          `No audio data in response. Got: ${JSON.stringify(response.data).slice(0, 200)}`,
        );
      }

      // Convert base64 to data URL and create audio
      const audioUrl = `data:audio/wav;base64,${audioBase64}`;
      setAudioUrl(audioUrl);

      // Add to history
      setHistory((prev) => [
        {
          text: text,
          audioUrl: audioUrl,
          timestamp: new Date().toLocaleTimeString(),
        },
        ...prev.slice(0, 9), // Keep last 10 items
      ]);

      // Auto-play the audio
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.play();
        }
      }, 100);
    } catch (error) {
      console.error("Error calling TTS API:", error);

      if (error.response?.status === 401) {
        setError("API authentication failed. Please check your API key.");
      } else if (error.response?.status === 400) {
        setError(
          `Bad request to TTS endpoint: ${error.response.data?.error || error.message}`,
        );
      } else if (error.response?.status === 503) {
        setError(
          "The TTS model is loading. Please try again in a few seconds.",
        );
      } else if (error.response?.status === 429) {
        setError("Rate limit exceeded. Please wait a moment and try again.");
      } else if (error.code === "ERR_NETWORK") {
        setError("Network error. Please check your connection.");
      } else {
        setError(
          error.message || "Failed to generate speech. Please try again.",
        );
      }
    }

    setLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && e.ctrlKey) {
      e.preventDefault();
      handleSpeak();
    }
  };

  const playHistoryItem = (url) => {
    setAudioUrl(url);
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.play();
      }
    }, 100);
  };

  const clearHistory = () => {
    // Revoke all audio URLs to free memory
    history.forEach((item) => {
      if (item.audioUrl) {
        URL.revokeObjectURL(item.audioUrl);
      }
    });
    setHistory([]);
    setAudioUrl(null);
  };

  return (
    <>
      <Navbar />
      <div className="page learn-page">
        <div className="tts-container">
          <div className="tts-header">
            <div className="tts-header-left">
              <h2>🔊 Ormuri Text-to-Speech</h2>
              <span className="header-subtitle">
                Listen to Ormuri pronunciation
              </span>
            </div>
            <button
              className="btn btn-secondary"
              onClick={() => navigate("/learn/ormuri")}
            >
              Back
            </button>
          </div>

          <div className="tts-main">
            <div className="tts-input-section">
              <label htmlFor="tts-input">Enter Ormuri Text</label>
              <textarea
                id="tts-input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type or paste Ormuri text here..."
                rows="6"
                disabled={loading}
              />
              <div className="tts-input-info">
                <span>Press Ctrl+Enter to speak</span>
                <span>{text.length} characters</span>
              </div>
            </div>

            <button
              className="btn btn-primary btn-speak"
              onClick={handleSpeak}
              disabled={loading || !text.trim()}
            >
              {loading ? (
                <>
                  <span className="spinner"></span> Generating...
                </>
              ) : (
                <>🔊 Speak</>
              )}
            </button>

            {error && <div className="tts-error">{error}</div>}

            {audioUrl && (
              <div className="audio-player">
                <h4>🎵 Audio Output</h4>
                <audio ref={audioRef} controls src={audioUrl}>
                  Your browser does not support the audio element.
                </audio>
              </div>
            )}
          </div>

          {history.length > 0 && (
            <div className="tts-history">
              <div className="history-header">
                <h4>📜 Recent Conversions</h4>
                <button
                  className="btn btn-small btn-danger"
                  onClick={clearHistory}
                >
                  Clear History
                </button>
              </div>
              <div className="history-list">
                {history.map((item, index) => (
                  <div key={index} className="history-item">
                    <div className="history-text">{item.text}</div>
                    <div className="history-actions">
                      <span className="history-time">{item.timestamp}</span>
                      <button
                        className="btn btn-small"
                        onClick={() => playHistoryItem(item.audioUrl)}
                      >
                        ▶ Play
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="tts-tips">
            <h4>💡 Tips for Best Results</h4>
            <ul>
              <li>Use proper Ormuri script for accurate pronunciation</li>
              <li>Shorter sentences typically produce better quality audio</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
};

export default OrmuriTTS;
