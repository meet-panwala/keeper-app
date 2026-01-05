import React, { useState, useContext } from "react";
import { AuthContext } from "./Auth";
import "./login.css";

export default function Login({ onSwitch }) {
  const { setToken } = useContext(AuthContext);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    })
      .then(res => res.json())
      .then(data => {
        if (data.token) {
          setToken(data.token);
        } else {
          setError(data.message || "Login failed");
        }
      });
  }

  return (
    <div className="auth-form-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>Welcome Back</h2>
        
        <div className="form-group">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="Enter your username"
            required
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Enter your password"
            type="password"
            required
          />
        </div>
        
        <button type="submit">Sign In</button>
        
        {error && <div className="error">{error}</div>}
        
        <button
          type="button"
          className="switch-link"
          onClick={onSwitch}
        >
          Don't have an account? Create new
        </button>
      </form>
    </div>
  );
}