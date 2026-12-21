process.env.JWT_SECRET = 'test_secret';
process.env.JWT_EXPIRES_IN = '1h';

const request = require('supertest');
const bcrypt = require('bcryptjs');
const { createApp } = require('../src/app');
const { startTestDb, stopTestDb, clearTestDb } = require('./setup');
const { User } = require('../src/models/User');

const app = createApp();

async function loginAsAdmin() {
  const passwordHash = await bcrypt.hash('Secret123', 10);
  await User.create({ name: 'Admin', email: 'admin@test.com', passwordHash, role: 'admin' });
  const res = await request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'Secret123' });
  return res.body.token;
}

beforeAll(async () => {
  await startTestDb();
});

afterAll(async () => {
  await stopTestDb();
});

afterEach(async () => {
  await clearTestDb();
});

describe('POST /api/users', () => {
  test('creates a user with a valid manager id', async () => {
    const token = await loginAsAdmin();
    const manager = await User.create({ name: 'Maya Manager', email: 'maya@test.com', passwordHash: 'x', role: 'manager' });

    const res = await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'New Employee',
        email: 'newemp@test.com',
        password: 'Secret123',
        role: 'employee',
        manager: manager._id.toString(),
      });

    expect(res.status).toBe(201);
    expect(res.body.user.manager).toBe(manager._id.toString());
  });

  test('rejects an invalid manager id with a field-level error message', async () => {
    const token = await loginAsAdmin();

    const res = await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'New Employee',
        email: 'newemp2@test.com',
        password: 'Secret123',
        role: 'employee',
        // the bug this guards against: a dropdown sending the option's
        // label text instead of its id
        manager: 'Maya Manager (manager)',
      });

    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual(expect.arrayContaining(['manager: Invalid id']));
  });
});
