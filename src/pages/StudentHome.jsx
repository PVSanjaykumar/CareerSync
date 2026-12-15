function StudentHome({
  onLogin,
  onRegister,
  onAlumni,
  onDriveCalendar,
}) {
  return (
    <div className="student-home">

      {/* ======================================
          NAVBAR
      ====================================== */}

      <nav className="student-home-nav">

        <div className="student-home-brand">
          🎓 CareerSync
        </div>

        <div className="student-home-links">

          <span onClick={onLogin}>
            Login
          </span>

          <span onClick={onRegister}>
            Register
          </span>

          <span onClick={onAlumni}>
            Alumni
          </span>

          <span onClick={onDriveCalendar}>
            Drive Calendar
          </span>

        </div>

      </nav>


      {/* ======================================
          HERO SECTION
      ====================================== */}

      <section className="student-hero">

        <div className="student-hero-content">

          <div className="student-badge">
            🎓 Your Campus Career Platform
          </div>

          <h1>
            Your Career Journey
            <br />
            <span>Starts Here.</span>
          </h1>

          <p>
            Discover placement opportunities, track your
            applications, and stay updated throughout your
            campus placement journey.
          </p>

          <div className="student-hero-buttons">

            <button
              className="primary-hero-btn"
              onClick={onRegister}
            >
              🚀 Get Started
            </button>

            <button
              className="secondary-hero-btn"
              onClick={onDriveCalendar}
            >
              📅 View Drive Calendar
            </button>

          </div>

        </div>


        {/* HERO VISUAL */}

        <div className="student-hero-visual">

          <div className="hero-circle"></div>

          <div className="hero-main-card">
            <div className="hero-card-icon">
              💼
            </div>

            <h3>
              Placement Opportunities
            </h3>

            <p>
              Find opportunities that match your
              career goals.
            </p>
          </div>

          <div className="floating-card floating-card-one">
            📊
            <div>
              <strong>Track Applications</strong>
              <small>Stay updated</small>
            </div>
          </div>

          <div className="floating-card floating-card-two">
            📅
            <div>
              <strong>Drive Calendar</strong>
              <small>Never miss a drive</small>
            </div>
          </div>

        </div>

      </section>


      {/* ======================================
          FEATURES
      ====================================== */}

      <section className="student-features">

        <div className="student-section-heading">

          <h2>
            Everything You Need for Your
            <span> Placement Journey</span>
          </h2>

          <p>
            CareerSync brings your placement activities
            together in one place.
          </p>

        </div>


        <div className="student-feature-grid">

          <div className="student-feature-card">

            <div className="student-feature-icon">
              💼
            </div>

            <h3>
              Placement Opportunities
            </h3>

            <p>
              Explore approved placement drives and
              opportunities available for your branch.
            </p>

          </div>


          <div className="student-feature-card">

            <div className="student-feature-icon">
              🎯
            </div>

            <h3>
              Smart Eligibility
            </h3>

            <p>
              Check your eligibility based on CGPA,
              branch, backlogs, and required skills.
            </p>

          </div>


          <div className="student-feature-card">

            <div className="student-feature-icon">
              📋
            </div>

            <h3>
              Application Tracking
            </h3>

            <p>
              Apply for placement drives and track
              your application status in one place.
            </p>

          </div>


          <div className="student-feature-card">

            <div className="student-feature-icon">
              🔔
            </div>

            <h3>
              Placement Updates
            </h3>

            <p>
              Receive important updates about
              shortlisting and technical rounds.
            </p>

          </div>

        </div>

      </section>


      {/* ======================================
          CALL TO ACTION
      ====================================== */}

      <section className="student-cta">

        <h2>
          Ready to Start Your Placement Journey?
        </h2>

        <p>
          Create your CareerSync profile and stay
          connected with campus placement opportunities.
        </p>

        <button
          onClick={onRegister}
        >
          Create Student Account
        </button>

      </section>


      {/* ======================================
          FOOTER
      ====================================== */}

      <footer className="student-home-footer">

        <div>
          🎓 <strong>CareerSync</strong>
        </div>

        <p>
          Intelligent Placement Cell Automation Platform
        </p>

        <span>
          © 2026 CareerSync
        </span>

      </footer>

    </div>
  );
}

export default StudentHome;