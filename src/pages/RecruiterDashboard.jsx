import { useState, useEffect } from "react";

function RecruiterDashboard({
  onLogout,
  onCreateDrive,
  studentStats = [],
  drives = [],
  selectedDriveId = "",
  onSelectDrive,
  placementOfficer = {},
}) {
  const [activePage, setActivePage] = useState("Overview");
  const [myDrives, setMyDrives] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loadingCompanies, setLoadingCompanies] = useState(false);
  const [companyError, setCompanyError] = useState("");
  const [showCompanyForm, setShowCompanyForm] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [savingCompany, setSavingCompany] = useState(false);

  const [companyForm, setCompanyForm] = useState({
    companyName: "",
    description: "",
    website: "",
    email: "",
    contactPerson: "",
    contactNumber: "",
    headquarters: "",
    officeAddress: "",
  });
  const [loadingDrives, setLoadingDrives] = useState(true);
  const [driveError, setDriveError] = useState("");

  const [recruiterStats, setRecruiterStats] = useState({
    totalDrives: 0,
    totalApplicants: 0,
    shortlisted: 0,
    selected: 0,
  });

  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState("");
  const [statsRefresh, setStatsRefresh] = useState(0);

  const [applicants, setApplicants] = useState([]);
  const [applicantsDriveId, setApplicantsDriveId] = useState("");
  const [loadingApplicants, setLoadingApplicants] = useState(false);
  const [applicantError, setApplicantError] = useState("");
  const [updatingApplication, setUpdatingApplication] = useState("");

  // FETCH RECRUITER DASHBOARD STATISTICS
  useEffect(() => {
    const fetchRecruiterStats = async () => {
      try {
        setLoadingStats(true);
        setStatsError("");

        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/applications/recruiter-stats",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch statistics.");
        }

        setRecruiterStats(data);
      } catch (error) {
        console.error("Recruiter statistics error:", error);
        setStatsError(error.message);
      } finally {
        setLoadingStats(false);
      }
    };

    fetchRecruiterStats();
  }, [statsRefresh]);

  // FETCH RECRUITER COMPANIES
  const fetchCompanies = async () => {
    try {
      setLoadingCompanies(true);
      setCompanyError("");

      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:5000/api/companies", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch companies.");
      }

      setCompanies(data.companies || []);
    } catch (error) {
      console.error("Fetch companies error:", error);
      setCompanyError(error.message);
    } finally {
      setLoadingCompanies(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  // DELETE COMPANY
  const deleteCompany = async (companyId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this company profile?",
    );

    if (!confirmed) return;

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/companies/${companyId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete company.");
      }

      setCompanies((prev) =>
        prev.filter((company) => company._id !== companyId),
      );

      alert("Company deleted successfully.");
    } catch (error) {
      console.error("Delete company error:", error);
      alert(error.message);
    }
  };

  // SAVE OR UPDATE COMPANY
  const saveCompany = async (e) => {
    e.preventDefault();

    try {
      setSavingCompany(true);
      setCompanyError("");

      const token = localStorage.getItem("token");

      const url = editingCompany
        ? `http://localhost:5000/api/companies/${editingCompany._id}`
        : "http://localhost:5000/api/companies";

      const response = await fetch(url, {
        method: editingCompany ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(companyForm),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save company.");
      }

      if (editingCompany) {
        setCompanies((prev) =>
          prev.map((company) =>
            company._id === editingCompany._id ? data.company : company,
          ),
        );
      } else {
        setCompanies((prev) => [data.company, ...prev]);
      }

      setShowCompanyForm(false);
      setEditingCompany(null);

      setCompanyForm({
        companyName: "",
        description: "",
        website: "",
        email: "",
        contactPerson: "",
        contactNumber: "",
        headquarters: "",
        officeAddress: "",
      });

      alert(data.message || "Company saved successfully.");
    } catch (error) {
      console.error("Save company error:", error);
      setCompanyError(error.message);
    } finally {
      setSavingCompany(false);
    }
  };

  useEffect(() => {
    const fetchMyDrives = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          throw new Error("Please login again.");
        }

        const response = await fetch("http://localhost:5000/api/drives", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch placement drives");
        }

        setMyDrives(Array.isArray(data) ? data : data.drives || []);
      } catch (error) {
        console.error("Fetch recruiter drives error:", error);
        setDriveError(error.message);
      } finally {
        setLoadingDrives(false);
      }
    };

    fetchMyDrives();
  }, []);

  const menuItems = [
    { name: "Overview", icon: "⌂" },
    { name: "Student Statistics", icon: "▤" },
    { name: "My Placement Drives", icon: "▣" },
    { name: "Applicants", icon: "👥" },
    { name: "Company Profile", icon: "◉" },
    { name: "Contact Placement Officer", icon: "✉" },
  ];

  const currentDrive = myDrives.find((drive) => drive._id === selectedDriveId);

  // ==========================================
  // FETCH APPLICANTS FOR SELECTED DRIVE
  // ==========================================

  const fetchApplicants = async (driveId) => {
    if (!driveId) {
      setApplicants([]);
      setApplicantError("");
      return;
    }

    try {
      setLoadingApplicants(true);
      setApplicantError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        `http://localhost:5000/api/applications/drive/${driveId}/applicants`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch applicants.");
      }

      setApplicants(data.applications || []);
    } catch (error) {
      console.error("Fetch applicants error:", error);
      setApplicantError(error.message);
      setApplicants([]);
    } finally {
      setLoadingApplicants(false);
    }
  };

  // ==========================================
  // UPDATE APPLICATION STATUS
  // ==========================================

  const updateApplicantStatus = async (applicationId, status) => {
    try {
      setUpdatingApplication(applicationId);
      setApplicantError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/applications/${applicationId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update status.");
      }

      setApplicants((prev) =>
        prev.map((app) =>
          app._id === applicationId ? { ...app, status } : app,
        ),
      );
      setStatsRefresh((prev) => prev + 1);

      alert(`Applicant ${status.toLowerCase()} successfully.`);
    } catch (error) {
      console.error("Update applicant status error:", error);
      setApplicantError(error.message);
    } finally {
      setUpdatingApplication("");
    }
  };

  // ==========================================
  // VIEW STUDENT SUBMITTED RESUME
  // ==========================================

  const handleViewResume = async (applicationId) => {
    const newTab = window.open("", "_blank");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        `http://localhost:5000/api/applications/${applicationId}/resume`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Unable to open resume.");
      }

      const blob = await response.blob();
      const fileURL = window.URL.createObjectURL(blob);

      if (newTab) {
        newTab.location.href = fileURL;
      } else {
        window.open(fileURL, "_blank");
      }

      setTimeout(() => {
        window.URL.revokeObjectURL(fileURL);
      }, 60000);
    } catch (error) {
      if (newTab) newTab.close();

      console.error("View resume error:", error);
      alert(error.message);
    }
  };

  // ==========================================
  // RECRUITER - APPLICANTS PAGE
  // ==========================================

  const renderApplicants = () => (
    <>
      <div className="recruiter-heading">
        <h1>Applicants</h1>
        <p>View and manage students who applied for your placement drives.</p>
      </div>

      <div className="statistics-filter">
        <label htmlFor="applicantsDriveSelect">Select Placement Drive</label>

        <select
          id="applicantsDriveSelect"
          value={applicantsDriveId}
          onChange={(e) => {
            const driveId = e.target.value;
            setApplicantsDriveId(driveId);
            fetchApplicants(driveId);
          }}
        >
          <option value="">Select a placement drive</option>

          {myDrives
            .filter((drive) => drive.status === "Approved")
            .map((drive) => (
              <option key={drive._id} value={drive._id}>
                {drive.companyName} - {drive.jobRole}
              </option>
            ))}
        </select>
      </div>

      {applicantError && <div className="error-message">{applicantError}</div>}

      {loadingApplicants && <p>Loading applicants...</p>}

      {!loadingApplicants && applicantsDriveId && (
        <div className="applicant-summary">
          <h2>Total Applicants: {applicants.length}</h2>
        </div>
      )}

      {!loadingApplicants &&
        applicantsDriveId &&
        applicants.length === 0 &&
        !applicantError && (
          <div className="empty-statistics">
            No students have applied for this placement drive yet.
          </div>
        )}

      <div className="applicants-grid">
        {applicants.map((app) => (
          <div className="applicant-card" key={app._id}>
            <div className="applicant-card-header">
              <div>
                <h2>{app.student?.name || "Unknown Student"}</h2>
                <p>{app.student?.email || "Email unavailable"}</p>
              </div>

              <span
                className={`application-status ${app.status?.toLowerCase()}`}
              >
                {app.status}
              </span>
            </div>

            <div className="applicant-details">
              <p>
                <strong>College ID:</strong> {app.student?.collegeId || "N/A"}
              </p>

              <p>
                <strong>Branch:</strong> {app.student?.branch || "N/A"}
              </p>

              <p>
                <strong>Year:</strong> {app.student?.year || "N/A"}
              </p>

              <p>
                <strong>CGPA:</strong> {app.student?.cgpa ?? "N/A"}
              </p>

              <p>
                <strong>Backlogs:</strong> {app.student?.backlogs ?? "N/A"}
              </p>

              <p>
                <strong>Skill Match:</strong> {app.skillMatchPercentage ?? 0}%
              </p>

              <p>
                <strong>Skills:</strong>{" "}
                {app.student?.skills?.length
                  ? app.student.skills.join(", ")
                  : "Not provided"}
              </p>
            </div>

            <div className="applicant-resume">
              <h3>📄 Submitted Resume</h3>

              {app.resume ? (
                <>
                  <p>
                    <strong>Title:</strong>{" "}
                    {app.resumeTitle || app.resume.title}
                  </p>

                  <p>
                    <strong>File:</strong>{" "}
                    {app.resumeFileName || app.resume.originalName}
                  </p>

                  <button
                    className="view-submitted-resume-btn"
                    onClick={() => handleViewResume(app._id)}
                  >
                    👁 View Resume
                  </button>
                </>
              ) : (
                <p>No resume attached to this application.</p>
              )}
            </div>

            <div className="applicant-actions">
              {app.status === "Applied" && (
                <>
                  <button
                    className="shortlist-applicant-btn"
                    disabled={updatingApplication === app._id}
                    onClick={() =>
                      updateApplicantStatus(app._id, "Shortlisted")
                    }
                  >
                    {updatingApplication === app._id
                      ? "Updating..."
                      : "✓ Shortlist"}
                  </button>

                  <button
                    className="reject-applicant-btn"
                    disabled={updatingApplication === app._id}
                    onClick={() => updateApplicantStatus(app._id, "Rejected")}
                  >
                    ✕ Reject
                  </button>
                </>
              )}

              {app.status === "Shortlisted" && (
                <>
                  <button
                    className="shortlist-applicant-btn"
                    disabled={updatingApplication === app._id}
                    onClick={() => updateApplicantStatus(app._id, "Selected")}
                  >
                    {updatingApplication === app._id
                      ? "Updating..."
                      : "✓ Select"}
                  </button>

                  <button
                    className="reject-applicant-btn"
                    disabled={updatingApplication === app._id}
                    onClick={() => updateApplicantStatus(app._id, "Rejected")}
                  >
                    ✕ Reject
                  </button>
                </>
              )}

              {app.status === "Selected" && (
                <span className="application-status selected">
                  ✓ Student Selected
                </span>
              )}

              {app.status === "Rejected" && (
                <span className="application-status rejected">
                  ✕ Application Rejected
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );

  const renderOverview = () => (
    <>
      <div className="recruiter-heading">
        <h1>Recruiter Dashboard</h1>
        <p>Manage your company's campus placement activities.</p>
      </div>

      <div className="stats">
        <div className="stat-card">
          <h3>Placement Drives</h3>
          <strong>{loadingStats ? "..." : recruiterStats.totalDrives}</strong>
          <p>Total drives created</p>
        </div>

        <div className="stat-card">
          <h3>Applicants</h3>
          <strong>
            {loadingStats ? "..." : recruiterStats.totalApplicants}
          </strong>
          <p>Total applications</p>
        </div>

        <div className="stat-card">
          <h3>Shortlisted</h3>
          <strong>{loadingStats ? "..." : recruiterStats.shortlisted}</strong>
          <p>Students shortlisted</p>
        </div>

        <div className="stat-card">
          <h3>Selected</h3>
          <strong>{loadingStats ? "..." : recruiterStats.selected}</strong>
          <p>Selected and placed applications</p>
        </div>
      </div>

      {statsError && <p className="error-message">{statsError}</p>}

      <div className="action-card">
        <div>
          <h2>Create Placement Drive</h2>
          <p>
            Create a new job opportunity and submit it to the placement officer
            for approval.
          </p>
        </div>

        <button onClick={onCreateDrive}>+ Create Drive</button>
      </div>

      <h2 className="section-title">My Placement Drives</h2>

      {loadingDrives && <p>Loading placement drives...</p>}

      {driveError && <p className="error-message">{driveError}</p>}

      {!loadingDrives && !driveError && myDrives.length === 0 && (
        <p>No placement drives created yet.</p>
      )}

      <div className="drive-grid">
        {myDrives.slice(0, 3).map((drive) => (
          <div className="drive-card" key={drive._id}>
            <h3>{drive.jobRole}</h3>

            <p>
              <strong>Company:</strong> {drive.companyName}
            </p>

            <p>
              <strong>Package:</strong> {drive.salary || "Not specified"}
            </p>

            <p>
              <strong>Location:</strong> {drive.workLocation || "Not specified"}
            </p>

            <span
              className={`status ${
                drive.status === "Approved"
                  ? "approved"
                  : drive.status === "Rejected"
                    ? "rejected"
                    : "pending"
              }`}
            >
              {drive.status === "Pending" ? "Pending Approval" : drive.status}
            </span>
          </div>
        ))}
      </div>
    </>
  );

  const renderMyDrives = () => (
    <>
      <div className="recruiter-heading">
        <h1>My Placement Drives</h1>
        <p>Track the placement drives submitted by your company.</p>
      </div>

      <div className="action-card">
        <div>
          <h2>Create Placement Drive</h2>
          <p>Submit a new placement opportunity for approval.</p>
        </div>

        <button onClick={onCreateDrive}>+ Create Drive</button>
      </div>

      {loadingDrives && <p>Loading placement drives...</p>}

      {driveError && <p className="error-message">{driveError}</p>}

      {!loadingDrives && !driveError && myDrives.length === 0 && (
        <div className="empty-statistics">
          You haven't created any placement drives yet.
        </div>
      )}

      <div className="drive-grid">
        {myDrives.map((drive) => (
          <div className="drive-card" key={drive._id}>
            <h3>{drive.jobRole}</h3>

            <p>
              <strong>Company:</strong> {drive.companyName}
            </p>

            <p>
              <strong>Package:</strong> {drive.salary || "Not specified"}
            </p>

            <p>
              <strong>Work Location:</strong>{" "}
              {drive.workLocation || "Not specified"}
            </p>

            <p>
              <strong>Drive Date:</strong>{" "}
              {drive.driveDate
                ? new Date(drive.driveDate).toLocaleDateString("en-IN")
                : "Not specified"}
            </p>

            <p>
              <strong>Application Location:</strong>{" "}
              {drive.driveLocation || "Not specified"}
            </p>

            <span
              className={`status ${
                drive.status === "Approved"
                  ? "approved"
                  : drive.status === "Rejected"
                    ? "rejected"
                    : "pending"
              }`}
            >
              {drive.status === "Pending" ? "Pending Approval" : drive.status}
            </span>

            {drive.status === "Rejected" && drive.rejectionReason && (
              <p>
                <strong>Rejection Reason:</strong> {drive.rejectionReason}
              </p>
            )}
          </div>
        ))}
      </div>
    </>
  );

  const renderStudentStatistics = () => (
    <>
      <div className="recruiter-heading">
        <h1>Student Statistics</h1>
        <p>
          Explore the registered student strength across different branches.
        </p>
      </div>

      <div className="statistics-filter">
        <label htmlFor="driveSelect">Select Placement Drive</label>

        <select
          id="driveSelect"
          value={selectedDriveId}
          onChange={(e) => onSelectDrive?.(e.target.value)}
        >
          <option value="">Select a drive to view eligible students</option>
          {myDrives.map((drive) => (
            <option key={drive._id} value={drive._id}>
              {drive.jobRole}
            </option>
          ))}
        </select>
      </div>

      <div className="branch-stats-grid">
        {studentStats.map((branch) => (
          <div className="branch-stat-card" key={branch.branch}>
            <h3>{branch.branch}</h3>

            <div className="branch-count-row">
              <span>Total Registered</span>
              <strong>{branch.totalRegistered ?? "—"}</strong>
            </div>

            <div className="branch-count-row eligible-count">
              <span>Eligible Students</span>
              <strong>
                {selectedDriveId
                  ? (branch.eligibleStudents ?? "—")
                  : "Select a drive"}
              </strong>
            </div>
          </div>
        ))}
      </div>

      {studentStats.length === 0 && (
        <div className="empty-statistics">
          Student statistics will appear here once the college student data is
          loaded.
        </div>
      )}

      {currentDrive && (
        <p className="statistics-note">
          Eligibility counts are for: <strong>{currentDrive.jobRole}</strong>
        </p>
      )}
    </>
  );

  const renderCompanyProfile = () => (
    <>
      <div className="recruiter-heading">
        <h1>Company Profiles</h1>
        <p>Manage your registered companies and their information.</p>
      </div>

      <div className="action-card">
        <div>
          <h2>Your Companies</h2>
          <p>Manage multiple companies from one recruiter account.</p>
        </div>

        <button
          onClick={() => {
            setEditingCompany(null);
            setShowCompanyForm(true);
          }}
        >
          + Add Company
        </button>
      </div>

      {companyError && <div className="error-message">{companyError}</div>}

      {loadingCompanies && <p>Loading companies...</p>}

      {!loadingCompanies && companies.length === 0 && !companyError && (
        <div className="empty-statistics">
          No companies registered yet. Click Add Company to get started.
        </div>
      )}

      {showCompanyForm && (
        <form className="company-form-card" onSubmit={saveCompany}>
          <h2>{editingCompany ? "Edit Company" : "Register New Company"}</h2>

          <div className="company-form-grid">
            <div>
              <label>Company Name *</label>
              <input
                type="text"
                required
                value={companyForm.companyName}
                onChange={(e) =>
                  setCompanyForm({
                    ...companyForm,
                    companyName: e.target.value,
                  })
                }
                placeholder="Enter company name"
              />
            </div>

            <div>
              <label>Company Website</label>
              <input
                type="url"
                value={companyForm.website}
                onChange={(e) =>
                  setCompanyForm({ ...companyForm, website: e.target.value })
                }
                placeholder="https://example.com"
              />
            </div>

            <div>
              <label>Company Email</label>
              <input
                type="email"
                value={companyForm.email}
                onChange={(e) =>
                  setCompanyForm({ ...companyForm, email: e.target.value })
                }
                placeholder="company@example.com"
              />
            </div>

            <div>
              <label>Contact Person</label>
              <input
                type="text"
                value={companyForm.contactPerson}
                onChange={(e) =>
                  setCompanyForm({
                    ...companyForm,
                    contactPerson: e.target.value,
                  })
                }
                placeholder="HR / Recruiter name"
              />
            </div>

            <div>
              <label>Contact Number</label>
              <input
                type="tel"
                value={companyForm.contactNumber}
                onChange={(e) =>
                  setCompanyForm({
                    ...companyForm,
                    contactNumber: e.target.value,
                  })
                }
                placeholder="Contact number"
              />
            </div>

            <div>
              <label>Headquarters</label>
              <input
                type="text"
                value={companyForm.headquarters}
                onChange={(e) =>
                  setCompanyForm({
                    ...companyForm,
                    headquarters: e.target.value,
                  })
                }
                placeholder="City, Country"
              />
            </div>

            <div className="company-form-full">
              <label>Office Address</label>
              <input
                type="text"
                value={companyForm.officeAddress}
                onChange={(e) =>
                  setCompanyForm({
                    ...companyForm,
                    officeAddress: e.target.value,
                  })
                }
                placeholder="Enter office address"
              />
            </div>

            <div className="company-form-full">
              <label>Company Description</label>
              <textarea
                rows="4"
                value={companyForm.description}
                onChange={(e) =>
                  setCompanyForm({
                    ...companyForm,
                    description: e.target.value,
                  })
                }
                placeholder="Describe your company..."
              />
            </div>
          </div>

          {companyError && <p className="error-message">{companyError}</p>}

          <div className="applicant-actions">
            <button type="submit" disabled={savingCompany}>
              {savingCompany ? "Saving..." : "Save Company"}
            </button>

            <button
              type="button"
              className="reject-applicant-btn"
              onClick={() => {
                setShowCompanyForm(false);
                setEditingCompany(null);
                setCompanyError("");
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="drive-grid">
        {companies.map((company) => (
          <div className="drive-card" key={company._id}>
            <h3>🏢 {company.companyName}</h3>

            <p>{company.description || "No description provided."}</p>

            <p>
              <strong>Website:</strong> {company.website || "Not provided"}
            </p>

            <p>
              <strong>Email:</strong> {company.email || "Not provided"}
            </p>

            <p>
              <strong>Headquarters:</strong>{" "}
              {company.headquarters || "Not provided"}
            </p>

            <div className="applicant-actions">
              <button
                onClick={() => {
                  setEditingCompany(company);
                  setCompanyForm({
                    companyName: company.companyName || "",
                    description: company.description || "",
                    website: company.website || "",
                    email: company.email || "",
                    contactPerson: company.contactPerson || "",
                    contactNumber: company.contactNumber || "",
                    headquarters: company.headquarters || "",
                    officeAddress: company.officeAddress || "",
                  });
                  setCompanyError("");
                  setShowCompanyForm(true);
                }}
              >
                Edit
              </button>

              <button
                className="reject-applicant-btn"
                onClick={() => deleteCompany(company._id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  const renderContact = () => (
    <>
      <div className="recruiter-heading">
        <h1>Contact Placement Officer</h1>
        <p>Contact the college placement team for assistance.</p>
      </div>

      <div className="officer-contact-card">
        <h2>Placement Officer</h2>
        <p>
          <strong>Name:</strong>{" "}
          {placementOfficer.name || "Contact details not available"}
        </p>
        <p>
          <strong>Email:</strong> {placementOfficer.email || "Not provided"}
        </p>
        <p>
          <strong>Mobile:</strong> {placementOfficer.mobile || "Not provided"}
        </p>

        {placementOfficer.email && (
          <a href={`mailto:${placementOfficer.email}`}>
            <button>✉ Mail Placement Officer</button>
          </a>
        )}
      </div>
    </>
  );

  const renderPage = () => {
    switch (activePage) {
      case "Student Statistics":
        return renderStudentStatistics();

      case "Contact Placement Officer":
        return renderContact();

      case "My Placement Drives":
        return renderMyDrives();

      case "Applicants":
        return renderApplicants();

      case "Company Profile":
        return renderCompanyProfile();

      default:
        return renderOverview();
    }
  };

  return (
    <div className="recruiter-layout">
      <aside className="recruiter-sidebar">
        <div className="sidebar-brand">CareerSync</div>

        <p className="sidebar-label">RECRUITER MENU</p>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={
                activePage === item.name
                  ? "sidebar-link active"
                  : "sidebar-link"
              }
              onClick={() => setActivePage(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <button className="sidebar-logout" onClick={onLogout}>
          ⇥ Logout
        </button>
      </aside>

      <div className="recruiter-main">
        <header className="recruiter-topbar">
          <span>Company Hiring Workspace</span>
          <span>Recruiter Portal</span>
        </header>

        <main className="recruiter-content">{renderPage()}</main>
      </div>
    </div>
  );
}

export default RecruiterDashboard;
