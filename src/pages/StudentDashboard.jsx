import { useEffect, useState } from "react";

function StudentDashboard({ onLogout, onProfile, onApplications, onResumes }) {
  const [student, setStudent] = useState(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const [approvedDrives, setApprovedDrives] = useState([]);
  const [loadingDrives, setLoadingDrives] = useState(true);

  const [eligibilityResults, setEligibilityResults] = useState({});
  const [checkingDrive, setCheckingDrive] = useState(null);

  const [applyingDrive, setApplyingDrive] = useState(null);
  const [appliedDrives, setAppliedDrives] = useState({});

  // PLACEMENT READINESS
  const [readiness, setReadiness] = useState(null);
  const [loadingReadiness, setLoadingReadiness] = useState(true);
  const [showReadinessDetails, setShowReadinessDetails] = useState(false);

  const [showResumeModal, setShowResumeModal] = useState(false);
  const [resumeOptions, setResumeOptions] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [selectedDrive, setSelectedDrive] = useState(null);
  const [loadingResumes, setLoadingResumes] = useState(false);

  // JOB SEARCH AND FILTERS
  const [searchTerm, setSearchTerm] = useState("");
  const [locationFilter, setLocationFilter] = useState("All");
  const [employmentFilter, setEmploymentFilter] = useState("All");
  const [branchFilter, setBranchFilter] = useState("All");
  const [minSalary, setMinSalary] = useState("");
  const [sortBy, setSortBy] = useState("latest");

  const [unreadCount, setUnreadCount] = useState(0);

  // =========================================
  // LOAD LOGGED-IN STUDENT
  // =========================================
  // =========================================
  // FETCH APPROVED PLACEMENT DRIVES
  // =========================================

  const fetchApprovedDrives = async () => {
    try {
      setLoadingDrives(true);

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        "http://localhost:5000/api/drives/approved",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch placement drives");
      }

      const drives = Array.isArray(data) ? data : data.drives || [];

      setApprovedDrives(drives);
    } catch (error) {
      console.error("Fetch approved drives error:", error);
      alert(error.message || "Unable to load placement drives.");
    } finally {
      setLoadingDrives(false);
    }
  };

  // FETCH PLACEMENT READINESS SCORE
  const fetchReadiness = async () => {
    try {
      setLoadingReadiness(true);

      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:5000/api/readiness", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load readiness score");
      }

      setReadiness(data);
    } catch (error) {
      console.error("Readiness fetch error:", error);
    } finally {
      setLoadingReadiness(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) return;

      const response = await fetch(
        "http://localhost:5000/api/notifications/unread-count",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (response.ok) {
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (error) {
      console.error("Unread notification count error:", error);
    }
  };
  useEffect(() => {
    fetchUnreadCount();

    const interval = setInterval(fetchUnreadCount, 30000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const savedStudent = localStorage.getItem("student");

    if (savedStudent) {
      try {
        setStudent(JSON.parse(savedStudent));
      } catch (error) {
        console.error("Unable to load student data:", error);
      }
    }

    fetchApprovedDrives();
    fetchReadiness();
  }, []);

  // =========================================
  // CHECK ELIGIBILITY
  // =========================================

  const checkEligibility = async (drive, index) => {
    try {
      setCheckingDrive(index);

      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/eligibility/check",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            minCGPA: drive.minCGPA,
            maxBacklogs: drive.maxBacklogs,
            branches: drive.branches,
            skills: drive.skills,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to check eligibility.");
        return;
      }

      setEligibilityResults((previous) => ({
        ...previous,
        [drive._id]: data,
      }));
    } catch (error) {
      console.error("Eligibility error:", error);
      alert("Unable to check eligibility.");
    } finally {
      setCheckingDrive(null);
    }
  };

  // =========================================
  // APPLY FOR DRIVE
  // =========================================

  const applyForDrive = async (drive, index) => {
    const result = eligibilityResults[drive._id];

    if (!result || !result.eligible) {
      alert("You are not eligible for this drive.");
      return;
    }

    try {
      setLoadingResumes(true);
      setSelectedDrive({ drive, index });
      setSelectedResumeId("");

      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:5000/api/resumes", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load your resumes.");
      }

      const resumes = data.resumes || [];

      if (resumes.length === 0) {
        alert("Please upload a resume to your Resume Library before applying.");
        return;
      }

      setResumeOptions(resumes);

      // Preselect the default resume, but allow the student to change it.
      const defaultResume = resumes.find((resume) => resume.isDefault);

      setSelectedResumeId(defaultResume?._id || "");

      setShowResumeModal(true);
    } catch (error) {
      console.error("Resume selection error:", error);
      alert(error.message || "Unable to load resumes.");
    } finally {
      setLoadingResumes(false);
    }
  };

  const confirmApplication = async () => {
    if (!selectedDrive || !selectedResumeId) {
      alert("Please select a resume.");
      return;
    }

    const { drive, index } = selectedDrive;
    const result = eligibilityResults[drive._id];

    try {
      setApplyingDrive(index);

      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/applications/apply",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            driveId: drive._id,
            skillMatchPercentage: result.skillMatchPercentage,
            resumeId: selectedResumeId,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit application.");
      }

      setAppliedDrives((previous) => ({
        ...previous,
        [drive._id]: true,
      }));

      setShowResumeModal(false);
      setSelectedDrive(null);
      setSelectedResumeId("");

      alert("Application submitted successfully!");
    } catch (error) {
      console.error("Application error:", error);
      alert(error.message || "Unable to submit application.");
    } finally {
      setApplyingDrive(null);
    }
  };

  // =========================================
  // PLACEMENT CALENDAR NAVIGATION
  // =========================================

  const scrollToCalendar = () => {
    const calendarSection = document.getElementById("placement-calendar");

    if (calendarSection) {
      calendarSection.scrollIntoView({
        behavior: "smooth",
      });
    }
  };

  // Convert salary into LPA for filtering
  const getSalaryInLPA = (salary) => {
    if (!salary) return 0;

    const value = String(salary);
    const number = parseFloat(value.replace(/,/g, "").match(/[\d.]+/)?.[0]);

    if (Number.isNaN(number)) return 0;

    if (/lpa/i.test(value)) return number;

    return number >= 100000 ? number / 100000 : number;
  };

  // FILTER AND SORT PLACEMENT DRIVES
  const filteredDrives = approvedDrives
    .filter((drive) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        drive.companyName?.toLowerCase().includes(search) ||
        drive.jobRole?.toLowerCase().includes(search);

      const matchesLocation =
        locationFilter === "All" ||
        drive.workLocation
          ?.toLowerCase()
          .includes(locationFilter.toLowerCase());

      const matchesEmployment =
        employmentFilter === "All" || drive.employmentType === employmentFilter;

      const branches = Array.isArray(drive.branches)
        ? drive.branches
        : String(drive.branches || "")
            .split(",")
            .map((b) => b.trim());

      const matchesBranch =
        branchFilter === "All" || branches.includes(branchFilter);

      const matchesSalary =
        minSalary === "" || getSalaryInLPA(drive.salary) >= Number(minSalary);

      return (
        matchesSearch &&
        matchesLocation &&
        matchesEmployment &&
        matchesBranch &&
        matchesSalary
      );
    })
    .sort((a, b) => {
      if (sortBy === "latest") {
        return new Date(b.driveDate || 0) - new Date(a.driveDate || 0);
      }

      if (sortBy === "salary-high") {
        return getSalaryInLPA(b.salary) - getSalaryInLPA(a.salary);
      }

      if (sortBy === "salary-low") {
        return getSalaryInLPA(a.salary) - getSalaryInLPA(b.salary);
      }

      return 0;
    });

  // =========================================
  // LOGOUT
  // =========================================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("student");

    onLogout();
  };

  return (
    <div className="dashboard student-dashboard">
      {/* =========================================
          NAVBAR
      ========================================= */}

      <header className="student-dashboard-header">
        <nav className="student-dashboard-nav">
          {/* Brand */}
          <div className="student-dashboard-brand">
            🎓 <span>CareerSync</span>
          </div>

          {/* Navigation */}
          <div className="student-dashboard-links">
            <span className="active-nav-item">Dashboard</span>

            <span onClick={onApplications}>📋 My Applications</span>

            <span onClick={onProfile}>✏️ Edit Profile</span>

            <span onClick={onResumes}>📄 My Resumes</span>

            <span onClick={scrollToCalendar}>📅 Placement Calendar</span>

            <button
              type="button"
              className="student-notification-nav-btn"
              onClick={() => (window.location.href = "/notifications")}
              title="Notifications"
            >
              🔔
              {unreadCount > 0 && (
                <span className="student-notification-count">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            {/* Profile */}
            <div className="student-profile-wrapper">
              <button
                className="student-profile-btn"
                onClick={() => setShowProfileMenu((previous) => !previous)}
                title="Student Profile"
              >
                👤
              </button>

              {showProfileMenu && (
                <div className="student-profile-menu">
                  {/* Student Information */}
                  <div className="profile-menu-header">
                    <div className="profile-menu-avatar">👤</div>

                    <div className="profile-menu-info">
                      <strong>{student?.name || "Student"}</strong>

                      <span>🪪 {student?.collegeId || "College ID"}</span>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="profile-menu-divider"></div>

                  {/* Logout */}
                  <button
                    type="button"
                    className="profile-logout-btn"
                    onClick={handleLogout}
                  >
                    🚪
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </nav>
      </header>

      {/* =========================================
          MAIN CONTENT
      ========================================= */}

      <main>
        {/* =========================================
            WELCOME SECTION
        ========================================= */}

        <section className="student-welcome-section">
          <div className="welcome-content">
            <span className="welcome-badge">🎓 Student Placement Portal</span>

            <h1>Welcome, {student?.name || "Student"} 👋</h1>

            <p>
              Track your placement journey, explore opportunities, and stay
              updated with your campus recruitment activities.
            </p>

            {/* Student Information */}
            <div className="student-basic-info">
              <span>🪪 {student?.collegeId || "College ID"}</span>

              <span>🎓 {student?.branch || "Branch"}</span>

              <span>📚 {student?.year || "Academic Year"}</span>
            </div>
          </div>

          {/* Visual */}
          <div className="welcome-visual">
            <div className="welcome-circle">🎯</div>

            <div className="floating-welcome-card">
              <span className="floating-card-icon">💼</span>

              <div>
                <strong>Placement Ready</strong>
                <small>Explore opportunities</small>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================
            STATISTICS
        ========================================= */}

        <div className="stats">
          {/* Profile */}
          {/* PLACEMENT READINESS */}
          <div
            className="stat-card stat-profile"
            onClick={() => setShowReadinessDetails((prev) => !prev)}
            style={{ cursor: "pointer" }}
          >
            <div className="stat-icon">🎯</div>

            <h3>Placement Readiness</h3>

            <strong>
              {loadingReadiness
                ? "..."
                : readiness
                  ? `${readiness.totalScore}%`
                  : "--"}
            </strong>

            <p>
              {loadingReadiness
                ? "Calculating score..."
                : readiness
                  ? readiness.readinessLevel
                  : "Score unavailable"}
            </p>
          </div>

          {/* PLACEMENT READINESS BREAKDOWN */}
          {showReadinessDetails && readiness && (
            <section className="readiness-details-section">
              <div className="readiness-details-header">
                <div>
                  <h2>🎯 Placement Readiness Breakdown</h2>
                  <p>Understand your placement preparation progress.</p>
                </div>

                <button
                  onClick={() => setShowReadinessDetails(false)}
                  className="readiness-close-btn"
                >
                  ✕
                </button>
              </div>

              <div className="readiness-score-summary">
                <strong>{readiness.totalScore}/100</strong>
                <span>{readiness.readinessLevel}</span>
              </div>

              <div className="readiness-breakdown-grid">
                {Object.entries(readiness.breakdown).map(
                  ([category, details]) => (
                    <div className="readiness-category" key={category}>
                      <div className="readiness-category-heading">
                        <strong>{category}</strong>
                        <span>
                          {details.score}/{details.maximum}
                        </span>
                      </div>

                      <div className="readiness-progress-track">
                        <div
                          className="readiness-progress-fill"
                          style={{
                            width: `${(details.score / details.maximum) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ),
                )}
              </div>

              {/* PERSONALIZED RECOMMENDATIONS */}
              <div className="readiness-recommendations">
                <h3>💡 Recommendations to Improve Your Score</h3>

                {readiness.recommendations?.length > 0 ? (
                  <ul>
                    {readiness.recommendations.map((recommendation, index) => (
                      <li key={index}>
                        <span>🎯</span>
                        {recommendation}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>Great job! Your placement profile looks good.</p>
                )}
              </div>
            </section>
          )}

          {/* Eligible Drives */}
          <div className="stat-card stat-drives">
            <div className="stat-icon">💼</div>

            <h3>Eligible Drives</h3>

            <strong>{approvedDrives.length}</strong>

            <p>Approved placement drives</p>
          </div>

          {/* Applications */}
          <div className="stat-card stat-applications">
            <div className="stat-icon">📋</div>

            <h3>Applications</h3>

            <strong>{Object.keys(appliedDrives).length}</strong>

            <p>Applications submitted</p>
          </div>

          {/* Shortlisted */}
          <div className="stat-card stat-shortlisted">
            <div className="stat-icon">🎯</div>

            <h3>Shortlisted</h3>

            <strong>0</strong>

            <p>Applications shortlisted</p>
          </div>
        </div>

        {/* =========================================
            PLACEMENT CALENDAR
        ========================================= */}

        <div id="placement-calendar" className="calendar-section">
          <h2 className="section-title">📅 Placement Calendar</h2>

          <div className="calendar-card">
            <div className="calendar-header">
              <div>
                <h3>Upcoming Placement Drives</h3>

                <p>Stay updated with upcoming campus recruitment activities.</p>
              </div>

              <div className="calendar-header-icon">📆</div>
            </div>

            {approvedDrives.length === 0 ? (
              <div className="calendar-empty">
                <div className="empty-calendar-icon">📅</div>

                <p>No upcoming placement drives.</p>
              </div>
            ) : (
              <div className="calendar-events">
                {approvedDrives
                  .filter((drive) => drive.driveDate)
                  .sort((a, b) => new Date(a.driveDate) - new Date(b.driveDate))
                  .map((drive, index) => {
                    const driveDate = new Date(drive.driveDate);

                    return (
                      <div className="calendar-event" key={index}>
                        {/* Date */}
                        <div className="event-date">
                          <span className="event-day">
                            {driveDate.getDate()}
                          </span>

                          <span className="event-month">
                            {driveDate.toLocaleString("en-US", {
                              month: "short",
                            })}
                          </span>
                        </div>

                        {/* Details */}
                        <div className="event-details">
                          <h3>{drive.companyName}</h3>

                          <p>💼 {drive.jobRole}</p>

                          <p>📍 {drive.driveLocation}</p>

                          <p>🏢 Work Location: {drive.workLocation}</p>
                        </div>

                        {/* Status */}
                        <div className="event-status">
                          <span className="status approved">✓ Approved</span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>

        {/* =========================================
            AVAILABLE PLACEMENT DRIVES
        ========================================= */}

        <h2 className="section-title">💼 Available Placement Drives</h2>

        <div className="drive-filters">
          <input
            type="text"
            placeholder="🔍 Search company or job role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <input
            type="text"
            placeholder="📍 Work location"
            value={locationFilter === "All" ? "" : locationFilter}
            onChange={(e) => setLocationFilter(e.target.value || "All")}
          />

          <select
            value={employmentFilter}
            onChange={(e) => setEmploymentFilter(e.target.value)}
          >
            <option value="All">All Employment Types</option>
            <option value="Full-time">Full-time</option>
            <option value="Internship">Internship</option>
            <option value="Part-time">Part-time</option>
            <option value="Contract">Contract</option>
          </select>

          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
          >
            <option value="All">All Branches</option>
            <option value="CSE">CSE</option>
            <option value="ECE">ECE</option>
            <option value="EEE">EEE</option>
            <option value="MECH">MECH</option>
            <option value="CIVIL">CIVIL</option>
            <option value="IT">IT</option>
          </select>

          <input
            type="number"
            min="0"
            placeholder="Minimum salary (LPA)"
            value={minSalary}
            onChange={(e) => setMinSalary(e.target.value)}
          />

          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="latest">Latest Drives</option>
            <option value="salary-high">Salary: High to Low</option>
            <option value="salary-low">Salary: Low to High</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              setLocationFilter("All");
              setEmploymentFilter("All");
              setBranchFilter("All");
              setMinSalary("");
              setSortBy("latest");
            }}
          >
            Reset Filters
          </button>
        </div>

        <p className="filter-results-count">
          Showing {filteredDrives.length} of {approvedDrives.length} placement
          drives
        </p>

        {/* Approved drives from Placement Officer */}

        {loadingDrives ? (
          <div className="calendar-empty">
            <p>Loading approved placement drives...</p>
          </div>
        ) : filteredDrives.length > 0 ? (
          <div className="drive-grid">
            {filteredDrives.map((drive, index) => (
              <div className="drive-card" key={drive._id}>
                {/* Company / Job */}
                <div className="drive-card-header">
                  <div className="company-icon">🏢</div>

                  <span className="status approved">✓ Approved</span>
                </div>

                <h3>{drive.jobRole}</h3>

                <p className="company-name">{drive.companyName}</p>

                <div className="drive-info">
                  <p>💰 {drive.salary}</p>

                  <p>📍 {drive.workLocation}</p>

                  <p>🎓 {drive.branches}</p>

                  <p>🛠️ {drive.skills}</p>

                  {drive.driveDate && (
                    <p>
                      📅 {new Date(drive.driveDate).toLocaleDateString("en-IN")}
                    </p>
                  )}
                </div>

                {/* Check Eligibility */}

                <button
                  className="drive-primary-btn"
                  onClick={() => checkEligibility(drive, drive._id)}
                  disabled={checkingDrive === index}
                >
                  {checkingDrive === index
                    ? "Checking..."
                    : "🎯 Check Eligibility"}
                </button>

                {/* Eligibility Result */}

                {eligibilityResults[drive._id] && (
                  <div className="eligibility-result">
                    <div className="skill-match-box">
                      <span>🛠️ Skill Match</span>

                      <strong>
                        {eligibilityResults[drive._id].skillMatchPercentage}%
                      </strong>
                    </div>

                    {/* Eligible */}

                    {eligibilityResults[drive._id].eligible ? (
                      <div>
                        <p className="eligible-message">
                          🟢 You are eligible for this drive
                        </p>

                        {appliedDrives[drive._id] ? (
                          <button className="applied-btn" disabled>
                            ✓ Application Submitted
                          </button>
                        ) : (
                          <button
                            className="apply-btn"
                            onClick={() => applyForDrive(drive, drive._id)}
                            disabled={
                              loadingResumes || applyingDrive === drive._id
                            }
                          >
                            {loadingResumes &&
                            selectedDrive?.drive._id === drive._id
                              ? "Loading Resumes..."
                              : "🚀 Apply Now"}
                          </button>
                        )}
                      </div>
                    ) : (
                      /* Not Eligible */

                      <div>
                        <p className="not-eligible-message">
                          🔴 You are not eligible
                        </p>

                        {eligibilityResults[drive._id].reasons?.length > 0 && (
                          <ul>
                            {eligibilityResults[drive._id].reasons.map(
                              (reason, reasonIndex) => (
                                <li key={reasonIndex}>{reason}</li>
                              ),
                            )}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* View Details */}

                <button className="view-details-btn">View Details</button>
              </div>
            ))}
          </div>
        ) : (
          <div className="calendar-empty">
            <p>No placement drives match your filters.</p>

            <button
              onClick={() => {
                setSearchTerm("");
                setLocationFilter("All");
                setEmploymentFilter("All");
                setBranchFilter("All");
                setMinSalary("");
                setSortBy("latest");
              }}
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* =========================================
            EXISTING DEMO COMPANIES
        ========================================= */}

        <div className="demo-drive-heading">
          <h2 className="section-title">🌟 Featured Placement Opportunities</h2>

          <p>
            Explore some of the placement opportunities available through
            CareerSync.
          </p>
        </div>

        <div className="drive-grid">
          {/* Tech Solutions */}

          <div className="drive-card">
            <div className="drive-card-header">
              <div className="company-icon">💻</div>

              <span className="demo-badge">Featured</span>
            </div>

            <h3>Software Engineer</h3>

            <p className="company-name">Tech Solutions Pvt Ltd</p>

            <div className="drive-info">
              <p>💰 ₹8 LPA</p>

              <p>🎓 CSE / IT</p>
            </div>

            <button className="view-details-btn">View Details</button>
          </div>

          {/* Innovate Technologies */}

          <div className="drive-card">
            <div className="drive-card-header">
              <div className="company-icon">🚀</div>

              <span className="demo-badge">Featured</span>
            </div>

            <h3>Full Stack Developer</h3>

            <p className="company-name">Innovate Technologies</p>

            <div className="drive-info">
              <p>💰 ₹7 LPA</p>

              <p>🎓 CSE / IT / ECE</p>
            </div>

            <button className="view-details-btn">View Details</button>
          </div>

          {/* DataWorks */}

          <div className="drive-card">
            <div className="drive-card-header">
              <div className="company-icon">📊</div>

              <span className="demo-badge">Featured</span>
            </div>

            <h3>Data Analyst</h3>

            <p className="company-name">DataWorks</p>

            <div className="drive-info">
              <p>💰 ₹6 LPA</p>

              <p>🎓 CSE / IT / EEE</p>
            </div>

            <button className="view-details-btn">View Details</button>
          </div>
        </div>

        {/* RESUME SELECTION MODAL */}

        {showResumeModal && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.6)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 10000,
              padding: "20px",
            }}
          >
            <div
              style={{
                background: "#fff",
                width: "100%",
                maxWidth: "550px",
                maxHeight: "85vh",
                overflowY: "auto",
                borderRadius: "14px",
                padding: "25px",
                boxSizing: "border-box",
              }}
            >
              <h2 style={{ marginTop: 0 }}>📄 Select Your Resume</h2>

              <p style={{ color: "#64748b" }}>
                Choose the resume you want to submit for{" "}
                <strong>{selectedDrive?.drive.jobRole}</strong> at{" "}
                <strong>{selectedDrive?.drive.companyName}</strong>.
              </p>

              {resumeOptions.map((resume) => (
                <label
                  key={resume._id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "14px",
                    border:
                      selectedResumeId === resume._id
                        ? "2px solid #2563eb"
                        : "1px solid #ddd",
                    borderRadius: "9px",
                    marginBottom: "12px",
                    cursor: "pointer",
                    background:
                      selectedResumeId === resume._id ? "#eff6ff" : "#fff",
                  }}
                >
                  <input
                    type="radio"
                    name="applicationResume"
                    value={resume._id}
                    checked={selectedResumeId === resume._id}
                    onChange={() => setSelectedResumeId(resume._id)}
                  />

                  <div style={{ flex: 1 }}>
                    <strong>{resume.title}</strong>

                    <p style={{ margin: "5px 0", color: "#64748b" }}>
                      Target Role: {resume.targetRole}
                    </p>

                    <small style={{ color: "#64748b" }}>
                      {resume.originalName}
                    </small>

                    {resume.isDefault && (
                      <p
                        style={{
                          color: "#15803d",
                          margin: "5px 0 0",
                          fontSize: "12px",
                          fontWeight: "600",
                        }}
                      >
                        ✓ Default Resume
                      </p>
                    )}
                  </div>
                </label>
              ))}

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                  marginTop: "22px",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowResumeModal(false);
                    setSelectedDrive(null);
                    setSelectedResumeId("");
                  }}
                  disabled={applyingDrive !== null}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={confirmApplication}
                  disabled={!selectedResumeId || applyingDrive !== null}
                  style={{
                    background: "#2563eb",
                    color: "#fff",
                    border: "none",
                    borderRadius: "7px",
                    padding: "11px 18px",
                    cursor: "pointer",
                  }}
                >
                  {applyingDrive !== null
                    ? "Submitting..."
                    : "Confirm Application"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default StudentDashboard;
