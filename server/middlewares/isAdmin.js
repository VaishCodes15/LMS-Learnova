// Use AFTER isAuthenticated. Allows only the platform admin.
const isAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ success: false, message: "Admin access only." });
  }
  next();
};

export default isAdmin;
