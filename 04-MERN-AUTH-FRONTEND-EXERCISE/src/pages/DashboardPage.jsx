
import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";

const DashboardPage = () => {
  const { user, logout, reloadProfile } = useAuth();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleReloadProfile = async () => {
    try {
      setLoading(true);
      setMessage("");
      setError("");

      await reloadProfile();

      setMessage("Profile refreshed successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to refresh profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <h2>Loading user profile...</h2>;
  }

  const role = user.role?.toUpperCase();

  return (
    <div className="dashboard-container">
      <div className="dashboard-card">
        <h1>
          {role === "ADMIN"
            ? "Admin Dashboard"
            : "Customer Dashboard"}
        </h1>

        <p className="dashboard-welcome">
          Welcome, {user.name}!
        </p>

        <div className="profile-details">
          <h2>Profile Information</h2>

          <p>
            <strong>Name:</strong> {user.name}
          </p>

          <p>
            <strong>Email:</strong> {user.email}
          </p>

          <p>
            <strong>Age:</strong> {user.age}
          </p>

          <p>
            <strong>Role:</strong> {user.role}
          </p>
        </div>

        {message && (
          <p className="success-message">{message}</p>
        )}

        {error && (
          <p className="error-message">{error}</p>
        )}

        <div className="dashboard-actions">
          <Link className="dashboard-link-button" to="/requests">
            {role === "ADMIN" ? "Review Requests" : "My Loan Requests"}
          </Link>

          <button
            type="button"
            onClick={handleReloadProfile}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Reload Profile"}
          </button>

          <button
            type="button"
            className="logout-button"
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
