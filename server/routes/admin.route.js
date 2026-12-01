import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import isAdmin from "../middlewares/isAdmin.js";
import {
  blockUser,
  getCourseForReview,
  getCourseReviews,
  getInstructorRequests,
  getMessages,
  getOverview,
  getUsers,
  replyMessage,
  reviewCourse,
  reviewInstructor,
  unblockUser,
  updateMessageStatus,
} from "../controllers/admin.controller.js";

const router = express.Router();

// every admin route: must be logged in AND have role "admin"
router.use(isAuthenticated, isAdmin);

router.get("/overview", getOverview);

router.get("/instructors", getInstructorRequests);
router.patch("/instructors/:userId/review", reviewInstructor);

router.get("/courses", getCourseReviews);
router.get("/courses/:courseId", getCourseForReview);
router.patch("/courses/:courseId/review", reviewCourse);

router.get("/users", getUsers);
router.patch("/users/:userId/block", blockUser);
router.patch("/users/:userId/unblock", unblockUser);

router.get("/messages", getMessages);
router.post("/messages/:messageId/reply", replyMessage);
router.patch("/messages/:messageId/status", updateMessageStatus);

export default router;
