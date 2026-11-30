import express from "express";
import isAuthenticated, { optionalAuth } from "../middlewares/isAuthenticated.js";
import {
  createCheckoutSession,
  enrollFreeCourse,
  getAllPurchasedCourse,
  getCourseDetailWithPurchaseStatus,
  verifyCheckoutSession,
} from "../controllers/coursePurchase.controller.js";

const router = express.Router();

// NOTE: the Stripe webhook is registered in index.js (it needs the raw body)
router.route("/checkout/create-checkout-session").post(isAuthenticated, createCheckoutSession);
router.route("/enroll-free/:courseId").post(isAuthenticated, enrollFreeCourse);
// public: visitors can see course details; logged-in users also get their purchase status
router.route("/course/:courseId/detail-with-status").get(optionalAuth, getCourseDetailWithPurchaseStatus);
router.route("/verify-session/:sessionId").get(isAuthenticated, verifyCheckoutSession);
router.route("/").get(isAuthenticated, getAllPurchasedCourse);

export default router;
