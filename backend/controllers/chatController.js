const { parseUserMessage } = require('../services/aiService');
const { matchSchemes } = require('../services/matchingEngine');
const User = require('../models/User');
const { successResponse } = require('../utils/response');

/**
 * GovIntel Chat Controller
 * Handles conversational scheme discovery
 */

/**
 * Process a chat message
 * POST /api/chat
 */
const chat = async (req, res, next) => {
  try {
    const { message, sessionId, profile: existingProfile = {} } = req.body;

    // Step 1: Parse intent and entities via AI (or fallback)
    const parsed = await parseUserMessage(message, existingProfile);

    // Step 2: Merge with existing session profile
    const mergedProfile = { ...existingProfile };
    if (parsed.entities) {
      Object.entries(parsed.entities).forEach(([key, val]) => {
        if (val !== null && val !== undefined) mergedProfile[key] = val;
      });
    }

    let schemes = [];
    let totalFound = 0;
    let responseMessage = '';
    let suggestions = [];

    if (parsed.intent === 'greeting') {
      responseMessage = "Namaste! 🙏 I'm GovIntel Assistant. I can help you discover government schemes you're eligible for. Tell me a bit about yourself — your occupation, income, and state.";
      suggestions = ['I am a farmer', 'I am a student', 'I am an entrepreneur', 'Show all schemes'];
    } else if (parsed.clarificationNeeded) {
      responseMessage = parsed.clarificationQuestion || "Could you tell me more about yourself? Your occupation, income, and state will help me find the best schemes for you.";
      suggestions = ['I am a farmer', 'Income below 2 lakh', 'I am from Maharashtra', 'I belong to SC/ST category'];
    } else if (parsed.intent === 'scheme_search' || Object.values(mergedProfile).some(v => v !== null)) {
      // Step 3: Run GovIntel Matching Engine
      const result = await matchSchemes(mergedProfile, { limit: 5 });
      schemes = result.schemes;
      totalFound = result.total;

      if (totalFound > 0) {
        responseMessage = `GovIntel found ${totalFound} scheme${totalFound !== 1 ? 's' : ''} matching your profile. Here are the top results:`;
      } else {
        responseMessage = "GovIntel couldn't find schemes for this profile — try adjusting your details.";
        suggestions = ['Change income range', 'Try different occupation', 'Show all schemes'];
      }
    } else {
      responseMessage = "I'm here to help you find government schemes. Could you tell me about your occupation and annual income?";
      suggestions = ['I am a farmer', 'I am a student', 'I need housing assistance', 'I am an entrepreneur'];
    }

    // Step 4: Save to search history if user is logged in
    if (req.user && parsed.intent === 'scheme_search') {
      await User.findByIdAndUpdate(req.user._id, {
        $push: {
          searchHistory: {
            $each: [{ query: message, profile: mergedProfile, resultsCount: totalFound }],
            $slice: -20,
          },
        },
      });
    }

    successResponse(res, 200, 'Chat processed.', {
      message: responseMessage,
      intent: parsed.intent,
      profile: mergedProfile,
      schemes: schemes.slice(0, 5),
      totalFound,
      suggestions,
      sessionId: sessionId || `session_${Date.now()}`,
      aiSource: parsed.source || 'openai',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { chat };
