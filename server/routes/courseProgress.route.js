import express from "express"
import isAuthenticated from "../middlewares/isAuthenticated.js";
import {
  getCourseProgress,
  getMyLearningProgress,
  markAsCompleted,
  markAsInCompleted,
  saveLastWatched,
  updateLectureProgress,
} from "../controllers/courseProgress.controller.js";

const router = express.Router()

// must be before "/:courseId"
router.route("/my-learning").get(isAuthenticated, getMyLearningProgress);
router.route("/:courseId").get(isAuthenticated,getCourseProgress);
router.route("/:courseId/lecture/:lectureId/view").post(isAuthenticated,updateLectureProgress);
router.route("/:courseId/lecture/:lectureId/last-watched").post(isAuthenticated,saveLastWatched);
router.route("/:courseId/complete").post(isAuthenticated,markAsCompleted);
router.route("/:courseId/incomplete").post(isAuthenticated,markAsInCompleted);

export default router;
