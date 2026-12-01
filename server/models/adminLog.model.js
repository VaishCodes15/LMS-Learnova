import mongoose from "mongoose";

// Every admin action is recorded here (who did what, to whom, and why).
// This keeps the admin accountable - nothing can be done silently.
const adminLogSchema = new mongoose.Schema(
  {
    admin: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    action: {
      type: String,
      enum: [
        "instructor_approved",
        "instructor_rejected",
        "course_approved",
        "course_rejected",
        "course_taken_down",
        "user_blocked",
        "user_unblocked",
        "message_replied",
        "message_resolved",
      ],
      required: true,
    },
    targetType: { type: String, enum: ["user", "course", "message"], required: true },
    targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
    targetLabel: { type: String }, // e.g. user name or course title (readable in the log)
    note: { type: String, maxlength: 500 },
  },
  { timestamps: true }
);

export const AdminLog = mongoose.model("AdminLog", adminLogSchema);
