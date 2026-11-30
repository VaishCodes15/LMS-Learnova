import { User } from "../models/user.model.js";

// Use AFTER isAuthenticated. Allows only users with role "instructor".
const isInstructor = async (req, res, next) => {
  try {
    const user = await User.findById(req.id).select("role");
    if (!user) {
      return res.status(401).json({ success: false, message: "Please log in to continue." });
    }
    if (user.role !== "instructor") {
      return res.status(403).json({
        success: false,
        message: "Only instructors can do this.",
      });
    }
    next();
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Something went wrong." });
  }
};

export default isInstructor;
