
import { useState } from "react";
import { Link, useNavigate } from "react-router";

import { useAuth } from "../context/AuthContext";

import {
  validateRegistration,
} from "../utils/validators";

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    age: "",
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [serverErrors, setServerErrors] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setServerError("");
    setServerErrors([]);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setServerError("");
    setServerErrors([]);

    const validationErrors = validateRegistration(formData);

    const hasErrors = Object.values(validationErrors).some(
      (error) => Boolean(error)
    );

    setErrors(validationErrors);

    if (hasErrors) {
      return;
    }

    setLoading(true);

    try {
      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        age: Number(formData.age),
      });

      navigate("/login", {
        replace: true,
        state: {
          message: "Registration successful. Please log in.",
        },
      });
    } catch (error) {
      if (!error.response) {
        setServerError(
          "Cannot reach the server. Please try again."
        );
      } else {
        const data = error.response.data;

        setServerError(
          data?.message || "Registration failed."
        );

        if (error.response.status === 400) {
          const details = data?.errors;

          if (Array.isArray(details)) {
            setServerErrors(
              details.map((item) =>
                typeof item === "string"
                  ? item
                  : item.message || JSON.stringify(item)
              )
            );
          }
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Create Account</h1>
        <p>Register to access your account.</p>

        {serverError && (
          <div className="error-message" role="alert">
            {serverError}
          </div>
        )}

        {serverErrors.length > 0 && (
          <ul className="error-list">
            {serverErrors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your name"
            />
            {errors.name && (
              <small className="field-error">{errors.name}</small>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
            />
            {errors.email && (
              <small className="field-error">{errors.email}</small>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
            />
            {errors.password && (
              <small className="field-error">
                {errors.password}
              </small>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="age">Age</label>
            <input
              id="age"
              name="age"
              type="number"
              min="18"
              step="1"
              value={formData.age}
              onChange={handleChange}
              placeholder="Enter your age"
            />
            {errors.age && (
              <small className="field-error">{errors.age}</small>
            )}
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "Please wait..." : "Register"}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
