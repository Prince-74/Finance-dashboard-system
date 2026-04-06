import mongoose from 'mongoose';
import { HTTP_STATUS } from '../utils/constants.js';
import { sendError } from '../utils/response.js';
import { AppError } from '../utils/errors.js';

export function notFoundHandler(req, res) {
  return sendError(res, {
    message: `Route ${req.method} ${req.originalUrl} not found`,
    statusCode: HTTP_STATUS.NOT_FOUND,
  });
}

export function globalErrorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof AppError) {
    return sendError(res, {
      message: err.message,
      statusCode: err.statusCode,
      data: err.details,
    });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const messages = Object.values(err.errors).map((e) => e.message);
    return sendError(res, {
      message: messages.join('; ') || 'Validation failed',
      statusCode: HTTP_STATUS.BAD_REQUEST,
      data: Object.values(err.errors).map((e) => ({ field: e.path, message: e.message })),
    });
  }

  if (err instanceof mongoose.Error.CastError) {
    return sendError(res, {
      message: 'Invalid identifier format',
      statusCode: HTTP_STATUS.BAD_REQUEST,
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return sendError(res, {
      message: `${field} already exists`,
      statusCode: HTTP_STATUS.CONFLICT,
      data: [{ field, message: `${field} already exists` }],
    });
  }

  const statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const message =
    statusCode === HTTP_STATUS.INTERNAL_SERVER_ERROR && process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message || 'Internal server error';

  return sendError(res, {
    message,
    statusCode,
    data: process.env.NODE_ENV === 'development' && err.stack ? { stack: err.stack } : null,
  });
}
