import jwt from "jsonwebtoken";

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

// Route needs a logged-in user
const isAuthenticated = (req, res, next) => {
  const userId = getUserIdFromToken(req);
  if (!userId) {
    // expired/invalid token -> clear it so the browser does not keep sending it
    if (req.cookies?.token) res.clearCookie("token");
    return res.status(401).json({
      success: false,
      message: "Please log in to continue.",
    });
  }
  req.id = userId;
  next();
};

// Route works for everyone, but knows the user if logged in (e.g. course detail page)
export const optionalAuth = (req, res, next) => {
  const userId = getUserIdFromToken(req);
  if (userId) req.id = userId;
  next();
};

export default isAuthenticated;
