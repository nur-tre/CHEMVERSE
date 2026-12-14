const serverless = require('serverless-http');
const app = require('../server/src/app.js').default;

module.exports = serverless(app);
