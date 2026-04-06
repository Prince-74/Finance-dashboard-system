import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { HTTP_STATUS } from '../utils/constants.js';
import * as authService from '../services/authService.js';

export const register = asyncHandler(async (req, res) => {
  const result = await authService.registerUser(req.body);
  return sendSuccess(res, {
    message: 'User registered',
    data: result,
    statusCode: HTTP_STATUS.CREATED,
  });
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.loginUser(req.body);
  return sendSuccess(res, {
    message: 'Login successful',
    data: result,
  });
});

export const me = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    message: 'Profile',
    data: { user: req.user.toSafeObject() },
  });
});
