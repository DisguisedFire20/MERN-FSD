import { axiosClient, responseData } from './axiosClient';

export const authApi = {
  register: (payload) => responseData(axiosClient.post('/auth/register', payload)),
  login: (payload) => responseData(axiosClient.post('/auth/login', payload)),
  logout: () => responseData(axiosClient.post('/auth/logout')),
  me: () => responseData(axiosClient.get('/auth/me')),
};
