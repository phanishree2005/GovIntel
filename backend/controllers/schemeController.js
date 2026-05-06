const { matchSchemes } = require('../services/matchingEngine');
const { getSchemes, getSchemeById, createScheme, updateScheme, deleteScheme, restoreScheme } = require('../services/schemeService');
const User = require('../models/User');
const { successResponse } = require('../utils/response');

/**
 * GovIntel Scheme Controller
 */

/** GET /api/schemes */
const listSchemes = async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 12, showInactive } = req.query;
    const isActive = showInactive === 'true' ? undefined : true;
    const result = await getSchemes({ category, search, isActive, page: parseInt(page), limit: parseInt(limit) });
    successResponse(res, 200, 'Schemes fetched.', result.schemes, {
      total: result.total,
      page: result.page,
      totalPages: result.totalPages,
      limit: parseInt(limit),
    });
  } catch (err) {
    next(err);
  }
};

/** GET /api/schemes/:id */
const getScheme = async (req, res, next) => {
  try {
    const scheme = await getSchemeById(req.params.id);
    successResponse(res, 200, 'Scheme fetched.', scheme);
  } catch (err) {
    next(err);
  }
};

/** POST /api/match */
const matchSchemesHandler = async (req, res, next) => {
  try {
    const profile = req.body;
    const { page = 1, limit = 20 } = req.query;
    const result = await matchSchemes(profile, { page: parseInt(page), limit: parseInt(limit) });

    // Save search history if logged in
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, {
        $push: {
          searchHistory: {
            $each: [{ query: 'direct_match', profile, resultsCount: result.total }],
            $slice: -20,
          },
        },
      });
    }

    const message = result.total > 0
      ? `GovIntel found ${result.total} scheme${result.total !== 1 ? 's' : ''} matching your profile.`
      : "GovIntel couldn't find schemes for this profile — try adjusting your details.";

    successResponse(res, 200, message, result.schemes, {
      total: result.total,
      page: parseInt(page),
    });
  } catch (err) {
    next(err);
  }
};

/** POST /api/schemes/bookmark */
const bookmarkScheme = async (req, res, next) => {
  try {
    const { schemeId } = req.body;
    const user = await User.findById(req.user._id);
    const alreadySaved = user.savedSchemes.includes(schemeId);

    if (alreadySaved) {
      user.savedSchemes = user.savedSchemes.filter(id => id.toString() !== schemeId);
      await user.save();
      return successResponse(res, 200, 'Scheme removed from bookmarks.', { saved: false });
    }

    user.savedSchemes.push(schemeId);
    await user.save();
    successResponse(res, 200, 'Scheme bookmarked successfully.', { saved: true });
  } catch (err) {
    next(err);
  }
};

/** POST /api/schemes (admin) */
const createSchemeHandler = async (req, res, next) => {
  try {
    const scheme = await createScheme(req.body);
    successResponse(res, 201, 'Scheme created successfully.', scheme);
  } catch (err) {
    next(err);
  }
};

/** PUT /api/schemes/:id (admin) */
const updateSchemeHandler = async (req, res, next) => {
  try {
    const scheme = await updateScheme(req.params.id, req.body);
    successResponse(res, 200, 'Scheme updated successfully.', scheme);
  } catch (err) {
    next(err);
  }
};

/** DELETE /api/schemes/:id (admin soft-delete) */
const deleteSchemeHandler = async (req, res, next) => {
  try {
    await deleteScheme(req.params.id);
    successResponse(res, 200, 'Scheme deactivated successfully.');
  } catch (err) {
    next(err);
  }
};

/** PATCH /api/schemes/:id/restore (admin) */
const restoreSchemeHandler = async (req, res, next) => {
  try {
    const scheme = await restoreScheme(req.params.id);
    successResponse(res, 200, 'Scheme restored successfully.', scheme);
  } catch (err) {
    next(err);
  }
};

module.exports = { listSchemes, getScheme, matchSchemesHandler, bookmarkScheme, createSchemeHandler, updateSchemeHandler, deleteSchemeHandler, restoreSchemeHandler };
