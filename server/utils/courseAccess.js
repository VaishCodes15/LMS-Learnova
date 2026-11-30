import { Course } from "../models/course.model.js";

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