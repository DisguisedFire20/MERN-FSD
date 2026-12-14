
const requestService = require("../service/requestServices");

// Helper to get the logged-in user's ID
const getUserId = (req) => {
  return req.user.id || req.user._id;
};

// CREATE A NEW LOAN REQUEST
const createRequest = async (req, res) => {
  try {
    const userId = getUserId(req);

    const request = await requestService.createRequest(
      userId,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Loan request created successfully",
      request,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL REQUESTS OF LOGGED-IN USER
const getMyRequests = async (req, res) => {
  try {
    const userId = getUserId(req);

    const requests = await requestService.getMyRequests(userId);

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL REQUESTS (ADMIN ONLY)
const getAllRequests = async (req, res) => {
  try {
    const requests = await requestService.getAllRequests();

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET A SINGLE REQUEST
// Owner or ADMIN can view it
const getRequestById = async (req, res) => {
  try {
    const request = await requestService.getRequestById(
      req.params.id
    );

    const userId = getUserId(req);
    const userRole = req.user.role;

    const requestOwnerId = request.user._id
      ? request.user._id.toString()
      : request.user.toString();

    if (
      userRole !== "ADMIN" &&
      requestOwnerId !== userId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to view this request",
      });
    }

    return res.status(200).json({
      success: true,
      request,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE A PENDING REQUEST
const updateRequest = async (req, res) => {
  try {
    const userId = getUserId(req);

    const request = await requestService.updateRequest(
      req.params.id,
      userId,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Loan request updated successfully",
      request,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message,
    });
  }
};

// CANCEL A PENDING REQUEST
const cancelRequest = async (req, res) => {
  try {
    const userId = getUserId(req);

    const request = await requestService.cancelRequest(
      req.params.id,
      userId
    );

    return res.status(200).json({
      success: true,
      message: "Loan request cancelled successfully",
      request,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message,
    });
  }
};

// APPROVE OR REJECT A REQUEST (ADMIN ONLY)
const updateRequestStatus = async (req, res) => {
  try {
    const adminId = getUserId(req);

    const { status, remarks } = req.body;

    const request = await requestService.updateRequestStatus(
      req.params.id,
      adminId,
      status,
      remarks
    );

    return res.status(200).json({
      success: true,
      message: `Loan request ${status.toLowerCase()} successfully`,
      request,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message,
    });
  }
};

// EXPORT CONTROLLER FUNCTIONS
module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateRequest,
  cancelRequest,
  updateRequestStatus,
};
