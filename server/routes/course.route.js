import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import isInstructor from "../middlewares/isInstructor.js";
import {
  createCourse,
  createLecture,
  editCourse,
  editLecture,
  getCourseById,
  getCourseLecture,
  getCourseStudents,
  getCreatorCourses,
  getLectureById,
  getPublishedCourse,
  removeCourse,
  removeLecture,
  reorderLectures,
  searchCourse,
  togglePublishCourse,
} from "../controllers/course.controller.js";
import upload from "../utils/multer.js";

const router = express.Router();

// instructor-only (+ controllers check the instructor owns the course)
const instructorOnly = [isAuthenticated, isInstructor];

// ---------- public ----------
router.route("/search").get(searchCourse);
router.route("/published-courses").get(getPublishedCourse);

// ---------- instructor ----------
router.route("/").post(...instructorOnly, createCourse);
router.route("/").get(...instructorOnly, getCreatorCourses);
router.route("/lecture/:lectureId").delete(...instructorOnly, removeLecture);
router.route("/lecture/:lectureId").get(...instructorOnly, getLectureById);
router.route("/:courseId").put(...instructorOnly, upload.single("courseThumbnail"), editCourse);
router.route("/:courseId").get(...instructorOnly, getCourseById);
router.route("/:courseId").delete(...instructorOnly, removeCourse);
router.route("/:courseId").patch(...instructorOnly, togglePublishCourse);
router.route("/:courseId/lecture").post(...instructorOnly, createLecture);
router.route("/:courseId/lecture").get(...instructorOnly, getCourseLecture);
router.route("/:courseId/lecture/:lectureId").post(...instructorOnly, editLecture);
router.route("/:courseId/lecture-order").put(...instructorOnly, reorderLectures);
router.route("/:courseId/students").get(...instructorOnly, getCourseStudents);

export default router;
