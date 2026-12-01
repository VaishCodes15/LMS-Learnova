import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import InstructorStatus from "./InstructorStatus";

// where to go back after login, e.g. "/course-detail/123"
const currentPath = (location) => location.pathname + location.search;

export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useSelector((store) => store.auth);
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: currentPath(location) }} />;
  }
  return children;
};

export const AuthenticatedUser = ({ children }) => {
  const { isAuthenticated } = useSelector((store) => store.auth);
  const location = useLocation();
  if (isAuthenticated) {
    // after login go back to the page the user came from
    return <Navigate to={location.state?.from || "/"} replace />;
  }
  return children;
};

export const AdminRoute = ({ children }) => {
  const { user, isAuthenticated } = useSelector((store) => store.auth);
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: currentPath(location) }} />;
  }
  if (user?.role !== "instructor") {
    return <Navigate to="/" replace />;
  }
  // new instructors must be approved by the admin first
  // (old instructor accounts have no status -> treated as approved)
  const status = user?.instructorStatus || "approved";
  if (status !== "approved") {
    return <InstructorStatus />;
  }
  return children;
};

// Platform admin only (Admin Panel)
export const SiteAdminRoute = ({ children }) => {
  const { user, isAuthenticated } = useSelector((store) => store.auth);
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: currentPath(location) }} />;
  }
  if (user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }
  return children;
};
