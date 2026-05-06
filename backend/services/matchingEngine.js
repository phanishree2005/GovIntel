const Scheme = require('../models/Scheme');

/**
 * GovIntel Matching Engine — scores schemes by user profile
 *
 * Pipeline:
 * 1. Filter by hard constraints (income, gender, occupation, category, state)
 * 2. Score remaining schemes by relevance weight
 * 3. Rank and return top N with a `relevanceScore` field
 *
 * This engine works independently of any AI service.
 */

/**
 * Build MongoDB filter query from profile
 * @param {Object} profile - { income, occupation, gender, state, category, age }
 * @returns {Object} MongoDB filter
 */
const buildFilterQuery = (profile) => {
  const { income, occupation, gender, state, category, age } = profile;
  const query = { isActive: true };

  // Income filter
  if (income !== undefined && income !== null) {
    query['eligibility.minIncome'] = { $lte: income };
    query['eligibility.maxIncome'] = { $gte: income };
  }

  // Gender filter
  if (gender) {
    query['eligibility.gender'] = { $in: [gender, 'all'] };
  }

  // Age filter
  if (age !== undefined && age !== null) {
    query['eligibility.minAge'] = { $lte: age };
    query['eligibility.maxAge'] = { $gte: age };
  }

  return query;
};

/**
 * Score a single scheme against the user profile
 * Higher weight = more exact match
 * @param {Object} scheme - Mongoose scheme document
 * @param {Object} profile - user profile
 * @returns {number} relevanceScore (0–100)
 */
const scoreScheme = (scheme, profile) => {
  let score = 50; // base score
  const { income, occupation, gender, state, category, age } = profile;
  const e = scheme.eligibility;

  // Income scoring: closer to middle of range = higher score
  if (income !== undefined && income !== null && e.maxIncome < 10000000) {
    const rangeSize = e.maxIncome - e.minIncome;
    if (rangeSize > 0) {
      const midpoint = (e.minIncome + e.maxIncome) / 2;
      const distance = Math.abs(income - midpoint) / rangeSize;
      score += Math.round((1 - distance) * 15);
    }
  }

  // Occupation scoring
  if (occupation && e.occupations.length > 0) {
    const occ = occupation.toLowerCase();
    const exactMatch = e.occupations.some((o) => o.toLowerCase() === occ);
    const partialMatch = e.occupations.some((o) => o.toLowerCase().includes(occ) || occ.includes(o.toLowerCase()));
    if (exactMatch) score += 20;
    else if (partialMatch) score += 10;
  } else if (!occupation && e.occupations.length === 0) {
    score += 10; // universal scheme
  }

  // Category scoring
  if (category && e.categories.length > 0) {
    const cat = category.toLowerCase();
    if (e.categories.includes(cat)) score += 15;
    else if (e.categories.includes('all')) score += 5;
  } else if (e.categories.includes('all')) {
    score += 5;
  }

  // State scoring
  if (state && e.states.length > 0) {
    const st = state.toLowerCase();
    const stateMatch = e.states.some((s) => s.toLowerCase() === st);
    if (stateMatch) score += 15;
  } else if (e.states.length === 0) {
    score += 8; // national scheme — applies everywhere
  }

  // Gender scoring
  if (gender && e.gender !== 'all') {
    if (e.gender === gender) score += 10;
  } else if (e.gender === 'all') {
    score += 5;
  }

  // Penalise if scheme is gender-restricted and profile doesn't match
  if (gender && e.gender !== 'all' && e.gender !== gender) {
    score -= 50; // will be filtered out
  }

  return Math.min(100, Math.max(0, score));
};

/**
 * GovIntel Matching Engine — main entry point
 * @param {Object} profile - user profile from chat or direct form
 * @param {Object} options - { limit, page }
 * @returns {Promise<{ schemes: Array, total: number }>}
 */
const matchSchemes = async (profile, options = {}) => {
  const { limit = 20, page = 1 } = options;

  // Step 1: Filter with MongoDB query
  const filterQuery = buildFilterQuery(profile);
  const allSchemes = await Scheme.find(filterQuery).lean();

  // Step 2: Score each scheme
  const scored = allSchemes.map((scheme) => ({
    ...scheme,
    relevanceScore: scoreScheme(scheme, profile),
  }));

  // Step 3: Filter out negative-score items (hard-fail gender mismatch etc.)
  const valid = scored.filter((s) => s.relevanceScore > 0);

  // Step 4: Sort by relevance descending
  valid.sort((a, b) => b.relevanceScore - a.relevanceScore);

  // Step 5: Pagination
  const total = valid.length;
  const start = (page - 1) * limit;
  const paginated = valid.slice(start, start + limit);

  return { schemes: paginated, total };
};

module.exports = { matchSchemes };
