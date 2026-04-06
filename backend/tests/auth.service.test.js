import { registerUser, loginUser } from '../src/services/authService.js';
import { User } from '../src/models/User.js';


describe('Auth Service', () => {
  describe('registerUser', () => {
    test('should create a new user with viewer role', async () => {
      const email = `service-${Date.now()}@example.com`;
      const result = await registerUser({
        name: 'Service User',
        email,
        password: 'password123',
      });

      expect(result.user.email).toBe(email);
      expect(result.user.role).toBe('viewer');
      expect(result.token).toBeDefined();
    });

    test('should hash password before storing', async () => {
      const email = `hash-${Date.now()}@example.com`;
      await registerUser({
        name: 'Hash User',
        email,
        password: 'plain-text-password',
      });

      const user = await User.findOne({ email }).select('+password');
      expect(user).toBeTruthy();
      expect(user.password).not.toBe('plain-text-password');
    });
  });

  describe('loginUser', () => {
    test('should return token for valid credentials', async () => {
      const email = `login-service-${Date.now()}@example.com`;
      await registerUser({
        name: 'Login Service User',
        email,
        password: 'password123',
      });

      const result = await loginUser({ email, password: 'password123' });
      expect(result.user.email).toBe(email);
      expect(result.token).toBeDefined();
    });

    test('should reject inactive users', async () => {
      const email = `inactive-${Date.now()}@example.com`;
      const created = await registerUser({
        name: 'Inactive User',
        email,
        password: 'password123',
      });

      await User.findByIdAndUpdate(created.user.id, { isActive: false });

      await expect(loginUser({ email, password: 'password123' })).rejects.toMatchObject({
        statusCode: 403,
      });
    });
  });
});
