const authService = require("../service/authServices");

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const getCookieOptions = (includeMaxAge = true) => {
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
  };

  if (includeMaxAge) {
    options.maxAge = ONE_DAY_MS;
  }

  return options;
};

const register = async (req, res, next) => {
  try {
    const user = await authService.registerUser(req.body);
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { user, token } = await authService.loginUser(req.body);
    res.cookie("token", token, getCookieOptions(true));
    res.status(200).json({
      success: true,
      message: "Login successful",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const logout = (req, res) => {
  res.clearCookie("token", getCookieOptions(false));
  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

const getMe = (req, res) => {
  res.status(200).json({
    success: true,
    data: req.user,
  });
};

module.exports = {
  register,
  login,
  logout,
  getMe,
};
