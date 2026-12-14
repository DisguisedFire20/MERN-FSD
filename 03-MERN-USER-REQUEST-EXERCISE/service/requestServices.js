
const Request = require("../model/Request");

// CREATE A NEW LOAN REQUEST
const createRequest = async (userId, requestData) => {
  const { loanType, amount, tenureMonths, purpose } = requestData;

  const request = await Request.create({
    user: userId,
    loanType,
    amount,
    tenureMonths,
    purpose,
    status: "PENDING",
  });

  return request;
};

// GET ALL REQUESTS CREATED BY A PARTICULAR USER
const getMyRequests = async (userId) => {
  const requests = await Request.find({ user: userId })
    .sort({ createdAt: -1 });

  return requests;
};

// GET ALL REQUESTS (ADMIN)
const getAllRequests = async () => {
  const requests = await Request.find()
    .populate("user", "name email")
    .populate("reviewedBy", "name email")
    .sort({ createdAt: -1 });

  return requests;
};

// GET A SINGLE REQUEST
const getRequestById = async (requestId) => {
  const request = await Request.findById(requestId)
    .populate("user", "name email")
    .populate("reviewedBy", "name email");

  if (!request) {
    const error = new Error("Loan request not found");
    error.statusCode = 404;
    throw error;
  }

  return request;
};

// GET REQUEST BELONGING TO A PARTICULAR USER
const getUserRequest = async (requestId, userId) => {
  const request = await Request.findOne({
    _id: requestId,
    user: userId,
  });

  if (!request) {
    const error = new Error("Loan request not found");
    error.statusCode = 404;
    throw error;
  }

  return request;
};

// CHECK WHETHER REQUEST IS STILL PENDING
const checkPendingStatus = (request) => {
  if (request.status !== "PENDING") {
    const error = new Error(
      `Cannot modify request because its status is ${request.status}`
    );

    error.statusCode = 409;
    throw error;
  }
};

// UPDATE A PENDING REQUEST
const updateRequest = async (requestId, userId, updateData) => {
  const request = await getUserRequest(requestId, userId);

  checkPendingStatus(request);

  const allowedFields = [
    "loanType",
    "amount",
    "tenureMonths",
    "purpose",
  ];

  allowedFields.forEach((field) => {
    if (updateData[field] !== undefined) {
      request[field] = updateData[field];
    }
  });

  await request.save();

  return request;
};

// CANCEL A PENDING REQUEST
const cancelRequest = async (requestId, userId) => {
  const request = await getUserRequest(requestId, userId);

  checkPendingStatus(request);

  request.status = "CANCELLED";

  await request.save();

  return request;
};

// APPROVE OR REJECT A REQUEST (ADMIN)
const updateRequestStatus = async (
  requestId,
  adminId,
  status,
  remarks
) => {
  const request = await Request.findById(requestId);

  if (!request) {
    const error = new Error("Loan request not found");
    error.statusCode = 404;
    throw error;
  }

  checkPendingStatus(request);

  if (!["APPROVED", "REJECTED"].includes(status)) {
    const error = new Error("Invalid request status");
    error.statusCode = 400;
    throw error;
  }

  if (status === "REJECTED" && !remarks?.trim()) {
    const error = new Error(
      "Remarks are required when rejecting a request"
    );

    error.statusCode = 400;
    throw error;
  }

  request.status = status;
  request.reviewedBy = adminId;
  request.remarks = remarks ? remarks.trim() : "";
  request.reviewedAt = new Date();

  await request.save();

  return request;
};

// EXPORT ALL SERVICE FUNCTIONS
module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  getUserRequest,
  updateRequest,
  cancelRequest,
  updateRequestStatus,
};
