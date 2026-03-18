import React, { useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  NavLink,
  Navigate,
} from "react-router-dom";

import EditComplaint from "./pages/EditComplaint";
import ComplaintMessages from "./pages/ComplaintMessages";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import SubmitComplaint from "./pages/SubmitComplaint";
import MyComplaints from "./pages/MyComplaints";
import TrackComplaint from "./pages/TrackComplaint";
import AdminDashboard from "./pages/AdminDashboard";
import AdminMapDashboard from "./pages/AdminMapDashboard";
import PatternDetection from "./pages/PatternDetection";
import "./index.css";

function App() {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme") === "dark"
  );

  useEffect(() => {
    if (darkMode) {
      document.body.classList.add("dark-mode");
      localStorage.setItem("theme", "dark");
    } else {
      document.body.classList.remove("dark-mode");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <Router>
      <div className="app-container">
        <nav className="navbar">
          <div className="nav-title">
            <NavLink to="/" end>
              <span className="brand-main">ChandaBaaz</span>
              <span className="brand-accent"> Dhor</span>
            </NavLink>
            <p className="brand-subtitle">Secure Complaint Reporting</p>
          </div>

          <div className="nav-links">
            <NavLink to="/" end>
              Home
            </NavLink>

            <NavLink to="/track">Track Complaint</NavLink>

            {!token && <NavLink to="/register">Register</NavLink>}
            {!token && <NavLink to="/login">Login</NavLink>}

            {token && <NavLink to="/submit">Submit Complaint</NavLink>}
            {token && <NavLink to="/my-complaints">My Complaints</NavLink>}

            {user?.role === "admin" && (
              <>
                <NavLink to="/admin">Admin Dashboard</NavLink>
                <NavLink to="/admin-map">Map View</NavLink>
                <NavLink to="/admin-patterns">Pattern Detection</NavLink>
              </>
            )}

            <button
              className="theme-btn"
              onClick={() => setDarkMode(!darkMode)}
              type="button"
            >
              {darkMode ? "Light Mode" : "Dark Mode"}
            </button>

            {token && (
              <button className="logout-btn" onClick={handleLogout}>
                Logout
              </button>
            )}
          </div>
        </nav>

        <main className="page-container">
          <Routes>
            <Route
              path="/edit-complaint/:id"
              element={token ? <EditComplaint /> : <Navigate to="/login" />}
            />

            <Route
              path="/complaint-messages/:id"
              element={token ? <ComplaintMessages /> : <Navigate to="/login" />}
            />

            <Route path="/" element={<Home />} />

            <Route
              path="/register"
              element={!token ? <Register /> : <Navigate to="/my-complaints" />}
            />

            <Route
              path="/login"
              element={!token ? <Login /> : <Navigate to="/my-complaints" />}
            />

            <Route
              path="/submit"
              element={token ? <SubmitComplaint /> : <Navigate to="/login" />}
            />

            <Route
              path="/my-complaints"
              element={token ? <MyComplaints /> : <Navigate to="/login" />}
            />

            <Route path="/track" element={<TrackComplaint />} />

            <Route
              path="/admin"
              element={
                token && user?.role === "admin" ? (
                  <AdminDashboard />
                ) : (
                  <Navigate to="/" />
                )
              }
            />

            <Route
              path="/admin-map"
              element={
                token && user?.role === "admin" ? (
                  <AdminMapDashboard />
                ) : (
                  <Navigate to="/" />
                )
              }
            />

            <Route
              path="/admin-patterns"
              element={
                token && user?.role === "admin" ? (
                  <PatternDetection />
                ) : (
                  <Navigate to="/" />
                )
              }
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;