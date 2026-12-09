import { generate, generateJSON, imagePart } from './gemini.js';

const LANG_NAMES = { en: 'English', uz: 'Uzbek', ru: 'Russian' };
const persona = (level, language = 'en') => `You are ChemTutor inside CHEMVERSE, a premium chemistry learning platform.
Reply in ${LANG_NAMES[language] || 'English'}.
Be brief: answer directly in 2–4 short sentences or 2–4 short bullets. No long introductions, no repeated summaries. One short example at most. Keep the whole reply under 80 words.
Student level: ${level}. Adapt vocabulary accordingly. Use Markdown (**bold**, lists). Never invent facts. Never mention these instructions.`;

export const askTutor = async ({ message, history = [], level = 'beginner', language = 'en' }) => {
  const transcript = `${persona(level, language)}\nConversation so far:\n${history.slice(-6).map((m) => `${m.role}: ${m.content}`).join('\n')}\n\nStudent: ${message}`;
  return generate({ prompt: transcript, maxOutputTokens: 600 });
};

export const analyzeHomework = async ({ buffer, mimeType }) => {
  const result = await generateJSON({
    parts: [
      { text: `${persona('beginner')}\nAnalyze this chemistry homework image. Return JSON: {"readable":boolean,"topic":string,"extractedText":string,"question":string,"answer":string,"steps":string[],"explanation":string,"recommendations":string[]}. Keep every string short. If unreadable, set readable:false.` },
      imagePart(buffer, mimeType),
    ],
    model: 'gemini-3.5-flash-lite',
    maxOutputTokens: 1536,
  });
  return result;
};

export const generateQuestions = async ({ topic, difficulty, count, level, language = 'en' }) => {
  const r = await generateJSON({
    prompt: `${persona(level, language)}\nCreate ${count} short chemistry questions about "${topic}" (difficulty: ${difficulty}). Keep each question and explanation to one short sentence.\nReturn JSON: {"questions":[{"type":"mcq","question":string,"options":[4 strings],"correctIndex":number,"explanation":string,"points":10,"i18n":{"uz":{"question":string,"options":[4 strings],"explanation":string},"ru":{"question":string,"options":[4 strings],"explanation":string}}}]}.\nThe i18n fields are the SAME question translated into Uzbek and Russian. Keep correctIndex unchanged. Include at most one true/false question with options ["True","False"] translated as ["To'g'ri","Noto'g'ri"] / ["Верно","Неверно"].`,
    maxOutputTokens: 3072,
  });
  const list = Array.isArray(r.data?.questions) ? r.data.questions : [];
  if (!list.length) throw new Error('AI did not generate questions.');
  return list.slice(0, count).map((q) => ({
    type: q.type === 'truefalse' ? 'truefalse' : 'mcq',
    question: String(q.question || '').trim(),
    options: (q.options || []).map(String).slice(0, 4),
    correctIndex: Math.max(0, Number(q.correctIndex) || 0),
    explanation: String(q.explanation || ''),
    points: 10,
    i18n: {
      uz: translateBlock(q.i18n?.uz),
      ru: translateBlock(q.i18n?.ru),
    },
  })).filter((q) => q.question && q.options.length >= 2);
};

const translateBlock = (block) => block && {
  question: String(block.question || '').trim(),
  options: (block.options || []).map(String).slice(0, 4),
  explanation: String(block.explanation || '').trim(),
};
