import { useState, useEffect } from "react";

function CreateDrive({ onBack }) {
  const [submittedDrive, setSubmittedDrive] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState("");
  const [recruiterName, setRecruiterName] = useState("");
  const [hrEmail, setHrEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch("http://localhost:5000/api/companies", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load companies.");
        }

        setCompanies(data.companies || []);
      } catch (error) {
        console.error("Fetch companies error:", error);
        setError(error.message);
      } finally {
        setLoadingCompanies(false);
      }
    };

    fetchCompanies();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const company = companies.find((item) => item._id === selectedCompany);

    if (!company) {
      setError("Please select a registered company.");
      return;
    }
    setLoading(true);
    setError("");

    const drive = {
      company: selectedCompany,
      companyName: company.companyName,
      recruiterName: recruiterName.trim(),
      hrEmail: hrEmail.trim(),
      website: website.trim(),

      jobRole: form.jobRole.value.trim(),
      workLocation: form.workLocation.value,
      jobDescription: form.jobDescription.value.trim(),
      salary: form.salary.value.trim(),
      employmentType: form.employmentType.value,

      minCGPA: Number(form.minCGPA.value),
      maxBacklogs: Number(form.maxBacklogs.value),

      branches: form.branches.value
        .split(",")
        .map((branch) => branch.trim())
        .filter(Boolean),

      skills: form.skills.value
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),

      driveDate: form.driveDate.value,
      driveLocation: form.driveLocation.value,
      instructions: form.instructions.value.trim(),
    };

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in as a recruiter.");
      }

      const response = await fetch("http://localhost:5000/api/drives", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(drive),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to submit placement drive");
      }

      setSubmittedDrive(data.drive);
    } catch (err) {
      console.error("Drive submission error:", err);
      setError(err.message || "Unable to connect to the server");
    } finally {
      setLoading(false);
    }
  };

  // Submission success page
  if (submittedDrive) {
    return (
      <div className="submission-page">
        <div className="submission-card">
          <div className="success-icon">✓</div>

          <h1>Drive Submitted!</h1>

          <p className="submission-message">
            Your placement drive has been successfully sent to the Placement
            Officer for review.
          </p>

          <div className="submission-details">
            <div>
              <span>Company</span>
              <strong>{submittedDrive.companyName}</strong>
            </div>

            <div>
              <span>Job Role</span>
              <strong>{submittedDrive.jobRole}</strong>
            </div>

            <div>
              <span>Package</span>
              <strong>{submittedDrive.salary}</strong>
            </div>

            <div>
              <span>Drive Date</span>
              <strong>
                {new Date(submittedDrive.driveDate).toLocaleDateString()}
              </strong>
            </div>

            <div>
              <span>Status</span>
              <strong className="pending-text">
                🟡 {submittedDrive.status}
              </strong>
            </div>
          </div>

          <button onClick={onBack}>Back to Recruiter Dashboard</button>
        </div>
      </div>
    );
  }

  return (
    <div className="create-drive-page">
      <header className="create-drive-header">
        <h2>CareerSync</h2>

        <button onClick={onBack}>Back to Dashboard</button>
      </header>

      <main className="create-drive-main">
        <h1>Create Placement Drive</h1>

        <p>
          Submit a new placement opportunity for Placement Officer approval.
        </p>

        <form className="create-drive-form" onSubmit={handleSubmit}>
          {/* Company Information */}

          <h2>Company Information</h2>

          <div className="form-row">
            <select
              value={selectedCompany}
              onChange={(e) => {
                const companyId = e.target.value;
                setSelectedCompany(companyId);

                const selected = companies.find(
                  (company) => company._id === companyId,
                );

                setRecruiterName(selected?.contactPerson || "");
                setHrEmail(selected?.email || "");
                setWebsite(selected?.website || "");
              }}
              required
              disabled={loadingCompanies}
            >
              <option value="">
                {loadingCompanies
                  ? "Loading companies..."
                  : "Select Registered Company"}
              </option>

              {companies.map((company) => (
                <option key={company._id} value={company._id}>
                  {company.companyName}
                </option>
              ))}
            </select>

            <input
              name="recruiterName"
              type="text"
              placeholder="Recruiter / HR Name"
              value={recruiterName}
              onChange={(e) => setRecruiterName(e.target.value)}
            />
          </div>

          <div className="form-row">
            <input
              name="hrEmail"
              type="email"
              placeholder="HR Email"
              value={hrEmail}
              onChange={(e) => setHrEmail(e.target.value)}
            />

            <input
              name="website"
              type="text"
              placeholder="Company Website (https://...)"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          {/* Job Information */}

          <h2>Job Information</h2>

          <div className="form-row">
            <input name="jobRole" type="text" placeholder="Job Role" required />

            <select name="workLocation" required>
              <option value="">Select Work Location</option>
              <option value="Bangalore">Bangalore</option>
              <option value="Hyderabad">Hyderabad</option>
              <option value="Pune">Pune</option>
              <option value="Chennai">Chennai</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <textarea
            name="jobDescription"
            className="full-input"
            placeholder="Job Description"
            rows="5"
            
          />

          <div className="form-row">
            <input
              name="salary"
              type="text"
              placeholder="Salary / Package (e.g. 6.5 LPA)"
              required
            />

            <select name="employmentType" required>
              <option value="">Employment Type</option>
              <option value="Full Time">Full Time</option>
              <option value="Internship">Internship</option>
              <option value="Internship + Full Time">
                Internship + Full Time
              </option>
            </select>
          </div>

          {/* Eligibility Criteria */}

          <h2>Eligibility Criteria</h2>

          <div className="form-row">
            <input
              name="minCGPA"
              type="number"
              step="0.1"
              min="0"
              max="10"
              placeholder="Minimum CGPA"
              required
            />

            <input
              name="maxBacklogs"
              type="number"
              min="0"
              step="1"
              placeholder="Maximum Backlogs"
              required
            />
          </div>

          <input
            name="branches"
            className="full-input"
            type="text"
            placeholder="Eligible Branches (e.g. CSE, ECE, EEE)"
            required
          />

          <input
            name="skills"
            className="full-input"
            type="text"
            placeholder="Required Skills (e.g. Java, SQL, React)"
          />

          {/* Drive Details */}

          <h2>Drive Details</h2>

          <div className="form-row">
            <input
              name="driveDate"
              type="date"
              min={new Date().toISOString().split("T")[0]}
              required
            />

            <select name="driveLocation" required>
              <option value="">Select Drive Location</option>
              <option value="College Campus">College Campus</option>
              <option value="Bangalore">Bangalore</option>
              <option value="Hyderabad">Hyderabad</option>
              <option value="Pune">Pune</option>
              <option value="Chennai">Chennai</option>
              <option value="Online">Online</option>
            </select>
          </div>

          <textarea
            name="instructions"
            className="full-input"
            placeholder="Additional Requirements / Instructions"
            rows="4"
          />

          {error && <p style={{ color: "red", marginTop: "12px" }}>{error}</p>}

          <button className="save-btn" type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit for Approval"}
          </button>
        </form>
      </main>
    </div>
  );
}

export default CreateDrive;
