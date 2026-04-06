import request from 'supertest';
import app from '../src/app.js';
import { User } from '../src/models/User.js';
import { FinancialRecord } from '../src/models/Record.js';

describe('Dashboard Analytics Endpoints', () => {
  let adminToken;
  let analystToken;
  let analystUser;
  let otherUser;

  beforeEach(async () => {
    const admin = await User.create({
      name: 'Admin',
      email: `admin-${Date.now()}@example.com`,
      password: 'password123',
      role: 'admin',
      isActive: true,
    });

    analystUser = await User.create({
      name: 'Analyst',
      email: `analyst-${Date.now()}@example.com`,
      password: 'password123',
      role: 'analyst',
      isActive: true,
    });

    otherUser = await User.create({
      name: 'Other',
      email: `other-${Date.now()}@example.com`,
      password: 'password123',
      role: 'viewer',
      isActive: true,
    });

    await FinancialRecord.create([
      {
        amount: 2000,
        type: 'income',
        category: 'Salary',
        date: new Date('2026-01-05T00:00:00.000Z'),
        userId: analystUser._id,
      },
      {
        amount: 500,
        type: 'expense',
        category: 'Rent',
        date: new Date('2026-01-07T00:00:00.000Z'),
        userId: analystUser._id,
      },
      {
        amount: 999,
        type: 'income',
        category: 'Bonus',
        date: new Date('2026-01-08T00:00:00.000Z'),
        userId: otherUser._id,
      },
    ]);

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
  });

  describe('GET /dashboard/summary', () => {
    test('should return income, expense, and balance for analyst-owned data', async () => {
      const res = await request(app)
        .get('/dashboard/summary')
        .set('Authorization', `Bearer ${analystToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.totalIncome).toBe(2000);
      expect(res.body.data.totalExpense).toBe(500);
      expect(res.body.data.netBalance).toBe(1500);
    });

    test('should allow admin to filter by userId', async () => {
      const res = await request(app)
        .get(`/dashboard/summary?userId=${analystUser._id.toString()}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.totalIncome).toBe(2000);
      expect(res.body.data.totalExpense).toBe(500);
      expect(res.body.data.netBalance).toBe(1500);
    });
  });
});
