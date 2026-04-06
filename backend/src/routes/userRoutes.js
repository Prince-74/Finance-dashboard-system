import { Router } from 'express';
import { body, param } from 'express-validator';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import * as userController from '../controllers/userController.js';
import { ROLES } from '../utils/constants.js';

const router = Router();

router.use(authenticate, requireAdmin);

const createRules = [
  body('name').trim().notEmpty().withMessage('name is required'),
  body('email').isEmail().normalizeEmail().withMessage('valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('password must be at least 6 characters'),
  body('role').isIn(Object.values(ROLES)).withMessage('invalid role'),
  body('isActive').optional().isBoolean().withMessage('isActive must be boolean'),
];

const updateRules = [
  param('id').isMongoId().withMessage('invalid user id'),
  body('name').optional().trim().notEmpty().withMessage('name cannot be empty'),
  body('role').optional().isIn(Object.values(ROLES)).withMessage('invalid role'),
  body('isActive').optional().isBoolean().withMessage('isActive must be boolean'),
];

router.post('/', createRules, validateRequest, userController.createUser);
router.get('/', userController.listUsers);
router.patch('/:id', updateRules, validateRequest, userController.updateUser);

export default router;
