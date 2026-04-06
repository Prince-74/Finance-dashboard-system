import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { ROLES, HTTP_STATUS } from '../utils/constants.js';
import { sendError } from '../utils/response.js';

export async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return sendError(res, {
        message: 'Authentication required',
        statusCode: HTTP_STATUS.UNAUTHORIZED,
      });
    }

    const token = header.slice(7);
    let payload;
    try {
      payload = jwt.verify(token, env.jwtSecret);
    } catch {
      return sendError(res, {
        message: 'Invalid or expired token',
        statusCode: HTTP_STATUS.UNAUTHORIZED,
      });
    }

    const user = await User.findById(payload.sub);
    if (!user) {
      return sendError(res, {
        message: 'User not found',
        statusCode: HTTP_STATUS.UNAUTHORIZED,
      });
    }

    if (!user.isActive) {
      return sendError(res, {
        message: 'Account is inactive',
        statusCode: HTTP_STATUS.FORBIDDEN,
      });
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export function authorize(allowedRoles = []) {
  const set = new Set(allowedRoles);
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, {
        message: 'Authentication required',
        statusCode: HTTP_STATUS.UNAUTHORIZED,
      });
    }

    if (!set.has(req.user.role)) {
      return sendError(res, {
        message: 'You do not have permission to perform this action',
        statusCode: HTTP_STATUS.FORBIDDEN,
      });
    }

    next();
  };
}

export const requireAdmin = authorize([ROLES.ADMIN]);
export const requireAnalystOrAdmin = authorize([ROLES.ANALYST, ROLES.ADMIN]);
