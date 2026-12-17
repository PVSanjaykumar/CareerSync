const { BrevoClient } = require("@getbrevo/brevo");

const sendTechnicalRoundEmail = async ({
  studentName,
  studentEmail,
  companyName,
  jobRole,
  roundType,
  date,
  time,
  mode,
  meetingLink,
  location,
  instructions,
  isReschedule,
}) => {
  try {
    if (
      !process.env.BREVO_API_KEY ||
      !process.env.BREVO_SENDER_EMAIL ||
      !process.env.BREVO_SENDER_NAME
    ) {
      throw new Error("Brevo environment variables are missing.");
    }

    const brevo = new BrevoClient({
      apiKey: process.env.BREVO_API_KEY,
    });

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <body style="font-family:Arial,sans-serif;background:#f5f7fb;padding:30px;">
        <div style="max-width:600px;margin:auto;background:white;padding:30px;border-radius:12px;">
          <h2 style="color:#2563eb;">CareerSync</h2>

          <p>Hello <strong>${studentName}</strong>,</p>

          <p>
  ${
    isReschedule
      ? "Your technical/coding round has been rescheduled. Please follow the updated details below."
      : "Your technical/coding round has been scheduled. Please find the details below."
  }
</p>

          <div style="background:#eff6ff;padding:20px;border-radius:10px;">
            <p><strong>Company:</strong> ${companyName}</p>
            <p><strong>Role:</strong> ${jobRole}</p>
            <p><strong>Round:</strong> ${roundType}</p>
            <p><strong>Date:</strong> ${date}</p>
            <p><strong>Time:</strong> ${time}</p>
            <p><strong>Mode:</strong> ${mode}</p>

            ${
              mode === "Online" && meetingLink
                ? `<p><strong>Test / Meeting Link:</strong>
                     <a href="${meetingLink}">Open Link</a>
                   </p>`
                : ""
            }

            ${
              mode === "Offline" && location
                ? `<p><strong>Location:</strong> ${location}</p>`
                : ""
            }
          </div>

          ${
            instructions
              ? `<div style="margin-top:20px;padding:15px;background:#f9fafb;">
                   <strong>Instructions</strong>
                   <p>${instructions}</p>
                 </div>`
              : ""
          }

          <p style="margin-top:25px;">
            Please be available before the scheduled time.
          </p>

          <p>
            Regards,<br/>
            <strong>CareerSync Placement Cell</strong>
          </p>
        </div>
      </body>
      </html>
    `;

    const result = await brevo.transactionalEmails.sendTransacEmail({
      subject: isReschedule
        ? `CareerSync - ${roundType} Rescheduled`
        : `CareerSync - ${roundType} Scheduled`,
      htmlContent,
      textContent: `
Hello ${studentName},

${
  isReschedule
    ? `Your ${roundType} has been rescheduled. Please check the updated details below.`
    : `Your ${roundType} has been scheduled. Please check the details below.`
}

Company: ${companyName}
Role: ${jobRole}
Date: ${date}
Time: ${time}
Mode: ${mode}
${meetingLink ? `Meeting/Test Link: ${meetingLink}` : ""}
${location ? `Location: ${location}` : ""}
${instructions ? `Instructions: ${instructions}` : ""}

Regards,
CareerSync Placement Cell
`,
      sender: {
        name: process.env.BREVO_SENDER_NAME,
        email: process.env.BREVO_SENDER_EMAIL,
      },
      to: [
        {
          email: studentEmail,
          name: studentName,
        },
      ],
    });

    console.log(
      `Brevo accepted email for ${studentEmail}. Message ID:`,
      result.messageId,
    );

    return true;
  } catch (error) {
    console.error("Brevo email error:", error.message || error);

    if (error.response) {
      console.error("Brevo response:", error.response);
    }

    return false;
  }
};

// Escape dynamic values before inserting them into HTML
const escapeHtml = (value = "") => {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
};

// Send application status notification
const sendApplicationStatusEmail = async ({
  studentName,
  studentEmail,
  companyName,
  jobRole,
  status,
}) => {
  try {
    if (!["Shortlisted", "Rejected", "Selected"].includes(status)) {
      throw new Error("Invalid application status for email.");
    }

    if (
      !process.env.BREVO_API_KEY ||
      !process.env.BREVO_SENDER_EMAIL ||
      !process.env.BREVO_SENDER_NAME
    ) {
      throw new Error("Brevo environment variables are missing.");
    }

    const brevo = new BrevoClient({
      apiKey: process.env.BREVO_API_KEY,
    });

    const isShortlisted = status === "Shortlisted";
    const isSelected = status === "Selected";

    const safeName = escapeHtml(studentName);
    const safeCompany = escapeHtml(companyName);
    const safeRole = escapeHtml(jobRole);

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <body style="font-family:Arial,sans-serif;background:#f5f7fb;padding:30px;">
        <div style="max-width:600px;margin:auto;background:white;padding:30px;border-radius:12px;">

          <h2 style="color:#2563eb;">CareerSync</h2>

          <p>Hello <strong>${safeName}</strong>,</p>

          <h3 style="color:${
            isSelected ? "#2563eb" : isShortlisted ? "#16a34a" : "#dc2626"
          };">
  ${
    isSelected
      ? "Congratulations! You have been selected! 🎉"
      : isShortlisted
        ? "Congratulations! You have been shortlisted."
        : "Application Status Update"
  }
</h3>

<p>
  ${
    isSelected
      ? "Congratulations! The recruiter has selected you for this position. Please check your CareerSync dashboard for further updates."
      : isShortlisted
        ? "Your application has been shortlisted. The placement team will share further round details with you."
        : "We regret to inform you that your application has not been shortlisted for this opportunity."
  }
</p>

          <p>
            ${
              isShortlisted
                ? "Your application has been shortlisted. The placement team will share further round details with you."
                : "We regret to inform you that your application has not been shortlisted for this opportunity."
            }
          </p>

          <div style="background:#eff6ff;padding:20px;border-radius:10px;">
            <p><strong>Company:</strong> ${safeCompany}</p>
            <p><strong>Job Role:</strong> ${safeRole}</p>
            <p><strong>Application Status:</strong> ${status}</p>
          </div>

          <p style="margin-top:25px;">
            ${
              isShortlisted
                ? "Please keep checking your CareerSync dashboard for further updates."
                : "Don't be discouraged. Keep improving your skills and applying for upcoming opportunities."
            }
          </p>

          <p>
            Regards,<br/>
            <strong>CareerSync Placement Cell</strong>
          </p>

        </div>
      </body>
      </html>
    `;

    const result = await brevo.transactionalEmails.sendTransacEmail({
      subject: isSelected
        ? `CareerSync - Congratulations! You have been selected for ${companyName}`
        : isShortlisted
          ? `CareerSync - You have been shortlisted for ${companyName}`
          : `CareerSync - Application Update for ${companyName}`,

      htmlContent,

      textContent: `
Hello ${studentName},

${
  isShortlisted
    ? "Congratulations! Your application has been shortlisted."
    : "We regret to inform you that your application has not been shortlisted."
}

Company: ${companyName}
Job Role: ${jobRole}
Application Status: ${status}

Regards,
CareerSync Placement Cell
`,

      sender: {
        name: process.env.BREVO_SENDER_NAME,
        email: process.env.BREVO_SENDER_EMAIL,
      },

      to: [
        {
          email: studentEmail,
          name: studentName,
        },
      ],
    });

    console.log(
      `Application status email accepted for ${studentEmail}. Message ID:`,
      result.messageId,
    );

    return true;
  } catch (error) {
    console.error("Application status email error:", error.message || error);

    if (error.response) {
      console.error("Brevo response:", error.response);
    }

    return false;
  }
};

