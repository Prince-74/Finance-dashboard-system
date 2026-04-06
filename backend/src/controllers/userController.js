import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { HTTP_STATUS } from '../utils/constants.js';
import * as userService from '../services/userService.js';

export const createUser = asyncHandler(async (req, res) => {
  const user = await userService.createUserByAdmin(req.body, req.user);
  return sendSuccess(res, {
    message: 'User created',
    data: { user },
    statusCode: HTTP_STATUS.CREATED,
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const users = await userService.listUsers();
  return sendSuccess(res, {
    message: 'Users retrieved',
    data: { users },
  });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.updateUserById(req.params.id, req.body, req.user);
  return sendSuccess(res, {
    message: 'User updated',
    data: { user },
  });
});
