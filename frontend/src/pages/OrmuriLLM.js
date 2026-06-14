import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import "./Learn.css";

const WELCOME_MESSAGE =
  "Hello! I'm your Ormuri language assistant powered by LLM. I can help you:\n\n• Translate between Ormuri and English\n• Learn Ormuri phrases and vocabulary\n• Answer questions about Ormuri grammar\n• Have conversations to practice\n\nHow can I help you today?";

const OrmuriLLM = () => {
  const [messages, setMessages] = useState([]);
  const [showWelcome, setShowWelcome] = useState(true);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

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

    try {
      // Use backend proxy to keep Hugging Face token on the server side.
      const response = await axios.post("/api/llm/chat", {
        message: trimmedInput,
      });

      let assistantContent = "";

      if (response.data?.success && response.data?.data?.reply) {
        assistantContent = response.data.data.reply;
      } else {
        assistantContent =
          "I received your message but couldn't process the response properly. Please try again.";
      }

      const botResponse = {
        role: "assistant",
        content: assistantContent,
      };
      setMessages((prev) => [...prev, botResponse]);
    } catch (error) {
      console.error("Error calling LLM API:", error);

      let errorMessage = "Sorry, I encountered an error. ";

      if (error.response?.status === 401) {
        errorMessage += "Please log in again and retry.";
      } else if (error.response?.status === 503) {
        errorMessage +=
          "The model is loading. Please try again in a few seconds.";
      } else if (error.response?.status === 429) {
        errorMessage +=
          "Rate limit exceeded. Please wait a moment and try again.";
      } else if (error.response?.status === 500) {
        errorMessage +=
          error.response?.data?.message ||
          "The LLM service is not configured properly.";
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
  };

  return (
    <>
      <Navbar />
      <div className="page learn-page">
        <div className="chat-container llm-chat">
          <div className="chat-header">
            <div className="chat-header-left">
              <h2>🤖 Ormuri LLM Chat</h2>
              <span className="header-subtitle">Powered by Hugging Face</span>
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
                <div className="message-avatar">🤖</div>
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
                  {message.role === "user" ? "👤" : "🤖"}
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
                <div className="message-avatar">🤖</div>
                <div className="message-content typing">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-container">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message... (e.g., 'Translate hello to Ormuri')"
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

export default OrmuriLLM;
