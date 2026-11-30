import mongoose from "mongoose";
import { Course } from "../models/course.model.js";
import { CoursePurchase } from "../models/coursePurchase.model.js";

// A course is FREE when:
//   1) instructor left the price empty (or 0), OR
//   2) every lecture of the course is marked "free"
// Otherwise it is a PAID course and must be purchased.
export const computeIsFree = (coursePrice, lectures = []) => {
  const price = Number(coursePrice);
  const priceNotSet =
    coursePrice === null ||
    coursePrice === undefined ||
    coursePrice === "" ||
    Number.isNaN(price) ||
    price <= 0;

  const allLecturesFree =
    lectures.length > 0 &&
    lectures.every((lecture) => lecture?.isPreviewFree === true);

  return priceNotSet || allLecturesFree;
};

// Recalculate and save `isFree` for one course.
export const refreshCourseFreeStatus = async (courseId) => {
  if (!courseId) return;
  const course = await Course.findById(courseId).populate({
    path: "lectures",
    select: "isPreviewFree",
  });
  if (!course) return;

  const isFree = computeIsFree(course.coursePrice, course.lectures);
  if (course.isFree !== isFree) {
    await Course.updateOne({ _id: course._id }, { $set: { isFree } });
  }
};

// One-time sync on server start for courses created before this feature
export const syncAllCoursesFreeStatus = async () => {
  try {
    const courses = await Course.find({}).select("_id");
    for (const course of courses) {
      await refreshCourseFreeStatus(course._id);
    }
    console.log(`Free-course status synced for ${courses.length} courses`);
  } catch (error) {
    console.log("Free-course sync failed:", error.message);
  }
};
// Finds a course and checks the logged-in user is its creator.
// Returns { course } or { error: { status, message } }.
export const getOwnedCourse = async (courseId, userId) => {
  if (!mongoose.isValidObjectId(courseId)) {
    return { error: { status: 400, message: "Invalid course id." } };
  }
  const course = await Course.findById(courseId);
  if (!course) {
    return { error: { status: 404, message: "Course not found!" } };
  }
  if (String(course.creator) !== String(userId)) {
    return { error: { status: 403, message: "You can only manage your own courses." } };
  }
  return { course };
};

// Can this user watch the lectures of this course?
// Yes if: creator, bought it, course is free, or already enrolled.
export const userHasCourseAccess = async (course, userId) => {
  if (!course || !userId) return false;
  if (String(course.creator) === String(userId)) return true;
  if (course.isFree) return true;
  if ((course.enrolledStudents || []).some((id) => String(id) === String(userId))) {
    return true;
  }
  const purchase = await CoursePurchase.exists({
    courseId: course._id,
    userId,
    status: "completed",
  });
  return Boolean(purchase);
};
