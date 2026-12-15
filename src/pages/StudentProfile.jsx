import { useEffect, useState } from "react";
import "./StudentProfile.css";
function StudentProfile({ onBack }) {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    collegeId: "",
    branch: "",
    year: "",
    cgpa: "",
    backlogs: 0,
    skills: [],
    projects: [],
    internships: [],
    certifications: [],
    github: "",
    linkedin: "",
  });

  const [skillsText, setSkillsText] = useState("");
  const [projectsText, setProjectsText] = useState("");
  const [internshipsText, setInternshipsText] = useState("");
  const [certificationsText, setCertificationsText] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resume, setResume] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeUploading, setResumeUploading] = useState(false);

  const [resumeOption, setResumeOption] = useState("");
  const [libraryResumes, setLibraryResumes] = useState([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);

  const [resumeTitle, setResumeTitle] = useState("");
  const [resumeTargetRole, setResumeTargetRole] = useState("");

  const [selectedResume, setSelectedResume] = useState(null);
  const [certificates, setCertificates] = useState([]);
  const [certificateTitle, setCertificateTitle] = useState("");
  const [certificateIssuer, setCertificateIssuer] = useState("");
  const [certificateDate, setCertificateDate] = useState("");
  const [credentialId, setCredentialId] = useState("");
  const [credentialUrl, setCredentialUrl] = useState("");
  const [certificateFile, setCertificateFile] = useState(null);
  const [uploadingCertificate, setUploadingCertificate] = useState(false);

  const fetchCertificates = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:5000/api/certificates", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setCertificates(data);
      }
    } catch (error) {
      console.error("Error fetching certificates:", error);
    }
  };

  const handleCertificateUpload = async (e) => {
    e.preventDefault();

    if (!certificateFile) {
      alert("Please select a certificate file.");
      return;
    }

    try {
      setUploadingCertificate(true);

      const token = localStorage.getItem("token");
      const formData = new FormData();

      formData.append("title", certificateTitle);
      formData.append("issuer", certificateIssuer);

      if (certificateDate) {
        formData.append("issueDate", certificateDate);
      }

      formData.append("credentialId", credentialId);
      formData.append("credentialUrl", credentialUrl);
      formData.append("certificate", certificateFile);

      const response = await fetch("http://localhost:5000/api/certificates", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Certificate upload failed.");
      }

      alert("Certificate uploaded successfully!");

      setCertificateTitle("");
      setCertificateIssuer("");
      setCertificateDate("");
      setCredentialId("");
      setCredentialUrl("");
      setCertificateFile(null);

      await fetchCertificates();
    } catch (error) {
      console.error("Certificate upload error:", error);
      alert(error.message);
    } finally {
      setUploadingCertificate(false);
    }
  };

  // View certificate
  const handleViewCertificate = async (id) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/certificates/${id}/view`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (!response.ok) {
        throw new Error("Unable to view certificate.");
      }

      const blob = await response.blob();
      const fileUrl = URL.createObjectURL(blob);

      window.open(fileUrl, "_blank");

      setTimeout(() => URL.revokeObjectURL(fileUrl), 60000);
    } catch (error) {
      alert(error.message);
    }
  };

  // Download certificate
  const handleDownloadCertificate = async (id, fileName) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/certificates/${id}/download`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (!response.ok) {
        throw new Error("Unable to download certificate.");
      }

      const blob = await response.blob();
      const fileUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(fileUrl);
    } catch (error) {
      alert(error.message);
    }
  };

  // Delete certificate
  const handleDeleteCertificate = async (id) => {
    if (!window.confirm("Are you sure you want to delete this certificate?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/certificates/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete certificate.");
      }

      alert("Certificate deleted successfully!");
      await fetchCertificates();
    } catch (error) {
      alert(error.message);
    }
  };

  useEffect(() => {
    fetchCertificates();
  }, []);

  // Load profile from MongoDB
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/api/student/profile",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (!response.ok) {
          alert(data.message);
          return;
        }

        const student = data.student;

        setProfile({
          name: student.name || "",
          email: student.email || "",
          collegeId: student.collegeId || "",
          branch: student.branch || "",
          year: student.year || "",
          cgpa: student.cgpa || "",
          backlogs: student.backlogs ?? 0,
          skills: student.skills || [],
          projects: student.projects || [],
          internships: student.internships || [],
          certifications: student.certifications || [],
          github: student.github || "",
          linkedin: student.linkedin || "",
          resume: student.resume || "",
        });
        setResume(student.resume || "");
        setSkillsText((student.skills || []).join(", "));
        setProjectsText((student.projects || []).join(", "));
        setInternshipsText((student.internships || []).join(", "));
        setCertificationsText((student.certifications || []).join(", "));
      } catch (error) {
        console.error("Profile fetch error:", error);
        alert("Unable to connect to server");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const fetchResumeLibrary = async () => {
    try {
      setLoadingLibrary(true);

      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:5000/api/resumes", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load resume library");
      }

      const fetchedResumes = data.resumes || [];

      setLibraryResumes(fetchedResumes);

      const defaultResume = fetchedResumes.find((item) => item.isDefault);

      setSelectedResume(defaultResume || null);
      setResume(defaultResume?.filePath || "");
    } catch (error) {
      alert(error.message);
    } finally {
      setLoadingLibrary(false);
    }
  };

  useEffect(() => {
    fetchResumeLibrary();
  }, []);

  const handleResumeUpload = async () => {
    if (!resumeFile) {
      alert("Please select a PDF resume.");
      return;
    }

    if (!resumeTitle.trim() || !resumeTargetRole.trim()) {
      alert("Please enter the resume title and target job role.");
      return;
    }

    if (resumeFile.type !== "application/pdf") {
      alert("Only PDF files are allowed.");
      return;
    }

    try {
      setResumeUploading(true);

      const token = localStorage.getItem("token");
      const formData = new FormData();

      formData.append("resume", resumeFile);
      formData.append("title", resumeTitle);
      formData.append("targetRole", resumeTargetRole);

      const response = await fetch("http://localhost:5000/api/resumes", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Resume upload failed");
      }

      // Make the newly uploaded resume the default resume.
      if (data.resume?._id) {
        const defaultResponse = await fetch(
          `http://localhost:5000/api/resumes/${data.resume._id}/default`,
          {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const defaultData = await defaultResponse.json();

        if (!defaultResponse.ok) {
          throw new Error(
            defaultData.message ||
              "Resume uploaded, but setting it as default failed.",
          );
        }
      }

      setResumeFile(null);
      setResumeTitle("");
      setResumeTargetRole("");
      setResumeOption("");

      await fetchResumeLibrary();

      alert("Resume uploaded and selected as your default resume!");
    } catch (error) {
      alert(error.message);
    } finally {
      setResumeUploading(false);
    }
  };

  const handleSelectLibraryResume = async (resumeId) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/resumes/${resumeId}/default`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to select resume");
      }

      await fetchResumeLibrary();

      setResumeOption("");

      alert("Resume selected as your default resume!");
    } catch (error) {
      alert(error.message);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const token = localStorage.getItem("token");

      const updatedProfile = {
        ...profile,

        cgpa: Number(profile.cgpa),
        backlogs: Number(profile.backlogs),

        skills: skillsText
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),

        projects: projectsText
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),

        internships: internshipsText
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),

        certifications: certificationsText
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      };

      const response = await fetch(
        "http://localhost:5000/api/student/profile",
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify(updatedProfile),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        return;
      }

      const updatedStudent = {
        ...data.student,
        cgpa: Number(data.student.cgpa),
      };

      setProfile(updatedStudent);

      localStorage.setItem("student", JSON.stringify(updatedStudent));

      setSkillsText((data.student.skills || []).join(", "));

      setProjectsText((data.student.projects || []).join(", "));

      setInternshipsText((data.student.internships || []).join(", "));

      setCertificationsText((data.student.certifications || []).join(", "));

      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Profile update error:", error);
      alert("Unable to connect to server");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-form">
          <h2>Loading Profile...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-form">
        <h1>Student Profile</h1>

        <p>
          Complete your profile to improve placement eligibility and career
          tracking.
        </p>

        <form onSubmit={handleSave}>
          {/* Personal Information */}

          <h2>Personal Information</h2>

          <div className="form-row">
            <div>
              <label>Name</label>

              <input
                type="text"
                name="name"
                value={profile.name}
                onChange={handleChange}
              />
            </div>

            <div>
              <label>Email</label>

              <input type="email" value={profile.email} disabled />
            </div>
          </div>

          {/* Academic Information */}

          <h2>Academic Information</h2>

          <div className="form-row">
            <div>
              <label>College ID</label>

              <input
                type="text"
                name="collegeId"
                value={profile.collegeId}
                onChange={handleChange}
                disabled
              />
            </div>

            <div>
              <label>Branch</label>

              <select
                name="branch"
                value={profile.branch}
                onChange={handleChange}
              >
                <option value="">Select Branch</option>
                <option value="CSE">Computer Science & Engineering</option>
                <option value="IT">Information Technology</option>
                <option value="ECE">Electronics & Communication</option>
                <option value="EEE">Electrical & Electronics</option>
                <option value="ME">Mechanical</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div>
              <label>Year</label>

              <select name="year" value={profile.year} onChange={handleChange}>
                <option value="">Select Year</option>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>
            </div>

            <div>
              <label>CGPA</label>

              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                name="cgpa"
                value={profile.cgpa}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div>
              <label>Backlogs</label>

              <input
                type="number"
                min="0"
                name="backlogs"
                value={profile.backlogs}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Skills */}

          <h2>Skills</h2>

          <label>Skills</label>

          <input
            type="text"
            placeholder="Java, React, Node.js, MongoDB"
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
          />

          {/* Projects */}

          <h2>Projects</h2>

          <label>Projects</label>

          <input
            type="text"
            placeholder="CareerSync, Campus Lost & Found"
            value={projectsText}
            onChange={(e) => setProjectsText(e.target.value)}
          />

          {/* Internships */}

          <h2>Internships</h2>

          <label>Internships</label>

          <input
            type="text"
            placeholder="MERN Stack Internship"
            value={internshipsText}
            onChange={(e) => setInternshipsText(e.target.value)}
          />

          {/* Certifications */}

          <h2>Certifications</h2>

          <label>Certifications</label>

          <input
            type="text"
            placeholder="Cisco Networking Academy, NPTEL"
            value={certificationsText}
            onChange={(e) => setCertificationsText(e.target.value)}
          />

          {/* Certificate Management */}
          <div className="profile-section">
            <h2>🏆 Certificate Management</h2>

            <div>
              <div className="form-group">
                <label>Certificate Title </label>
                <input
                  type="text"
                  value={certificateTitle}
                  onChange={(e) => setCertificateTitle(e.target.value)}
                  placeholder="e.g. Java Programming Certification"
                  
                />
              </div>

              <div className="form-group">
                <label>Issuing Organization </label>
                <input
                  type="text"
                  value={certificateIssuer}
                  onChange={(e) => setCertificateIssuer(e.target.value)}
                  placeholder="e.g. Cisco, NPTEL, Coursera"
                  
                />
              </div>

              <div className="form-group">
                <label>Issue Date</label>
                <input
                  type="date"
                  value={certificateDate}
                  onChange={(e) => setCertificateDate(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Credential ID</label>
                <input
                  type="text"
                  value={credentialId}
                  onChange={(e) => setCredentialId(e.target.value)}
                  placeholder="Optional"
                />
              </div>

              <div className="form-group">
                <label>Credential URL</label>
                <input
                  type="url"
                  value={credentialUrl}
                  onChange={(e) => setCredentialUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>

              <div className="form-group">
                <label>Upload Certificate (PDF, JPG, PNG) *</label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) =>
                    setCertificateFile(e.target.files[0] || null)
                  }
                  
                />
                <small>Maximum file size: 5 MB</small>
              </div>

              <button
                type="button"
                onClick={handleCertificateUpload}
                disabled={uploadingCertificate}
              >
                {uploadingCertificate ? "Uploading..." : "Upload Certificate"}
              </button>
            </div>
          </div>

          {/* Uploaded Certificates */}
          <div className="uploaded-certificates">
            <h3>📂 My Uploaded Certificates</h3>

            {certificates.length === 0 ? (
              <p>No certificates uploaded yet.</p>
            ) : (
              <div className="certificate-list">
                {certificates.map((certificate) => (
                  <div className="certificate-card" key={certificate._id}>
                    <div className="certificate-info">
                      <h4>🏆 {certificate.title}</h4>

                      <p>
                        <strong>Issuer:</strong> {certificate.issuer}
                      </p>

                      {certificate.issueDate && (
                        <p>
                          <strong>Issue Date:</strong>{" "}
                          {new Date(certificate.issueDate).toLocaleDateString()}
                        </p>
                      )}

                      {certificate.credentialId && (
                        <p>
                          <strong>Credential ID:</strong>{" "}
                          {certificate.credentialId}
                        </p>
                      )}

                      {certificate.credentialUrl && (
                        <p>
                          <strong>Credential URL:</strong>{" "}
                          <a
                            href={certificate.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Verify Certificate
                          </a>
                        </p>
                      )}

                      <p>
                        <strong>File:</strong> {certificate.originalName}
                      </p>
                    </div>

                    <div className="certificate-actions">
                      <button
                        type="button"
                        onClick={() => handleViewCertificate(certificate._id)}
                      >
                        👁️ View
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleDownloadCertificate(
                            certificate._id,
                            certificate.originalName,
                          )
                        }
                      >
                        ⬇️ Download
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteCertificate(certificate._id)}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Links */}

          {/* Resume Management */}

          <h2>Resume Management</h2>

          <div className="resume-section">
            <p>Manage different resumes for different job roles.</p>

            {selectedResume ? (
              <div
                style={{
                  background: "#eff6ff",
                  border: "1px solid #bfdbfe",
                  borderRadius: "8px",
                  padding: "15px",
                  marginBottom: "18px",
                }}
              >
                <p style={{ margin: "0 0 10px", color: "#1d4ed8" }}>
                  <strong>✓ Currently Selected Resume</strong>
                </p>

                <p>
                  <strong>Resume Title:</strong> {selectedResume.title}
                </p>

                <p>
                  <strong>Target Job Role:</strong> {selectedResume.targetRole}
                </p>

                <p>
                  <strong>File Name:</strong> {selectedResume.originalName}
                </p>
              </div>
            ) : (
              <p>
                No default resume selected. Choose one from your Resume Library.
              </p>
            )}
            <div
              style={{
                display: "flex",
                gap: "12px",
                flexWrap: "wrap",
                marginBottom: "20px",
              }}
            >
              <button type="button" onClick={() => setResumeOption("file")}>
                📁 Upload from File Manager
              </button>

              <button
                type="button"
                onClick={() => {
                  setResumeOption("library");
                  fetchResumeLibrary();
                }}
              >
                📄 Choose from Resume Library
              </button>
            </div>

            {resumeOption === "file" && (
              <div
                style={{
                  padding: "18px",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  marginBottom: "18px",
                }}
              >
                <h3>Upload a New Resume</h3>

                <label>Resume Title</label>
                <input
                  type="text"
                  placeholder="Example: Java Backend Resume"
                  value={resumeTitle}
                  onChange={(e) => setResumeTitle(e.target.value)}
                />

                <label>Target Job Role</label>
                <input
                  type="text"
                  placeholder="Example: Java Backend Developer"
                  value={resumeTargetRole}
                  onChange={(e) => setResumeTargetRole(e.target.value)}
                />

                <label>Select PDF Resume</label>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={(e) => setResumeFile(e.target.files[0] || null)}
                />

                <button
                  type="button"
                  onClick={handleResumeUpload}
                  disabled={resumeUploading}
                >
                  {resumeUploading
                    ? "Uploading..."
                    : "Upload and Select Resume"}
                </button>
              </div>
            )}

            {resumeOption === "library" && (
              <div
                style={{
                  padding: "18px",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  marginBottom: "18px",
                }}
              >
                <h3>Choose from Your Resume Library</h3>

                {loadingLibrary ? (
                  <p>Loading resumes...</p>
                ) : libraryResumes.length === 0 ? (
                  <p>
                    No resumes found. Upload a resume to your library first.
                  </p>
                ) : (
                  libraryResumes.map((item) => (
                    <div
                      key={item._id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "10px",
                        padding: "12px",
                        borderBottom: "1px solid #eee",
                      }}
                    >
                      <div>
                        <strong>{item.title}</strong>
                        <p style={{ margin: "5px 0" }}>
                          Target: {item.targetRole}
                        </p>
                        {item.isDefault && (
                          <span style={{ color: "green" }}>
                            Current Default
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectLibraryResume(item._id)}
                        disabled={item.isDefault}
                      >
                        {item.isDefault ? "Selected" : "Use This Resume"}
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <h2>Professional Links</h2>

          <label>GitHub</label>

          <input
            type="url"
            name="github"
            placeholder="https://github.com/username"
            value={profile.github}
            onChange={handleChange}
          />

          <label>LinkedIn</label>

          <input
            type="url"
            name="linkedin"
            placeholder="https://linkedin.com/in/username"
            value={profile.linkedin}
            onChange={handleChange}
          />

          <button type="submit" className="save-btn" disabled={saving}>
            {saving ? "Saving..." : "Save Profile"}
          </button>

          <button type="button" className="back-btn" onClick={onBack}>
            Back to Dashboard
          </button>
        </form>
      </div>
    </div>
  );
}

export default StudentProfile;
