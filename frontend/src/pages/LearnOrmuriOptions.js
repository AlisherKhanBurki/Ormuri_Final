import React from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "./Learn.css";

const LearnOrmuriOptions = () => {
  const navigate = useNavigate();

  const options = [
    {
      id: "llm",
      title: "LLM Chat",
      description:
        "Chat with our AI-powered Ormuri language model. Translate between Ormuri and English, learn phrases, and practice conversations.",
      icon: "🤖",
      path: "/learn/ormuri/llm",
    },
    {
      id: "rag",
      title: "RAG Knowledge Base",
      description:
        "Access our Retrieval-Augmented Generation system for accurate, context-aware responses about the Ormuri language.",
      icon: "📚",
      path: "/learn/ormuri/rag",
    },
    {
      id: "tts",
      title: "Text-to-Speech",
      description:
        "Convert Ormuri text to natural-sounding speech. Perfect for learning pronunciation and listening practice.",
      icon: "🔊",
      path: "/learn/ormuri/tts",
    },
  ];

  return (
    <>
      <Navbar />
      <div className="page learn-page">
        <div className="container">
          <div className="options-header">
            <h1>Learn Ormuri</h1>
            <p>Choose how you'd like to learn the Ormuri language</p>
            <button
              className="btn btn-secondary"
              onClick={() => navigate("/languages")}
            >
              Back to Languages
            </button>
          </div>

          <div className="options-grid">
            {options.map((option) => (
              <div
                key={option.id}
                className="option-card"
                onClick={() => navigate(option.path)}
              >
                <div className="option-icon">{option.icon}</div>
                <h3>{option.title}</h3>
                <p>{option.description}</p>
                <button className="btn btn-primary">Get Started</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default LearnOrmuriOptions;
