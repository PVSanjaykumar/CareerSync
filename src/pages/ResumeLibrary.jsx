import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api/resumes";

function ResumeLibrary({ onBack }) {
  const [resumes, setResumes] = useState([]);
  const [title, setTitle] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const fetchResumes = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch resumes");
      }

      setResumes(data.resumes || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!file) {
      setError("Please select a PDF resume.");
      return;
    }

    if (file.type !== "application/pdf") {
      setError("Only PDF files are allowed.");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("targetRole", targetRole);
    formData.append("resume", file);

    try {
      setUploading(true);

      const response = await fetch(API_URL, {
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

      setMessage("Resume uploaded successfully!");
      setTitle("");
      setTargetRole("");
      setFile(null);

      const fileInput = document.getElementById("resume-file");
      if (fileInput) fileInput.value = "";

      await fetchResumes();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleView = async (resume) => {
    setError("");

    // Open a blank tab immediately to avoid popup blocking.
    const previewWindow = window.open("", "_blank");

    if (!previewWindow) {
      setError("Please allow pop-ups to preview your resume.");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${resume._id}/download`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Unable to preview this resume.");
      }

      const blob = await response.blob();
      const pdfUrl = window.URL.createObjectURL(blob);

      previewWindow.location.href = pdfUrl;

      // Release the temporary PDF URL after the preview has loaded.
      setTimeout(() => {
        window.URL.revokeObjectURL(pdfUrl);
      }, 60000);
    } catch (err) {
      previewWindow.close();
      setError(err.message);
    }
  };

  const handleDownload = async (resume) => {
    setError("");

    try {
      const response = await fetch(`${API_URL}/${resume._id}/download`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Unable to download this resume.");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = resume.originalName || "resume.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSetDefault = async (id) => {
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/${id}/default`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to set default resume");
      }

      setMessage("Default resume updated.");
      await fetchResumes();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (resume) => {
    const confirmed = window.confirm(
      `Delete "${resume.title}" resume? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/${resume._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete resume");
      }

      setMessage("Resume deleted successfully.");
      await fetchResumes();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <button onClick={onBack} style={styles.backButton}>
          ← Back to Dashboard
        </button>

        <div style={styles.header}>
          <div>
            <h1 style={styles.heading}>My Resume Library</h1>
            <p style={styles.subtitle}>
              Maintain different resumes for different job roles.
            </p>
          </div>
          <div style={styles.count}>
            {resumes.length} Resume{resumes.length !== 1 ? "s" : ""}
          </div>
        </div>

        {message && <div style={styles.success}>{message}</div>}
        {error && <div style={styles.error}>{error}</div>}

        <section style={styles.card}>
          <h2 style={styles.sectionHeading}>Upload a New Resume</h2>

          <form onSubmit={handleUpload}>
            <div style={styles.field}>
              <label style={styles.label}>Resume Title</label>
              <input
                style={styles.input}
                type="text"
                placeholder="Example: Java Backend Resume"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Target Job Role</label>
              <input
                style={styles.input}
                type="text"
                placeholder="Example: Java Backend Developer"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                required
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Resume PDF (maximum 5 MB)</label>
              <input
                id="resume-file"
                style={styles.fileInput}
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => setFile(e.target.files[0] || null)}
                required
              />
            </div>

            <button
              type="submit"
              style={styles.primaryButton}
              disabled={uploading}
            >
              {uploading ? "Uploading..." : "+ Upload Resume"}
            </button>
          </form>
        </section>

        <section style={styles.listSection}>
          <h2 style={styles.sectionHeading}>Your Saved Resumes</h2>

          {loading ? (
            <p>Loading resumes...</p>
          ) : resumes.length === 0 ? (
            <div style={styles.empty}>
              <h3>No resumes uploaded yet</h3>
              <p>
                Upload your first resume to start building your resume library.
              </p>
            </div>
          ) : (
            <div style={styles.grid}>
              {resumes.map((resume) => (
                <div key={resume._id} style={styles.resumeCard}>
                  <div style={styles.resumeTop}>
                    <div style={styles.pdfIcon}>PDF</div>
                    {resume.isDefault && (
                      <span style={styles.defaultBadge}>Default Resume</span>
                    )}
                  </div>

                  <h3 style={styles.resumeTitle}>{resume.title}</h3>
                  <p style={styles.role}>Target: {resume.targetRole}</p>
                  <p style={styles.fileName}>{resume.originalName}</p>
                  <p style={styles.date}>
                    Added: {new Date(resume.createdAt).toLocaleDateString()}
                  </p>

                  <div style={styles.actions}>
                    <button
                      style={styles.viewButton}
                      onClick={() => handleView(resume)}
                    >
                      👁 View
                    </button>

                    <button
                      style={styles.secondaryButton}
                      onClick={() => handleDownload(resume)}
                    >
                      ⬇ Download
                    </button>

                    {!resume.isDefault && (
                      <button
                        style={styles.defaultButton}
                        onClick={() => handleSetDefault(resume._id)}
                      >
                        Set Default
                      </button>
                    )}

                    <button
                      style={styles.deleteButton}
                      onClick={() => handleDelete(resume)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f4f6fb",
    padding: "32px 20px",
    color: "#1e293b",
  },
  container: {
    maxWidth: "1100px",
    margin: "0 auto",
  },
  backButton: {
    border: "none",
    background: "transparent",
    color: "#2563eb",
    cursor: "pointer",
    fontSize: "15px",
    marginBottom: "22px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "16px",
    flexWrap: "wrap",
    marginBottom: "24px",
  },
  heading: {
    margin: 0,
    fontSize: "28px",
  },
  subtitle: {
    color: "#64748b",
    marginTop: "8px",
  },
  count: {
    background: "#e0e7ff",
    color: "#3730a3",
    borderRadius: "20px",
    padding: "9px 16px",
    fontWeight: "600",
  },
  card: {
    background: "#fff",
    padding: "24px",
    borderRadius: "12px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
    marginBottom: "32px",
  },
  sectionHeading: {
    fontSize: "20px",
    marginTop: 0,
    marginBottom: "20px",
  },
  field: {
    marginBottom: "18px",
  },
  label: {
    display: "block",
    fontWeight: "600",
    marginBottom: "8px",
  },
  input: {
    width: "100%",
    maxWidth: "600px",
    boxSizing: "border-box",
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "7px",
    fontSize: "14px",
  },
  fileInput: {
    display: "block",
    marginTop: "8px",
  },
  primaryButton: {
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "7px",
    padding: "12px 20px",
    cursor: "pointer",
    fontWeight: "600",
  },
  listSection: {
    marginTop: "28px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
    gap: "18px",
  },
  resumeCard: {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "20px",
  },
  resumeTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "8px",
  },
  pdfIcon: {
    background: "#fee2e2",
    color: "#b91c1c",
    borderRadius: "7px",
    padding: "9px 12px",
    fontWeight: "700",
    fontSize: "12px",
  },
  defaultBadge: {
    background: "#dcfce7",
    color: "#166534",
    borderRadius: "20px",
    padding: "6px 9px",
    fontSize: "11px",
    fontWeight: "600",
  },
  resumeTitle: {
    marginBottom: "8px",
    fontSize: "18px",
  },
  role: {
    color: "#475569",
    margin: "6px 0",
  },
  fileName: {
    color: "#64748b",
    fontSize: "13px",
    overflowWrap: "anywhere",
  },
  date: {
    color: "#94a3b8",
    fontSize: "12px",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    marginTop: "18px",
  },
  secondaryButton: {
    background: "#eff6ff",
    color: "#1d4ed8",
    border: "none",
    borderRadius: "6px",
    padding: "9px 12px",
    cursor: "pointer",
  },

  viewButton: {
    background: "#e0f2fe",
    color: "#0369a1",
    border: "none",
    borderRadius: "6px",
    padding: "9px 12px",
    cursor: "pointer",
    fontWeight: "600",
  },
  defaultButton: {
    background: "#f1f5f9",
    color: "#334155",
    border: "none",
    borderRadius: "6px",
    padding: "9px 12px",
    cursor: "pointer",
  },
  deleteButton: {
    background: "#fee2e2",
    color: "#b91c1c",
    border: "none",
    borderRadius: "6px",
    padding: "9px 12px",
    cursor: "pointer",
  },
  empty: {
    background: "#fff",
    padding: "35px",
    borderRadius: "12px",
    textAlign: "center",
    color: "#64748b",
  },
  success: {
    background: "#dcfce7",
    color: "#166534",
    padding: "12px",
    borderRadius: "7px",
    marginBottom: "16px",
  },
  error: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "12px",
    borderRadius: "7px",
    marginBottom: "16px",
  },
};

export default ResumeLibrary;
