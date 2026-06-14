import React from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "./Learn.css";

const LearnOther = () => {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="container">
          <div className="under-construction">
            <div className="construction-icon">🚧</div>
            <h1>Learning Model Under Construction</h1>
            <p>
              We're currently working on developing a learning model for this
              language.
            </p>
            <p>
              In the meantime, you can contribute to the language by adding text
              and audio, which will help us build better learning materials in
              the future.
            </p>
            <div className="construction-actions">
              <button
                className="btn btn-primary"
                onClick={() => navigate("/contribute/write")}
              >
                Contribute Text
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => navigate("/languages")}
              >
                Back to Languages
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default LearnOther;
