import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

export const isGeminiConfigured = () => Boolean(env.geminiKey);

/**
 * Real Gemini API call. No hardcoded or fake responses — if credentials are
 * missing or the API fails, an explicit error is returned to the caller.
 */
export const generateRaw = async ({
  contents,
  model = env.geminiModel,
  temperature = 0.4,
  maxOutputTokens = 2048,
  json = false,
}) => {
  if (!env.geminiKey) {
    throw new AppError(
      'ChunmadimAI is unavailable: GEMINI_API_KEY is not configured on the server. Add it to server/.env to enable AI features.',
      503,
      { code: 'AI_KEY_MISSING' }
    );
  }

  if (!Array.isArray(contents) || !contents.length) {
    throw new AppError('Invalid AI request: no content provided.', 400);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);

  try {
    const response = await fetch(
      `${BASE}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(env.geminiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature,
            maxOutputTokens,
            ...(json ? { responseMimeType: 'application/json' } : {}),
          },
          safetySettings: [
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
          ],
        }),
      }
    );

    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
      const apiMessage = body?.error?.message || `Gemini API returned ${response.status}`;
      throw new AppError(`AI request failed: ${apiMessage}`, response.status === 400 ? 400 : 502, {
        code: 'AI_API_ERROR',
      });
    }

    const candidate = body.candidates?.[0];
    if (!candidate || candidate.finishReason === 'SAFETY') {
      throw new AppError('The AI could not produce a safe response for this request.', 422, {
        code: 'AI_BLOCKED',
      });
    }

    const text = (candidate.content?.parts || [])
      .map((part) => part.text || '')
      .join('\n')
      .trim();

    if (!text) {
      throw new AppError('The AI returned an empty response. Please try again.', 502, {
        code: 'AI_EMPTY',
      });
    }

    return {
      text,
      model: body.modelVersion || model,
      promptTokens: body.usageMetadata?.promptTokenCount || 0,
      completionTokens: body.usageMetadata?.candidatesTokenCount || 0,
      totalTokens: body.usageMetadata?.totalTokenCount || 0,
    };
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (error.name === 'AbortError') {
      throw new AppError('AI request timed out. Please try again.', 504, { code: 'AI_TIMEOUT' });
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
};

export const generateContent = async ({ prompt, parts, ...options }) =>
  generateRaw({
    ...options,
    contents: parts
      ? [{ role: 'user', parts }]
      : [{ role: 'user', parts: [{ text: prompt }] }],
  });

export const generateJSON = async (options) => {
  const result = await generateContent({ ...options, json: true, temperature: options.temperature ?? 0.2 });
  let cleaned = result.text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  const first = cleaned.search(/[\[{]/);
  const lastBrace = Math.max(cleaned.lastIndexOf('}'), cleaned.lastIndexOf(']'));
  if (first > 0 && lastBrace > first) cleaned = cleaned.slice(first, lastBrace + 1);
  try {
    return { ...result, data: JSON.parse(cleaned) };
  } catch {
    throw new AppError('The AI returned malformed structured data. Please try again.', 502, {
      code: 'AI_BAD_JSON',
      raw: result.text.slice(0, 500),
    });
  }
};

export const fileToPart = (buffer, mimeType) => ({
  inline_data: { mime_type: mimeType, data: buffer.toString('base64') },
});

export const getModelInfo = () => ({
  configured: isGeminiConfigured(),
  model: env.geminiModel,
  visionModel: env.geminiVisionModel,
  provider: 'Google Gemini',
});
