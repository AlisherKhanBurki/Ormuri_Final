import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./components/PrivateRoute";
import AdminRoute from "./components/AdminRoute";

// Pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import LanguageSelection from "./pages/LanguageSelection";
import Write from "./pages/Write";
import Speak from "./pages/Speak";
import Validate from "./pages/Validate";
import LearnOrmuriOptions from "./pages/LearnOrmuriOptions";
import OrmuriLLM from "./pages/OrmuriLLM";
import OrmuriRAG from "./pages/OrmuriRAG";
import OrmuriTTS from "./pages/OrmuriTTS";
import LearnOther from "./pages/LearnOther";
import ValidatedData from "./pages/ValidatedData";
import DatasetDownload from "./pages/DatasetDownload";
import AdminDashboard from "./pages/AdminDashboard";
import Profile from "./pages/Profile";

import "./App.css";

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            <Route
              path="/profile"
              element={
                <PrivateRoute>
                  <Profile />
                </PrivateRoute>
              }
            />

            <Route
              path="/languages"
              element={
                <PrivateRoute>
                  <LanguageSelection />
                </PrivateRoute>
              }
            />

            <Route
              path="/contribute/write"
              element={
                <PrivateRoute>
                  <Write />
                </PrivateRoute>
              }
            />

            <Route
              path="/contribute/speak"
              element={
                <PrivateRoute>
                  <Speak />
                </PrivateRoute>
              }
            />

            <Route
              path="/contribute/validate"
              element={
                <PrivateRoute>
                  <Validate />
                </PrivateRoute>
              }
            />

            <Route
              path="/learn/ormuri"
              element={
                <PrivateRoute>
                  <LearnOrmuriOptions />
                </PrivateRoute>
              }
            />

            <Route
              path="/learn/ormuri/llm"
              element={
                <PrivateRoute>
                  <OrmuriLLM />
                </PrivateRoute>
              }
            />

            <Route
              path="/learn/ormuri/rag"
              element={
                <PrivateRoute>
                  <OrmuriRAG />
                </PrivateRoute>
              }
            />

            <Route
              path="/learn/ormuri/tts"
              element={
                <PrivateRoute>
                  <OrmuriTTS />
                </PrivateRoute>
              }
            />

            <Route
              path="/learn/other"
              element={
                <PrivateRoute>
                  <LearnOther />
                </PrivateRoute>
              }
            />

            <Route
              path="/dataset/view"
              element={
                <PrivateRoute>
                  <ValidatedData />
                </PrivateRoute>
              }
            />

            <Route
              path="/dataset/download"
              element={
                <PrivateRoute>
                  <DatasetDownload />
                </PrivateRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
