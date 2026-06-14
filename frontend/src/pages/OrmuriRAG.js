import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import "./Learn.css";

// FastAPI RAG Backend configuration
const LEGACY_RAG_API_URL = process.env.REACT_APP_RAG_API_URL;
const RAG_API_BASE_URL =
  process.env.REACT_APP_RAG_API_BASE_URL || "http://localhost:8000";
const RAG_API_PATH = process.env.REACT_APP_RAG_API_PATH || "/api/rag";
const RAG_ASK_PATH = process.env.REACT_APP_RAG_ASK_PATH || "/ask";

const normalizePath = (path) => (path.startsWith("/") ? path : `/${path}`);

const buildApiUrl = (baseUrl, path) =>
  `${baseUrl.replace(/\/$/, "")}${normalizePath(path)}`;

const RAG_API_URL =
  LEGACY_RAG_API_URL || buildApiUrl(RAG_API_BASE_URL, RAG_API_PATH);
const RAG_ASK_URL = buildApiUrl(RAG_API_BASE_URL, RAG_ASK_PATH);

const WELCOME_MESSAGE =
  "Hello! I'm the Ormuri RAG (Retrieval-Augmented Generation) assistant. I have access to a knowledge base of Ormuri language resources.\n\nI can help you with:\n• Accurate translations with context\n• Grammar explanations with examples\n• Cultural and historical information\n• Vocabulary with usage examples\n\nAsk me anything about the Ormuri language!";

const OrmuriRAG = () => {
  const [messages, setMessages] = useState([]);
  const [showWelcome, setShowWelcome] = useState(true);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sources, setSources] = useState([]);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  const normalizeSources = (payload = {}) => {
    const rawSources = payload.source_details || payload.sources || [];

    return rawSources.map((source) => {
      if (typeof source === "string") {
        return { label: source, excerpt: "" };
      }

      const sourceName = source.source || "unknown";
      const page = source.page ?? "N/A";

      return {
        label: `${sourceName} (page ${page})`,
        excerpt: source.excerpt || "",
      };
    });
  };

  const parseAnswer = (payload = {}) =>
    payload.answer || payload?.data?.reply || "";

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    setShowWelcome(false);
    const trimmedInput = input.trim();
    const userMessage = { role: "user", content: trimmedInput };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);
    setSources([]);

    try {
      const history = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      let response;

      try {
        // Primary endpoint for your FastAPI app.
        response = await axios.post(
          RAG_API_URL,
          {
            query: trimmedInput,
            history,
          },
          {
            headers: {
              "Content-Type": "application/json",
            },
            timeout: 30000,
          },
        );
      } catch (primaryError) {
        const status = primaryError?.response?.status;
        const shouldTryAsk = status === 404 || status === 405 || status === 422;

        if (!shouldTryAsk) {
          throw primaryError;
        }

        // Fallback endpoint if the external project exposes /ask only.
        response = await axios.post(
          RAG_ASK_URL,
          { question: trimmedInput },
          {
            headers: {
              "Content-Type": "application/json",
            },
            timeout: 30000,
          },
        );
      }

      const answer = parseAnswer(response.data);
      const responseSources = normalizeSources(response.data);

      const botResponse = {
        role: "assistant",
        content:
          answer || "I couldn't find relevant information for your query.",
      };
      setMessages((prev) => [...prev, botResponse]);

      // Store sources if available
      if (responseSources && responseSources.length > 0) {
        setSources(responseSources);
      }
    } catch (error) {
      console.error("Error calling RAG API:", error);

      let errorMessage =
        "Sorry, I encountered an error connecting to the knowledge base. ";

      if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        errorMessage +=
          "The RAG service might not be running. Please ensure the FastAPI backend is started.";
      } else if (error.response?.status === 503) {
        errorMessage +=
          "The RAG chain is not ready on the FastAPI server yet. Please check the /health endpoint.";
      } else if (error.response?.status === 500) {
        errorMessage += "There was a server error. Please try again later.";
      } else {
        errorMessage += "Please check your connection and try again.";
      }

      const botResponse = {
        role: "assistant",
        content: errorMessage,
      };
      setMessages((prev) => [...prev, botResponse]);
    }

    setLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setShowWelcome(true);
    setSources([]);
  };

  return (
    <>
      <Navbar />
      <div className="page learn-page">
        <div className="chat-container rag-chat">
          <div className="chat-header">
            <div className="chat-header-left">
              <h2>📚 Ormuri RAG Assistant</h2>
              <span className="header-subtitle">Knowledge-Based Responses</span>
            </div>
            <div className="chat-header-actions">
              <button className="btn btn-small" onClick={clearChat}>
                Clear Chat
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => navigate("/learn/ormuri")}
              >
                Back
              </button>
            </div>
          </div>

          <div className="chat-messages">
            {showWelcome && messages.length === 0 && (
              <div className="message assistant">
                <div className="message-avatar">📚</div>
                <div className="message-content">
                  {WELCOME_MESSAGE.split("\n").map((line, i) => (
                    <React.Fragment key={i}>
                      {line}
                      {i < WELCOME_MESSAGE.split("\n").length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}
            {messages.map((message, index) => (
              <div key={index} className={`message ${message.role}`}>
                <div className="message-avatar">
                  {message.role === "user" ? "👤" : "📚"}
                </div>
                <div className="message-content">
                  {message.content.split("\n").map((line, i) => (
                    <React.Fragment key={i}>
                      {line}
                      {i < message.content.split("\n").length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            ))}
            {loading && (
              <div className="message assistant">
                <div className="message-avatar">📚</div>
                <div className="message-content typing">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {sources.length > 0 && (
            <div className="sources-section">
              <h4>📖 Sources</h4>
              <div className="sources-list">
                {sources.map((source, index) => (
                  <div key={index} className="source-item">
                    <span className="source-number">{index + 1}</span>
                    <div className="source-text">
                      <div>{source.label}</div>
                      {source.excerpt && (
                        <small>
                          {source.excerpt}
                          {source.excerpt.length >= 200 ? "..." : ""}
                        </small>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="chat-input-container">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask about Ormuri language... (e.g., 'What are common greetings in Ormuri?')"
              rows="2"
              disabled={loading}
            />
            <button
              className="btn btn-primary"
              onClick={handleSend}
              disabled={loading || !input.trim()}
            >
              {loading ? "..." : "Send"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default OrmuriRAG;
