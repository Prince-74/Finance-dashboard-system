import { User } from '../models/User.js';
import { ROLES } from '../utils/constants.js';
import { ValidationError, NotFoundError } from '../utils/errors.js';
import { logAction } from '../utils/auditLogger.js';

export async function createUserByAdmin({ name, email, password, role, isActive = true }, actor = null) {
  if (!Object.values(ROLES).includes(role)) {
    throw new ValidationError('Invalid role', [{ field: 'role', message: 'invalid role value' }]);
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    isActive,
  });

  logAction(actor?._id ?? user._id, 'user.created', {
    createdUserId: user._id.toString(),
    role: user.role,
    isActive: user.isActive,
  });

  return user.toSafeObject();
}

export async function listUsers() {
  const users = await User.find().sort({ createdAt: -1 }).lean();
  return users.map((u) => ({
    id: u._id.toString(),
    name: u.name,
    email: u.email,
    role: u.role,
    isActive: u.isActive,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
  }));
}

export async function updateUserById(userId, updates, actor = null) {
  const allowed = ['name', 'role', 'isActive'];
  const payload = {};
  for (const key of allowed) {
    if (updates[key] !== undefined) payload[key] = updates[key];
  }

  if (payload.role && !Object.values(ROLES).includes(payload.role)) {
    throw new ValidationError('Invalid role', [{ field: 'role', message: 'invalid role value' }]);
  }

  const user = await User.findByIdAndUpdate(userId, payload, {
    new: true,
    runValidators: true,
  });

  if (!user) {
    throw new NotFoundError('User not found');
  }

  logAction(actor?._id ?? user._id, 'user.role_or_status_updated', {
    updatedUserId: user._id.toString(),
    role: user.role,
    isActive: user.isActive,
  });

  return user.toSafeObject();
}
