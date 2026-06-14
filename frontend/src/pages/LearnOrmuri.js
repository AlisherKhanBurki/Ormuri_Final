import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "./Learn.css";

const LearnOrmuri = () => {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I'm your Ormuri language assistant. I can help you learn Ormuri, translate between Ormuri and English, and answer questions about the language. How can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input };
    setMessages([...messages, userMessage]);
    setInput("");
    setLoading(true);

    setTimeout(() => {
      const botResponse = {
        role: "assistant",
        content:
          "This is a placeholder response. Please integrate your trained Ormuri language model here. The model should handle translation, learning, and TTS capabilities.",
      };
      setMessages((prev) => [...prev, botResponse]);
      setLoading(false);
    }, 1000);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      <Navbar />
      <div className="page learn-page">
        <div className="chat-container">
          <div className="chat-header">
            <h2>Learn Ormuri</h2>
            <button
              className="btn btn-secondary"
              onClick={() => navigate("/languages")}
            >
              Back to Languages
            </button>
          </div>

          <div className="chat-messages">
            {messages.map((message, index) => (
              <div key={index} className={`message ${message.role}`}>
                <div className="message-content">{message.content}</div>
              </div>
            ))}
            {loading && (
              <div className="message assistant">
                <div className="message-content typing">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}
          </div>

          <div className="chat-input-container">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message here... (e.g., 'How do I say hello in Ormuri?')"
              rows="3"
            />
            <button
              className="btn btn-primary"
              onClick={handleSend}
              disabled={loading || !input.trim()}
            >
              Send
            </button>
          </div>

          <div className="chat-info">
            <p>
              <strong>Features:</strong>
            </p>
            <ul>
              <li>Ask questions about Ormuri language</li>
              <li>Translate between Ormuri and English</li>
              <li>Learn pronunciation and grammar</li>
              <li>Practice with interactive conversations</li>
            </ul>
            <p className="note">
              <strong>Note:</strong> Integrate your trained model API in the
              handleSend function
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default LearnOrmuri;