const sendNewDriveEmail = async ({
  studentName,
  studentEmail,
  companyName,
  jobRole,
  salary,
  driveDate,
  workLocation,
}) => {
  try {
    if (
      !process.env.BREVO_API_KEY ||
      !process.env.BREVO_SENDER_EMAIL ||
      !process.env.BREVO_SENDER_NAME
    ) {
      throw new Error("Brevo environment variables are missing.");
    }

    const brevo = new BrevoClient({
      apiKey: process.env.BREVO_API_KEY,
    });

    const safeName = escapeHtml(studentName);
    const safeCompany = escapeHtml(companyName);
    const safeRole = escapeHtml(jobRole);
    const safeSalary = escapeHtml(salary || "Not specified");
    const safeDate = escapeHtml(driveDate || "Check dashboard");
    const safeLocation = escapeHtml(workLocation || "Check dashboard");

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <body style="font-family:Arial,sans-serif;background:#f5f7fb;padding:30px;">
        <div style="max-width:600px;margin:auto;background:white;padding:30px;border-radius:12px;">
          <h2 style="color:#2563eb;">CareerSync</h2>

          <p>Hello <strong>${safeName}</strong>,</p>

          <h3 style="color:#16a34a;">
            A New Placement Opportunity Is Available!
          </h3>

          <p>
            A new placement drive has been approved by your placement cell.
            Check the details below and apply through CareerSync.
          </p>

          <div style="background:#eff6ff;padding:20px;border-radius:10px;">
            <p><strong>Company:</strong> ${safeCompany}</p>
            <p><strong>Job Role:</strong> ${safeRole}</p>
            <p><strong>Salary:</strong> ${safeSalary}</p>
            <p><strong>Drive Date:</strong> ${safeDate}</p>
            <p><strong>Work Location:</strong> ${safeLocation}</p>
          </div>

          <p style="margin-top:25px;">
            Log in to your CareerSync dashboard to view the complete
            eligibility criteria and apply for this opportunity.
          </p>

          <p>
            Regards,<br/>
            <strong>CareerSync Placement Cell</strong>
          </p>
        </div>
      </body>
      </html>
    `;

    const result = await brevo.transactionalEmails.sendTransacEmail({
      subject: `CareerSync - New Placement Drive: ${companyName}`,
      htmlContent,
      textContent: `
Hello ${studentName},

A new placement drive has been approved!

Company: ${companyName}
Job Role: ${jobRole}
Salary: ${salary || "Not specified"}
Drive Date: ${driveDate || "Check dashboard"}
Work Location: ${workLocation || "Check dashboard"}

Log in to CareerSync to view the complete details and apply.

Regards,
CareerSync Placement Cell
`,
      sender: {
        name: process.env.BREVO_SENDER_NAME,
        email: process.env.BREVO_SENDER_EMAIL,
      },
      to: [
        {
          email: studentEmail,
          name: studentName,
        },
      ],
    });

    console.log(
      `New drive email accepted for ${studentEmail}. Message ID:`,
      result.messageId,
    );

    return true;
  } catch (error) {
    console.error("New drive email error:", error.message || error);

    if (error.response) {
      console.error("Brevo response:", error.response);
    }

    return false;
  }
};

const sendPasswordResetEmail = async ({
  studentName,
  studentEmail,
  resetUrl,
}) => {
  try {
    if (
      !process.env.BREVO_API_KEY ||
      !process.env.BREVO_SENDER_EMAIL ||
      !process.env.BREVO_SENDER_NAME
    ) {
      throw new Error("Brevo environment variables are missing.");
    }

    const brevo = new BrevoClient({
      apiKey: process.env.BREVO_API_KEY,
    });

    const safeName = escapeHtml(studentName);
    const safeUrl = escapeHtml(resetUrl);

    const result = await brevo.transactionalEmails.sendTransacEmail({
      subject: "CareerSync - Reset Your Password",

      htmlContent: `
        <!DOCTYPE html>
        <html>
        <body style="font-family:Arial;background:#f5f7fb;padding:30px;">
          <div style="max-width:600px;margin:auto;background:white;
                      padding:30px;border-radius:12px;">

            <h2 style="color:#2563eb;">CareerSync</h2>

            <p>Hello <strong>${safeName}</strong>,</p>

            <p>
              We received a request to reset your CareerSync student account password.
            </p>

            <p style="margin:30px 0;">
              <a href="${safeUrl}"
                 style="background:#2563eb;color:white;padding:12px 22px;
                        text-decoration:none;border-radius:7px;">
                Reset Password
              </a>
            </p>

            <p>This link expires in 15 minutes and can only be used once.</p>

            <p>If you did not request this, please ignore this email.</p>

            <p>
              Regards,<br/>
              <strong>CareerSync Team</strong>
            </p>

          </div>
        </body>
        </html>
      `,

      textContent: `
Hello ${studentName},

Reset your CareerSync password using this link:

${resetUrl}

This link expires in 15 minutes and can only be used once.

If you did not request this, ignore this email.

Regards,
CareerSync Team
      `,

      sender: {
        name: process.env.BREVO_SENDER_NAME,
        email: process.env.BREVO_SENDER_EMAIL,
      },

      to: [
        {
          email: studentEmail,
          name: studentName,
        },
      ],
    });

    console.log(
      `Password reset email accepted for ${studentEmail}. Message ID:`,
      result.messageId,
    );

    return true;
  } catch (error) {
    console.error("Password reset email error:", error.message || error);

    if (error.response) {
      console.error("Brevo response:", error.response);
    }

    return false;
  }
};

module.exports = {
  sendTechnicalRoundEmail,
  sendApplicationStatusEmail,
  sendNewDriveEmail,
  sendPasswordResetEmail,
};
