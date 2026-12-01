import express from "express";
import dotenv from "dotenv";
import connectDB from "./database/db.js";
import { syncAllCoursesFreeStatus, syncCourseReviewStatus } from "./utils/courseAccess.js";
import userRoute from "./routes/user.route.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import rateLimit from "express-rate-limit";
import multer from "multer";
import courseRoute from "./routes/course.route.js";
import mediaRoute from "./routes/media.route.js";
import purchaseRoute from "./routes/purchaseCourse.route.js";
import courseProgressRoute from "./routes/courseProgress.route.js";
import reviewRoute from "./routes/review.route.js";
import contactRoute from "./routes/contact.route.js";
import adminRoute from "./routes/admin.route.js";
//added by me
import { stripeWebhook } from "./controllers/coursePurchase.controller.js";

dotenv.config({});

//call db connection
connectDB();

//set isFree on existing courses (runs once at startup)
syncAllCoursesFreeStatus();
//old courses get a review status (published -> approved, others -> draft)
syncCourseReviewStatus();

const app = express();

//added by me
app.post(
  "/api/v1/purchase/webhook",
  express.raw({ type: "application/json" }),
  stripeWebhook
);

//default middleware
app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials:true
}));

// limit login / signup / email endpoints: max 20 requests per 15 minutes per IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many attempts. Please try again after 15 minutes." },
});
app.use(
  [
    "/api/v1/user/login",
    "/api/v1/user/register",
    "/api/v1/user/forgot-password",
    "/api/v1/user/resend-verification",
    "/api/v1/user/reset-password",
    "/api/v1/user/change-password",
  ],
  authLimiter
);


//APIs
app.use("/api/v1/media",mediaRoute);
app.use("/api/v1/user",userRoute);
app.use("/api/v1/course",courseRoute);
app.use("/api/v1/purchase",purchaseRoute);
app.use("/api/v1/progress",courseProgressRoute);
app.use("/api/v1/review",reviewRoute);
app.use("/api/v1/contact",contactRoute);
app.use("/api/v1/admin",adminRoute);


// unknown API route
app.use("/api", (req, res) => {
  res.status(404).json({ success: false, message: "API route not found." });
});

// error handler (file too large, wrong file type, bad JSON, ...)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE" ? "File is too large." : err.message;
    return res.status(400).json({ success: false, message });
  }
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.log(err);
  return res.status(status).json({
    success: false,
    message: status >= 500 ? "Something went wrong. Please try again." : err.message,
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT,()=>{
  console.log(`Listening on port ${PORT}`);
})