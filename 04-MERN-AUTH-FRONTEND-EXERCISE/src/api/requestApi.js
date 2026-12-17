import axiosClient from "./axiosClient";

export const getRequests = (isAdmin) =>
  axiosClient.get(isAdmin ? "/requests" : "/requests/my");

export const createRequest = (requestData) =>
  axiosClient.post("/requests", requestData);

export const updateRequest = (requestId, requestData) =>
  axiosClient.patch(`/requests/${requestId}`, requestData);

export const cancelRequest = (requestId) =>
  axiosClient.patch(`/requests/${requestId}/cancel`);

export const updateRequestStatus = (requestId, updateData) =>
  axiosClient.patch(`/requests/${requestId}/status`, updateData);
