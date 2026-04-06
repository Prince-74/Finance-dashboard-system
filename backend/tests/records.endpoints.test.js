import request from 'supertest';
import app from '../src/app.js';
import { User } from '../src/models/User.js';
import { FinancialRecord } from '../src/models/Record.js';

describe('Financial Records Endpoints', () => {
  let adminToken;
  let analystToken;
  let viewerToken;
  let viewerUser;
  let analystUser;

  beforeEach(async () => {
    const admin = await User.create({
      name: 'Admin Tester',
      email: `admin-${Date.now()}@example.com`,
      password: 'password123',
      role: 'admin',
      isActive: true,
    });

    analystUser = await User.create({
      name: 'Analyst Tester',
      email: `analyst-${Date.now()}@example.com`,
      password: 'password123',
      role: 'analyst',
      isActive: true,
    });

    viewerUser = await User.create({
      name: 'Viewer Tester',
      email: `viewer-${Date.now()}@example.com`,
      password: 'password123',
      role: 'viewer',
      isActive: true,
    });

    const adminLogin = await request(app).post('/auth/login').send({
      email: admin.email,
      password: 'password123',
    });
    adminToken = adminLogin.body.data.token;

    const analystLogin = await request(app).post('/auth/login').send({
      email: analystUser.email,
      password: 'password123',
    });
    analystToken = analystLogin.body.data.token;

    const viewerLogin = await request(app).post('/auth/login').send({
      email: viewerUser.email,
      password: 'password123',
    });
    viewerToken = viewerLogin.body.data.token;
  });

  describe('POST /records', () => {
    test('should create a new record as admin and assign ownership', async () => {
      const res = await request(app)
        .post('/records')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          amount: 1200,
          type: 'income',
          category: 'Salary',
          date: '2026-04-01T00:00:00.000Z',
          note: 'Monthly salary',
          userId: analystUser._id.toString(),
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.record.userId).toBe(analystUser._id.toString());
      expect(res.body.data.record.amount).toBe(1200);
    });

    test('should reject non-admin users', async () => {
      const res = await request(app)
        .post('/records')
        .set('Authorization', `Bearer ${viewerToken}`)
        .send({
          amount: 50,
          type: 'expense',
          category: 'Food',
          date: '2026-04-02T00:00:00.000Z',
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    test('should return 400 with structured validation error for invalid record payload', async () => {
      const res = await request(app)
        .post('/records')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          amount: -10,
          type: 'invalid-type',
          category: '',
          date: 'not-a-date',
          userId: analystUser._id.toString(),
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(typeof res.body.message).toBe('string');
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('GET /records', () => {
    test('should return user records with pagination', async () => {
      await FinancialRecord.create([
        {
          amount: 200,
          type: 'income',
          category: 'Consulting',
          date: new Date('2026-03-10T00:00:00.000Z'),
          userId: analystUser._id,
        },
        {
          amount: 30,
          type: 'expense',
          category: 'Food',
          date: new Date('2026-03-11T00:00:00.000Z'),
          userId: analystUser._id,
        },
      ]);

      const res = await request(app)
        .get('/records?page=1&limit=10')
        .set('Authorization', `Bearer ${analystToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.pagination.page).toBe(1);
      expect(res.body.data.items.length).toBe(2);
    });

    test('should enforce ownership restriction for non-admin users', async () => {
      await FinancialRecord.create({
        amount: 900,
        type: 'income',
        category: 'Other Income',
        date: new Date('2026-03-12T00:00:00.000Z'),
        userId: new User({
          name: 'Another User',
          email: `another-${Date.now()}@example.com`,
          password: 'password123',
          role: 'viewer',
          isActive: true,
        })._id,
      });

      const res = await request(app)
        .get('/records?page=1&limit=10')
        .set('Authorization', `Bearer ${analystToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.items.length).toBe(0);
    });

    test('should return 403 when non-admin attempts to update another user record', async () => {
      const ownRecord = await FinancialRecord.create({
        amount: 100,
        type: 'expense',
        category: 'Food',
        date: new Date('2026-03-12T00:00:00.000Z'),
        userId: viewerUser._id,
      });

      const res = await request(app)
        .put(`/records/${ownRecord._id.toString()}`)
        .set('Authorization', `Bearer ${analystToken}`)
        .send({ note: 'hijack attempt' });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(String(res.body.message).toLowerCase()).toContain('permission');
    });
  });
});
