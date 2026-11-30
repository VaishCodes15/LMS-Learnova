import multer from "multer";

const MB = 1024 * 1024;

const onlyType = (prefix, label) => (req, file, cb) => {
  if (file.mimetype?.startsWith(prefix)) return cb(null, true);
  const err = new Error(`Only ${label} files are allowed.`);
  err.status = 400;
  cb(err);
};

// images: profile photo, course thumbnail (max 5 MB)
const upload = multer({
  dest: "uploads/",
  limits: { fileSize: 5 * MB },
  fileFilter: onlyType("image/", "image"),
});

// lecture videos (max 500 MB)
export const videoUpload = multer({
  dest: "uploads/",
  limits: { fileSize: 500 * MB },
  fileFilter: onlyType("video/", "video"),
});

export default upload;
