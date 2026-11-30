import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

export const sendEmail = async ({ to, subject, html, replyTo }) => {
  return transporter.sendMail({
    from: `"Learnova" <${process.env.EMAIL_USER}>`,
    to, subject, html, replyTo,
  });
};

export const sendVerificationEmail = async (user, token) => {
  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${token}`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;border:1px solid #e5e7eb;border-radius:8px">
      <h2 style="color:#111827">Account created successfully 🎉</h2>
      <p>Hi <b>${user.name}</b>,</p>
      <p>Your Learnova account has been created as a <b>${user.role}</b>.
         Please verify your email address to activate your account.</p>
      <p style="text-align:center;margin:28px 0">
        <a href="${verifyUrl}" style="background:#111827;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none">Verify Email</a>
      </p>
      <p style="font-size:13px;color:#6b7280">This link expires in 24 hours. If the button does not work, copy this link:<br/>${verifyUrl}</p>
    </div>`;
  return sendEmail({
    to: user.email,
    subject: "Learnova - Account created successfully, please verify your email",
    html,
  });
};


// Email sent when user clicks "Forgot password"
export const sendResetPasswordEmail = async (user, token) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;border:1px solid #e5e7eb;border-radius:8px">
      <h2 style="color:#111827">Reset your password</h2>
      <p>Hi <b>${user.name}</b>,</p>
      <p>We received a request to reset the password for your Learnova account.
         Click the button below to choose a new password.</p>
      <p style="text-align:center;margin:28px 0">
        <a href="${resetUrl}" style="background:#111827;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none">Reset Password</a>
      </p>
      <p style="font-size:13px;color:#6b7280">This link expires in 15 minutes. If the button does not work, copy this link:<br/>${resetUrl}</p>
      <p style="font-size:13px;color:#6b7280">If you did not request a password reset, you can safely ignore this email.</p>
    </div>`;
  return sendEmail({ to: user.email, subject: "Learnova - Reset your password", html });
};
// Security notice after a logged-in user changes their password
export const sendPasswordChangedEmail = async (user) => {
  const forgotUrl = `${process.env.CLIENT_URL}/forgot-password`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;border:1px solid #e5e7eb;border-radius:8px">
      <h2 style="color:#111827">Your password was changed</h2>
      <p>Hi <b>${user.name}</b>,</p>
      <p>The password for your Learnova account was changed just now.</p>
      <p>If you made this change, no action is needed.</p>
      <p style="font-size:13px;color:#b91c1c">If you did NOT change your password, reset it immediately:<br/>
        <a href="${forgotUrl}">${forgotUrl}</a></p>
    </div>`;
  return sendEmail({ to: user.email, subject: "Learnova - Your password was changed", html });
};
