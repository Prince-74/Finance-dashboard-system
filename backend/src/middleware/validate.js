import { validationResult } from 'express-validator';
import { HTTP_STATUS } from '../utils/constants.js';
import { sendError } from '../utils/response.js';

export function validateRequest(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const list = errors.array().map((e) => ({
      field: e.path || e.param,
      message: e.msg,
    }));
    const message = list.map((e) => `${e.field}: ${e.message}`).join('; ');
    return sendError(res, {
      message,
      statusCode: HTTP_STATUS.BAD_REQUEST,
      data: list,
    });
  }
  next();
}
