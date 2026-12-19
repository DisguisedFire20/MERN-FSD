const authService = require('../service/authServices');
const { cookieOptions, generateToken } = require('../utils/generateToken');

async function register(req, res, next) {
  try {
    const user = await authService.register(req.body || {});
    return res.status(201).json({ success: true, message: 'User registered successfully', data: user });
  } catch (error) { return next(error); }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password are required' });
    const user = await authService.findByEmail(email);
    if (!user) return res.status(404).json({ success: false, message: 'User not found with this email' });
    if (!(await user.comparePassword(password))) return res.status(401).json({ success: false, message: 'Incorrect password' });
    res.cookie('token', generateToken(user._id), cookieOptions);
    return res.status(200).json({ success: true, message: 'Login successful', data: authService.publicUser(user) });
  } catch (error) { return next(error); }
}

function logout(req, res) {
  const options = { ...cookieOptions };
  delete options.maxAge;
  res.clearCookie('token', options);
  return res.status(200).json({ success: true, message: 'Logged out successfully' });
}

function me(req, res) {
  return res.status(200).json({ success: true, data: authService.publicUser(req.user) });
}

module.exports = { register, login, logout, me };
