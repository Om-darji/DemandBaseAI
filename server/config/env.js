const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const parseOrigins = (...values) =>
  values
    .flatMap((val) => (val ? val.split(',') : []))
    .map((origin) => origin.trim())
    .filter(Boolean);

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/marketpulse',
  allowedOrigins: parseOrigins(
    process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    process.env.DEMO_SITE_ORIGIN || 'http://localhost:5174'
  ),
};

module.exports = env;
