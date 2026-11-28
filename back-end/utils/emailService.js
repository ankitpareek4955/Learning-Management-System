require("dotenv").config();

// Uses Brevo HTTP Transactional Email API (port 443 HTTPS, avoids SMTP port 587 blocks on Render free tier).
// In your .env / Render Environment set:
//   BREVO_API_KEY=your Brevo API v3 key (xkeysib-...)
//   EMAIL_FROM=an email address verified as a sender in Brevo (Senders, Domains & Dedicated IPs)
const sendEmail = async ({ to, subject, html }) => {
    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.EMAIL_FROM;

    if (!apiKey || !senderEmail) {
        console.error(
            "BREVO_API_KEY / EMAIL_FROM not set in .env — cannot send email. See utils/emailService.js for setup."
        );
        throw new Error("Email service is not configured.");
    }

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
            "api-key": apiKey,
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body: JSON.stringify({
            sender: { name: "PareekHub", email: senderEmail },
            to: [{ email: to }],
            subject,
            htmlContent: html,
        }),
    });

    if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Brevo API error (${response.status}): ${errText}`);
    }
};

const sendPasswordResetEmail = async (toEmail, resetUrl) => {
    await sendEmail({
        to: toEmail,
        subject: "Reset your PareekHub password",
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
                <h2 style="color:#1d4ed8;">Reset your password</h2>
                <p>We received a request to reset your PareekHub account password. Click the button below to choose a new one. This link expires in 1 hour.</p>
                <p style="text-align:center; margin: 24px 0;">
                    <a href="${resetUrl}" style="background:#2563eb;color:#ffffff;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;">
                        Reset Password
                    </a>
                </p>
                <p>If you didn't request this, you can safely ignore this email — your password will stay the same.</p>
                <p style="color:#6b7280;font-size:12px;">If the button doesn't work, copy and paste this link: <br/>${resetUrl}</p>
            </div>
        `,
    });
};

const sendOtpEmail = async (toEmail, otp, purpose = "verification") => {
    const label = purpose === "login" ? "sign in to" : "verify your email on";
    await sendEmail({
        to: toEmail,
        subject: `Your PareekHub OTP Code: ${otp}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
                <h2 style="color:#1d4ed8;">PareekHub Verification Code</h2>
                <p>Use the following 6-digit OTP to ${label} PareekHub. It expires in 10 minutes.</p>
                <div style="text-align:center; margin: 24px 0;">
                    <span style="font-size:28px;font-weight:bold;letter-spacing:6px;background:#eff6ff;color:#1d4ed8;padding:12px 24px;border-radius:8px;border:1px solid #bfdbfe;display:inline-block;">
                        ${otp}
                    </span>
                </div>
                <p style="color:#6b7280;font-size:12px;">If you did not request this OTP, you can safely ignore this email.</p>
            </div>
        `,
    });
};

module.exports = { sendEmail, sendPasswordResetEmail, sendOtpEmail };
