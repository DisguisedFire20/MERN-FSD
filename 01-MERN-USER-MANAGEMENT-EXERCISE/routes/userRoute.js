const express = require("express");
const {
  addUser,
  getAllUsers,
  getAUser,
  updateUser,
  deleteUser,
} = require("../controller/userController");

const router = express.Router();

router.post("/", addUser);
router.get("/", getAllUsers);
router.get("/:id", getAUser);
router.patch("/:id", updateUser);
router.delete("/:id", deleteUser);

module.exports = router;
