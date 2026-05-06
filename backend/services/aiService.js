const OpenAI = require('openai');

let openai = null;

// Lazily initialise — graceful if key not set
const getClient = () => {
  if (!openai && process.env.OPENAI_API_KEY) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openai;
};

/**
 * GovIntel AI Service — Intent & Entity Extraction
 *
 * Uses OpenAI GPT-3.5-turbo to:
 * 1. Detect user intent from free text
 * 2. Extract profile entities (income, occupation, gender, state, category)
 *
 * Falls back to null gracefully if AI is unavailable.
 */

const SYSTEM_PROMPT = `You are GovIntel Assistant's parsing engine. Extract structured data from user messages about Indian government scheme eligibility.

Return ONLY valid JSON with this exact shape:
{
  "intent": "scheme_search" | "greeting" | "help" | "clarification" | "unknown",
  "entities": {
    "income": <number or null>,
    "occupation": <string or null>,
    "gender": "male" | "female" | "other" | null,
    "state": <Indian state name or null>,
    "category": "general" | "sc" | "st" | "obc" | "ews" | null,
    "age": <number or null>
  },
  "clarificationNeeded": <boolean>,
  "clarificationQuestion": <string or null>
}

Rules:
- Income: convert annual figures only. "5 lakh" = 500000
- Occupation examples: farmer, student, entrepreneur, government employee, self-employed, daily wager, unemployed
- Extract state names in English (e.g., "Maharashtra", "Uttar Pradesh")
- If message is a greeting or off-topic, set intent to "greeting" or "unknown"
- If critical info is missing for scheme search, set clarificationNeeded = true`;

/**
 * Parse user message using AI
 * @param {string} message - raw user text
 * @param {Object} existingProfile - already known profile fields
 * @returns {Promise<Object|null>} parsed JSON or null on failure
 */
const parseUserMessage = async (message, existingProfile = {}) => {
  const client = getClient();

  if (!client) {
    console.log('[GovIntel] AI service not configured — using fallback parsing');
    return fallbackParse(message);
  }

  try {
    const contextStr = Object.keys(existingProfile).length
      ? `Known user profile: ${JSON.stringify(existingProfile)}\n\n`
      : '';

    const completion = await client.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `${contextStr}User message: "${message}"` },
      ],
      temperature: 0.1,
      max_tokens: 300,
      response_format: { type: 'json_object' },
    });

    const raw = completion.choices[0]?.message?.content;
    return JSON.parse(raw);
  } catch (error) {
    console.error('[GovIntel] AI parsing error:', error.message);
    return fallbackParse(message);
  }
};

/**
 * GovIntel — Fallback rule-based parser (no AI required)
 * Extracts basic entities with regex patterns
 * @param {string} message
 * @returns {Object}
 */
const fallbackParse = (message) => {
  const lower = message.toLowerCase();
  const entities = {
    income: null,
    occupation: null,
    gender: null,
    state: null,
    category: null,
    age: null,
  };

  // Income patterns
  const incomeMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lac)/);
  if (incomeMatch) entities.income = parseFloat(incomeMatch[1]) * 100000;
  const directIncome = lower.match(/(?:earn|income|salary|make)[^\d]*(\d{4,7})/);
  if (directIncome && !entities.income) entities.income = parseInt(directIncome[1]);

  // Occupation
  const occupations = ['farmer', 'student', 'entrepreneur', 'self-employed', 'government employee', 'daily wager', 'unemployed', 'teacher', 'doctor', 'worker', 'fisherman', 'artisan'];
  for (const occ of occupations) {
    if (lower.includes(occ)) { entities.occupation = occ; break; }
  }

  // Gender
  if (lower.includes('female') || lower.includes('woman') || lower.includes('women')) entities.gender = 'female';
  else if (lower.includes('male') || lower.includes('man') || lower.includes('men')) entities.gender = 'male';

  // Category
  const categories = ['sc', 'st', 'obc', 'ews', 'general'];
  for (const cat of categories) {
    if (lower.includes(cat)) { entities.category = cat; break; }
  }

  // Age
  const ageMatch = lower.match(/(\d{1,2})\s*(?:years?\s*old|yr)/);
  if (ageMatch) entities.age = parseInt(ageMatch[1]);

  // Indian states
  const states = ['maharashtra','delhi','karnataka','tamil nadu','uttar pradesh','rajasthan','gujarat','kerala','west bengal','andhra pradesh','telangana','madhya pradesh','bihar','punjab','haryana','odisha','assam','jharkhand','chhattisgarh','uttarakhand','himachal pradesh','goa','manipur','meghalaya','tripura','sikkim','nagaland','arunachal pradesh','mizoram'];
  for (const state of states) {
    if (lower.includes(state)) {
      entities.state = state.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      break;
    }
  }

  // Determine intent
  const greetings = ['hi', 'hello', 'hey', 'namaste', 'good morning', 'good evening'];
  const isGreeting = greetings.some(g => lower.trim().startsWith(g));
  const hasSearchIntent = lower.includes('scheme') || lower.includes('benefit') || lower.includes('help') || lower.includes('eligib') || lower.includes('subsid') || Object.values(entities).some(v => v !== null);

  const intent = isGreeting ? 'greeting' : hasSearchIntent ? 'scheme_search' : 'unknown';

  const filledFields = Object.values(entities).filter(v => v !== null).length;
  const clarificationNeeded = intent === 'scheme_search' && filledFields === 0;

  return {
    intent,
    entities,
    clarificationNeeded,
    clarificationQuestion: clarificationNeeded
      ? "To find the best schemes for you, could you tell me your occupation, annual income, and which state you're from?"
      : null,
    source: 'fallback',
  };
};

module.exports = { parseUserMessage };
