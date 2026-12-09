const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const { connectDB, disconnectDB } = require('../config/db');

describe('MarketPulse Server Foundation', () => {
  let mongoServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDB(mongoServer.getUri());
  });

  afterAll(async () => {
    await disconnectDB();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  test('GET /api/v1/health returns 200 and connected database status', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.database.status).toBe('connected');
    expect(res.body.data.database.readyState).toBe(1);
  });

  test('GET /api/v1/nonexistent returns standardized 404 JSON error', async () => {
    const res = await request(app).get('/api/v1/nonexistent');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('ROUTE_NOT_FOUND');
    expect(res.body.error.message).toContain('/api/v1/nonexistent');
  });

  test('rejects disallowed CORS origins with 403 CORS_FORBIDDEN', async () => {
    const res = await request(app)
      .get('/api/v1/health')
      .set('Origin', 'https://untrusted-origin.example');

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('CORS_FORBIDDEN');
  });
});
