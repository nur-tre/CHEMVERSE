import { beforeAll, afterAll, vi } from 'vitest';
import { connectDB, disconnectDB } from '../src/config/database.js';
import { seed } from '../src/services/seed.js';
import mongoose from 'mongoose';

vi.mock('../src/services/gemini.js', () => ({
  aiConfigured: () => true,
  aiStatus: () => ({ configured: true, model: 'test' }),
  generate: vi.fn(async () => ({ text: 'Chemistry is like building with tiny Lego bricks. Step 1: atoms. Step 2: bonds.', tokens: 20 })),
  generateJSON: vi.fn(async () => ({
    data: {
      questions: [
        { type: 'mcq', question: 'What is the centre of an atom?', options: ['Shell', 'Nucleus', 'Cloud', 'Bond'], correctIndex: 1, explanation: 'The nucleus holds protons and neutrons.', points: 10 },
        { type: 'truefalse', question: 'Electrons are negative.', options: ['True', 'False'], correctIndex: 0, explanation: 'Electrons carry negative charge.', points: 10 },
        { type: 'mcq', question: 'Which particle is positive?', options: ['Electron', 'Neutron', 'Proton', 'Atom'], correctIndex: 2, explanation: 'Protons are positive.', points: 10 },
      ],
      readable: true,
      topic: 'Atomic structure',
      extractedText: 'Find the nucleus',
      question: 'Find the nucleus',
      answer: 'The centre',
      steps: ['Look at the centre', 'That is the nucleus'],
      explanation: 'Atoms have a nucleus.',
      recommendations: ['Revise atomic structure'],
    },
    tokens: 20,
  })),
  imagePart: vi.fn((buffer, mime) => ({ inline_data: { mime_type: mime, data: buffer.toString('base64') } })),
}));

beforeAll(async () => {
  await connectDB();
  await mongoose.connection.dropDatabase();
  await seed();
});
afterAll(async () => { await disconnectDB(); });
