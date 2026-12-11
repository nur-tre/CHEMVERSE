import serverless from 'serverless-http';
import app from '../../server/src/app.js';

// Netlify serverless entry point for the Express API.
export const handler = serverless(app);
