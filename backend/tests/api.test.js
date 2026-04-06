import request from 'supertest';
import app from '../src/app.js';
import { User } from '../src/models/User.js';

describe('Health Check', () => {
  test('GET /health should return 200 and healthy status', async () => {
    const res = await request(app).get('/health');
    
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('healthy');
  });
});

describe('Authentication', () => {
  test('POST /auth/register should create a new user and return JWT', async () => {
    const email = `test-${Date.now()}@example.com`;
    const res = await request(app)
      .post('/auth/register')
      .send({
        name: 'Test User',
        email,
        password: 'password123',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.role).toBe('viewer');
    expect(res.body.data.user.email).toBe(email);
    expect(res.body.data.token).toBeDefined();
    expect(typeof res.body.data.token).toBe('string');
  });

  test('POST /auth/login should login existing user and return JWT', async () => {
    const email = `login-${Date.now()}@example.com`;
    await request(app).post('/auth/register').send({
      name: 'Login User',
      email,
      password: 'password123',
    });

    const res = await request(app).post('/auth/login').send({
      email,
      password: 'password123',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(email);
    expect(res.body.data.token).toBeDefined();
    expect(typeof res.body.data.token).toBe('string');
  });

  test('POST /auth/login should return 401 for invalid credentials', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({
        email: 'nonexistent@example.com',
        password: 'wrongpassword',
      });
    
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('GET /auth/me should require authentication', async () => {
    const res = await request(app).get('/auth/me');
    
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});

describe('Error Handling', () => {
  test('404 should return not found error', async () => {
    const res = await request(app).get('/nonexistent-route');
    
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});

describe('User Management', () => {
  test('admin can update another user role and DB reflects the change', async () => {
    const admin = await User.create({
      name: 'Admin User',
      email: `admin-role-${Date.now()}@example.com`,
      password: 'password123',
      role: 'admin',
      isActive: true,
    });

    const normalUser = await User.create({
      name: 'Normal User',
      email: `normal-role-${Date.now()}@example.com`,
      password: 'password123',
      role: 'viewer',
      isActive: true,
    });

    const loginRes = await request(app).post('/auth/login').send({
      email: admin.email,
      password: 'password123',
    });

    const token = loginRes.body.data.token;

    const patchRes = await request(app)
      .patch(`/users/${normalUser._id.toString()}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ role: 'analyst' });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.success).toBe(true);
    expect(patchRes.body.data.user.role).toBe('analyst');

    const updatedUser = await User.findById(normalUser._id);
    expect(updatedUser).toBeTruthy();
    expect(updatedUser.role).toBe('analyst');
  });
});
