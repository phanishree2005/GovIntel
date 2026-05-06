const Scheme = require('../models/Scheme');

/**
 * GovIntel Scheme Service — CRUD and search operations
 */

/**
 * Get paginated list of schemes with optional filters
 */
const getSchemes = async ({ category, search, isActive = true, page = 1, limit = 12 }) => {
  const query = { isActive };
  if (category) query.category = category;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  const total = await Scheme.countDocuments(query);
  const schemes = await Scheme.find(query)
    .sort({ searchCount: -1, createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  return { schemes, total, page, totalPages: Math.ceil(total / limit) };
};

/**
 * Get a single scheme by id or slug
 */
const getSchemeById = async (id) => {
  const scheme = await Scheme.findById(id).lean();
  if (!scheme) {
    const err = new Error('Scheme not found.');
    err.statusCode = 404;
    throw err;
  }
  // Increment search count
  await Scheme.findByIdAndUpdate(id, { $inc: { searchCount: 1 } });
  return scheme;
};

/**
 * Create a new scheme (admin)
 */
const createScheme = async (data) => {
  // Auto-generate slug if not provided
  if (!data.slug) {
    data.slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  const scheme = await Scheme.create(data);
  return scheme;
};

/**
 * Update a scheme (admin)
 */
const updateScheme = async (id, data) => {
  const scheme = await Scheme.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!scheme) {
    const err = new Error('Scheme not found.');
    err.statusCode = 404;
    throw err;
  }
  return scheme;
};

/**
 * Soft-delete a scheme (admin)
 */
const deleteScheme = async (id) => {
  const scheme = await Scheme.findByIdAndUpdate(id, { isActive: false }, { new: true });
  if (!scheme) {
    const err = new Error('Scheme not found.');
    err.statusCode = 404;
    throw err;
  }
  return scheme;
};

/**
 * Restore a soft-deleted scheme (admin)
 */
const restoreScheme = async (id) => {
  const scheme = await Scheme.findByIdAndUpdate(id, { isActive: true }, { new: true });
  if (!scheme) {
    const err = new Error('Scheme not found.');
    err.statusCode = 404;
    throw err;
  }
  return scheme;
};

module.exports = { getSchemes, getSchemeById, createScheme, updateScheme, deleteScheme, restoreScheme };
