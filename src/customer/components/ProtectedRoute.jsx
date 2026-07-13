import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function ProtectedRoute({ allowedRoles }) {
  const { user, isAuthed, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center text-cyan-400 gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-cyan to-neon-violet flex items-center justify-center text-xl shadow-neon-cyan animate-pulse">
          🎮
        </div>
        <span className="text-xs font-semibold tracking-wider text-cyan-400/70">SYNCING GAMER DATA...</span>
      </div>
    );
  }

  if (!isAuthed) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    // Redirect customer to home, staff/admin to admin page
    return <Navigate to={user?.role === "customer" ? "/" : "/admin"} replace />;
  }

  return <Outlet />;
}
