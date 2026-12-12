const express = require("express");
const {
  getAllUsers,
  getAUser,
  updateUser,
  deleteUser,
} = require("../controller/userController");
const {
  protect,
  authorizeRoles,
  ownProfileOrAdmin,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, authorizeRoles("ADMIN"), getAllUsers);
router.get("/:id", protect, ownProfileOrAdmin, getAUser);
router.patch("/:id", protect, ownProfileOrAdmin, updateUser);
router.delete("/:id", protect, authorizeRoles("ADMIN"), deleteUser);

module.exports = router;
