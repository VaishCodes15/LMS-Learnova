import mongoose from "mongoose";
import { Course } from "../models/course.model.js";
import { CourseProgress } from "../models/courseProgress.model.js";
import { userHasCourseAccess } from "../utils/courseAccess.js";

// Loads the course and checks the user may watch it (bought / free / enrolled / creator).
// Returns { course } or { error: { status, message } }.
const loadCourseForUser = async (courseId, userId) => {
  if (!mongoose.isValidObjectId(courseId)) {
    return { error: { status: 400, message: "Invalid course id." } };
  }
  const course = await Course.findById(courseId)
    .populate({ path: "lectures", select: "lectureTitle videoUrl isPreviewFree" })
    .populate({ path: "creator", select: "name photoUrl" });
  if (!course) {
    return { error: { status: 404, message: "Course not found!" } };
  }
  const allowed = await userHasCourseAccess(
    { ...course.toObject(), creator: course.creator?._id },
    userId,
  );
  if (!allowed) {
    return {
      error: { status: 403, message: "Please purchase this course to access its lectures." },
    };
  }
  return { course };
};

const sendError = (res, error) =>
  res.status(error.status).json({ success: false, message: error.message });

// keep only progress of lectures that still exist, and check if all are viewed
const buildProgress = (course, courseProgress) => {
  const lectureIds = course.lectures.map((lec) => String(lec._id));
  const progress = (courseProgress?.lectureProgress || []).filter((p) =>
    lectureIds.includes(String(p.lectureId)),
  );
  const viewedCount = progress.filter((p) => p.viewed).length;
  const completed = lectureIds.length > 0 && viewedCount === lectureIds.length;
  return { progress, completed };
};

const getOrCreateProgress = async (courseId, userId) => {
  let courseProgress = await CourseProgress.findOne({ courseId, userId });
  if (!courseProgress) {
    courseProgress = new CourseProgress({
      userId,
      courseId,
      completed: false,
      lectureProgress: [],
    });
  }
  return courseProgress;
};

export const getCourseProgress = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.id;

    const { error, course } = await loadCourseForUser(courseId, userId);
    if (error) return sendError(res, error);

    const courseProgress = await CourseProgress.findOne({ courseId, userId });
    const { progress, completed } = buildProgress(course, courseProgress);

    return res.status(200).json({
      data: {
        courseDetails: course,
        progress,
        completed,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to load course progress" });
  }
};

export const updateLectureProgress = async (req, res) => {
  try {
    const { courseId, lectureId } = req.params;
    const userId = req.id;

    const { error, course } = await loadCourseForUser(courseId, userId);
    if (error) return sendError(res, error);

    if (!course.lectures.some((lec) => String(lec._id) === String(lectureId))) {
      return res.status(404).json({ success: false, message: "Lecture not found in this course." });
    }

    const courseProgress = await getOrCreateProgress(courseId, userId);
    const existing = courseProgress.lectureProgress.find(
      (lec) => String(lec.lectureId) === String(lectureId),
    );
    if (existing) {
      existing.viewed = true;
    } else {
      courseProgress.lectureProgress.push({ lectureId, viewed: true });
    }

    courseProgress.completed = buildProgress(course, courseProgress).completed;
    await courseProgress.save();

    return res.status(200).json({
      message: "Lecture progress updated!",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to update progress" });
  }
};

//mark as completed -> every lecture viewed
export const markAsCompleted = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.id;

    const { error, course } = await loadCourseForUser(courseId, userId);
    if (error) return sendError(res, error);
    if (course.lectures.length === 0) {
      return res.status(400).json({ success: false, message: "This course has no lectures yet." });
    }

    const courseProgress = await getOrCreateProgress(courseId, userId);
    courseProgress.lectureProgress = course.lectures.map((lec) => ({
      lectureId: String(lec._id),
      viewed: true,
    }));
    courseProgress.completed = true;
    await courseProgress.save();
    return res.status(200).json({ message: "Course marked as completed!" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to mark course as completed" });
  }
};

//mark as incomplete -> reset progress
export const markAsInCompleted = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.id;

    const { error } = await loadCourseForUser(courseId, userId);
    if (error) return sendError(res, error);

    const courseProgress = await getOrCreateProgress(courseId, userId);
    courseProgress.lectureProgress = [];
    courseProgress.completed = false;
    await courseProgress.save();
    return res.status(200).json({ message: "Course marked as incomplete!" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to update course status" });
  }
};
