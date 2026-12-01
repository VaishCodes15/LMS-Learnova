import mongoose from "mongoose";
import { User } from "../models/user.model.js";
import { Course } from "../models/course.model.js";
import { CoursePurchase } from "../models/coursePurchase.model.js";
import { ContactMessage } from "../models/contactMessage.model.js";
import { AdminLog } from "../models/adminLog.model.js";
import { BLOCK_REASONS } from "../utils/adminRules.js";
import { getPublishProblem } from "../utils/courseAccess.js";
import { escapeHtml, sendEmail, sendNoticeEmail } from "../utils/sendEmail.js";

/* =====================================================================
   ADMIN CONTROLLER
   Every route here is protected by isAuthenticated + isAdmin (see admin.route.js).
   Every action that changes something is saved in AdminLog (accountability).
   ===================================================================== */

const CLIENT_URL = () => process.env.CLIENT_URL || "http://localhost:5173";
const MIN_NOTE = 10; // a reason must be written for every reject / block

const badRequest = (res, message) => res.status(400).json({ success: false, message });
const notFound = (res, message = "Not found") => res.status(404).json({ success: false, message });
const cleanNote = (value) => String(value || "").trim().slice(0, 500);
const page = (req, size = 20) => {
  const p = Math.max(1, parseInt(req.query.page, 10) || 1);
  return { page: p, limit: size, skip: (p - 1) * size };
};

const log = (req, action, targetType, target, label, note) =>
  AdminLog.create({ admin: req.id, action, targetType, targetId: target, targetLabel: label, note }).catch(
    (err) => console.log("Admin log failed:", err.message)
  );

// emails never block the admin action; if mail fails the action is still saved
const notify = (payload) => sendNoticeEmail(payload).catch((err) => console.log("Notice email failed:", err.message));

/* ---------------------------------------------------------------------
   1. OVERVIEW (dashboard numbers + what needs attention + recent actions)
   --------------------------------------------------------------------- */
export const getOverview = async (req, res) => {
  try {
    const instructorQuery = { role: "instructor" };
    const [
      students,
      approvedInstructors,
      pendingInstructors,
      blockedUsers,
      liveCourses,
      pendingCourses,
      totalCourses,
      revenueAgg,
      openMessages,
      recentActivity,
    ] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ ...instructorQuery, $or: [{ instructorStatus: "approved" }, { instructorStatus: { $exists: false } }] }),
      User.countDocuments({ ...instructorQuery, instructorStatus: "pending" }),
      User.countDocuments({ isBlocked: true }),
      Course.countDocuments({ isPublished: true }),
      Course.countDocuments({ reviewStatus: "pending" }),
      Course.countDocuments({}),
      CoursePurchase.aggregate([
        { $match: { status: "completed" } },
        { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } },
      ]),
      ContactMessage.countDocuments({ status: "new" }),
      AdminLog.find().sort({ createdAt: -1 }).limit(10).populate({ path: "admin", select: "name" }),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        students,
        approvedInstructors,
        pendingInstructors,
        blockedUsers,
        liveCourses,
        pendingCourses,
        totalCourses,
        totalRevenue: revenueAgg[0]?.total || 0,
        totalSales: revenueAgg[0]?.count || 0,
        openMessages,
      },
      recentActivity,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to load overview" });
  }
};

/* ---------------------------------------------------------------------
   2. INSTRUCTOR VERIFICATION
   --------------------------------------------------------------------- */
