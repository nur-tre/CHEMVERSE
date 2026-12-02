import { LearningResource, Subject } from '../models/index.js';
import { asyncHandler } from '../utils/AppError.js';
import { sendSuccess } from '../utils/response.js';

export const list = asyncHandler(async (req, res) => {
  const query = {};
  if (req.query.subject) query.subject = req.query.subject;
  if (req.query.type) query.type = req.query.type;
  if (req.query.search) {
    query.$or = [
      { title: { $regex: req.query.search, $options: 'i' } },
      { description: { $regex: req.query.search, $options: 'i' } },
    ];
  }
  const resources = await LearningResource.find(query).sort({ createdAt: -1 }).limit(200);
  const subjects = await Subject.find({ isActive: true }).sort({ name: 1 });
  sendSuccess(res, { resources, subjects });
});

export const create = asyncHandler(async (req, res) => {
  const resource = await LearningResource.create({ ...req.body, createdBy: req.user._id });
  sendSuccess(res, { resource }, 'Resource added.', 201);
});

export const incrementDownload = asyncHandler(async (req, res) => {
  const resource = await LearningResource.findByIdAndUpdate(req.params.id, { $inc: { downloads: 1 } }, { new: true });
  if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });
  sendSuccess(res, { resource });
});

export const remove = asyncHandler(async (req, res) => {
  const resource = await LearningResource.findByIdAndDelete(req.params.id);
  if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });
  sendSuccess(res, {}, 'Resource removed.');
});
