const http = require('http');
const app = require('./app');
const env = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');

async function startServer() {
  try {
    await connectDB(env.mongoUri);
    console.log('[DB] Connected to MongoDB');
  } catch (err) {
    console.error(`[DB] Connection failed: ${err.message}`);
    if (env.nodeEnv === 'production') {
      process.exit(1);
    }
    console.warn('[DB] Continuing in development mode without an active MongoDB connection.');
  }

  const server = http.createServer(app);

  server.listen(env.port, () => {
    console.log(
      `[Server] MarketPulse API listening on http://localhost:${env.port} (${env.nodeEnv})`
    );
  });

  const shutdown = async (signal) => {
    console.log(`\n[Server] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

if (require.main === module) {
  startServer();
}

module.exports = { startServer };
