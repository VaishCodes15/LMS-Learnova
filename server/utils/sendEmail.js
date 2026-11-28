import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

export const sendEmail = async ({ to, subject, html }) => {
  return transporter.sendMail({
    from: `"Learnova" <${process.env.EMAIL_USER}>`,
    to, subject, html,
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