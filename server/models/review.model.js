import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

// one review per user per course
reviewSchema.index({ courseId: 1, userId: 1 }, { unique: true });

export const Review = mongoose.model("Review", reviewSchema);