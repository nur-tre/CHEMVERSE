const serverless = require('serverless-http');
const mongoose = require('mongoose');
const app = require('../server/src/app.js').default;
const { env } = require('../server/src/config/env.js');

const lambda = serverless(app);
let connecting = null;

async function ensureDb() {
  if (mongoose.connection.readyState === 1) return;
  if (!connecting) {
    connecting = mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 8000,
      bufferTimeoutMS: 8000,
    });
  }
  await connecting;
}

module.exports = async (event, context) => {
  if (!env.mongoUri) {
    return { statusCode: 503, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ success: false, message: 'MONGODB_URI is not configured.' }) };
  }
  try { await ensureDb(); }
  catch (e) {
    return { statusCode: 503, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ success: false, message: 'Database unavailable: ' + e.message }) };
  }
  return lambda(event, context);
};
