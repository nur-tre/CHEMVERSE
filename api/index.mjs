import app from '../server/src/app.js';

// Vercel serverless entry point. The Express app is exported directly —
// no separate listen() call, so it works in a serverless function.
export default app;
