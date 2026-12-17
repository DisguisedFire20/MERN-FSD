
import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = () => {
  const { status, sessionExpiredMessage } = useAuth();
  const location = useLocation();

  if (status === "loading") {
    return <h2>Checking session...</h2>;
  }

  if (status === "guest") {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location,
          ...(sessionExpiredMessage
            ? { message: sessionExpiredMessage }
            : {}),
        }}
      />
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;
