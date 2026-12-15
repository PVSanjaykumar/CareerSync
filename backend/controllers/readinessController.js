const User = require("../models/User");

// GET STUDENT PLACEMENT READINESS SCORE
const getReadinessScore = async (req, res) => {
  try {
    const student = await User.findById(req.user.id).select("-password");

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // 1. CGPA: Maximum 25 points
    const cgpa = Number(student.cgpa) || 0;
    const cgpaScore = Math.min((cgpa / 10) * 25, 25);

    // 2. Skills: Maximum 20 points
    const skills = student.skills || [];
    const skillScore = Math.min(skills.length * 4, 20);

    // 3. Projects: Maximum 20 points
    const projects = student.projects || [];
    const projectScore = Math.min(projects.length * 5, 20);

    // 4. Internships: Maximum 10 points
    const internships = student.internships || [];
    const internshipScore = Math.min(internships.length * 5, 10);

    // 5. Certifications: Maximum 10 points
    const certifications = student.certifications || [];
    const certificationScore = Math.min(certifications.length * 5, 10);

    // 6. Resume: Maximum 10 points
    const resumeScore = student.resume ? 10 : 0;

    // 7. GitHub and LinkedIn: Maximum 5 points
    const githubScore = student.github?.trim() ? 2.5 : 0;
    const linkedinScore = student.linkedin?.trim() ? 2.5 : 0;

    // Calculate total score
    const totalScore = Math.round(
      cgpaScore +
      skillScore +
      projectScore +
      internshipScore +
      certificationScore +
      resumeScore +
      githubScore +
      linkedinScore
    );

    // Determine readiness level
    let readinessLevel = "";

    if (totalScore >= 80) readinessLevel = "Excellent";
    else if (totalScore >= 60) readinessLevel = "Good";
    else if (totalScore >= 40) readinessLevel = "Average";
    else readinessLevel = "Needs Improvement";

    // Generate personalized recommendations
    const recommendations = [];

    if (cgpa < 7) {
      recommendations.push("Focus on improving your academic performance and CGPA.");
    }

    if (skills.length < 5) {
      recommendations.push("Add at least 5 relevant technical skills to your profile.");
    }

    if (projects.length < 4) {
      recommendations.push("Add more practical projects to showcase your technical abilities.");
    }

    if (internships.length === 0) {
      recommendations.push("Gain practical experience by applying for internships.");
    }

    if (certifications.length === 0) {
      recommendations.push("Complete relevant certifications to strengthen your profile.");
    }

    if (!student.resume) {
      recommendations.push("Upload your latest resume to your Resume Library.");
    }

    if (!student.github?.trim()) {
      recommendations.push("Add your GitHub profile link to showcase your coding projects.");
    }

    if (!student.linkedin?.trim()) {
      recommendations.push("Add your LinkedIn profile link to improve your professional presence.");
    }

    if (recommendations.length === 0) {
      recommendations.push("Great job! Keep improving your skills and preparing for interviews.");
    }

    res.status(200).json({
      totalScore,
      readinessLevel,
      breakdown: {
        cgpa: { score: Math.round(cgpaScore), maximum: 25 },
        skills: { score: skillScore, maximum: 20 },
        projects: { score: projectScore, maximum: 20 },
        internships: { score: internshipScore, maximum: 10 },
        certifications: { score: certificationScore, maximum: 10 },
        resume: { score: resumeScore, maximum: 10 },
        github: { score: githubScore, maximum: 2.5 },
        linkedin: { score: linkedinScore, maximum: 2.5 },
      },
      recommendations,
    });
  } catch (error) {
    console.error("Readiness score error:", error);
    res.status(500).json({
      message: "Unable to calculate placement readiness score",
    });
  }
};

module.exports = { getReadinessScore };