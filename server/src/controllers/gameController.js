import { asyncHandler } from '../utils/AppError.js';
import { ok } from '../utils/response.js';
import { awardXP } from '../services/activity.js';

const awarded = new Map();

export const bonus = asyncHandler(async (req, res) => {
  const key = `${req.user._id}:${req.body.reason || 'game'}`;
  const now = Date.now();
  const last = awarded.get(key) || 0;
  if (now - last < 60_000) return ok(res, { awarded: false }, 'Bonus already claimed.');
  awarded.set(key, now);
  await awardXP(req.user, 25, req.body.reason || 'game');
  ok(res, { awarded: true, xp: req.user.xp, level: req.user.level }, '+25 XP earned!');
});
