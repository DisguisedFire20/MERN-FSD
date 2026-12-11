const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../model/userSchema");

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const createUser = async (userData) => {
  const { name, email, password, age, role } = userData || {};

  // Validate plain-text fields (especially plain password) before hashing
  const user = new User({ name, email, password, age, role });
  await user.validate();

  user.password = await bcrypt.hash(user.password, 10);

  const savedUser = await user.save({ validateBeforeSave: false });
  const userObject = savedUser.toObject();
  delete userObject.password;
  delete userObject.__v;

  return userObject;
};

const getAllUsers = async () => {
  return await User.find().select("-password -__v");
};

const getUserById = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError("Invalid user ID", 400);
  }

  const user = await User.findById(id).select("-password -__v");
  if (!user) {
    throw createHttpError("User not found", 404);
  }

  return user;
};

const updateUser = async (id, updateData) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError("Invalid user ID", 400);
  }

  if (!updateData || Object.keys(updateData).length === 0) {
    throw createHttpError("Request body cannot be empty", 400);
  }

  const allowedFields = ["name", "email", "password", "age", "role"];
  const updates = {};

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(updateData, field)) {
      updates[field] = updateData[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw createHttpError("No valid fields provided for update", 400);
  }

  // Validate only the fields sent in PATCH using plain-text values before hashing
  const tempUser = new User(updates);
  await tempUser.validate(Object.keys(updates));

  if (updates.password !== undefined) {
    updates.password = await bcrypt.hash(updates.password, 10);
  }

  const updatedUser = await User.findByIdAndUpdate(id, updates, {
    returnDocument: "after",
    runValidators: updates.password === undefined,
  }).select("-password -__v");

  if (!updatedUser) {
    throw createHttpError("User not found", 404);
  }

  return updatedUser;
};

const deleteUser = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError("Invalid user ID", 400);
  }

  const deletedUser = await User.findByIdAndDelete(id);
  if (!deletedUser) {
    throw createHttpError("User not found", 404);
  }

  return deletedUser;
};

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};
