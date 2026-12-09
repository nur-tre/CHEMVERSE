export const TIERS = [
  { name: 'Free', min: 0, icon: 'Sparkles', color: 'mint', perks: ['3D Lab access', 'AI Tutor basics', 'Daily lessons'] },
  { name: 'Plus', min: 100, icon: 'Zap', color: 'emerald', perks: ['Everything in Free', 'AI quizzes', 'Flashcards'] },
  { name: 'Pro', min: 500, icon: 'Crown', color: 'gold', perks: ['Everything in Plus', 'Exam mode', 'Homework scans'] },
  { name: 'Pro Max', min: 1500, icon: 'Trophy', color: 'forest', perks: ['Everything in Pro', 'Priority AI', 'All achievements'] },
];

export const tierOf = (xp = 0) => [...TIERS].reverse().find((t) => xp >= t.min) || TIERS[0];
export const nextTier = (xp = 0) => TIERS.find((t) => xp < t.min) || null;
export const tierProgress = (xp = 0) => {
  const current = tierOf(xp);
  const next = nextTier(xp);
  if (!next) return 100;
  return Math.min(100, Math.round(((xp - current.min) / (next.min - current.min)) * 100));
};
