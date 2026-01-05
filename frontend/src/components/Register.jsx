import React, { useState } from "react";
import "./login.css";

export default function Register({ onSwitch }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    })
      .then(res => res.json())
      .then(data => setMessage(data.message));
  }

  return (
    <div className="auth-form-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>Create Account</h2>
        
        <div className="form-group">
          <label htmlFor="reg-username">Username</label>
          <input
            id="reg-username"
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="Choose a username"
            required
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="reg-password">Password</label>
          <input
            id="reg-password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Create a password"
            type="password"
            required
          />
        </div>
        
        <button type="submit">Sign Up</button>
        
        {message && (
          <div className={message.includes('success') || message.includes('Success') ? 'success' : 'error'}>
            {message}
          </div>
        )}
        
        <button
          type="button"
          className="switch-link"
          onClick={onSwitch}
        >
          Already have an account? Sign in
        </button>
      </form>
    </div>
  );
}