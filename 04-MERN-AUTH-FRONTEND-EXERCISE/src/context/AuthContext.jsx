
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { useNavigate } from "react-router";

import {
  registerUser,
  loginUser,
  getCurrentUser,
  logoutUser,
} from "../api/authApi";

import { setUnauthorizedHandler } from "../api/axiosClient";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");

  const navigate = useNavigate();

  // Restore the login session when the application starts.
  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      setStatus("guest");

      navigate("/login", {
        replace: true,
        state: {
          message: "Session expired. Please log in again.",
        },
      });
    };

    setUnauthorizedHandler(handleUnauthorized);

    const restoreSession = async () => {
      try {
        const response = await getCurrentUser({ silent: true });

        const currentUser =
          response.data?.data?.user ||
          response.data?.data ||
          response.data?.user;

        if (!currentUser) {
          throw new Error("User information was not returned.");
        }

        setUser(currentUser);
        setStatus("authenticated");
      } catch (error) {
        setUser(null);
        setStatus("guest");
      }
    };

    restoreSession();

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [navigate]);

  // Register a new user.
  const register = async (userData) => {
    return await registerUser(userData);
  };

  // Log in an existing user.
  const login = async (credentials) => {
    const response = await loginUser(credentials);

    const loggedInUser =
      response.data?.data?.user ||
      response.data?.data ||
      response.data?.user;

    if (!loggedInUser) {
      throw new Error("User information was not returned.");
    }

    setUser(loggedInUser);
    setStatus("authenticated");

    return loggedInUser;
  };

  // Log out even if the server request fails.
  const logout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error("Logout request failed:", error.message);
    } finally {
      setUser(null);
      setStatus("guest");

      navigate("/login", {
        replace: true,
      });
    }
  };

  // Reload the current user's profile.
  const reloadProfile = async () => {
    const response = await getCurrentUser();

    const currentUser =
      response.data?.data?.user ||
      response.data?.data ||
      response.data?.user;

    if (!currentUser) {
      throw new Error("User information was not returned.");
    }

    setUser(currentUser);
    setStatus("authenticated");

    return currentUser;
  };

  const value = {
    user,
    status,
    register,
    login,
    logout,
    reloadProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to access authentication state.
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};
