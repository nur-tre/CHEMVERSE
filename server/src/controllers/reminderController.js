import { User } from '../models/index.js';
import { asyncHandler } from '../utils/AppError.js';
import { ok } from '../utils/response.js';
import { sendCode } from '../services/mail.js';
import { sendSmsCode } from '../services/sms.js';

export const get = asyncHandler(async (req, res) => ok(res, { reminder: req.user.preferences?.reminders || { enabled: false, time: '19:00', channel: 'email' } }));

export const set = asyncHandler(async (req, res) => {
  const { enabled, time, channel } = req.body;
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    return res.status(400).json({ success: false, message: 'Use HH:MM format.' });
  }
  req.user.preferences = {
    ...req.user.preferences,
    reminders: { enabled: !!enabled, time: time || '19:00', channel: channel || 'email', lastSent: null },
  };
  await req.user.save({ validateBeforeSave: false });
  ok(res, { reminder: req.user.preferences.reminders }, 'Reminder settings saved.');
});

// Runs once a minute; sends a short study nudge at the chosen local time.
export const tick = async () => {
  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const users = await User.find({
    role: 'student', status: 'active',
    'preferences.reminders.enabled': true,
    'preferences.reminders.time': hhmm,
  }).select('email phone fullName preferences');
  for (const u of users) {
    const r = u.preferences.reminders;
    if (r.lastSent && now - new Date(r.lastSent) < 20 * 60_000) continue;
    try {
      if (r.channel === 'phone' && u.phone) await sendSmsCode(u.phone, 'Study reminder');
      else if (u.email) await sendCode(u.email, 'Study reminder', 'CHEMVERSE daily study reminder');
      r.lastSent = now;
      await u.save({ validateBeforeSave: false });
    } catch { /* never fail the server on a reminder */ }
  }
};
