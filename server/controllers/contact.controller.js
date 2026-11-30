import crypto from "crypto";
import { ContactMessage } from "../models/contactMessage.model.js";
import { sendEmail } from "../utils/sendEmail.js";

const TOPICS = {
  general: "General question",
  course: "Course content",
  payment: "Payment & enrollment",
  technical: "Technical issue",
  instructor: "Become an instructor",
  feedback: "Feedback & suggestions",
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// user text goes inside HTML emails, so escape it
const escapeHtml = (text = "") =>
  String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// short readable ticket id, e.g. LRN-7F3A9C
const createTicketId = () =>
  `LRN-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

export const submitContactMessage = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const subject = String(req.body.subject || "").trim();
    const message = String(req.body.message || "").trim();
    const topic = TOPICS[req.body.topic] ? req.body.topic : "general";

    // ---------- validation ----------
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: "All fields are required." });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ success: false, message: "Please enter a valid email address." });
    }
    if (name.length > 100 || subject.length > 150) {
      return res.status(400).json({ success: false, message: "Name or subject is too long." });
    }
    if (message.length < 10 || message.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Message must be between 10 and 2000 characters.",
      });
    }

    // ---------- simple spam protection: max 3 messages per email per hour ----------
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentCount = await ContactMessage.countDocuments({
      email,
      createdAt: { $gte: oneHourAgo },
    });
    if (recentCount >= 3) {
      return res.status(429).json({
        success: false,
        message: "You have sent several messages recently. Please wait an hour before sending another.",
      });
    }

    // ---------- save ticket ----------
    let ticketId = createTicketId();
    while (await ContactMessage.exists({ ticketId })) ticketId = createTicketId();

    await ContactMessage.create({ ticketId, name, email, topic, subject, message });

    const safe = {
      name: escapeHtml(name),
      email: escapeHtml(email),
      subject: escapeHtml(subject),
      message: escapeHtml(message).replace(/\n/g, "<br/>"),
      topic: TOPICS[topic],
    };

    // ---------- 1) email to Learnova support team ----------
    const supportInbox = process.env.CONTACT_RECEIVER_EMAIL || process.env.EMAIL_USER;
    try {
      await sendEmail({
        to: supportInbox,
        replyTo: email, // support can just press "Reply" to answer the user
        subject: `[${ticketId}] ${TOPICS[topic]}: ${subject}`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;border:1px solid #e5e7eb;border-radius:8px">
            <h2 style="color:#111827;margin-top:0">New contact message</h2>
            <table style="font-size:14px;border-collapse:collapse">
              <tr><td style="padding:4px 12px 4px 0;color:#6b7280">Ticket</td><td><b>${ticketId}</b></td></tr>
              <tr><td style="padding:4px 12px 4px 0;color:#6b7280">Name</td><td>${safe.name}</td></tr>
              <tr><td style="padding:4px 12px 4px 0;color:#6b7280">Email</td><td>${safe.email}</td></tr>
              <tr><td style="padding:4px 12px 4px 0;color:#6b7280">Topic</td><td>${safe.topic}</td></tr>
              <tr><td style="padding:4px 12px 4px 0;color:#6b7280">Subject</td><td>${safe.subject}</td></tr>
            </table>
            <div style="margin-top:16px;padding:16px;background:#f9fafb;border-radius:6px;font-size:14px;line-height:1.6">${safe.message}</div>
            <p style="font-size:12px;color:#6b7280">Reply to this email to answer ${safe.name} directly.</p>
          </div>`,
      });
    } catch (mailError) {
      // message is already saved in DB, so do not fail the request
      console.log("Contact: support email failed:", mailError.message);
    }

    // ---------- 2) confirmation email to the user ----------
    try {
      await sendEmail({
        to: email,
        subject: `We received your message [${ticketId}] - Learnova`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;border:1px solid #e5e7eb;border-radius:8px">
            <h2 style="color:#111827;margin-top:0">Thanks for contacting us!</h2>
            <p>Hi <b>${safe.name}</b>,</p>
            <p>We have received your message and our team will reply within <b>24–48 hours</b>.</p>
            <p style="padding:12px;background:#f3f4f6;border-radius:6px">
              Your ticket ID: <b>${ticketId}</b><br/>
              Topic: ${safe.topic}<br/>
              Subject: ${safe.subject}
            </p>
            <p style="font-size:13px;color:#6b7280">Please mention your ticket ID if you write to us again about this issue.</p>
            <p>— Team Learnova</p>
          </div>`,
      });
    } catch (mailError) {
      console.log("Contact: confirmation email failed:", mailError.message);
    }

    return res.status(201).json({
      success: true,
      ticketId,
      message: "Thanks! Your message has been sent. We will get back to you soon.",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to send message. Please try again." });
  }
};
