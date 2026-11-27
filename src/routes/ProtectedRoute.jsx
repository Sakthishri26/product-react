import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Spinner from "../components/Spinner";
import AccessDenied from "../pages/Notfound/AccessDenied";

function ProtectedRoute({ permission }) {
  const { token, user, checking, loadError, refetchUser, hasPermission } = useAuth();

  if (checking) {
    return <Spinner />;
  }
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  if (loadError || !user) {
    return (
      <div className="p-8 text-center">
        <p className="mb-3 text-red-600">Can't load your account. Is the API running?</p>
        <button
          onClick={() => refetchUser()}
          className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Try again
        </button>
      </div>
    );
  }
  if (permission && !hasPermission(permission)) {
    return <AccessDenied />;
  }
  return <Outlet />;
}

export default ProtectedRoute;