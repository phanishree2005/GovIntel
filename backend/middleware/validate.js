const Joi = require('joi');

/**
 * GovIntel — Input Validation Middleware Factory
 * Validates req.body against a Joi schema
 */
const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
  if (error) {
    const messages = error.details.map((d) => d.message.replace(/"/g, '')).join(', ');
    return res.status(400).json({ success: false, message: messages });
  }
  req.body = value;
  next();
};

// Auth schemas
const registerSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

// Chat schema
const chatSchema = Joi.object({
  message: Joi.string().min(1).max(1000).required(),
  sessionId: Joi.string().optional(),
  profile: Joi.object({
    income: Joi.number().optional(),
    occupation: Joi.string().optional(),
    gender: Joi.string().valid('male', 'female', 'other').optional(),
    state: Joi.string().optional(),
    category: Joi.string().valid('general', 'sc', 'st', 'obc', 'ews').optional(),
  }).optional(),
});

// Match schema
const matchSchema = Joi.object({
  income: Joi.number().min(0).optional(),
  occupation: Joi.string().optional(),
  gender: Joi.string().valid('male', 'female', 'other').optional(),
  state: Joi.string().optional(),
  category: Joi.string().valid('general', 'sc', 'st', 'obc', 'ews').optional(),
  age: Joi.number().min(0).max(120).optional(),
});

// Scheme schema (admin)
const schemeSchema = Joi.object({
  name: Joi.string().min(2).required(),
  slug: Joi.string().lowercase().optional(),
  category: Joi.string()
    .valid('agriculture','education','health','housing','women','youth','elderly','entrepreneur','pension','skill','financial','rural','urban')
    .required(),
  description: Joi.string().min(10).required(),
  eligibility: Joi.object({
    minIncome: Joi.number().min(0).default(0),
    maxIncome: Joi.number().min(0).default(10000000),
    occupations: Joi.array().items(Joi.string()).default([]),
    gender: Joi.string().valid('male', 'female', 'all').default('all'),
    states: Joi.array().items(Joi.string()).default([]),
    categories: Joi.array().items(Joi.string().valid('general','sc','st','obc','ews','all')).default(['all']),
    minAge: Joi.number().min(0).default(0),
    maxAge: Joi.number().max(120).default(100),
  }).optional(),
  benefits: Joi.string().required(),
  requiredDocuments: Joi.array().items(Joi.string()).default([]),
  applicationProcess: Joi.string().optional(),
  officialLink: Joi.string().uri().optional(),
  isActive: Joi.boolean().default(true),
});

module.exports = {
  validate,
  registerSchema,
  loginSchema,
  chatSchema,
  matchSchema,
  schemeSchema,
};
