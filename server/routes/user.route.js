import express from "express";
import {
  changePassword,
  reapplyInstructor,
  forgotPassword,
  getUserProfile,
  login,
  logout,
  register,
  resendVerificationEmail,
  resetPassword,
  updateProfile,
  verifyEmail,
} from "../controllers/user.controller.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import upload from "../utils/multer.js";

const router = express.Router();

router.route("/register").post(register);
router.route("/login").post(login);
router.route("/verify-email/:token").get(verifyEmail);
router.route("/resend-verification").post(resendVerificationEmail);
router.route("/forgot-password").post(forgotPassword);
router.route("/reset-password/:token").post(resetPassword);
router.route("/logout").get(logout);
router.route("/profile").get(isAuthenticated, getUserProfile);
router.route("/change-password").put(isAuthenticated, changePassword);
router.route("/instructor/reapply").post(isAuthenticated, reapplyInstructor);
router
  .route("/profile/update")
  .put(isAuthenticated, upload.single("profilePhoto"), updateProfile);

export default router;
