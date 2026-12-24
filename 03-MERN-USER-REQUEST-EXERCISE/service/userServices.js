
const mongoose = require("mongoose");
const User = require("../model/userSchema");
const Request = require("../model/Request");

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// GET ALL USERS
const getAllUsers = async () => {
  return await User.find();
};

// GET USER BY ID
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

// GET ALL LOAN REQUESTS OF A USER
const getUserRequests = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError("Invalid user id", 400);
  }

  const user = await User.findById(id);

  if (!user) {
    throw createHttpError("User not found", 404);
  }

  return await Request.find({ user: id })
    .populate("user", "name email")
    .populate("reviewedBy", "name email");
};

// UPDATE USER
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

  const user = await User.findById(id);

  if (!user) {
    throw createHttpError("User not found", 404);
  }

  Object.assign(user, updates);
  await user.save();

  return user;
};

// DELETE USER AND THEIR LOAN REQUESTS
const deleteUser = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError("Invalid user id", 400);
  }

  const user = await User.findById(id);

  if (!user) {
    throw createHttpError("User not found", 404);
  }

  if (user.role === "ADMIN") {
    throw createHttpError("ADMIN accounts cannot be deleted", 403);
  }

  const result = await Request.deleteMany({ user: id });

  await User.findByIdAndDelete(id);

  return {
    deletedUser: user,
    deletedRequestCount: result.deletedCount,
    deletedRequests: result.deletedCount,
  };
};

module.exports = {
  getAllUsers,
  getUserById,
  getUserRequests,
  updateUser,
  deleteUser,
};
