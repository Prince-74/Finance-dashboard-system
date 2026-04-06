import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { ROLES } from '../utils/constants.js';
import { AuthError, ForbiddenError } from '../utils/errors.js';

function buildToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export async function registerUser({ name, email, password }) {
  const user = await User.create({
    name,
    email,
    password,
    role: ROLES.VIEWER,
  });

  const token = buildToken(user);
  return { user: user.toSafeObject(), token };
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AuthError('Invalid email or password');
  }

  if (!user.isActive) {
    throw new ForbiddenError('Account is inactive');
  }

  const match = await user.comparePassword(password);
  if (!match) {
    throw new AuthError('Invalid email or password');
  }

  const token = buildToken(user);
  return { user: user.toSafeObject(), token };
}