export const getInstructorRequests = async (req, res) => {
  try {
    const status = ["pending", "approved", "rejected"].includes(req.query.status) ? req.query.status : "pending";
    const filter =
      status === "approved"
        ? { role: "instructor", $or: [{ instructorStatus: "approved" }, { instructorStatus: { $exists: false } }] }
        : { role: "instructor", instructorStatus: status };

    const instructors = await User.find(filter)
      .select("name email photoUrl isVerified isBlocked instructorStatus instructorApplication instructorReviewNote createdAt")
      .sort({ "instructorApplication.submittedAt": -1, createdAt: -1 })
      .limit(200);

    // how many courses each instructor has
    const counts = await Course.aggregate([
      { $match: { creator: { $in: instructors.map((u) => u._id) } } },
      { $group: { _id: "$creator", total: { $sum: 1 } } },
    ]);
    const countBy = Object.fromEntries(counts.map((c) => [String(c._id), c.total]));

    return res.status(200).json({
      success: true,
      instructors: instructors.map((u) => ({ ...u.toObject(), courseCount: countBy[String(u._id)] || 0 })),
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to load instructor requests" });
  }
};

// body: { decision: "approve" | "reject", note }
export const reviewInstructor = async (req, res) => {
  try {
    const { userId } = req.params;
    const { decision } = req.body;
    const note = cleanNote(req.body.note);
    if (!mongoose.isValidObjectId(userId)) return notFound(res, "User not found");
    if (!["approve", "reject"].includes(decision)) return badRequest(res, "Decision must be approve or reject.");
    if (decision === "reject" && note.length < MIN_NOTE) {
      return badRequest(res, `Please write the reason for rejection (at least ${MIN_NOTE} characters).`);
    }

    const user = await User.findById(userId);
    if (!user || user.role !== "instructor") return notFound(res, "Instructor not found");
    if (user.instructorStatus !== "pending") return badRequest(res, "Only pending requests can be reviewed.");
    if (!user.isVerified && user.verificationToken) {
      return badRequest(res, "This user has not verified their email yet.");
    }

    user.instructorStatus = decision === "approve" ? "approved" : "rejected";
    user.instructorReviewNote = decision === "reject" ? note : undefined;
    await user.save();

    await log(req, decision === "approve" ? "instructor_approved" : "instructor_rejected", "user", user._id, user.name, note);
    notify(
      decision === "approve"
        ? {
            to: user.email,
            subject: "Your instructor account is approved",
            title: "You are now a Learnova instructor 🎉",
            paragraphs: [
              `Hi <b>${escapeHtml(user.name)}</b>,`,
              "Your instructor request has been approved. You can now create courses and upload lectures.",
              "Every new course is checked by our team before it goes live.",
            ],
            note: note || undefined,
            button: { text: "Open instructor dashboard", url: `${CLIENT_URL()}/admin/dashboard` },
          }
        : {
            to: user.email,
            subject: "Update on your instructor request",
            title: "Your instructor request was not approved",
            paragraphs: [
              `Hi <b>${escapeHtml(user.name)}</b>,`,
              "Thank you for your interest in teaching on Learnova. After reviewing your request we could not approve it yet.",
              "You can update your details and apply again from your account.",
            ],
            note,
            noteLabel: "Reason",
          }
    );

    return res.status(200).json({
      success: true,
      message: decision === "approve" ? `${user.name} is now an approved instructor.` : "Request rejected and the user has been informed.",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to review instructor" });
  }
};

/* ---------------------------------------------------------------------
   3. COURSE REVIEW (a course goes live only after admin approval)
   --------------------------------------------------------------------- */
export const getCourseReviews = async (req, res) => {
  try {
    const status = ["pending", "approved", "rejected"].includes(req.query.status) ? req.query.status : "pending";
    const courses = await Course.find({ reviewStatus: status })
      .select("courseTitle category courseLevel coursePrice isFree courseThumbnail lectures creator reviewStatus reviewNote submittedAt reviewedAt isPublished enrolledStudents createdAt")
      .populate({ path: "creator", select: "name email photoUrl" })
      .sort(status === "pending" ? { submittedAt: 1 } : { reviewedAt: -1, updatedAt: -1 }) // oldest request first
      .limit(200);

    return res.status(200).json({
      success: true,
      courses: courses.map((c) => ({
        ...c.toObject(),
        lectureCount: c.lectures.length,
        enrolledCount: c.enrolledStudents.length,
        lectures: undefined,
        enrolledStudents: undefined,
      })),
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to load courses" });
  }
};

// full course with ALL lecture videos so the admin can watch them before approving
export const getCourseForReview = async (req, res) => {
  try {
    const { courseId } = req.params;
    if (!mongoose.isValidObjectId(courseId)) return notFound(res, "Course not found");
    const course = await Course.findById(courseId)
      .populate({ path: "lectures", select: "lectureTitle videoUrl isPreviewFree" })
      .populate({ path: "creator", select: "name email photoUrl instructorStatus instructorApplication" });
    if (!course) return notFound(res, "Course not found");
    const courseData = course.toObject();
    courseData.enrolledCount = course.enrolledStudents.length;
    delete courseData.enrolledStudents;
    return res.status(200).json({ success: true, course: courseData });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to load course" });
  }
};

// body: { decision: "approve" | "reject", note }
// approve: pending -> live.  reject: pending -> rejected, OR take down a live course.
export const reviewCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { decision } = req.body;
    const note = cleanNote(req.body.note);
    if (!mongoose.isValidObjectId(courseId)) return notFound(res, "Course not found");
    if (!["approve", "reject"].includes(decision)) return badRequest(res, "Decision must be approve or reject.");
    if (decision === "reject" && note.length < MIN_NOTE) {
      return badRequest(res, `Please write the reason (at least ${MIN_NOTE} characters). The instructor will see it.`);
    }

    const course = await Course.findById(courseId).populate({ path: "creator", select: "name email" });
    if (!course) return notFound(res, "Course not found");

    const wasLive = course.isPublished;
    if (decision === "approve") {
      if (course.reviewStatus !== "pending") return badRequest(res, "Only courses waiting for review can be approved.");
      const problem = await getPublishProblem(course);
      if (problem) return badRequest(res, `Cannot approve: ${problem}`);
      course.isPublished = true;
      course.reviewStatus = "approved";
      course.reviewNote = undefined;
    } else {
      if (!["pending", "approved"].includes(course.reviewStatus)) {
        return badRequest(res, "Only pending or live courses can be rejected / taken down.");
      }
      course.isPublished = false;
      course.reviewStatus = "rejected";
      course.reviewNote = note;
    }
    course.reviewedAt = new Date();
    course.reviewedBy = req.id;
    await course.save();

    const action = decision === "approve" ? "course_approved" : wasLive ? "course_taken_down" : "course_rejected";
    await log(req, action, "course", course._id, course.courseTitle, note);

    const title = escapeHtml(course.courseTitle);
    if (course.creator?.email) {
      notify(
        decision === "approve"
          ? {
              to: course.creator.email,
              subject: "Your course is live",
              title: "Your course is now live 🎉",
              paragraphs: [`Hi <b>${escapeHtml(course.creator.name)}</b>,`, `Your course <b>${title}</b> was approved and is now visible to all students.`],
              button: { text: "View course", url: `${CLIENT_URL()}/course-detail/${course._id}` },
            }
          : {
              to: course.creator.email,
              subject: wasLive ? "Your course was taken down" : "Changes needed in your course",
              title: wasLive ? "Your course was taken down" : "Your course needs changes",
              paragraphs: [
                `Hi <b>${escapeHtml(course.creator.name)}</b>,`,
                wasLive
                  ? `Your course <b>${title}</b> has been removed from the website after a review by our team.`
                  : `Your course <b>${title}</b> was reviewed but could not be published yet.`,
                "Please fix the points below and submit the course for review again.",
              ],
              note,
              noteLabel: "Reason",
              button: { text: "Edit course", url: `${CLIENT_URL()}/admin/course/${course._id}` },
            }
      );
    }

    return res.status(200).json({
      success: true,
      message:
        decision === "approve"
          ? "Course approved and now live."
          : wasLive
            ? "Course taken down and the instructor informed."
            : "Course rejected and the instructor informed.",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to review course" });
  }
};

/* ---------------------------------------------------------------------
   4. USERS (search + block / unblock with a listed reason)
   --------------------------------------------------------------------- */
const escapeRegex = (text = "") => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getUsers = async (req, res) => {
  try {
    const { page: p, limit, skip } = page(req, 20);
    const filter = {};
    if (["student", "instructor", "admin"].includes(req.query.role)) filter.role = req.query.role;
    if (req.query.status === "blocked") filter.isBlocked = true;
    if (req.query.status === "active") filter.isBlocked = { $ne: true };
    const search = String(req.query.search || "").trim();
    if (search) {
      const rx = { $regex: escapeRegex(search), $options: "i" };
      filter.$or = [{ name: rx }, { email: rx }];
    }

    const [total, users] = await Promise.all([
      User.countDocuments(filter),
      User.find(filter)
        .select("name email photoUrl role instructorStatus isVerified isBlocked block enrolledCourses createdAt")
        .populate({ path: "block.by", select: "name" })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
    ]);

    const courseCounts = await Course.aggregate([
      { $match: { creator: { $in: users.map((u) => u._id) } } },
      { $group: { _id: "$creator", total: { $sum: 1 } } },
    ]);
    const countBy = Object.fromEntries(courseCounts.map((c) => [String(c._id), c.total]));

    return res.status(200).json({
      success: true,
      users: users.map((u) => {
        const obj = u.toObject();
        return {
          ...obj,
          enrolledCount: obj.enrolledCourses?.length || 0,
          enrolledCourses: undefined,
          courseCount: countBy[String(u._id)] || 0,
          blockReasonLabel: obj.block?.reason ? BLOCK_REASONS[obj.block.reason] : undefined,
        };
      }),
      total,
      page: p,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      blockReasons: BLOCK_REASONS,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to load users" });
  }
};

// body: { reason: one of BLOCK_REASONS, note: evidence (min 10 chars) }
export const blockUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason } = req.body;
    const note = cleanNote(req.body.note);
    if (!mongoose.isValidObjectId(userId)) return notFound(res, "User not found");
    if (!BLOCK_REASONS[reason]) return badRequest(res, "Please choose a valid reason for blocking.");
    if (note.length < MIN_NOTE) {
      return badRequest(res, `Please describe what happened (at least ${MIN_NOTE} characters).`);
    }
    if (String(userId) === String(req.id)) return badRequest(res, "You cannot block your own account.");

    const user = await User.findById(userId);
    if (!user) return notFound(res, "User not found");
    if (user.role === "admin") return badRequest(res, "Admin accounts cannot be blocked.");
    if (user.isBlocked) return badRequest(res, "This user is already blocked.");

    user.isBlocked = true;
    user.block = { reason, note, at: new Date(), by: req.id };
    await user.save();

    // blocked instructor -> their live courses leave the catalogue
    // (students who already enrolled keep access; after unblock the courses need review again)
    let hiddenCourses = 0;
    if (user.role === "instructor") {
      const result = await Course.updateMany(
        { creator: user._id, $or: [{ isPublished: true }, { reviewStatus: "pending" }] },
        { $set: { isPublished: false, reviewStatus: "draft" } }
      );
      hiddenCourses = result.modifiedCount;
    }

    await log(
      req,
      "user_blocked",
      "user",
      user._id,
      user.name,
      `${BLOCK_REASONS[reason]} — ${note}${hiddenCourses ? ` (${hiddenCourses} course(s) unpublished)` : ""}`
    );
    const support = process.env.CONTACT_RECEIVER_EMAIL || process.env.EMAIL_USER;
    notify({
      to: user.email,
      subject: "Your account has been blocked",
      title: "Your Learnova account has been blocked",
      paragraphs: [
        `Hi <b>${escapeHtml(user.name)}</b>,`,
        `Your account was blocked for this reason: <b>${BLOCK_REASONS[reason]}</b>.`,
        `If you believe this is a mistake, reply to this email or write to <b>${escapeHtml(support)}</b>.`,
      ],
      note,
      noteLabel: "Details",
    });

    return res.status(200).json({
      success: true,
      message: `${user.name} has been blocked.${hiddenCourses ? ` ${hiddenCourses} course(s) were unpublished.` : ""}`,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to block user" });
  }
};

export const unblockUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const note = cleanNote(req.body?.note);
    if (!mongoose.isValidObjectId(userId)) return notFound(res, "User not found");
    const user = await User.findById(userId);
    if (!user) return notFound(res, "User not found");
    if (!user.isBlocked) return badRequest(res, "This user is not blocked.");

    user.isBlocked = false;
    user.block = undefined;
    await user.save();

    await log(req, "user_unblocked", "user", user._id, user.name, note);
    notify({
      to: user.email,
      subject: "Your account is active again",
      title: "Your Learnova account is active again",
      paragraphs: [`Hi <b>${escapeHtml(user.name)}</b>,`, "Your account has been unblocked. You can log in and continue learning."],
      note: note || undefined,
      button: { text: "Log in", url: `${CLIENT_URL()}/login` },
    });

    return res.status(200).json({ success: true, message: `${user.name} has been unblocked.` });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to unblock user" });
  }
};

/* ---------------------------------------------------------------------
   5. SUPPORT INBOX (messages from the Contact page)
   --------------------------------------------------------------------- */
export const getMessages = async (req, res) => {
  try {
    const { page: p, limit, skip } = page(req, 20);
    const filter = ["new", "replied", "resolved"].includes(req.query.status) ? { status: req.query.status } : {};
    const [total, messages] = await Promise.all([
      ContactMessage.countDocuments(filter),
      ContactMessage.find(filter)
        .populate({ path: "reply.by", select: "name" })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
    ]);
    return res.status(200).json({
      success: true,
      messages,
      total,
      page: p,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to load messages" });
  }
};

// body: { reply } -> emailed to the user from the website email, saved on the ticket
export const replyMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const reply = String(req.body.reply || "").trim();
    if (!mongoose.isValidObjectId(messageId)) return notFound(res, "Message not found");
    if (reply.length < MIN_NOTE || reply.length > 3000) {
      return badRequest(res, `Reply must be between ${MIN_NOTE} and 3000 characters.`);
    }
    const ticket = await ContactMessage.findById(messageId);
    if (!ticket) return notFound(res, "Message not found");

    // send first: if the email fails, the ticket is NOT marked as replied
    await sendEmail({
      to: ticket.email,
      subject: `Re: [${ticket.ticketId}] ${ticket.subject}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;border:1px solid #e1e9e7;border-radius:12px;color:#0c1d21">
          <p>Hi <b>${escapeHtml(ticket.name)}</b>,</p>
          <div style="line-height:1.7;white-space:pre-line">${escapeHtml(reply)}</div>
          <p style="margin-top:20px">— Team Learnova</p>
          <hr style="border:none;border-top:1px solid #e1e9e7;margin:20px 0"/>
          <p style="font-size:12px;color:#5a6b6f">Your message (ticket ${ticket.ticketId}):</p>
          <div style="font-size:13px;color:#5a6b6f;white-space:pre-line">${escapeHtml(ticket.message)}</div>
        </div>`,
    });

    ticket.reply = { message: reply, at: new Date(), by: req.id };
    ticket.status = "replied";
    await ticket.save();
    await log(req, "message_replied", "message", ticket._id, `${ticket.ticketId} · ${ticket.subject}`);

    return res.status(200).json({ success: true, message: "Reply sent to the user by email." });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Could not send the reply email. Please try again." });
  }
};

// body: { status: "resolved" | "new" }
export const updateMessageStatus = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { status } = req.body;
    if (!mongoose.isValidObjectId(messageId)) return notFound(res, "Message not found");
    if (!["resolved", "new"].includes(status)) return badRequest(res, "Invalid status.");
    const ticket = await ContactMessage.findById(messageId);
    if (!ticket) return notFound(res, "Message not found");
    ticket.status = status === "new" && ticket.reply?.message ? "replied" : status;
    await ticket.save();
    if (status === "resolved") {
      await log(req, "message_resolved", "message", ticket._id, `${ticket.ticketId} · ${ticket.subject}`);
    }
    return res.status(200).json({ success: true, message: status === "resolved" ? "Ticket closed." : "Ticket reopened." });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to update ticket" });
  }
};
