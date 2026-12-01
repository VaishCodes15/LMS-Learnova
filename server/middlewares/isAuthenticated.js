import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";

// Reads the user id from the login cookie. Returns null if missing/invalid/expired.
const getUserIdFromToken = (req) => {
  const token = req.cookies?.token;
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    return decoded?.userId || null;
  } catch {
    return null;
  }
};

const supportEmail = () => process.env.CONTACT_RECEIVER_EMAIL || process.env.EMAIL_USER;

// Route needs a logged-in, NOT blocked user.
// Sets req.id (user id) and req.user (role, status) for the next middlewares.
const isAuthenticated = async (req, res, next) => {
  try {
    const userId = getUserIdFromToken(req);
    if (!userId) {
      // expired/invalid token -> clear it so the browser does not keep sending it
      if (req.cookies?.token) res.clearCookie("token");
      return res.status(401).json({ success: false, message: "Please log in to continue." });
    }

    const user = await User.findById(userId).select("role instructorStatus isBlocked");
    if (!user) {
      res.clearCookie("token");
      return res.status(401).json({ success: false, message: "Please log in to continue." });
    }
    // blocked by admin -> logged out everywhere immediately
    if (user.isBlocked) {
      res.clearCookie("token");
      return res.status(403).json({
        success: false,
        blocked: true,
        message: `Your account has been blocked. Contact ${supportEmail()} if you think this is a mistake.`,
      });
    }

    req.id = userId;
    req.user = user;
    next();
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Something went wrong." });
  }
};

// Route works for everyone, but knows the user if logged in (e.g. course detail page)
export const optionalAuth = (req, res, next) => {
  const userId = getUserIdFromToken(req);
  if (userId) req.id = userId;
  next();
};

export default isAuthenticated;
