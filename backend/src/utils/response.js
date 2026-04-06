import { HTTP_STATUS } from './constants.js';

export function sendSuccess(res, { message = 'OK', data = null, statusCode = HTTP_STATUS.OK }) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

export function sendError(res, { message, statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR, data = null }) {
  return res.status(statusCode).json({
    success: false,
    message,
    data,
  });
}
