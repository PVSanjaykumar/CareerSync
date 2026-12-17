import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

import "./App.css";

import Home from "./pages/Home";
import Login from "./pages/Login";
import StudentDashboard from "./pages/StudentDashboard";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import OfficerDashboard from "./pages/OfficerDashboard";
import StudentProfile from "./pages/StudentProfile";
import CreateDrive from "./pages/CreateDrive";
import MyApplications from "./pages/MyApplications";
import StudentHome from "./pages/StudentHome";
import StudentRegister from "./pages/StudentRegister";
import StudentLogin from "./pages/StudentLogin";
import ResumeLibrary from "./pages/ResumeLibrary";
import Notifications from "./pages/Notifications";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

const demoStudentStats = [
  // Keep your existing demoStudentStats array here.
];

const demoDriveEligibility = {
  // Keep your existing demoDriveEligibility object here.
};

function AppContent() {
  const navigate = useNavigate();

  const [pendingDrives, setPendingDrives] = useState([]);
  const [approvedDrives, setApprovedDrives] = useState([]);
  const [submittedDrives, setSubmittedDrives] = useState([]);
  const [selectedDriveId, setSelectedDriveId] = useState("");

  const [placementOfficer] = useState({
    name: "",
    email: "",
    mobile: "",
  });

  const recruiterDrives = [
    { _id: "software-engineer", jobRole: "Software Engineer" },
    { _id: "full-stack-developer", jobRole: "Full Stack Developer" },
    { _id: "data-analyst", jobRole: "Data Analyst" },
    ...submittedDrives.map((drive, index) => ({
      ...drive,
      _id: `submitted-${index}`,
    })),
  ];

  const displayedStudentStats = demoStudentStats.map((branch) => ({
    ...branch,
    eligibleStudents: selectedDriveId
      ? (demoDriveEligibility[selectedDriveId]?.[branch.branch] ??
        branch.eligibleStudents)
      : null,
  }));

  const handleSubmitDrive = (drive) => {
    setPendingDrives((prev) => [...prev, drive]);
    setSubmittedDrives((prev) => [...prev, drive]);
  };

  return (
    <Routes>
      <Route path="/" element={<Home onLogin={() => navigate("/login")} />} />

      <Route
        path="/login"
        element={
          <Login
            onLogin={(role) => {
              if (role === "StudentHome") {
                navigate("/student-home");
              } else if (role === "Student") {
                navigate("/student");
              } else if (role === "Recruiter") {
                navigate("/recruiter");
              } else {
                navigate("/officer");
              }
            }}
            onBack={() => navigate("/")}
          />
        }
      />

      <Route
        path="/student-home"
        element={
          <StudentHome
            onLogin={() => navigate("/student-login")}
            onRegister={() => navigate("/student-register")}
            onAlumni={() => navigate("/alumni")}
            onDriveCalendar={() => navigate("/drive-calendar")}
          />
        }
      />

      <Route
        path="/student-register"
        element={
          <StudentRegister onBackToLogin={() => navigate("/student-login")} />
        }
      />

      <Route
        path="/student-login"
        element={
          <StudentLogin
            onLoginSuccess={() => navigate("/student")}
            onRegister={() => navigate("/student-register")}
            onBack={() => navigate("/student-home")}
            onForgotPassword={() => navigate("/forgot-password")}
          />
        }
      />

      <Route
        path="/student"
        element={
          <StudentDashboard
            onLogout={() => navigate("/")}
            onProfile={() => navigate("/student-profile")}
            onApplications={() => navigate("/my-applications")}
            onResumes={() => navigate("/my-resumes")}
            approvedDrives={approvedDrives}
          />
        }
      />

      <Route
        path="/notifications"
        element={<Notifications onBack={() => navigate("/student")} />}
      />

      <Route
        path="/student-profile"
        element={<StudentProfile onBack={() => navigate("/student")} />}
      />

      <Route
        path="/my-applications"
        element={<MyApplications onBack={() => navigate("/student")} />}
      />

      <Route
        path="/my-resumes"
        element={<ResumeLibrary onBack={() => navigate("/student")} />}
      />

      <Route
        path="/recruiter"
        element={
          <RecruiterDashboard
            onLogout={() => navigate("/")}
            onCreateDrive={() => navigate("/create-drive")}
            studentStats={displayedStudentStats}
            drives={recruiterDrives}
            selectedDriveId={selectedDriveId}
            onSelectDrive={setSelectedDriveId}
            placementOfficer={placementOfficer}
          />
        }
      />

      <Route
        path="/create-drive"
        element={
          <CreateDrive
            onBack={() => navigate("/recruiter")}
            onSubmitDrive={handleSubmitDrive}
          />
        }
      />

      <Route path="/forgot-password" element={<ForgotPassword />} />

      <Route path="/reset-password/:token" element={<ResetPassword />} />

      <Route
        path="/officer"
        element={
          <OfficerDashboard
            onLogout={() => navigate("/")}
            pendingDrives={pendingDrives}
            setPendingDrives={setPendingDrives}
            approvedDrives={approvedDrives}
            setApprovedDrives={setApprovedDrives}
          />
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
