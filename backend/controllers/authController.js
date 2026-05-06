const { registerUser, loginUser, refreshAccessToken } = require('../services/authService');
const { setAuthCookies, clearAuthCookies } = require('../utils/jwt');
const { successResponse } = require('../utils/response');

/**
 * GovIntel Auth Controller
 */

const register = async (req, res, next) => {
  try {
    const { user, accessToken, refreshToken } = await registerUser(req.body);
    setAuthCookies(res, accessToken, refreshToken);

    successResponse(res, 201, 'Account created successfully. Welcome to GovIntel!', {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile,
      },
    });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { user, accessToken, refreshToken, isFirstLogin } = await loginUser(req.body);
    setAuthCookies(res, accessToken, refreshToken);

    const message = isFirstLogin
      ? `Welcome to GovIntel, ${user.name}. Let's find the schemes you qualify for.`
      : `Welcome back, ${user.name}!`;

    successResponse(res, 200, message, {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile,
        isFirstLogin,
      },
    });
  } catch (err) {
    next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    clearAuthCookies(res);
    successResponse(res, 200, 'Logged out successfully.');
  } catch (err) {
    next(err);
  }
};

const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    const { accessToken } = await refreshAccessToken(token);
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 15 * 60 * 1000,
    });
    successResponse(res, 200, 'Token refreshed.');
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res, next) => {
  try {
    successResponse(res, 200, 'User fetched successfully.', { user: req.user });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, logout, refreshToken, getMe };
