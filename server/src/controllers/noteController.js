import mongoose from 'mongoose';
import { Note } from '../models/index.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { ok } from '../utils/response.js';

export const list = asyncHandler(async (req, res) => {
  const q = { user: req.user._id };
  if (req.query.search) q.$or = [{ title: { $regex: req.query.search, $options: 'i' } }, { content: { $regex: req.query.search, $options: 'i' } }];
  if (req.query.topic) q.topic = req.query.topic;
  ok(res, { notes: await Note.find(q).sort({ pinned: -1, updatedAt: -1 }).limit(200) });
});

export const create = asyncHandler(async (req, res) => ok(res, { note: await Note.create({ ...req.body, user: req.user._id }) }, 'Note created.', 201));

export const update = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError('Invalid note ID.', 400);
  const note = await Note.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true, runValidators: true });
  if (!note) throw new AppError('Note not found.', 404);
  ok(res, { note }, 'Note saved.');
});

export const remove = asyncHandler(async (req, res) => {
  const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!note) throw new AppError('Note not found.', 404);
  ok(res, {}, 'Note deleted.');
});
