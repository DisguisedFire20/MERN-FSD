
const express = require("express");

const {
  getAllUsers,
  getAUser,
  updateUser,
  getUserRequests,
  deleteUser,
} = require("../controller/userController");

const {
  protect,
  authorizeRoles,
  ownProfileOrAdmin,
} = require("../middleware/authMiddleware");

const router = express.Router();

// ADMIN: GET ALL USERS
router.get("/", protect, authorizeRoles("ADMIN"), getAllUsers);

// ADMIN: GET ALL REQUESTS OF A USER
router.get(
  "/:id/requests",
  protect,
  authorizeRoles("ADMIN"),
  getUserRequests
);

// USER OR ADMIN: GET USER PROFILE
router.get("/:id", protect, ownProfileOrAdmin, getAUser);

// USER OR ADMIN: UPDATE USER PROFILE
router.patch("/:id", protect, ownProfileOrAdmin, updateUser);

// ADMIN: DELETE USER AND ASSOCIATED REQUESTS
router.delete("/:id", protect, authorizeRoles("ADMIN"), deleteUser);

module.exports = router;
