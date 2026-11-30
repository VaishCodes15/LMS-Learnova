import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import isInstructor from "../middlewares/isInstructor.js";
import { videoUpload } from "../utils/multer.js";
import { uploadMedia } from "../utils/cloudinary.js";

const router = express.Router();

// only logged-in instructors can upload lecture videos
router
  .route("/upload-video")
  .post(isAuthenticated, isInstructor, videoUpload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: "Please select a video file." });
      }
      const result = await uploadMedia(req.file.path);
      return res.status(200).json({
        success: true,
        message: "Video uploaded successfully.",
        data: {
          url: result.secure_url, // https url
          public_id: result.public_id,
          duration: result.duration,
        },
      });
    } catch (error) {
      console.log(error);
      return res.status(500).json({
        success: false,
        message: "Error uploading video",
      });
    }
  });

export default router;
