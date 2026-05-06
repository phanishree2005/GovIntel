const mongoose = require('mongoose');

const schemeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Scheme name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'agriculture',
        'education',
        'health',
        'housing',
        'women',
        'youth',
        'elderly',
        'entrepreneur',
        'pension',
        'skill',
        'financial',
        'rural',
        'urban',
      ],
      index: true,
    },
    description: {
      type: String,
      required: true,
    },
    eligibility: {
      minIncome: { type: Number, default: 0 },
      maxIncome: { type: Number, default: Infinity },
      occupations: {
        type: [String],
        index: true,
        default: [],
      },
      gender: {
        type: String,
        enum: ['male', 'female', 'all'],
        default: 'all',
      },
      states: { type: [String], default: [] }, // empty = all India
      categories: {
        type: [String],
        enum: ['general', 'sc', 'st', 'obc', 'ews', 'all'],
        default: ['all'],
      },
      minAge: { type: Number, default: 0 },
      maxAge: { type: Number, default: 100 },
    },
    benefits: {
      type: String,
      required: true,
    },
    requiredDocuments: [String],
    applicationProcess: String,
    officialLink: String,
    isActive: { type: Boolean, default: true, index: true },
    searchCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Compound index for income-based filtering
schemeSchema.index({ 'eligibility.minIncome': 1, 'eligibility.maxIncome': 1 });
schemeSchema.index({ category: 1, isActive: 1 });
schemeSchema.index({ searchCount: -1 });

module.exports = mongoose.model('Scheme', schemeSchema);
