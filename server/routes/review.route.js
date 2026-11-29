import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { addOrUpdateReview, deleteReview, getCourseReviews } from "../controllers/review.controller.js";

const router = express.Router();

router.route("/:courseId").get(getCourseReviews);
router.route("/:courseId").post(isAuthenticated, addOrUpdateReview);
router.route("/:courseId").delete(isAuthenticated, deleteReview);

export default router;