import { useState } from "react";

function StudentRegister({ onBackToLogin }) {
  const [formData, setFormData] = useState({
    name: "",
    collegeId: "",
    email: "",
    contact: "",
    branch: "",
    year: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const branches = [
    {
      value: "Computer Science & Engineering",
      label: "🧑‍💻 Computer Science & Engineering (CSE)",
    },
    {
      value: "Electronics & Communication Engineering",
      label: "📡 Electronics & Communication Engineering (ECE)",
    },
    {
      value: "Electrical & Electronics Engineering",
      label: "⚡ Electrical & Electronics Engineering (EEE)",
    },
    {
      value: "Chemical Engineering",
      label: "🧪 Chemical Engineering",
    },
    {
      value: "Mechanical Engineering",
      label: "⚙️ Mechanical Engineering",
    },
    {
      value: "Metallurgical & Materials Engineering",
      label: "🔬 Metallurgical & Materials Engineering (MME)",
    },
    {
      value: "Civil Engineering",
      label: "🏗️ Civil Engineering",
    },
  ];

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    // ------------------------------------------
    // PASSWORD VALIDATION
    // ------------------------------------------

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    // ------------------------------------------
    // CONTACT VALIDATION
    // ------------------------------------------

    if (!/^[0-9]{10}$/.test(formData.contact)) {
      setError("Please enter a valid 10-digit contact number.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          collegeId: formData.collegeId,
          email: formData.email,
          contact: formData.contact,
          branch: formData.branch,
          year: formData.year,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Registration failed. Please try again.",
        );
      }

      // ------------------------------------------
      // SUCCESS
      // ------------------------------------------

      setSuccess(true);
    } catch (error) {
      console.error("Registration error:", error);

      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // SUCCESS SCREEN
  // ==========================================

  if (success) {
    return (
      <div className="auth-page">
        <div className="success-card">
          <div className="success-icon">✓</div>

          <h1>Registration Successful!</h1>

          <p>Your CareerSync student account has been created successfully.</p>

          <div className="registered-details">
            <div>
              <span>🪪 College ID</span>

              <strong>{formData.collegeId.toUpperCase()}</strong>
            </div>

            <div>
              <span>👤 Student</span>

              <strong>{formData.name}</strong>
            </div>
          </div>

          <p className="success-login-message">
            You can now login using your College ID and password.
          </p>

          <button className="auth-primary-btn" onClick={onBackToLogin}>
            🔐 Go to Student Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="register-card">
        {/* ======================================
            HEADER
        ====================================== */}

        <div className="auth-header">
          <div className="auth-logo">🎓</div>

          <h1>Create Student Account</h1>

          <p>Join CareerSync and start your placement journey.</p>
        </div>

        {/* ======================================
            ERROR
        ====================================== */}

        {error && <div className="auth-error">⚠️ {error}</div>}

        {/* ======================================
            FORM
        ====================================== */}

        <form onSubmit={handleSubmit}>
          {/* NAME */}

          <div className="auth-field">
            <label>👤 Full Name</label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
            />
          </div>

          {/* COLLEGE ID */}

          <div className="auth-field">
            <label>🪪 College ID</label>

            <input
              type="text"
              name="collegeId"
              value={formData.collegeId}
              onChange={handleChange}
              placeholder="Example: 21CS001"
              required
            />

            <small>Your College ID will be used for login.</small>
          </div>

          {/* COLLEGE EMAIL */}

          <div className="auth-field">
            <label>📧 College Email</label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your college email"
              required
            />

            <small>This email will be used for placement notifications.</small>
          </div>

          {/* CONTACT */}

          <div className="auth-field">
            <label>📱 Contact Number</label>

            <input
              type="tel"
              name="contact"
              value={formData.contact}
              onChange={handleChange}
              placeholder="Enter 10-digit mobile number"
              maxLength="10"
              required
            />
          </div>

          {/* BRANCH */}

          <div className="auth-field">
            <label>🎓 Branch</label>

            <select
              name="branch"
              value={formData.branch}
              onChange={handleChange}
              required
            >
              <option value="">Select your branch</option>

              {branches.map((branch) => (
                <option key={branch.value} value={branch.value}>
                  {branch.label}
                </option>
              ))}
            </select>
          </div>

          {/* YEAR */}

          <div className="auth-field">
            <label>📚 Academic Year</label>

            <select
              name="year"
              value={formData.year}
              onChange={handleChange}
              required
            >
              <option value="">Select your year</option>

              <option value="1st Year">1st Year</option>

              <option value="2nd Year">2nd Year</option>

              <option value="3rd Year">3rd Year</option>

              <option value="4th Year">4th Year</option>
            </select>
          </div>

          {/* PASSWORD */}

          <div className="auth-field">
            <label>🔐 Password</label>

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a password"
              required
            />
          </div>

          {/* CONFIRM PASSWORD */}

          <div className="auth-field">
            <label>🔒 Confirm Password</label>

            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              required
            />
          </div>

          {/* SUBMIT */}

          <button
            type="submit"
            className="auth-primary-btn register-submit-btn"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "🚀 Create Student Account"}
          </button>
        </form>

        {/* LOGIN */}

        <div className="auth-footer">
          <span>Already have an account?</span>

          <button type="button" onClick={onBackToLogin}>
            🔐 Student Login
          </button>
        </div>
      </div>
    </div>
  );
}

export default StudentRegister;
