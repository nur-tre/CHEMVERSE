import mongoose from 'mongoose';
import { Note } from '../models/index.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { sendSuccess } from '../utils/response.js';
import { logActivity } from '../services/activity.js';

const owned = async (id, userId) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid note ID.', 400);
  const note = await Note.findOne({ _id: id, user: userId });
  if (!note) throw new AppError('Note not found.', 404);
  return note;
};

export const list = asyncHandler(async (req, res) => {
  const query = { user: req.user._id };
  if (req.query.search) {
    query.$or = [
      { title: { $regex: req.query.search, $options: 'i' } },
      { content: { $regex: req.query.search, $options: 'i' } },
    ];
  }
  if (req.query.subject) query.subject = req.query.subject;
  const notes = await Note.find(query).sort({ pinned: -1, updatedAt: -1 }).limit(200);
  sendSuccess(res, { notes });
});

export const create = asyncHandler(async (req, res) => {
  const note = await Note.create({ ...req.body, user: req.user._id });
  await logActivity({ user: req.user, action: 'note_created', category: 'crud' });
  sendSuccess(res, { note }, 'Note created.', 201);
});

export const update = asyncHandler(async (req, res) => {
  const note = await owned(req.params.id, req.user._id);
  Object.assign(note, req.body);
  await note.save();
  sendSuccess(res, { note }, 'Note saved.');
});

export const remove = asyncHandler(async (req, res) => {
  const note = await owned(req.params.id, req.user._id);
  await note.deleteOne();
  sendSuccess(res, {}, 'Note deleted.');
});
