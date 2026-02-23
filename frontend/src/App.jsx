import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const isAuthPage =
    location.pathname === "/login" ||
    location.pathname === "/register";

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div>

      {/* Hide navbar on login/register pages */}
      {!isAuthPage && token && (
        <nav style={navStyle}>
          <Link style={linkStyle} to="/dashboard">Dashboard</Link>
          <Link style={linkStyle} to="/goals">Goals</Link>
          <Link style={linkStyle} to="/add-meal">Add Meal</Link>
          <Link style={linkStyle} to="/daily-meals">Daily Meals</Link>
          <Link style={linkStyle} to="/reports">Reports</Link>
          <Link style={linkStyle} to="/chat">Chat</Link>
          <Link style={linkStyle} to="/import-pdf">Upload Picture</Link>
        
          <button onClick={handleLogout} style={logoutStyle}>
            Logout
          </button>
        </nav>
      )}

      <Outlet />
    </div>
  );
}

const navStyle = {
  padding: "15px 30px",
  background: "#111",
  display: "flex",
  gap: "20px",
  alignItems: "center",
  color: "white"
};

const linkStyle = {
  color: "white",
  textDecoration: "none"
};

const logoutStyle = {
  marginLeft: "auto",
  background: "#ff5252",
  color: "white",
  border: "none",
  padding: "6px 12px",
  cursor: "pointer",
  borderRadius: "5px"
};