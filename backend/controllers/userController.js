const User = require('../models/User');
const { successResponse } = require('../utils/response');

/**
 * GovIntel User/Profile Controller
 */

/** GET /api/profile */
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('savedSchemes', 'name slug category description benefits')
      .select('-password -refreshToken');
    successResponse(res, 200, 'Profile fetched.', { user });
  } catch (err) {
    next(err);
  }
};

/** PUT /api/profile */
const updateProfile = async (req, res, next) => {
  try {
    const { name, profile } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (profile) updates.profile = { ...req.user.profile, ...profile };

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true }).select('-password -refreshToken');
    successResponse(res, 200, 'Profile updated successfully.', { user });
  } catch (err) {
    next(err);
  }
};

/** GET /api/profile/history */
const getSearchHistory = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('searchHistory');
    successResponse(res, 200, 'Search history fetched.', { history: user.searchHistory.reverse() });
  } catch (err) {
    next(err);
  }
};

module.exports = { getProfile, updateProfile, getSearchHistory };
