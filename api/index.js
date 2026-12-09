// Vercel serverless entry point.
// All /api/* requests are routed here by vercel.json.
// The Express app lives in ../server/app.js and is shared with local dev.
const serverless = require('serverless-http');
const app = require('../server/app');
module.exports = serverless(app);
