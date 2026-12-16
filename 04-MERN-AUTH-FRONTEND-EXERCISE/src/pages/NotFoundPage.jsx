
import { Link } from "react-router";

const NotFoundPage = () => {
  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>404 - Page Not Found</h1>

        <p>
          The page you are looking for does not exist.
        </p>

        <Link to="/">
          Go to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
