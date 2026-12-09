import { ActivityLog } from '../models/index.js';
import { asyncHandler } from '../utils/AppError.js';
import { ok } from '../utils/response.js';

export const save = asyncHandler(async (req, res) => {
  const { formula, mass } = req.body;
  await ActivityLog.create({ user: req.user._id, action: 'molar_mass', category: 'learning', details: { formula, mass } });
  ok(res, { saved: true }, 'Calculation saved.');
});

export const history = asyncHandler(async (req, res) => {
  const rows = await ActivityLog.find({ user: req.user._id, action: 'molar_mass' }).sort({ createdAt: -1 }).limit(20);
  ok(res, { history: rows.map((r) => ({ formula: r.details?.formula, mass: r.details?.mass, at: r.createdAt })) });
});
