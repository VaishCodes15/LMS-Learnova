// Shared rules for the admin side (one place -> easy to explain and change)

// Admin can block a user ONLY for one of these reasons (+ written evidence)
export const BLOCK_REASONS = {
  spam: "Spam or fake account",
  abuse: "Abusive or harassing behaviour",
  fraud: "Payment fraud or misuse",
  illegal_content: "Uploading illegal or copyrighted content",
  repeated_violations: "Repeated violation of platform rules",
};

// old instructor accounts (created before verification existed) have no status -> approved
export const instructorStatusOf = (user) =>
  user?.role === "instructor" ? user.instructorStatus || "approved" : null;

export const isApprovedInstructor = (user) => instructorStatusOf(user) === "approved";
