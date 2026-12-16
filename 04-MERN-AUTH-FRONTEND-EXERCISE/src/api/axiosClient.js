
import axios from "axios";

const axiosClient = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

let onUnauthorized = null;

export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const skipAuthRedirect = error.config?.skipAuthRedirect;

    if (status === 401 && !skipAuthRedirect) {
      onUnauthorized?.();
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
