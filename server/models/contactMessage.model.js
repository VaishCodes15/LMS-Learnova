import mongoose from "mongoose";

// Every message sent from the Contact Us page is saved here (like a support ticket)
const contactMessageSchema = new mongoose.Schema(
  {
    ticketId: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true },
    topic: {
      type: String,
      enum: ["general", "course", "payment", "technical", "instructor", "feedback"],
      default: "general",
    },
    subject: { type: String, required: true, trim: true, maxlength: 150 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    status: { type: String, enum: ["new", "resolved"], default: "new" },
  },
  { timestamps: true }
);

export const ContactMessage = mongoose.model("ContactMessage", contactMessageSchema);
