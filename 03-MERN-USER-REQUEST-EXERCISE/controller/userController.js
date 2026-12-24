
const userService = require("../service/userServices");

// GET ALL USERS
const getAllUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers();

    res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// GET A SINGLE USER
const getAUser = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);

    res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE USER
const updateUser = async (req, res, next) => {
  try {
    const updatedUser = await userService.updateUser(
      req.params.id,
      req.body,
      req.user
    );

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL REQUESTS OF A PARTICULAR USER (ADMIN)
const getUserRequests = async (req, res, next) => {
  try {
    const requests = await userService.getUserRequests(req.params.id);

    res.status(200).json({
      success: true,
      message: "User requests fetched successfully",
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE USER AND ASSOCIATED REQUESTS (ADMIN)
const deleteUser = async (req, res, next) => {
  try {
    const result = await userService.deleteUser(req.params.id);

    res.status(200).json({
      success: true,
      message: "User and associated requests deleted successfully",
      deletedUser: {
        id: result.deletedUser._id,
        name: result.deletedUser.name,
        email: result.deletedUser.email,
      },
      deletedRequestCount: result.deletedRequestCount,
      deletedRequests: result.deletedRequests,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  getAUser,
  updateUser,
  getUserRequests,
  deleteUser,
};
