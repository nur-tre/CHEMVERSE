import { Flashcard, Topic } from '../models/index.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { ok } from '../utils/response.js';

const INTERVALS = [60_000, 3_600_000, 86_400_000, 3 * 86_400_000, 7 * 86_400_000, 30 * 86_400_000];

export const list = asyncHandler(async (req, res) => {
  let cards = await Flashcard.find({ user: req.user._id }).sort({ nextReviewAt: 1 });
  if (!cards.length) {
    const topics = await Topic.find().sort({ order: 1 }).limit(8);
    cards = await Flashcard.insertMany(topics.map((t) => ({
      user: req.user._id, front: t.title, back: t.simpleExplanation.slice(0, 400), course: t.course,
    })));
  }
  ok(res, { cards, due: cards.filter((c) => c.nextReviewAt <= new Date()).length });
});

export const create = asyncHandler(async (req, res) => {
  const card = await Flashcard.create({ ...req.body, user: req.user._id });
  ok(res, { card }, 'Card created.', 201);
});

export const review = asyncHandler(async (req, res) => {
  const card = await Flashcard.findOne({ _id: req.params.id, user: req.user._id });
  if (!card) throw new AppError('Card not found.', 404);
  const known = req.body.known === true;
  card.box = known ? Math.min(5, card.box + 1) : 0;
  card.nextReviewAt = new Date(Date.now() + INTERVALS[card.box]);
  await card.save();
  ok(res, { card }, known ? 'Marked as known.' : 'Scheduled for review.');
});

export const remove = asyncHandler(async (req, res) => {
  const card = await Flashcard.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!card) throw new AppError('Card not found.', 404);
  ok(res, {}, 'Card deleted.');
});
