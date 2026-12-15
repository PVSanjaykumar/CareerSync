
import { useState } from "react";
import "./Login.css";

function Login({ onLogin, onBack }) {
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const roles = [
    {
      name: "Student",
      icon: "🎓",
      description: "Explore opportunities and track your applications",
      tag: "STUDENT PORTAL",
    },
    {
      name: "Recruiter",
      icon: "💼",
      description: "Post placement drives and manage applicants",
      tag: "RECRUITER PORTAL",
    },
    {
      name: "Placement Officer",
      icon: "🏢",
      description: "Oversee campus recruitment and placements",
      tag: "ADMINISTRATION",
    },
  ];

  const handleStaffLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const staffRole =
        role === "Recruiter" ? "recruiter" : "officer";

      const response = await fetch(
        "http://localhost:5000/api/auth/staff-login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
            role: staffRole,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("role", data.user.role);

      onLogin(role);
    } catch (error) {
      console.error("Staff login error:", error);
      setError(error.message || "Unable to login.");
    } finally {
      setLoading(false);
    }
  };

  // Role selection page
  if (!role) {
    return (
      <div className="login-page">
        <div className="login-box role-selection-box">

          <div className="login-brand">
            <div className="brand-logo">C</div>
            <div>
              <h1>CareerSync</h1>
              <span>PLACEMENT MANAGEMENT SYSTEM</span>
            </div>
          </div>

          <div className="login-heading">
            <span className="welcome-label">WELCOME BACK</span>
            <h2>Choose your portal</h2>
            <p>
              Select your account type to continue to CareerSync.
            </p>
          </div>

          <div className="role-container">
            {roles.map((item, index) => (
              <button
                type="button"
                className="role-card"
                key={item.name}
                onClick={() => {
                  if (item.name === "Student") {
                    onLogin("StudentHome");
                  } else {
                    setRole(item.name);
                  }
                }}
              >
                <div className="role-card-top">
                  <div className="role-icon">{item.icon}</div>
                  <span className="role-arrow">↗</span>
                </div>

                <span className="role-tag">{item.tag}</span>

                <h3>{item.name}</h3>

                <p>{item.description}</p>

                <div className="role-action">
                  Continue <span>→</span>
                </div>
              </button>
            ))}
          </div>

          <div className="login-footer">
            <button className="back-btn" onClick={onBack}>
              <span>←</span> Back to Home
            </button>

            <p>© CareerSync · Campus Placement Cell</p>
          </div>

        </div>
      </div>
    );
  }

  // Recruiter / Placement Officer login
  return (
    <div className="login-page">
      <div className="login-box staff-login-box">

        <div className="login-brand">
          <div className="brand-logo">C</div>
          <div>
            <h1>CareerSync</h1>
            <span>PLACEMENT MANAGEMENT SYSTEM</span>
          </div>
        </div>

        <div className="staff-role-icon">
          {roles.find((item) => item.name === role)?.icon}
        </div>

        <div className="login-heading">
          <span className="welcome-label">SECURE STAFF ACCESS</span>
          <h2>{role} Login</h2>
          <p>Sign in using your registered staff account.</p>
        </div>

        {error && (
          <div className="error-message">
            <span>⚠</span> {error}
          </div>
        )}

        <form onSubmit={handleStaffLogin} className="staff-login-form">
          <label htmlFor="staff-email">Email Address</label>
          <input
            id="staff-email"
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label htmlFor="staff-password">Password</label>
          <input
            id="staff-password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Sign In →"}
          </button>
        </form>

        <button
          className="back-btn change-role-btn"
          onClick={() => {
            setRole("");
            setEmail("");
            setPassword("");
            setError("");
          }}
        >
          ← Change Role
        </button>

        <p className="staff-footer">
          © CareerSync · Secure Staff Portal
        </p>

      </div>
    </div>
  );
}

export default Login;
