import { useState } from "react";

function Home({ onLogin }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const handleNavigation = (id) => {
    setSidebarOpen(false);

    setTimeout(() => {
      scrollToSection(id);
    }, 100);
  };

  return (
    <div className="careersync-home">
      {/* =====================================================
          SIDEBAR TOGGLE
      ===================================================== */}

      <button
        className={`sidebar-toggle ${sidebarOpen ? "sidebar-toggle-open" : ""}`}
        onClick={() => setSidebarOpen((previous) => !previous)}
        aria-label="Toggle sidebar"
      >
        {sidebarOpen ? "✕" : "☰"}
      </button>

      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <aside
        className={`home-sidebar ${
          sidebarOpen ? "sidebar-visible" : "sidebar-hidden"
        }`}
      >
        {/* Brand */}

        <div className="sidebar-brand">
          <div className="sidebar-logo">🎓</div>

          <div>
            <h2>CareerSync</h2>
            <span>Placement Platform</span>
          </div>
        </div>

        <div className="sidebar-divider"></div>

        {/* Navigation */}

        <nav className="sidebar-navigation">
          <button
            className="sidebar-nav-item active"
            onClick={() => {
              setSidebarOpen(false);

              window.scrollTo({
                top: 0,
                behavior: "smooth",
              });
            }}
          >
            <span className="sidebar-nav-icon">⌂</span>
            <span>Home</span>
          </button>

          <button
            className="sidebar-nav-item"
            onClick={() => handleNavigation("home-features")}
          >
            <span className="sidebar-nav-icon">✦</span>
            <span>Features</span>
          </button>

          <button
            className="sidebar-nav-item"
            onClick={() => handleNavigation("home-about")}
          >
            <span className="sidebar-nav-icon">ⓘ</span>
            <span>About CareerSync</span>
          </button>
        </nav>

        {/* Get Started */}

        <div className="sidebar-login-section">
          <p>Start your placement journey</p>

          <button className="sidebar-login-btn" onClick={onLogin}>
            🚀 Get Started
          </button>
        </div>

        {/* Institution */}

        <div className="sidebar-institution">
          <div className="institution-icon">🏫</div>

          <h3>RGUKT RK Valley</h3>

          <p>Placement Cell</p>

          <div className="institution-line"></div>

          <span>Supported Institution</span>

          <small>
            Rajiv Gandhi University of Knowledge Technologies, RK Valley Campus
          </small>

          <div className="institution-contact">
            <span>✉</span>

            <span>Placement Support</span>
          </div>
        </div>

        <div className="sidebar-footer">© 2026 CareerSync</div>
      </aside>

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main
        className={`home-main ${
          sidebarOpen ? "main-sidebar-open" : "main-sidebar-closed"
        }`}
      >
        {/* =================================================
            HERO
        ================================================= */}

        <section className="home-hero">
          <div className="hero-content">
            <div className="hero-badge">✦ INTELLIGENT PLACEMENT MANAGEMENT</div>

            <h1>
              Your Campus. Your Career.
              <br />
              <span>One Intelligent Platform.</span>
            </h1>

            <p className="hero-description">
              CareerSync brings students, recruiters, and the placement cell
              together through a centralized placement management platform.
            </p>

            <div className="hero-buttons">
              <button className="hero-primary-btn" onClick={onLogin}>
                🚀 Get Started
              </button>

              <button
                className="hero-secondary-btn"
                onClick={() => scrollToSection("home-features")}
              >
                Explore CareerSync →
              </button>
            </div>

            {/* Highlights */}

            <div className="hero-highlights">
              <div>
                <strong>🎓</strong>
                <span>Student Management</span>
              </div>

              <div>
                <strong>💼</strong>
                <span>Placement Drives</span>
              </div>

              <div>
                <strong>✦</strong>
                <span>AI Intelligence</span>
              </div>
            </div>
          </div>

          {/* =================================================
              HERO VISUAL
          ================================================= */}

          <div className="hero-visual">
            <div className="hero-glow"></div>

            <div className="placement-dashboard-card">
              <div className="dashboard-card-header">
                <div>
                  <span>CareerSync</span>

                  <h3>Placement Overview</h3>
                </div>

                <div className="dashboard-card-icon">📊</div>
              </div>

              <div className="dashboard-mini-stats">
                <div>
                  <strong>24</strong>
                  <span>Drives</span>
                </div>

                <div>
                  <strong>18</strong>
                  <span>Applications</span>
                </div>

                <div>
                  <strong>06</strong>
                  <span>Shortlisted</span>
                </div>
              </div>

              <div className="dashboard-progress">
                <div className="progress-heading">
                  <span>Placement Activity</span>

                  <strong>78%</strong>
                </div>

                <div className="progress-bar">
                  <div></div>
                </div>
              </div>

              <div className="dashboard-features">
                <div>
                  <span>🎓</span>
                  Student Management
                </div>

                <div>
                  <span>💼</span>
                  Placement Drives
                </div>

                <div>
                  <span>✦</span>
                  AI Intelligence
                </div>
              </div>
            </div>

            {/* Floating cards */}

            <div className="hero-floating-card hero-floating-one">
              <span>🎯</span>

              <div>
                <strong>Smart Eligibility</strong>

                <small>Automated verification</small>
              </div>
            </div>

            <div className="hero-floating-card hero-floating-two">
              <span>📅</span>

              <div>
                <strong>Placement Drives</strong>

                <small>Stay updated</small>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================
            FEATURES
        ================================================= */}

        <section id="home-features" className="home-features-section">
          <div className="home-section-heading">
            <span>CAREERSYNC FEATURES</span>

            <h2>
              Everything the placement
              <br />
              cell needs in one place.
            </h2>

            <p>
              A centralized platform designed to reduce manual work and make
              campus recruitment more organized.
            </p>
          </div>

          <div className="feature-grid">
            <div className="home-feature-card">
              <div>🎓</div>

              <h3>Student Management</h3>

              <p>
                Maintain student profiles, academic details, skills, projects,
                certifications and resumes.
              </p>
            </div>

            <div className="home-feature-card">
              <div>💼</div>

              <h3>Placement Drives</h3>

              <p>
                Create, review and manage company placement drives from one
                centralized platform.
              </p>
            </div>

            <div className="home-feature-card">
              <div>🎯</div>

              <h3>Smart Eligibility</h3>

              <p>
                Automatically check CGPA, branch, backlogs and skill
                requirements.
              </p>
            </div>

            <div className="home-feature-card">
              <div>📋</div>

              <h3>Application Tracking</h3>

              <p>
                Track student applications from submission through shortlisting.
              </p>
            </div>

            <div className="home-feature-card">
              <div>🔔</div>

              <h3>Placement Notifications</h3>

              <p>
                Keep students informed about important placement activities and
                technical rounds.
              </p>
            </div>

            <div className="home-feature-card">
              <div>✦</div>

              <h3>AI Intelligence</h3>

              <p>
                Use AI-powered insights to support placement management and
                decision-making.
              </p>
            </div>
          </div>
        </section>

        {/* =================================================
            ABOUT
        ================================================= */}

        <section id="home-about" className="home-about-section">
          <div className="about-visual">
            <div className="about-main-card">
              <div className="about-logo">🎓</div>

              <h3>CareerSync</h3>

              <p>Intelligent Placement Management</p>
            </div>
          </div>

          <div className="about-content">
            <span>ABOUT CAREERSYNC</span>

            <h2>
              Transforming campus
              <br />
              placements into a
              <br />
              smarter process.
            </h2>

            <p>
              Traditional placement activities often involve spreadsheets,
              emails, notices and repetitive manual verification. CareerSync
              brings these activities together into a single digital platform.
            </p>

            <p>
              The platform connects students, recruiters and placement officers
              while providing automation, centralized data management and
              intelligent placement support.
            </p>

            <div className="about-points">
              <div>
                <span>✓</span>
                Centralized placement management
              </div>

              <div>
                <span>✓</span>
                Automated eligibility verification
              </div>

              <div>
                <span>✓</span>
                Cloud-based accessibility
              </div>

              <div>
                <span>✓</span>
                AI-powered placement intelligence
              </div>
            </div>
          </div>
        </section>

        {/* =================================================
            FOOTER
        ================================================= */}

        <footer className="home-footer">
          <div className="footer-brand">
            <strong>🎓 CareerSync</strong>

            <p>Intelligent Placement Management Platform</p>
          </div>

          <div className="footer-institution">
            <strong>RGUKT RK Valley</strong>

            <span>Placement Cell</span>

            <small>
              Rajiv Gandhi University of Knowledge Technologies, RK Valley
              Campus
            </small>
          </div>

          <div className="footer-contact">
            <strong>Contact</strong>

            <span>✉ Placement Support</span>

            <small>Official placement-cell contact</small>
          </div>

          <div className="footer-bottom">
            © 2026 CareerSync · RGUKT RK Valley Campus
          </div>
        </footer>
      </main>
    </div>
  );
}

export default Home;
