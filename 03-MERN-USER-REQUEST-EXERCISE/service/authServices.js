const User = require("../model/userSchema");
const generateToken = require("../utils/generateToken");

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const registerUser = async (userData) => {
  const { name, email, password, age } = userData || {};

  // Always force role to USER regardless of any role sent in request body
  const user = new User({
    name,
    email,
    password,
    age,
    role: "USER",
  });

  await user.save();
  return user;
};

const loginUser = async (credentials) => {
  const { email, password } = credentials || {};

  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    throw createHttpError("Email and password are required", 400);
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    "+password"
  );
  if (!user) {
    throw createHttpError("User not found with this email", 404);
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw createHttpError("Incorrect password", 401);
  }

  const token = generateToken(user._id);
  return { user, token };
};

module.exports = {
  registerUser,
  loginUser,
};
