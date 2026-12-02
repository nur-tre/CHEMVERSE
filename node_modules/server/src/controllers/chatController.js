import mongoose from 'mongoose';
import { Conversation, Message } from '../models/index.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { sendSuccess } from '../utils/response.js';
import { chatAnswer } from '../services/ai.js';
import { logActivity } from '../services/activity.js';

const getOwnedConversation = async (id, userId) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid conversation ID.', 400);
  const conversation = await Conversation.findOne({ _id: id, user: userId });
  if (!conversation) throw new AppError('Conversation not found.', 404);
  return conversation;
};

export const listConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.aggregate([
    { $match: { user: req.user._id } },
    {
      $lookup: {
        from: 'messages',
        localField: '_id',
        foreignField: 'conversation',
        as: 'messages',
      },
    },
    {
      $project: {
        title: 1,
        language: 1,
        lastMessage: 1,
        createdAt: 1,
        updatedAt: 1,
        messageCount: { $size: '$messages' },
      },
    },
    { $sort: { updatedAt: -1 } },
    { $limit: 100 },
  ]);
  sendSuccess(res, { conversations });
});

export const createConversation = asyncHandler(async (req, res) => {
  const conversation = await Conversation.create({
    user: req.user._id,
    title: req.body.title || 'New conversation',
    language: req.body.language || req.user.preferences?.language || 'en',
  });
  sendSuccess(res, { conversation }, 'Conversation created.', 201);
});

export const getConversation = asyncHandler(async (req, res) => {
  const conversation = await getOwnedConversation(req.params.id, req.user._id);
  const messages = await Message.find({ conversation: conversation._id }).sort({ createdAt: 1 }).limit(500);
  sendSuccess(res, { conversation, messages });
});

export const deleteConversation = asyncHandler(async (req, res) => {
  const conversation = await getOwnedConversation(req.params.id, req.user._id);
  await Message.deleteMany({ conversation: conversation._id });
  await conversation.deleteOne();
  await logActivity({ user: req.user, action: 'conversation_deleted', category: 'ai', details: { id: req.params.id } });
  sendSuccess(res, {}, 'Conversation deleted.');
});

export const sendMessage = asyncHandler(async (req, res) => {
  const { message, conversationId, language, context } = req.body;
  let conversation;

  if (conversationId) {
    conversation = await getOwnedConversation(conversationId, req.user._id);
  } else {
    conversation = await Conversation.create({
      user: req.user._id,
      title: message.length > 42 ? `${message.slice(0, 42)}…` : message,
      language,
    });
  }

  const historyDocs = await Message.find({ conversation: conversation._id })
    .sort({ createdAt: -1 })
    .limit(20);
  const history = historyDocs.reverse().map((m) => ({ role: m.role, content: m.content }));

  const ai = await chatAnswer({ message, history, language, context });

  const userMessage = await Message.create({
    conversation: conversation._id,
    user: req.user._id,
    role: 'user',
    content: message,
    language,
  });
  const assistantMessage = await Message.create({
    conversation: conversation._id,
    user: req.user._id,
    role: 'assistant',
    content: ai.text,
    language,
    model: ai.model,
  });

  conversation.lastMessage = ai.text.slice(0, 300);
  if (conversation.title === 'New conversation') {
    conversation.title = message.length > 42 ? `${message.slice(0, 42)}…` : message;
  }
  await conversation.save();

  await logActivity({
    user: req.user,
    action: 'ai_chat_message',
    category: 'ai',
    details: { conversationId: conversation._id.toString(), tokens: ai.totalTokens, context },
    ip: req.ip,
  });

  sendSuccess(res, {
    conversationId: conversation._id,
    userMessage,
    assistantMessage,
    usage: { totalTokens: ai.totalTokens },
  });
});

export const regenerate = asyncHandler(async (req, res) => {
  const message = await Message.findOne({ _id: req.params.id, user: req.user._id, role: 'assistant' });
  if (!message) throw new AppError('AI message not found.', 404);

  const history = await Message.find({ conversation: message.conversation, _id: { $lt: message._id } })
    .sort({ createdAt: 1 })
    .limit(20)
    .then((docs) => docs.map((m) => ({ role: m.role, content: m.content })));

  const ai = await chatAnswer({
    message: history.at(-1)?.content || 'Please answer again.',
    history: history.slice(0, -1),
    language: message.language,
  });

  message.content = ai.text;
  message.model = ai.model;
  await message.save();
  await logActivity({ user: req.user, action: 'ai_message_regenerated', category: 'ai', ip: req.ip });

  sendSuccess(res, { message, usage: { totalTokens: ai.totalTokens } });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const message = await Message.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!message) throw new AppError('Message not found.', 404);
  sendSuccess(res, {}, 'Message deleted.');
});
