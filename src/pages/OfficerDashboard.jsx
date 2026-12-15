import { useEffect, useState, useCallback } from "react";
import OfficerNotifications from "./OfficerNotifications";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
function OfficerDashboard({ onLogout }) {
  const [applications, setApplications] = useState([]);
  const [activeStudentStatus, setActiveStudentStatus] = useState("Applied");
  // PLACEMENT ANALYTICS
  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);

  // APPLICATION STATUS CHART DATA
  const applicationChartData = [
    {
      name: "Applied",
      value: analytics?.applications?.pending || 0,
      color: "#3b82f6",
    },
    {
      name: "Shortlisted",
      value: analytics?.applications?.shortlisted || 0,
      color: "#10b981",
    },
    {
      name: "Rejected",
      value: analytics?.applications?.rejected || 0,
      color: "#ef4444",
    },
  ];

  // COMPANY-WISE APPLICATION CHART DATA
  const companyChartData = (analytics?.companyStatistics || []).map(
    (company) => ({
      company: company._id,
      applications: company.totalApplications,
      shortlisted: company.shortlisted,
      rejected: company.rejected,
    }),
  );

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loadingApplications, setLoadingApplications] = useState(false);
  const [updatingApplication, setUpdatingApplication] = useState(null);
  const [placementVerifications, setPlacementVerifications] = useState([]);
  const [loadingVerifications, setLoadingVerifications] = useState(false);
  const [verifyingPlacement, setVerifyingPlacement] = useState(null);

  // Placement drive states
  const [pendingDrives, setPendingDrives] = useState([]);
  const [approvedDrives, setApprovedDrives] = useState([]);
  const [rejectedDrives, setRejectedDrives] = useState([]);
  const [loadingDrives, setLoadingDrives] = useState(false);
  const [updatingDrive, setUpdatingDrive] = useState(null);
  // Officer notifications
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [showNotificationsPage, setShowNotificationsPage] = useState(false);

  // Technical round states
  const [schedulingApplication, setSchedulingApplication] = useState(null);

  const [roundForm, setRoundForm] = useState({
    roundType: "Coding Round",
    date: "",
    time: "",
    mode: "Online",
    meetingLink: "",
    location: "",
    instructions: "",
  });

  // ==========================================
  // FETCH ALL PLACEMENT DRIVES
  // ==========================================

  const fetchDrives = async () => {
    try {
      setLoadingDrives(true);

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
        throw new Error(data.message || "Failed to fetch drives");
      }

      const drives = Array.isArray(data) ? data : data.drives || [];

      setPendingDrives(drives.filter((drive) => drive.status === "Pending"));

      setApprovedDrives(drives.filter((drive) => drive.status === "Approved"));

      setRejectedDrives(drives.filter((drive) => drive.status === "Rejected"));
    } catch (error) {
      console.error("Fetch drives error:", error);
      alert(error.message || "Unable to load placement drives.");
    } finally {
      setLoadingDrives(false);
    }
  };

  // ==========================================
  // FETCH ALL APPLICATIONS
  // ==========================================

  const fetchApplications = async () => {
    try {
      setLoadingApplications(true);

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        "http://localhost:5000/api/applications/all",
        {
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
      console.error("Fetch applications error:", error);
      alert(error.message || "Unable to load applications.");
    } finally {
      setLoadingApplications(false);
    }
  };

  const fetchPendingPlacementVerifications = async () => {
    try {
      setLoadingVerifications(true);

      const response = await fetch(
        "http://localhost:5000/api/applications/pending-placement-verifications",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to fetch placement verifications",
        );
      }

      setPlacementVerifications(data.applications || []);
    } catch (error) {
      console.error("Fetch placement verifications error:", error);
      alert(error.message);
    } finally {
      setLoadingVerifications(false);
    }
  };

  const verifyPlacement = async (applicationId) => {
    const confirmed = window.confirm(
      "Are you sure you want to verify this student's placement?",
    );

    if (!confirmed) return;

    try {
      setVerifyingPlacement(applicationId);

      const response = await fetch(
        `http://localhost:5000/api/applications/${applicationId}/verify-placement`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to verify placement");
      }

      setPlacementVerifications((previous) =>
        previous.filter((application) => application._id !== applicationId),
      );

      setApplications((previous) =>
        previous.map((application) =>
          application._id === applicationId
            ? { ...application, status: "Placed" }
            : application,
        ),
      );
      await fetchAnalytics();
      alert("Student placement verified successfully.");
    } catch (error) {
      console.error("Verify placement error:", error);
      alert(error.message);
    } finally {
      setVerifyingPlacement("");
    }
  };

  // ==========================================
  // FETCH PLACEMENT ANALYTICS
  // ==========================================

  const fetchAnalytics = async () => {
    try {
      setLoadingAnalytics(true);

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch("http://localhost:5000/api/analytics", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch analytics");
      }

      setAnalytics(data);
    } catch (error) {
      console.error("Analytics fetch error:", error);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const fetchNotifications = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoadingNotifications(true);
      }

      const token = localStorage.getItem("token");

      const [notificationResponse, countResponse] = await Promise.all([
        fetch("http://localhost:5000/api/notifications", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
        fetch("http://localhost:5000/api/notifications/unread-count", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      const notificationData = await notificationResponse.json();
      const countData = await countResponse.json();

      if (!notificationResponse.ok || !countResponse.ok) {
        throw new Error("Failed to fetch notifications.");
      }

      const fetchedNotifications = notificationData.notifications || [];

      setNotifications(fetchedNotifications);

      setUnreadCount(
        fetchedNotifications.filter((item) => !item.isRead).length,
      );
    } catch (error) {
      console.error("Notification fetch error:", error);
    } finally {
      if (showLoader) {
        setLoadingNotifications(false);
      }
    }
  }, []);
``
  // Automatically refresh notifications every 10 seconds
  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchNotifications(false);
    }, 10000);

    return () => clearInterval(intervalId);
  }, [fetchNotifications]);

  const markNotificationRead = async (notificationId) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/notifications/${notificationId}/read`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to mark notification as read.");
      }

      await fetchNotifications();
    } catch (error) {
      console.error("Mark notification read error:", error);
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/notifications/read-all",
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to mark all as read.");
      }

      await fetchNotifications();
    } catch (error) {
      console.error("Mark all notifications read error:", error);
    }
  };

  useEffect(() => {
    const loadDashboard = async () => {
      await Promise.all([
        fetchApplications(),
        fetchDrives(),
        fetchPendingPlacementVerifications(),
        fetchAnalytics(),
        fetchNotifications(),
      ]);
    };

    loadDashboard();
  }, []);

  // ==========================================
  // APPROVE DRIVE
  // ==========================================

  const approveDrive = async (driveId) => {
    try {
      setUpdatingDrive(driveId);

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        `http://localhost:5000/api/drives/${driveId}/approve`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to approve drive");
      }

      await fetchDrives();

      alert("Placement drive approved successfully.");
    } catch (error) {
      console.error("Approve drive error:", error);
      alert(error.message);
    } finally {
      setUpdatingDrive(null);
    }
  };

  // ==========================================
  // REJECT DRIVE
  // ==========================================

  const rejectDrive = async (driveId) => {
    const confirmed = window.confirm(
      "Are you sure you want to reject this placement drive?",
    );

    if (!confirmed) return;

    try {
      setUpdatingDrive(driveId);

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        `http://localhost:5000/api/drives/${driveId}/reject`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            rejectionReason: "Rejected by Placement Officer",
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to reject drive");
      }

      await fetchDrives();

      alert("Placement drive rejected successfully.");
    } catch (error) {
      console.error("Reject drive error:", error);
      alert(error.message);
    } finally {
      setUpdatingDrive(null);
    }
  };

  const deleteDrive = async (driveId) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this placement drive? Its applications and related notifications will also be deleted. This action cannot be undone.",
    );

    if (!confirmed) return;

    try {
      setUpdatingDrive(driveId);

      const response = await fetch(
        `http://localhost:5000/api/drives/${driveId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete placement drive");
      }

      // Remove the drive from the dashboard
      setApprovedDrives((previous) =>
        previous.filter((drive) => drive._id !== driveId),
      );

      // Refresh related dashboard information
      await Promise.all([
        fetchApplications(),
        fetchPendingPlacementVerifications(),
        fetchAnalytics(),
      ]);

      alert("Placement drive deleted successfully.");
    } catch (error) {
      console.error("Delete drive error:", error);
      alert(error.message);
    } finally {
      setUpdatingDrive(null);
    }
  };

  // ==========================================
  // UPDATE APPLICATION STATUS
  // ==========================================

  const updateApplicationStatus = async (applicationId, status) => {
    try {
      setUpdatingApplication(applicationId);

      const response = await fetch(
        `http://localhost:5000/api/applications/${applicationId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({
            status,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update status");
      }

      setApplications((previousApplications) =>
        previousApplications.map((application) =>
          application._id === applicationId
            ? {
                ...application,
                status: data.application.status,
              }
            : application,
        ),
      );

      alert(`Application ${status.toLowerCase()} successfully.`);
    } catch (error) {
      console.error("Update application error:", error);
      alert(error.message);
    } finally {
      setUpdatingApplication(null);
    }
  };

  // ==========================================
  // OPEN SCHEDULE FORM
  // ==========================================

  const openScheduleForm = (application) => {
    setSchedulingApplication(application);

    setRoundForm({
      roundType: "Coding Round",
      date: "",
      time: "",
      mode: "Online",
      meetingLink: "",
      location: "",
      instructions: "",
    });
  };

  // ==========================================
  // CLOSE SCHEDULE FORM
  // ==========================================

  const closeScheduleForm = () => {
    setSchedulingApplication(null);
  };

  // ==========================================
  // HANDLE ROUND FORM
  // ==========================================

  const handleRoundChange = (event) => {
    const { name, value } = event.target;

    setRoundForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  };

  // ==========================================
  // SCHEDULE TECHNICAL ROUND
  // ==========================================

  const scheduleTechnicalRound = async (event) => {
    event.preventDefault();

    if (!schedulingApplication) {
      return;
    }

    if (roundForm.mode === "Online" && !roundForm.meetingLink) {
      alert("Please enter the meeting/test link.");
      return;
    }

    if (roundForm.mode === "Offline" && !roundForm.location) {
      alert("Please enter the round location.");
      return;
    }

    try {
      setUpdatingApplication(schedulingApplication._id);

      const response = await fetch(
        `http://localhost:5000/api/applications/${schedulingApplication._id}/technical-round`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify(roundForm),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to schedule technical round");
      }

      setApplications((previousApplications) =>
        previousApplications.map((application) =>
          application._id === schedulingApplication._id
            ? data.application
            : application,
        ),
      );

      setSchedulingApplication(null);

      alert("Technical/Coding Round scheduled successfully.");
    } catch (error) {
      console.error("Schedule technical round error:", error);

      alert(error.message);
    } finally {
      setUpdatingApplication(null);
    }
  };

  // ==========================================
  // STATUS CLASS
  // ==========================================

  const getStatusClass = (status) => {
    return status.toLowerCase().replace(/\s+/g, "-");
  };
  const formatDate = (date) => {
    if (!date) return "Date not specified";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const uniqueApplicants = new Set(
    applications.map((application) => application.student?._id).filter(Boolean),
  ).size;
  const shortlistedCount = applications.filter(
    (application) => application.status === "Shortlisted",
  ).length;
  const rejectedCount = applications.filter(
    (application) => application.status === "Rejected",
  ).length;
  const appliedCount = applications.filter(
    (application) => application.status === "Applied",
  ).length;

  const studentStatusTabs = [
    { label: "Applied", count: appliedCount },
    { label: "Shortlisted", count: shortlistedCount },
    {
      label: "Selected",
      count: applications.filter((app) => app.status === "Selected").length,
    },
    {
      label: "Placed",
      count: applications.filter((app) => app.status === "Placed").length,
    },
  ];

  const filteredStudentApplications = applications.filter(
    (application) => application.status === activeStudentStatus,
  );

  // ==========================================
  // EXPORT PLACEMENT REPORT AS CSV
  // ==========================================

  const exportApplicationsCSV = () => {
    if (applications.length === 0) {
      alert("No application data available to export.");
      return;
    }

    const headers = [
      "Student Name",
      "College ID",
      "Email",
      "Branch",
      "Company",
      "Job Role",
      "Salary",
      "Skill Match (%)",
      "Application Status",
      "Drive Date",
      "Technical Round",
      "Round Date",
      "Round Mode",
    ];

    const rows = applications.map((app) => [
      app.student?.name || "",
      app.student?.collegeId || "",
      app.student?.email || "",
      app.student?.branch || "",
      app.companyName || "",
      app.jobRole || "",
      app.salary || "",
      app.skillMatchPercentage ?? 0,
      app.status || "",
      app.driveDate || "",
      app.technicalRound?.scheduled ? "Scheduled" : "Not Scheduled",
      app.technicalRound?.date || "",
      app.technicalRound?.mode || "",
    ]);

    const escapeCSV = (value) => {
      let text = String(value ?? "");

      // Prevent spreadsheet formula injection
      if (/^[\s]*[=+\-@]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "CareerSync_Placement_Report.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    alert("Placement report downloaded successfully!");
  };

  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  if (showNotificationsPage) {
    return (
      <OfficerNotifications
        onBack={() => {
          setShowNotificationsPage(false);
          fetchNotifications();
        }}
        onOpenVerification={() => {
          setShowNotificationsPage(false);

          setTimeout(() => {
            scrollToSection("officer-verifications");
          }, 150);
        }}
      />
    );
  }

  return (
    <div className={`officer-shell ${sidebarOpen ? "" : "sidebar-collapsed"}`}>
      <aside className="officer-sidebar">
        <div className="officer-brand">
          <div className="officer-brand-mark">C</div>
          <div className="officer-brand-copy">
            <strong>CareerSync</strong>
            <span>PLACEMENT CELL</span>
          </div>
          <button
            className="sidebar-collapse-btn"
            type="button"
            onClick={() => setSidebarOpen((open) => !open)}
            aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            {sidebarOpen ? "‹" : "›"}
          </button>
        </div>

        <div className="officer-sidebar-label">WORKSPACE</div>
        <nav className="officer-side-nav">
          <button
            className="officer-nav-link active"
            onClick={() => scrollToSection("officer-overview")}
          >
            <span className="officer-nav-icon">▦</span>
            <span className="officer-nav-text">Overview</span>
          </button>
          <button
            className="officer-nav-link"
            onClick={() => scrollToSection("officer-drives")}
          >
            <span className="officer-nav-icon">▣</span>
            <span className="officer-nav-text">Placement Drives</span>
          </button>

          <button
            className="officer-nav-link"
            onClick={() => scrollToSection("officer-verifications")}
          >
            <span className="officer-nav-icon">✓</span>
            <span className="officer-nav-text">Placement Verifications</span>
          </button>

          <button
            className="officer-nav-link"
            onClick={() => scrollToSection("officer-student-records")}
          >
            <span className="officer-nav-icon">♙</span>
            <span className="officer-nav-text">Student Placement Records</span>
          </button>

          <button
            className="officer-nav-link"
            onClick={() => scrollToSection("officer-applications")}
          >
            <span className="officer-nav-icon">♙</span>
            <span className="officer-nav-text">Applications</span>
          </button>
          <button
            className="officer-nav-link"
            onClick={() => scrollToSection("officer-reports")}
          >
            <span className="officer-nav-icon">▤</span>
            <span className="officer-nav-text">Reports</span>
          </button>
        </nav>

        <div className="officer-sidebar-bottom">
          <div className="officer-sidebar-campus">
            <span className="campus-avatar">RK</span>
            <div className="officer-campus-copy">
              <strong>RGUKT RK Valley</strong>
              <span>Placement Officer</span>
            </div>
          </div>
          <button className="officer-sidebar-logout" onClick={onLogout}>
            <span>↪</span>
            <span className="officer-nav-text">Logout</span>
          </button>
        </div>
      </aside>

      <main className="officer-main">
        <header className="officer-topbar">
          <div>
            <div className="officer-breadcrumb">
              Workspace <span>/</span> Overview
            </div>
            <h1>Placement Dashboard</h1>
            <p>Welcome back. Here's what's happening with campus placements.</p>
          </div>

          <div className="officer-topbar-actions">
            <span className="officer-live-indicator">
              <i /> Live overview
            </span>

            <div className="officer-notification-wrapper">
              <button
                type="button"
                className="officer-notification-btn"
                onClick={() => setShowNotificationsPage(true)}
                aria-label="Open notifications"
              >
                🔔
                {unreadCount > 0 && (
                  <span className="officer-notification-badge">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>
            </div>

            <button className="officer-top-logout" onClick={onLogout}>
              Logout ↗
            </button>
          </div>
        </header>

        <section className="officer-stat-grid" id="officer-overview">
          <article className="officer-stat-card stat-indigo">
            <div className="officer-stat-top">
              <span>Total Applicants</span>
              <span className="officer-stat-icon">♙</span>
            </div>
            <strong>{uniqueApplicants}</strong>
            <small>Students who have applied</small>
            <div className="officer-stat-decoration">01</div>
          </article>
          <article className="officer-stat-card stat-emerald">
            <div className="officer-stat-top">
              <span>Shortlisted</span>
              <span className="officer-stat-icon">✓</span>
            </div>
            <strong>{shortlistedCount}</strong>
            <small>Applications shortlisted</small>
            <div className="officer-stat-decoration">02</div>
          </article>
          <article className="officer-stat-card stat-orange">
            <div className="officer-stat-top">
              <span>Pending Drives</span>
              <span className="officer-stat-icon">◷</span>
            </div>
            <strong>{pendingDrives.length}</strong>
            <small>Waiting for your approval</small>
            <div className="officer-stat-decoration">03</div>
          </article>
          <article className="officer-stat-card stat-violet">
            <div className="officer-stat-top">
              <span>Approved Drives</span>
              <span className="officer-stat-icon">▣</span>
            </div>
            <strong>{approvedDrives.length}</strong>
            <small>Visible to students</small>
            <div className="officer-stat-decoration">04</div>
          </article>

          {/* TOTAL REGISTERED STUDENTS */}
          <article className="officer-stat-card stat-indigo">
            <div className="officer-stat-top">
              <span>Registered Students</span>
              <span className="officer-stat-icon">🎓</span>
            </div>
            <strong>
              {loadingAnalytics ? "..." : (analytics?.students?.total ?? 0)}
            </strong>
            <small>Total student accounts</small>
            <div className="officer-stat-decoration">05</div>
          </article>

          {/* TOTAL APPLICATIONS */}
          <article className="officer-stat-card stat-emerald">
            <div className="officer-stat-top">
              <span>Total Applications</span>
              <span className="officer-stat-icon">📋</span>
            </div>
            <strong>
              {loadingAnalytics ? "..." : (analytics?.applications?.total ?? 0)}
            </strong>
            <small>Applications submitted</small>
            <div className="officer-stat-decoration">06</div>
          </article>

          {/* REJECTED APPLICATIONS */}
          <article className="officer-stat-card stat-orange">
            <div className="officer-stat-top">
              <span>Rejected Applications</span>
              <span className="officer-stat-icon">✕</span>
            </div>
            <strong>
              {loadingAnalytics
                ? "..."
                : (analytics?.applications?.rejected ?? 0)}
            </strong>
            <small>Applications rejected</small>
            <div className="officer-stat-decoration">07</div>
          </article>

          {/* TECHNICAL ROUNDS */}
          <article className="officer-stat-card stat-violet">
            <div className="officer-stat-top">
              <span>Technical Rounds</span>
              <span className="officer-stat-icon">💻</span>
            </div>
            <strong>
              {loadingAnalytics
                ? "..."
                : (analytics?.technicalRoundsScheduled ?? 0)}
            </strong>
            <small>Rounds scheduled</small>
            <div className="officer-stat-decoration">08</div>
          </article>

          {/* AVERAGE SKILL MATCH */}
          <article className="officer-stat-card stat-indigo">
            <div className="officer-stat-top">
              <span>Average Skill Match</span>
              <span className="officer-stat-icon">🎯</span>
            </div>
            <strong>
              {loadingAnalytics
                ? "..."
                : `${analytics?.averageSkillMatch ?? 0}%`}
            </strong>
            <small>Across submitted applications</small>
            <div className="officer-stat-decoration">09</div>
          </article>

          {/* PLACED STUDENTS */}
          <article className="officer-stat-card stat-emerald">
            <div className="officer-stat-top">
              <span>Placed Students</span>
              <span className="officer-stat-icon">🎓</span>
            </div>
            <strong>
              {loadingAnalytics
                ? "..."
                : (analytics?.applications?.placed ?? 0)}
            </strong>
            <small>Successfully verified placements</small>
            <div className="officer-stat-decoration">10</div>
          </article>
        </section>

        <section className="officer-quick-section">
          {/* ==========================================
    PLACEMENT ANALYTICS CHARTS
========================================== */}

          <section className="officer-content-section officer-charts-section">
            <div className="officer-section-title">
              <div>
                <span className="officer-eyebrow">VISUAL ANALYTICS</span>
                <h2>Placement Performance</h2>
                <p>
                  Understand application progress and company-wise statistics.
                </p>
              </div>
            </div>

            <div className="officer-charts-grid">
              {/* APPLICATION STATUS PIE CHART */}

              <div className="officer-chart-card">
                <h3>📊 Application Status Distribution</h3>

                {loadingAnalytics ? (
                  <p>Loading chart...</p>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={applicationChartData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={95}
                        label
                      >
                        {applicationChartData.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>

                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* COMPANY-WISE BAR CHART */}

              <div className="officer-chart-card">
                <h3>🏢 Company-wise Applications</h3>

                {loadingAnalytics ? (
                  <p>Loading chart...</p>
                ) : companyChartData.length === 0 ? (
                  <p>No company application data available.</p>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={companyChartData}>
                      <CartesianGrid strokeDasharray="3 3" />

                      <XAxis dataKey="company" />
                      <YAxis allowDecimals={false} />

                      <Tooltip />
                      <Legend />

                      <Bar
                        dataKey="applications"
                        name="Total Applications"
                        fill="#6366f1"
                      />

                      <Bar
                        dataKey="shortlisted"
                        name="Shortlisted"
                        fill="#10b981"
                      />

                      <Bar dataKey="rejected" name="Rejected" fill="#ef4444" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </section>
          <div className="officer-section-title">
            <div>
              <span className="officer-eyebrow">SHORTCUTS</span>
              <h2>Quick Actions</h2>
            </div>
            <span className="officer-muted">Jump to a workspace</span>
          </div>
          <div className="officer-quick-grid">
            <button
              className="officer-quick-card quick-blue"
              onClick={() => scrollToSection("officer-drives")}
            >
              <span>▣</span>
              <strong>Review Drives</strong>
              <small>Approve or reject requests</small>
            </button>
            <button
              className="officer-quick-card quick-green"
              onClick={() => scrollToSection("officer-applications")}
            >
              <span>♙</span>
              <strong>Manage Applicants</strong>
              <small>Review student applications</small>
            </button>
            <button
              className="officer-quick-card quick-amber"
              onClick={() => scrollToSection("officer-approved")}
            >
              <span>✓</span>
              <strong>Approved Drives</strong>
              <small>View published opportunities</small>
            </button>
            <button
              className="officer-quick-card quick-purple"
              onClick={() => scrollToSection("officer-reports")}
            >
              <span>▤</span>
              <strong>View Reports</strong>
              <small>Application status summary</small>
            </button>
          </div>
        </section>

        <section className="officer-content-section" id="officer-drives">
          <div className="officer-section-title">
            <div>
              <span className="officer-eyebrow">DRIVE APPROVAL</span>
              <h2>Pending Placement Drives</h2>
            </div>
            <span className="officer-count-pill orange-pill">
              {pendingDrives.length} pending
            </span>
          </div>
          {loadingDrives ? (
            <div className="officer-empty-state">
              <p>Loading placement drives...</p>
            </div>
          ) : pendingDrives.length === 0 ? (
            <div className="officer-empty-state">
              <div className="officer-empty-icon">✓</div>
              <h3>All caught up!</h3>
              <p>There are no placement drives waiting for approval.</p>
            </div>
          ) : (
            <div className="officer-drive-grid">
              {pendingDrives.map((drive, index) => (
                <article
                  className="officer-drive-card"
                  key={drive._id || `${drive.companyName}-${index}`}
                >
                  <div className="officer-drive-card-head">
                    <div className="officer-company-avatar">
                      {(drive.companyName || "C").slice(0, 1).toUpperCase()}
                    </div>
                    <span className="officer-status-tag awaiting">
                      Awaiting review
                    </span>
                  </div>
                  <h3>{drive.companyName}</h3>
                  <p className="officer-drive-role">{drive.jobRole}</p>
                  <div className="officer-drive-meta">
                    <span>
                      📍 {drive.workLocation || "Location not specified"}
                    </span>
                    <span>💰 {drive.salary || "Package not specified"}</span>
                    <span>📅 {drive.driveDate || "Date not specified"}</span>
                    <span>🎓 Min CGPA: {drive.minCGPA ?? "N/A"}</span>
                    <span>
                      🏫 Branches:{" "}
                      {Array.isArray(drive.branches)
                        ? drive.branches.join(", ")
                        : drive.branches || "N/A"}
                    </span>
                  </div>
                  <div className="officer-drive-actions">
                    <button
                      className="officer-approve-btn"
                      disabled={updatingDrive === drive._id}
                      onClick={() => approveDrive(drive._id)}
                    >
                      {updatingDrive === drive._id
                        ? "Updating..."
                        : "✓ Approve Drive"}
                    </button>

                    <button
                      className="officer-reject-btn"
                      disabled={updatingDrive === drive._id}
                      onClick={() => rejectDrive(drive._id)}
                    >
                      {updatingDrive === drive._id ? "Updating..." : "✕ Reject"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="officer-content-section" id="officer-approved">
          <div className="officer-section-title">
            <div>
              <span className="officer-eyebrow">PUBLISHED OPPORTUNITIES</span>
              <h2>Approved Placement Drives</h2>
            </div>
            <span className="officer-count-pill green-pill">
              {approvedDrives.length} approved
            </span>
          </div>
          {approvedDrives.length === 0 ? (
            <div className="officer-empty-state compact-empty">
              <div className="officer-empty-icon">▣</div>
              <h3>No approved drives yet</h3>
              <p>Drives you approve will be listed here.</p>
            </div>
          ) : (
            <div className="officer-approved-list">
              {approvedDrives.map((drive, index) => (
                <article
                  className="officer-approved-row"
                  key={drive._id || `${drive.companyName}-${index}`}
                >
                  <div className="officer-company-avatar approved-avatar">
                    {(drive.companyName || "C").slice(0, 1).toUpperCase()}
                  </div>
                  <div className="officer-approved-info">
                    <strong>{drive.companyName}</strong>
                    <span>
                      {drive.jobRole} ·{" "}
                      {drive.driveLocation ||
                        drive.workLocation ||
                        "Location not specified"}
                    </span>
                  </div>
                  <div className="officer-approved-date">
                    <small>DRIVE DATE</small>
                    <strong>{formatDate(drive.driveDate)}</strong>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <span className="officer-status-tag approved-tag">
                      Approved
                    </span>

                    <button
                      type="button"
                      className="officer-delete-btn"
                      disabled={updatingDrive === drive._id}
                      onClick={() => deleteDrive(drive._id)}
                      style={{
                        background: "#fee2e2",
                        color: "#dc2626",
                        border: "1px solid #fecaca",
                        padding: "9px 14px",
                        borderRadius: "8px",
                        cursor:
                          updatingDrive === drive._id
                            ? "not-allowed"
                            : "pointer",
                        fontWeight: "600",
                        opacity: updatingDrive === drive._id ? 0.6 : 1,
                      }}
                    >
                      {updatingDrive === drive._id
                        ? "Deleting..."
                        : "🗑 Delete"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="officer-content-section" id="officer-verifications">
          <div className="officer-section-title">
            <div>
              <span className="officer-eyebrow">FINAL PLACEMENT REVIEW</span>
              <h2>Placement Verification</h2>
              <p>Verify students who have accepted their job offers.</p>
            </div>

            <span className="officer-count-pill green-pill">
              {placementVerifications.length} pending
            </span>
          </div>

          {loadingVerifications ? (
            <div className="officer-empty-state">
              <p>Loading placement verifications...</p>
            </div>
          ) : placementVerifications.length === 0 ? (
            <div className="officer-empty-state">
              <div className="officer-empty-icon">✓</div>
              <h3>No Pending Verifications</h3>
              <p>Accepted offers waiting for verification will appear here.</p>
            </div>
          ) : (
            <div className="officer-applications-list">
              {placementVerifications.map((application) => (
                <article
                  className="officer-application-card"
                  key={application._id}
                >
                  <div className="application-student-info">
                    <h3>{application.student?.name || "Student"}</h3>
                    <p>College ID: {application.student?.collegeId || "N/A"}</p>
                    <p>Branch: {application.student?.branch || "N/A"}</p>
                    <p>Email: {application.student?.email || "N/A"}</p>
                  </div>

                  <div className="application-job-info">
                    <span className="officer-eyebrow">OFFER DETAILS</span>
                    <h4>{application.companyName}</h4>
                    <p>
                      <strong>Role:</strong> {application.jobRole}
                    </p>
                    <p>
                      <strong>Package:</strong> {application.salary || "N/A"}
                    </p>
                    <p>
                      <strong>Work Location:</strong>{" "}
                      {application.workLocation || "N/A"}
                    </p>
                  </div>

                  <div className="officer-app-status-block">
                    <span className="officer-status-tag approved-tag">
                      Offer Accepted
                    </span>
                  </div>

                  <div className="officer-application-actions">
                    <button
                      className="officer-approve-btn"
                      disabled={verifyingPlacement === application._id}
                      onClick={() => verifyPlacement(application._id)}
                    >
                      {verifyingPlacement === application._id
                        ? "Verifying..."
                        : "✓ Verify Placement"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* STUDENT PLACEMENT RECORDS */}
        <section
          className="officer-content-section"
          id="officer-student-records"
        >
          <div className="officer-section-title">
            <div>
              <span className="officer-eyebrow">
                STUDENT PLACEMENT PIPELINE
              </span>
              <h2>Student Placement Records</h2>
              <p>Track students across all placement stages.</p>
            </div>
            <span className="officer-count-pill blue-pill">
              {filteredStudentApplications.length} records
            </span>
          </div>

          <div className="student-status-tabs">
            {studentStatusTabs.map((tab) => (
              <button
                key={tab.label}
                type="button"
                className={`student-status-tab ${
                  activeStudentStatus === tab.label ? "active" : ""
                }`}
                onClick={() => setActiveStudentStatus(tab.label)}
              >
                {tab.label}
                <span>{tab.count}</span>
              </button>
            ))}
          </div>

          {loadingApplications ? (
            <div className="officer-empty-state">
              <p>Loading student records...</p>
            </div>
          ) : filteredStudentApplications.length === 0 ? (
            <div className="officer-empty-state">
              <h3>No {activeStudentStatus} applications</h3>
              <p>
                Records will appear here when applications reach this stage.
              </p>
            </div>
          ) : (
            <div className="officer-applications-list">
              {filteredStudentApplications.map((application) => (
                <article
                  className="officer-application-card"
                  key={application._id}
                >
                  <div className="officer-applicant-block">
                    <div className="officer-applicant-avatar">
                      {(application.student?.name || "S")
                        .slice(0, 1)
                        .toUpperCase()}
                    </div>
                    <div className="application-student-info">
                      <h3>{application.student?.name || "Student"}</h3>
                      <p>
                        College ID: {application.student?.collegeId || "N/A"}
                      </p>
                      <p>Branch: {application.student?.branch || "N/A"}</p>
                      <p>Email: {application.student?.email || "N/A"}</p>
                    </div>
                  </div>

                  <div className="application-job-info">
                    <span className="officer-eyebrow">COMPANY DETAILS</span>
                    <h4>{application.companyName}</h4>
                    <p>
                      <strong>Role:</strong> {application.jobRole}
                    </p>
                    <p>
                      <strong>Package:</strong> {application.salary || "N/A"}
                    </p>
                    <p>
                      <strong>Location:</strong>{" "}
                      {application.workLocation || "N/A"}
                    </p>
                  </div>

                  <div className="officer-app-status-block">
                    <span
                      className={`application-status ${getStatusClass(application.status)}`}
                    >
                      {application.status}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="officer-content-section" id="officer-applications">
          <div className="officer-section-title">
            <div>
              <span className="officer-eyebrow">STUDENT PIPELINE</span>
              <h2>Student Applications</h2>
              <p>
                Review applications, update decisions, and schedule technical or
                coding rounds.
              </p>
            </div>
            <span className="officer-count-pill blue-pill">
              {applications.length} applications
            </span>
          </div>

          {loadingApplications ? (
            <div className="officer-empty-state">
              <p>Loading student applications...</p>
            </div>
          ) : applications.length === 0 ? (
            <div className="officer-empty-state">
              <div className="officer-empty-icon">♙</div>
              <h3>No applications yet</h3>
              <p>
                Student applications will appear here after students apply for
                approved drives.
              </p>
            </div>
          ) : (
            <div className="officer-applications-list">
              {applications.map((application) => (
                <article
                  className="officer-application-card"
                  key={application._id}
                >
                  <div className="officer-applicant-block">
                    <div className="officer-applicant-avatar">
                      {(application.student?.name || "S")
                        .slice(0, 1)
                        .toUpperCase()}
                    </div>
                    <div className="application-student-info">
                      <h3>{application.student?.name || "Student"}</h3>
                      <p>
                        College ID:{" "}
                        {application.student?.collegeId ||
                          application.student?.rollNumber ||
                          "N/A"}
                      </p>
                      <p>
                        {application.student?.branch || "Branch not specified"}{" "}
                        · CGPA {application.student?.cgpa ?? "N/A"}
                      </p>
                      <p>
                        {application.student?.email || "Email not available"}
                      </p>
                    </div>
                  </div>
                  <div className="application-job-info">
                    <span className="officer-eyebrow">APPLIED FOR</span>
                    <h4>{application.companyName}</h4>
                    <p>
                      <strong>Role:</strong> {application.jobRole}
                    </p>
                    <p>
                      <strong>Skill match:</strong>{" "}
                      {application.skillMatchPercentage ?? 0}%
                    </p>
                    <p>
                      <strong>Drive date:</strong>{" "}
                      {application.driveDate || "TBD"}
                    </p>
                  </div>
                  <div className="officer-app-status-block">
                    <span
                      className={`application-status ${getStatusClass(application.status)}`}
                    >
                      {application.status === "Applied" && "● "}
                      {application.status === "Shortlisted" && "● "}
                      {application.status === "Rejected" && "● "}
                      {application.status}
                    </span>
                    {application.technicalRound?.scheduled && (
                      <small className="round-mini-label">
                        Round scheduled
                      </small>
                    )}
                  </div>
                  <div className="officer-application-actions">
                    {application.status === "Applied" && (
                      <>
                        <button
                          className="officer-approve-btn"
                          disabled={updatingApplication === application._id}
                          onClick={() =>
                            updateApplicationStatus(
                              application._id,
                              "Shortlisted",
                            )
                          }
                        >
                          {updatingApplication === application._id
                            ? "Updating..."
                            : "✓ Shortlist"}
                        </button>
                        <button
                          className="officer-reject-btn"
                          disabled={updatingApplication === application._id}
                          onClick={() =>
                            updateApplicationStatus(application._id, "Rejected")
                          }
                        >
                          ✕ Reject
                        </button>
                      </>
                    )}
                    {application.status === "Shortlisted" && (
                      <>
                        <button
                          className="officer-schedule-btn"
                          disabled={updatingApplication === application._id}
                          onClick={() => openScheduleForm(application)}
                        >
                          ＋ Schedule Round
                        </button>
                        <button
                          className="officer-reject-btn"
                          disabled={updatingApplication === application._id}
                          onClick={() =>
                            updateApplicationStatus(application._id, "Rejected")
                          }
                        >
                          ✕ Reject
                        </button>
                      </>
                    )}
                    {application.status === "Rejected" && (
                      <span className="application-action-info">
                        Application rejected
                      </span>
                    )}
                  </div>
                  {application.technicalRound?.scheduled && (
                    <div className="scheduled-round-summary">
                      <h4>📅 Technical/Coding Round Scheduled</h4>
                      <p>
                        <strong>Type:</strong>{" "}
                        {application.technicalRound.roundType}
                      </p>
                      <p>
                        <strong>Date:</strong> {application.technicalRound.date}
                      </p>
                      <p>
                        <strong>Time:</strong> {application.technicalRound.time}
                      </p>
                      <p>
                        <strong>Mode:</strong> {application.technicalRound.mode}
                      </p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <section
          className="officer-content-section officer-report-section"
          id="officer-reports"
        >
          <div className="officer-section-title">
            <div>
              <span className="officer-eyebrow">AT A GLANCE</span>
              <h2>Application Status Overview</h2>
              <button
                type="button"
                className="export-report-btn"
                onClick={exportApplicationsCSV}
                disabled={applications.length === 0}
              >
                📥 Download CSV Report
              </button>
            </div>
            <span className="officer-muted">Based on loaded applications</span>
          </div>
          <div className="officer-report-grid">
            <div className="officer-report-item">
              <span className="report-dot dot-blue" />
              <div>
                <strong>{appliedCount}</strong>
                <small>Applied</small>
              </div>
            </div>
            <div className="officer-report-item">
              <span className="report-dot dot-green" />
              <div>
                <strong>{shortlistedCount}</strong>
                <small>Shortlisted</small>
              </div>
            </div>
            <div className="officer-report-item">
              <span className="report-dot dot-red" />
              <div>
                <strong>{rejectedCount}</strong>
                <small>Rejected</small>
              </div>
            </div>
          </div>
        </section>

        <footer className="officer-footer">
          CareerSync <span>·</span> RGUKT RK Valley Placement Cell
        </footer>
      </main>

      {schedulingApplication && (
        <div className="modal-overlay">
          <div className="schedule-modal">
            <div className="modal-header">
              <div>
                <span className="officer-eyebrow">STUDENT ASSESSMENT</span>
                <h2>Schedule Technical/Coding Round</h2>
                <p>
                  {schedulingApplication.companyName} -{" "}
                  {schedulingApplication.jobRole}
                </p>
              </div>
              <button className="modal-close" onClick={closeScheduleForm}>
                ✕
              </button>
            </div>
            <form onSubmit={scheduleTechnicalRound} className="schedule-form">
              <div className="form-group">
                <label>Round Type</label>
                <select
                  name="roundType"
                  value={roundForm.roundType}
                  onChange={handleRoundChange}
                >
                  <option value="Coding Round">Coding Round</option>
                  <option value="Technical Round">Technical Round</option>
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Date</label>
                  <input
                    type="date"
                    name="date"
                    value={roundForm.date}
                    onChange={handleRoundChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Time</label>
                  <input
                    type="time"
                    name="time"
                    value={roundForm.time}
                    onChange={handleRoundChange}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Mode</label>
                <select
                  name="mode"
                  value={roundForm.mode}
                  onChange={handleRoundChange}
                >
                  <option value="Online">Online</option>
                  <option value="Offline">Offline</option>
                </select>
              </div>
              {roundForm.mode === "Online" && (
                <div className="form-group">
                  <label>Test / Meeting Link</label>
                  <input
                    type="url"
                    name="meetingLink"
                    value={roundForm.meetingLink}
                    onChange={handleRoundChange}
                    placeholder="https://example.com/test"
                    required
                  />
                  <small>
                    Enter the link provided by the placement cell or external
                    coding platform.
                  </small>
                </div>
              )}
              {roundForm.mode === "Offline" && (
                <div className="form-group">
                  <label>Location</label>
                  <input
                    type="text"
                    name="location"
                    value={roundForm.location}
                    onChange={handleRoundChange}
                    placeholder="Example: Placement Cell, Block A"
                    required
                  />
                </div>
              )}
              <div className="form-group">
                <label>Instructions</label>
                <textarea
                  name="instructions"
                  value={roundForm.instructions}
                  onChange={handleRoundChange}
                  placeholder="Enter instructions for students..."
                  rows="4"
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={closeScheduleForm}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="officer-schedule-btn"
                  disabled={updatingApplication === schedulingApplication._id}
                >
                  {updatingApplication === schedulingApplication._id
                    ? "Scheduling..."
                    : "📅 Schedule Round"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default OfficerDashboard;
