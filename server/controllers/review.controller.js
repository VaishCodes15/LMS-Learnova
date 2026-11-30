import mongoose from "mongoose";
import { Review } from "../models/review.model.js";
import { Course } from "../models/course.model.js";
import { CoursePurchase } from "../models/coursePurchase.model.js";

// recalculate average rating + total reviews and save on the course
const updateCourseRating = async (courseId) => {
  const stats = await Review.aggregate([
    { $match: { courseId: new mongoose.Types.ObjectId(courseId) } },
    { $group: { _id: "$courseId", averageRating: { $avg: "$rating" }, totalReviews: { $sum: 1 } } },
  ]);
  const averageRating = stats.length ? Math.round(stats[0].averageRating * 10) / 10 : 0;
  const totalReviews = stats.length ? stats[0].totalReviews : 0;
  await Course.findByIdAndUpdate(courseId, { averageRating, totalReviews });
  return { averageRating, totalReviews };
};

//get all reviews of a course + rating summary
export const getCourseReviews = async (req, res) => {
  try {
    const { courseId } = req.params;
    if (!mongoose.isValidObjectId(courseId)) {
      return res.status(400).json({ success: false, message: "Invalid course id." });
    }
    const reviews = await Review.find({ courseId })
      .populate({ path: "userId", select: "name photoUrl" })
      .sort({ createdAt: -1 });

    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let total = 0;
    reviews.forEach((r) => {
      distribution[r.rating] += 1;
      total += r.rating;
    });
    const totalReviews = reviews.length;
    const averageRating = totalReviews ? Math.round((total / totalReviews) * 10) / 10 : 0;

    return res.status(200).json({
      success: true,
      reviews,
      summary: { averageRating, totalReviews, distribution },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to get reviews" });
  }
};

//add a new review or update own existing review
export const addOrUpdateReview = async (req, res) => {
  try {
    const userId = req.id;
    const { courseId } = req.params;
    const { rating, comment } = req.body;

    if (!mongoose.isValidObjectId(courseId)) {
      return res.status(400).json({ success: false, message: "Invalid course id." });
    }
    const numericRating = Number(rating);
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ success: false, message: "Please select a rating between 1 and 5 stars." });
    }
    const cleanComment = typeof comment === "string" ? comment.trim() : "";
    if (cleanComment.length < 3) {
      return res.status(400).json({ success: false, message: "Please write a short comment (at least 3 characters)." });
    }
    if (cleanComment.length > 1000) {
      return res.status(400).json({ success: false, message: "Comment can be at most 1000 characters." });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found." });
    }
    if (String(course.creator) === String(userId)) {
      return res.status(403).json({ success: false, message: "You cannot review your own course." });
    }

    // only students who completed payment can review
    // students who bought the course OR enrolled in it (free course) can review
    const purchase = await CoursePurchase.findOne({ userId, courseId, status: "completed" });
    const isEnrolled = course.enrolledStudents.some((id) => String(id) === String(userId));
    if (!purchase && !isEnrolled) {
      return res.status(403).json({ success: false, message: "Only students enrolled in this course can review it." });
    }

    const existing = await Review.findOne({ courseId, userId });
    let review;
    if (existing) {
      existing.rating = numericRating;
      existing.comment = cleanComment;
      review = await existing.save();
    } else {
      review = await Review.create({ courseId, userId, rating: numericRating, comment: cleanComment });
    }

    const summary = await updateCourseRating(courseId);

    return res.status(existing ? 200 : 201).json({
      success: true,
      message: existing ? "Your review has been updated." : "Thank you! Your review has been posted.",
      review,
      summary,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to save review" });
  }
};

//delete own review
export const deleteReview = async (req, res) => {
  try {
    const userId = req.id;
    const { courseId } = req.params;
    if (!mongoose.isValidObjectId(courseId)) {
      return res.status(400).json({ success: false, message: "Invalid course id." });
    }
    const review = await Review.findOneAndDelete({ courseId, userId });
    if (!review) {
      return res.status(404).json({ success: false, message: "Review not found." });
    }
    await updateCourseRating(courseId);
    return res.status(200).json({ success: true, message: "Your review has been deleted." });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to delete review" });
  }
};