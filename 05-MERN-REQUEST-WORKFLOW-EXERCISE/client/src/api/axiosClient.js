import axios from 'axios';

export const axiosClient = axios.create({ baseURL: '/api', withCredentials: true });

let unauthorizedHandler = () => {};
export const setUnauthorizedHandler = (handler) => { unauthorizedHandler = handler; };

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    const isPublicAuthCall = ['/auth/login', '/auth/register', '/auth/me'].some((path) => url.includes(path));
    if (error.response?.status === 401 && !isPublicAuthCall) {
      unauthorizedHandler('Your session has expired. Please log in again.');
    }
    return Promise.reject(error);
  },
);

export const responseData = (promise) => promise.then((response) => response.data);
export const apiErrorMessage = (error) => error.response?.data?.message || (error.response ? `Request failed (${error.response.status}).` : 'Cannot reach the server. Please try again.');
