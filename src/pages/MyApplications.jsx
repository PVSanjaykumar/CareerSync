import { useEffect, useState } from "react";

function MyApplications({ onBack }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingOffer, setUpdatingOffer] = useState("");

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please login again.");
        setLoading(false);
        return;
      }

      const response = await fetch(
        "http://localhost:5000/api/applications/my-applications",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch applications");
      }

      setApplications(data.applications || []);
    } catch (error) {
      console.error("Error fetching applications:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const respondToOffer = async (applicationId, offerStatus) => {
    try {
      setUpdatingOffer(applicationId);

      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/applications/${applicationId}/offer-response`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ offerStatus }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit offer response.");
      }

      setApplications((prev) =>
        prev.map((app) =>
          app._id === applicationId
            ? {
                ...app,
                placement: {
                  ...app.placement,
                  offerStatus,
                },
              }
            : app,
        ),
      );

      alert(`Offer ${offerStatus.toLowerCase()} successfully.`);
    } catch (error) {
      console.error("Offer response error:", error);
      alert(error.message);
    } finally {
      setUpdatingOffer("");
    }
  };

  // ==========================================
  // STATUS ICON
  // ==========================================

  const handleViewResume = async (resumeId) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/resumes/${resumeId}/download`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Unable to open submitted resume.");
      }

      const blob = await response.blob();
      const fileURL = window.URL.createObjectURL(blob);

      window.open(fileURL, "_blank");

      setTimeout(() => {
        window.URL.revokeObjectURL(fileURL);
      }, 60000);
    } catch (error) {
      console.error("Resume view error:", error);
      alert(error.message);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Applied":
        return "🟡";

      case "Shortlisted":
        return "🔵";

      case "Rejected":
        return "🔴";

      default:
        return "⚪";
    }
  };

  // ==========================================
  // STATUS CSS CLASS
  // ==========================================

  const getStatusClass = (status) => {
    return status.toLowerCase().replace(/\s+/g, "-");
  };

  // ==========================================
  // FORMAT DATE
  // ==========================================

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-form">
          <h1>My Applications</h1>
          <p>Loading your applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-form">
        {/* ======================================
            HEADER
        ====================================== */}

        <div className="applications-page-header">
          <h1>My Applications</h1>

          <p>Track your placement applications and recruitment updates.</p>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError("");
              fetchApplications();
            }}
            className="refresh-applications-btn"
          >
            ↻ Refresh Applications
          </button>
        </div>

        {/* ======================================
            ERROR
        ====================================== */}

        {error && <div className="error-message">{error}</div>}

        {/* ======================================
            NO APPLICATIONS
        ====================================== */}

        {!error && applications.length === 0 && (
          <div className="empty-card">
            <div className="empty-icon">📄</div>

            <h2>No Applications Yet</h2>

            <p>You have not applied for any placement drive yet.</p>
          </div>
        )}

        {/* ======================================
            APPLICATION LIST
        ====================================== */}

        {applications.length > 0 && (
          <div className="applications-list">
            {applications.map((app) => (
              <div className="application-card" key={app._id}>
                {/* ==================================
                    APPLICATION HEADER
                ================================== */}

                <div className="application-header">
                  <div>
                    <h2>{app.companyName}</h2>

                    <h3>{app.jobRole}</h3>
                  </div>

                  {/* STATUS */}

                  <span
                    className={`application-status ${getStatusClass(
                      app.status,
                    )}`}
                  >
                    {getStatusIcon(app.status)} {app.status}
                  </span>
                </div>

                {/* ==================================
                    APPLICATION DETAILS
                ================================== */}

                <div className="application-details">
                  <p>
                    💰 <strong>Package:</strong> {app.salary || "Not specified"}
                  </p>

                  <p>
                    📅 <strong>Drive Date:</strong> {formatDate(app.driveDate)}
                  </p>

                  <p>
                    📍 <strong>Drive Location:</strong>{" "}
                    {app.driveLocation || "Not specified"}
                  </p>

                  <p>
                    🏢 <strong>Work Location:</strong>{" "}
                    {app.workLocation || "Not specified"}
                  </p>

                  <p>
                    🎯 <strong>Skill Match:</strong>{" "}
                    {app.skillMatchPercentage || 0}%
                  </p>

                  <p>
                    📝 <strong>Applied On:</strong> {formatDate(app.createdAt)}
                  </p>
                </div>

                {app.status === "Selected" && (
                  <div className="offer-response-card">
                    <h3>🎉 Congratulations! You've been selected.</h3>

                    <p>
                      You have been selected for the {app.jobRole} position at{" "}
                      {app.companyName}.
                    </p>

                    <p>
                      <strong>Package:</strong> {app.salary || "Not specified"}
                    </p>

                    {!app.placement?.offerStatus ||
                    app.placement.offerStatus === "Pending" ? (
                      <>
                        <p>Please confirm your offer decision.</p>

                        <div className="offer-response-actions">
                          <button
                            type="button"
                            disabled={updatingOffer === app._id}
                            onClick={() => respondToOffer(app._id, "Accepted")}
                          >
                            {updatingOffer === app._id
                              ? "Submitting..."
                              : "✓ Accept Offer"}
                          </button>

                          <button
                            type="button"
                            disabled={updatingOffer === app._id}
                            onClick={() => {
                              if (
                                window.confirm(
                                  "Are you sure you want to decline this offer?",
                                )
                              ) {
                                respondToOffer(app._id, "Declined");
                              }
                            }}
                          >
                            ✕ Decline Offer
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="offer-response-status">
                        Offer Response:{" "}
                        <strong>{app.placement.offerStatus}</strong>
                      </div>
                    )}
                  </div>
                )}

                {/* ==================================
    SUBMITTED RESUME
================================== */}

                <div className="submitted-resume-card">
                  <h3>📄 Submitted Resume</h3>

                  {app.resume ? (
                    <>
                      <p>
                        <strong>Resume Title:</strong>{" "}
                        {app.resumeTitle ||
                          app.resume.title ||
                          "Untitled Resume"}
                      </p>

                      <p>
                        <strong>File Name:</strong>{" "}
                        {app.resumeFileName ||
                          app.resume.originalName ||
                          "Resume PDF"}
                      </p>

                      <button
                        type="button"
                        className="view-resume-btn"
                        onClick={() => handleViewResume(app.resume._id)}
                      >
                        👁 View Submitted Resume
                      </button>
                    </>
                  ) : (
                    <p>No resume information available for this application.</p>
                  )}
                </div>

                {/* ==================================
                    TECHNICAL ROUND
                ================================== */}

                {app.technicalRound?.scheduled && (
                  <div className="student-round-card">
                    <div className="student-round-header">
                      <div>
                        <h3>📅 Technical/Coding Round</h3>

                        <p>Your round has been scheduled</p>
                      </div>

                      <span className="round-scheduled-badge">Scheduled</span>
                    </div>

                    <div className="student-round-details">
                      <div className="round-detail">
                        <span className="round-detail-icon">📝</span>

                        <div>
                          <small>Round Type</small>

                          <strong>{app.technicalRound.roundType}</strong>
                        </div>
                      </div>

                      <div className="round-detail">
                        <span className="round-detail-icon">📅</span>

                        <div>
                          <small>Date</small>

                          <strong>{app.technicalRound.date}</strong>
                        </div>
                      </div>

                      <div className="round-detail">
                        <span className="round-detail-icon">⏰</span>

                        <div>
                          <small>Time</small>

                          <strong>{app.technicalRound.time}</strong>
                        </div>
                      </div>

                      <div className="round-detail">
                        <span className="round-detail-icon">💻</span>

                        <div>
                          <small>Mode</small>

                          <strong>{app.technicalRound.mode}</strong>
                        </div>
                      </div>
                    </div>

                    {/* ONLINE LINK */}

                    {app.technicalRound.mode === "Online" &&
                      app.technicalRound.meetingLink && (
                        <div className="round-link-section">
                          <a
                            href={app.technicalRound.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="open-round-btn"
                          >
                            🔗 Open Test / Meeting Link
                          </a>
                        </div>
                      )}

                    {/* OFFLINE LOCATION */}

                    {app.technicalRound.mode === "Offline" &&
                      app.technicalRound.location && (
                        <div className="round-location">
                          📍 <strong>Location:</strong>{" "}
                          {app.technicalRound.location}
                        </div>
                      )}

                    {/* INSTRUCTIONS */}

                    {app.technicalRound.instructions && (
                      <div className="round-instructions">
                        <strong>📢 Instructions</strong>

                        <p>{app.technicalRound.instructions}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ======================================
            BACK BUTTON
        ====================================== */}

        <button className="back-btn" onClick={onBack}>
          ← Back to Dashboard
        </button>
      </div>
    </div>
  );
}

export default MyApplications;
