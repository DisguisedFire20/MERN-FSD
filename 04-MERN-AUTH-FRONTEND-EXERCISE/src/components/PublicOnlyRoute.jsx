
import { Navigate, Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";

const PublicOnlyRoute = () => {
  const { status } = useAuth();

  if (status === "loading") {
    return <h2>Checking session...</h2>;
  }

  if (status === "authenticated") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default PublicOnlyRoute;
