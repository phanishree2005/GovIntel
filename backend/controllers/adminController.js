const User = require('../models/User');
const Scheme = require('../models/Scheme');
const { successResponse } = require('../utils/response');

/**
 * GovIntel Admin Controller
 */

/** GET /api/admin/stats */
const getStats = async (req, res, next) => {
  try {
    const [totalSchemes, activeSchemes, totalUsers] = await Promise.all([
      Scheme.countDocuments(),
      Scheme.countDocuments({ isActive: true }),
      User.countDocuments({ role: 'user' }),
    ]);

    // Category distribution
    const categoryStats = await Scheme.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 }, searches: { $sum: '$searchCount' } } },
      { $sort: { searches: -1 } },
    ]);

    // Top schemes by search count
    const topSchemes = await Scheme.find({ isActive: true })
      .sort({ searchCount: -1 })
      .limit(5)
      .select('name category searchCount')
      .lean();

    // Recent users (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentUsers = await User.countDocuments({ createdAt: { $gte: sevenDaysAgo } });

    // Daily registrations for chart (last 7 days)
    const dailyRegistrations = await User.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const mostSearchedCategory = categoryStats[0]?._id || 'N/A';

    successResponse(res, 200, 'Admin stats fetched.', {
      overview: {
        totalSchemes,
        activeSchemes,
        totalUsers,
        recentUsers,
        mostSearchedCategory,
      },
      categoryStats: categoryStats.map(c => ({ name: c._id, count: c.count, searches: c.searches })),
      topSchemes,
      dailyRegistrations: dailyRegistrations.map(d => ({ date: d._id, users: d.count })),
    });
  } catch (err) {
    next(err);
  }
};

/** GET /api/admin/users */
const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password -refreshToken')
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .lean();

    successResponse(res, 200, 'Users fetched.', users, {
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getStats, getUsers };
