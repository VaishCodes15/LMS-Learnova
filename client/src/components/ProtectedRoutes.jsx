import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";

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
  return children;
};
