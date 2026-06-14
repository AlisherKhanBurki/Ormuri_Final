import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">Ormuri Platform</div>
      <div className="navbar-menu">
        <span className="navbar-user">Welcome, {user?.username}</span>
        <button onClick={() => navigate("/profile")}>My Profile</button>
        {isAdmin && (
          <button onClick={() => navigate("/admin")}>Admin Dashboard</button>
        )}
        <button onClick={() => navigate("/languages")}>Languages</button>
        <button onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
};

export default Navbar;
