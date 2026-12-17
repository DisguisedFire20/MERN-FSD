
import axiosClient from "./axiosClient";

export const registerUser = async (userData) => {
  return await axiosClient.post("/auth/register", userData);
};

export const loginUser = async (credentials) => {
  return await axiosClient.post("/auth/login", credentials, {
    skipAuthRedirect: true,
  });
};

export const getCurrentUser = async ({ silent = false } = {}) => {
  return await axiosClient.get("/auth/me", {
    skipAuthRedirect: silent,
  });
};

export const logoutUser = async () => {
  return await axiosClient.post("/auth/logout");
};
