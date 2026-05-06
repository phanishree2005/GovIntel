const User = require('../models/User');
const { generateAccessToken, generateRefreshToken, setAuthCookies, clearAuthCookies } = require('../utils/jwt');
const jwt = require('jsonwebtoken');

/**
 * GovIntel Auth Service — handles registration, login, logout, and token refresh
 */

/**
 * Register a new user
 * @param {Object} data - { name, email, password }
 * @returns {Promise<{ user, accessToken, refreshToken }>}
 */
const registerUser = async ({ name, email, password }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    const err = new Error('An account with this email already exists.');
    err.statusCode = 409;
    throw err;
  }

  const user = await User.create({ name, email, password });
  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);

  user.refreshToken = refreshToken;
  await user.save();

  return { user, accessToken, refreshToken };
};

/**
 * Login an existing user
 * @param {Object} data - { email, password }
 * @returns {Promise<{ user, accessToken, refreshToken, isFirstLogin }>}
 */
const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password +refreshToken');
  if (!user) {
    const err = new Error('Invalid email or password.');
    err.statusCode = 401;
    throw err;
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const err = new Error('Invalid email or password.');
    err.statusCode = 401;
    throw err;
  }

  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);

  const isFirstLogin = user.isFirstLogin;
  user.refreshToken = refreshToken;
  if (isFirstLogin) user.isFirstLogin = false;
  await user.save();

  return { user, accessToken, refreshToken, isFirstLogin };
};

/**
 * Refresh access token using refresh token cookie
 * @param {string} refreshToken
 * @returns {Promise<{ accessToken }>}
 */
const refreshAccessToken = async (refreshToken) => {
  if (!refreshToken) {
    const err = new Error('No refresh token provided.');
    err.statusCode = 401;
    throw err;
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    const err = new Error('Invalid or expired refresh token. Please log in again.');
    err.statusCode = 401;
    throw err;
  }

  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user || user.refreshToken !== refreshToken) {
    const err = new Error('Refresh token mismatch. Please log in again.');
    err.statusCode = 401;
    throw err;
  }

  const accessToken = generateAccessToken(user._id, user.role);
  return { accessToken };
};

module.exports = { registerUser, loginUser, refreshAccessToken };
