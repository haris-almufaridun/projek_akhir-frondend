import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { hasRole } from "../utils/checkRole";

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !hasRole(user, allowedRoles)) {
    return <Navigate to="/akses-ditolak" replace />;
  }

  return <Outlet />;
}
