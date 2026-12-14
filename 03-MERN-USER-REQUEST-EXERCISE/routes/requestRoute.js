
const express = require("express");

const router = express.Router();

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateRequest,
  cancelRequest,
  updateRequestStatus,
} = require("../controller/requestController");

// USER ROUTES

// Create a loan request
router.post("/", protect, authorizeRoles("USER"), createRequest);

// Get logged-in user's requests
// Keep this BEFORE /:id
router.get("/my", protect, authorizeRoles("USER"), getMyRequests);

// Update a pending request
router.patch("/:id", protect, authorizeRoles("USER"), updateRequest);

// Cancel a pending request
router.patch(
  "/:id/cancel",
  protect,
  authorizeRoles("USER"),
  cancelRequest
);

// ADMIN ROUTES

// Get all loan requests
router.get("/", protect, authorizeRoles("ADMIN"), getAllRequests);

// Approve or reject a request
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("ADMIN"),
  updateRequestStatus
);

// USER OR ADMIN ROUTE

// Get one request
router.get(
  "/:id",
  protect,
  getRequestById
);

module.exports = router;
