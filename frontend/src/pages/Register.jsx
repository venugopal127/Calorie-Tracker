import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/api";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);
      const { data } = await api.post("/auth/register", form);
      localStorage.setItem("token", data.token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={backgroundStyle}>
      <div style={overlayStyle}>
        <div style={cardStyle}>
          <h2 style={titleStyle}>Create Account</h2>

          {error && <p style={errorStyle}>{error}</p>}

          <form onSubmit={handleSubmit}>
            <input
              name="name"
              placeholder="Full Name"
              value={form.name}
              onChange={handleChange}
              required
              style={inputStyle}
            />

            <input
              name="email"
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              required
              style={inputStyle}
            />

            <input
              name="password"
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
              style={inputStyle}
            />

            <button type="submit" style={buttonStyle} disabled={loading}>
              {loading ? "Registering..." : "Register"}
            </button>
          </form>

          <p style={{ marginTop: 20 }}>
            Already have an account?{" "}
            <Link to="/login" style={linkStyle}>
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

/* SAME STYLES AS LOGIN */

const backgroundStyle = {
  height: "100vh",
  backgroundImage:
    "url('https://png.pngtree.com/thumb_back/fh260/background/20241124/pngtree-delicious-indian-food-on-wooden-table-with-copy-space-image_16626855.jpg')",
  backgroundSize: "cover",
  backgroundPosition: "center",
  display: "flex",
  justifyContent: "center",
  alignItems: "center"
};

const overlayStyle = {
  width: "100%",
  height: "100%",
  backdropFilter: "blur(4px)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center"
};

const cardStyle = {
  width: "350px",
  padding: "40px",
  borderRadius: "15px",
  background: "rgba(255,255,255,0.85)",
  boxShadow: "0 8px 32px rgba(0,0,0,0.25)",
  textAlign: "center"
};

const titleStyle = {
  marginBottom: 20
};

const inputStyle = {
  width: "100%",
  padding: "12px",
  marginBottom: "15px",
  borderRadius: "8px",
  border: "1px solid #ddd"
};

const buttonStyle = {
  width: "100%",
  padding: "12px",
  borderRadius: "8px",
  border: "none",
  background: "#2e7d32",
  color: "white",
  fontWeight: "bold",
  cursor: "pointer"
};

const linkStyle = {
  color: "#2e7d32",
  fontWeight: "bold"
};

const errorStyle = {
  color: "red",
  marginBottom: "10px"
};