import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// roles: array of allowed roles, e.g. ["admin", "analyst"]
// If empty, any authenticated user is allowed
const ProtectedRoute = ({ children, roles = [] }) => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  if (roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;
