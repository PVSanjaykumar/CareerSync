
import { useState } from "react";

function StudentLogin({ onLoginSuccess, onRegister, onBack, onForgotPassword }) {
  const [collegeId, setCollegeId] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!collegeId || !password) {
      setError("Please enter your College ID and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          collegeId,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("student", JSON.stringify(data.student));

      onLoginSuccess(data.student);
    } catch (error) {
      console.error("Login error:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="login-card">

        <div className="auth-header">
          <div className="auth-logo">🎓</div>
          <h1>Student Login</h1>
          <p>Login to access your CareerSync placement dashboard.</p>
        </div>

        {error && <div className="auth-error">⚠️ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="auth-field">
            <label>🪪 College ID</label>

            <input
              type="text"
              value={collegeId}
              onChange={(event) => {
                setCollegeId(event.target.value);
                setError("");
              }}
              placeholder="Example: 21CS001"
              autoComplete="username"
              required
            />
          </div>

          <div className="auth-field">
            <label>🔐 Password</label>

            <input
              type="password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError("");
              }}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />

            {/* FORGOT PASSWORD */}
            <div className="forgot-password-link">
              <button
                type="button"
                onClick={onForgotPassword}
              >
                Forgot Password?
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="auth-primary-btn"
            disabled={loading}
          >
            {loading ? "Logging in..." : "🔐 Login"}
          </button>
        </form>

        <div className="auth-footer">
          <span>Don't have a CareerSync account?</span>

          <button type="button" onClick={onRegister}>
            🚀 Register
          </button>
        </div>

        <button
          type="button"
          className="auth-back-btn"
          onClick={onBack}
        >
          ← Back to Student Home
        </button>

      </div>
    </div>
  );
}

export default StudentLogin;
