import { Course, Topic, UserProgress } from '../models/index.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { ok } from '../utils/response.js';

export const courses = asyncHandler(async (req, res) => {
  const query = req.query.category ? { category: req.query.category, published: true } : { published: true };
  const list = await Course.find(query).sort({ order: 1, createdAt: 1 });
  ok(res, { courses: list });
});

export const course = asyncHandler(async (req, res) => {
  const c = await Course.findOne({ slug: req.params.slug, published: true });
  if (!c) throw new AppError('Course not found.', 404);
  const topics = await Topic.find({ course: c._id }).sort({ order: 1 });
  let progress = [];
  if (req.user) progress = await UserProgress.find({ user: req.user._id, course: c._id });
  ok(res, { course: c, topics, progress });
});

export const topic = asyncHandler(async (req, res) => {
  const t = await Topic.findOne({ slug: req.params.slug }).populate('course', 'title slug category color icon');
  if (!t) throw new AppError('Topic not found.', 404);
  ok(res, { topic: t });
});

export const adminCreateCourse = asyncHandler(async (req, res) => ok(res, { course: await Course.create(req.body) }, 'Course created.', 201));
export const adminUpdateCourse = asyncHandler(async (req, res) => {
  const c = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!c) throw new AppError('Course not found.', 404);
  ok(res, { course: c }, 'Course updated.');
});
export const adminDeleteCourse = asyncHandler(async (req, res) => {
  const c = await Course.findByIdAndDelete(req.params.id);
  if (!c) throw new AppError('Course not found.', 404);
  await Topic.deleteMany({ course: c._id });
  ok(res, {}, 'Course deleted.');
});

export const adminCreateTopic = asyncHandler(async (req, res) => {
  const t = await Topic.create({ ...req.body, course: req.params.courseId });
  ok(res, { topic: t }, 'Topic created.', 201);
});
export const adminUpdateTopic = asyncHandler(async (req, res) => {
  const t = await Topic.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!t) throw new AppError('Topic not found.', 404);
  ok(res, { topic: t }, 'Topic updated.');
});
export const adminDeleteTopic = asyncHandler(async (req, res) => {
  const t = await Topic.findByIdAndDelete(req.params.id);
  if (!t) throw new AppError('Topic not found.', 404);
  ok(res, {}, 'Topic deleted.');
});
