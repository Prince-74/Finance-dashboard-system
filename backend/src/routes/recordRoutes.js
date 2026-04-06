import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { authenticate, authorize, requireAdmin } from '../middleware/auth.js';
import { ROLES } from '../utils/constants.js';
import { validateRequest } from '../middleware/validate.js';
import * as recordController from '../controllers/recordController.js';

const router = Router();

const readRoles = [ROLES.VIEWER, ROLES.ANALYST, ROLES.ADMIN];

router.use(authenticate);

const listRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be 1-100'),
  query('dateFrom').optional().isISO8601().withMessage('dateFrom must be a valid date'),
  query('dateTo').optional().isISO8601().withMessage('dateTo must be a valid date'),
  query('category').optional().isString().trim().notEmpty().withMessage('category must be non-empty'),
  query('type').optional().isIn(['income', 'expense']).withMessage('type must be income or expense'),
  query('userId').optional().isMongoId().withMessage('invalid userId'),
];

router.get('/', authorize(readRoles), listRules, validateRequest, recordController.listRecords);

const createRules = [
  body('amount')
    .isFloat({ gt: 0 })
    .withMessage('amount must be a positive number greater than 0'),
  body('type').isIn(['income', 'expense']).withMessage('type must be income or expense'),
  body('category').isString().trim().notEmpty().withMessage('category must be a non-empty string'),
  body('date')
    .isISO8601({ strict: true, strictSeparator: true })
    .withMessage('date must be a valid ISO date'),
  body('note').optional().isString(),
  body('userId').optional().isMongoId().withMessage('invalid userId'),
];

router.post('/', requireAdmin, createRules, validateRequest, recordController.createRecord);

const idParam = [param('id').isMongoId().withMessage('invalid record id')];

const updateRules = [
  ...idParam,
  body('amount')
    .optional()
    .isFloat({ gt: 0 })
    .withMessage('amount must be a positive number greater than 0'),
  body('type').optional().isIn(['income', 'expense']).withMessage('invalid type'),
  body('category').optional().isString().trim().notEmpty().withMessage('category cannot be empty'),
  body('date')
    .optional()
    .isISO8601({ strict: true, strictSeparator: true })
    .withMessage('date must be a valid ISO date'),
  body('note').optional().isString(),
  body('userId').optional().isMongoId().withMessage('invalid userId'),
];

router.put('/:id', requireAdmin, updateRules, validateRequest, recordController.updateRecord);
router.delete('/:id', requireAdmin, idParam, validateRequest, recordController.deleteRecord);

export default router;
