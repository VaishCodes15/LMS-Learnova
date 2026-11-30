import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
import fs from "fs/promises";
dotenv.config({});

cloudinary.config({
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRET,
  cloud_name: process.env.CLOUD_NAME,
});

//upload media (pic/video). Throws on failure so the caller can show an error.
export const uploadMedia = async (filePath) => {
  try {
    return await cloudinary.uploader.upload(filePath, {
      resource_type: "auto",
    });
  } finally {
    // always delete the temporary file multer saved in /uploads
    await fs.unlink(filePath).catch(() => {});
  }
};

//delete media (pic)
export const deleteMediaFromCloudinary = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.log(error);
  }
};

//delete media video
export const deleteVideoFromCloudinary = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: "video" });
  } catch (error) {
    console.log(error);
  }
};
