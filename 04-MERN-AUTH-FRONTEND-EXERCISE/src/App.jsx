
import { Routes, Route, Navigate } from "react-router";

import { useAuth } from "./context/AuthContext";

import ProtectedRoute from "./components/ProtectedRoute";
import PublicOnlyRoute from "./components/PublicOnlyRoute";

import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import RequestsPage from "./pages/RequestsPage";
import NotFoundPage from "./pages/NotFoundPage";

const HomeRedirect = () => {
  const { status } = useAuth();

  if (status === "loading") {
    return <h2>Checking session...</h2>;
  }

  return status === "authenticated" ? (
    <Navigate to="/dashboard" replace />
  ) : (
    <Navigate to="/login" replace />
  );
};

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />

      {/* Guest-only pages */}
      <Route element={<PublicOnlyRoute />}>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Route>

      {/* Authenticated-only pages */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/requests" element={<RequestsPage />} />
      </Route>

      {/* Unknown URLs */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
