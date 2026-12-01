import { instructorStatusOf } from "../utils/adminRules.js";

// Use AFTER isAuthenticated. Allows only instructors APPROVED by the admin.
const isInstructor = (req, res, next) => {
  const status = instructorStatusOf(req.user);
  if (!status) {
    return res.status(403).json({ success: false, message: "Only instructors can do this." });
  }
  if (status !== "approved") {
    return res.status(403).json({
      success: false,
      instructorStatus: status,
      message:
        status === "pending"
          ? "Your instructor account is waiting for admin approval."
          : "Your instructor application was not approved.",
    });
  }
  next();
};

export default isInstructor;
