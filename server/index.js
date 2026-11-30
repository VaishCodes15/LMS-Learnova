import express from "express";
import dotenv from "dotenv";
import connectDB from "./database/db.js";
import { syncAllCoursesFreeStatus } from "./utils/courseAccess.js";
import userRoute from "./routes/user.route.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import courseRoute from "./routes/course.route.js";
import mediaRoute from "./routes/media.route.js";
import purchaseRoute from "./routes/purchaseCourse.route.js";
import courseProgressRoute from "./routes/courseProgress.route.js";
import reviewRoute from "./routes/review.route.js";
import contactRoute from "./routes/contact.route.js";
//added by me
import { stripeWebhook } from "./controllers/coursePurchase.controller.js";

dotenv.config({});

//call db connection
connectDB();

//set isFree on existing courses (runs once at startup)
syncAllCoursesFreeStatus();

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
  origin:"http://localhost:5173",
  credentials:true
}));


//APIs
app.use("/api/v1/media",mediaRoute);
app.use("/api/v1/user",userRoute);
app.use("/api/v1/course",courseRoute);
app.use("/api/v1/purchase",purchaseRoute);
app.use("/api/v1/progress",courseProgressRoute);
app.use("/api/v1/review",reviewRoute);
app.use("/api/v1/contact",contactRoute);


const PORT = process.env.PORT || 3000;
app.listen(PORT,()=>{
  console.log(`Listening on port ${PORT}`);
})