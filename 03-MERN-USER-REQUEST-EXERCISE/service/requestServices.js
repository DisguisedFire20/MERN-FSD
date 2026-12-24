
const Request = require("../model/Request");

const editableFields = [
  "loanType",
  "amount",
  "tenureMonths",
  "purpose",
];
const loanTypes = ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"];

const createHttpError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const validateRequestBody = (
  body,
  { partial = false, ignoredFields = [] } = {}
) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw createHttpError("Request body must be an object");
  }

  const fields = Object.keys(body);
  const unsupportedField = fields.find(
    (field) =>
      !editableFields.includes(field) && !ignoredFields.includes(field)
  );

  if (unsupportedField) {
    throw createHttpError(`Field '${unsupportedField}' cannot be changed`);
  }

  if (partial && fields.length === 0) {
    throw createHttpError("At least one request field is required");
  }

  if (!partial) {
    const missingField = editableFields.find(
      (field) => body[field] === undefined || body[field] === null
    );

    if (missingField) {
      throw createHttpError(`${missingField} is required`);
    }
  }

  if (
    body.loanType !== undefined &&
    !loanTypes.includes(body.loanType)
  ) {
    throw createHttpError("Invalid loan type");
  }

  if (
    body.amount !== undefined &&
    (typeof body.amount !== "number" ||
      !Number.isFinite(body.amount) ||
      body.amount < 10000 ||
      body.amount > 10000000)
  ) {
    throw createHttpError("Loan amount must be between 10000 and 10000000");
  }

  if (
    body.tenureMonths !== undefined &&
    (typeof body.tenureMonths !== "number" ||
      !Number.isInteger(body.tenureMonths) ||
      body.tenureMonths < 6 ||
      body.tenureMonths > 360)
  ) {
    throw createHttpError("Loan tenure must be a whole number between 6 and 360 months");
  }

  if (body.purpose !== undefined) {
    if (typeof body.purpose !== "string") {
      throw createHttpError("Loan purpose must be a string");
    }

    const purpose = body.purpose.trim();
    if (purpose.length < 10 || purpose.length > 200) {
      throw createHttpError("Loan purpose must contain 10 to 200 characters");
    }
  }
};

const validateRequestId = (requestId) => {
  if (
    typeof requestId !== "string" ||
    !/^[a-f\d]{24}$/i.test(requestId)
  ) {
    throw createHttpError("Invalid request id");
  }
};

// CREATE A NEW LOAN REQUEST
const createRequest = async (userId, requestData) => {
  validateRequestBody(requestData, {
    ignoredFields: ["user", "status", "reviewedBy"],
  });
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
  validateRequestId(requestId);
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
  validateRequestId(requestId);
  const request = await Request.findById(requestId);

  if (!request) {
    const error = new Error("Loan request not found");
    error.statusCode = 404;
    throw error;
  }

  if (request.user.toString() !== userId.toString()) {
    throw createHttpError("You are not allowed to modify this request", 403);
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
  validateRequestId(requestId);
  validateRequestBody(updateData, { partial: true });

  const request = await getUserRequest(requestId, userId);

  checkPendingStatus(request);

  editableFields.forEach((field) => {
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
const updateRequestStatus = async (requestId, adminId, updateData) => {
  validateRequestId(requestId);

  if (!updateData || typeof updateData !== "object" || Array.isArray(updateData)) {
    throw createHttpError("Request body must be an object");
  }

  const { status, remarks } = updateData;
  const unsupportedField = Object.keys(updateData).find(
    (field) => !["status", "remarks"].includes(field)
  );
  if (unsupportedField) {
    throw createHttpError(`Field '${unsupportedField}' cannot be changed`);
  }

  if (status === undefined) {
    throw createHttpError("Request status is required");
  }

  if (!["APPROVED", "REJECTED"].includes(status)) {
    throw createHttpError("Invalid request status");
  }

  if (remarks !== undefined && typeof remarks !== "string") {
    throw createHttpError("Remarks must be a string");
  }

  const request = await Request.findById(requestId);

  if (!request) {
    const error = new Error("Loan request not found");
    error.statusCode = 404;
    throw error;
  }

  checkPendingStatus(request);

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
