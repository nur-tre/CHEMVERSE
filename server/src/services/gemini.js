import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const URL = 'https://generativelanguage.googleapis.com/v1beta/models';

export const aiConfigured = () => Boolean(env.geminiKey);

export const generate = async ({ prompt, parts, model = env.geminiModel, json = false, maxOutputTokens = 2048 }) => {
  if (!env.geminiKey) throw new AppError('CHEMVERSE AI is unavailable: GEMINI_API_KEY is not configured on the server.', 503, { code: 'AI_KEY_MISSING' });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);
  try {
    const res = await fetch(`${URL}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(env.geminiKey)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: 'user', parts: parts || [{ text: prompt }] }],
        generationConfig: { temperature: 0.35, maxOutputTokens, ...(json ? { responseMimeType: 'application/json' } : {}) },
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new AppError(`AI request failed: ${data?.error?.message || res.status}`, 502, { code: 'AI_API_ERROR' });
    const text = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('\n').trim();
    if (!text) throw new AppError('AI returned an empty response.', 502);
    return { text, model, tokens: data.usageMetadata?.totalTokenCount || 0 };
  } catch (e) {
    if (e instanceof AppError) throw e;
    if (e.name === 'AbortError') throw new AppError('AI request timed out.', 504);
    throw e;
  } finally { clearTimeout(timer); }
};

export const generateJSON = async (args) => {
  const r = await generate({ ...args, json: true });
  let text = r.text.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  try { return { ...r, data: JSON.parse(text) }; } catch { throw new AppError('AI returned malformed data.', 502); }
};

export const imagePart = (buffer, mime) => ({ inline_data: { mime_type: mime, data: buffer.toString('base64') } });
export const aiStatus = () => ({ configured: aiConfigured(), model: env.geminiModel, visionModel: env.geminiVisionModel });
