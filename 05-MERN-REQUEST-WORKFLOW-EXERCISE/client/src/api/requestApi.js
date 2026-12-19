import { axiosClient, responseData } from './axiosClient';

export const requestApi = {
  mine: () => responseData(axiosClient.get('/requests/my')),
  all: () => responseData(axiosClient.get('/requests')),
  one: (id) => responseData(axiosClient.get(`/requests/${id}`)),
  create: (payload) => responseData(axiosClient.post('/requests', payload)),
  update: (id, payload) => responseData(axiosClient.patch(`/requests/${id}`, payload)),
  submit: (id) => responseData(axiosClient.patch(`/requests/${id}/submit`)),
  discard: (id) => responseData(axiosClient.delete(`/requests/${id}`)),
  cancel: (id) => responseData(axiosClient.patch(`/requests/${id}/cancel`)),
  decide: (id, payload) => responseData(axiosClient.patch(`/requests/${id}/status`, payload)),
};
