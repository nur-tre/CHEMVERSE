import { sendSuccess } from '../utils/response.js';
import { asyncHandler } from '../utils/AppError.js';
import { voiceAssistant } from '../services/ai.js';
import { getModelInfo } from '../services/gemini.js';
import { mailStatus } from '../services/mail.js';
import { logActivity } from '../services/activity.js';

export const status = asyncHandler(async (_req, res) => {
  sendSuccess(res, {
    ai: getModelInfo(),
    mail: mailStatus(),
  });
});

export const voice = asyncHandler(async (req, res) => {
  const { text, language, mode } = req.body;
  const result = await voiceAssistant({ text, language, mode });
  await logActivity({ user: req.user, action: 'voice_assistant', category: 'ai', details: { mode, language, tokens: result.totalTokens } });
  sendSuccess(res, { reply: result.text, usage: { totalTokens: result.totalTokens } });
});
