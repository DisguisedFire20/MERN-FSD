const mongoose = require("mongoose");
const User = require("../model/userSchema");

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const getAllUsers = async () => {
  return await User.find();
};

const getUserById = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError("Invalid user id", 400);
  }

  const user = await User.findById(id);
  if (!user) {
    throw createHttpError("User not found", 404);
  }

  return user;
};

const updateUser = async (id, updateData, currentUser) => {
  if (
    currentUser.role !== "ADMIN" &&
    updateData &&
    Object.prototype.hasOwnProperty.call(updateData, "role")
  ) {
    throw createHttpError("Only ADMIN can change a role", 403);
  }

  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError("Invalid user id", 400);
  }

  if (!updateData || Object.keys(updateData).length === 0) {
    throw createHttpError("No fields provided to update", 400);
  }

  const allowedFields = ["name", "email", "password", "age", "role"];
  const updates = {};

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(updateData, field)) {
      updates[field] = updateData[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw createHttpError("No fields provided to update", 400);
  }

  // Load document and call save() so Mongoose validation + pre("save") password hook run
  const user = await User.findById(id);
  if (!user) {
    throw createHttpError("User not found", 404);
  }

  Object.assign(user, updates);
  await user.save();

  return user;
};

const deleteUser = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError("Invalid user id", 400);
  }

  const deletedUser = await User.findByIdAndDelete(id);
  if (!deletedUser) {
    throw createHttpError("User not found", 404);
  }

  return deletedUser;
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};
