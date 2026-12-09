const env = require('../config/env');
const { getDBStatus } = require('../config/db');
const { sendSuccess } = require('../utils/apiResponse');

/**
 * GET /api/v1/health
 * Returns API uptime, environment, and sanitized MongoDB connection state.
 */
function getHealth(_req, res) {
  return sendSuccess(res, {
    statusCode: 200,
    message: 'MarketPulse API is running',
    data: {
      status: 'ok',
      environment: env.nodeEnv,
      uptimeSeconds: Number(process.uptime().toFixed(2)),
      timestamp: new Date().toISOString(),
      database: getDBStatus(),
    },
  });
}

module.exports = {
  getHealth,
};
