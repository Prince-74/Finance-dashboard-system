import { Router } from 'express';
import { query } from 'express-validator';
import { authenticate, requireAnalystOrAdmin } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import * as dashboardController from '../controllers/dashboardController.js';

const router = Router();

const scopeRules = [
  query('userId').optional().isMongoId().withMessage('invalid userId'),
];

router.use(authenticate, requireAnalystOrAdmin);

router.get('/summary', scopeRules, validateRequest, dashboardController.summary);
router.get('/category', scopeRules, validateRequest, dashboardController.category);
router.get('/trends', scopeRules, validateRequest, dashboardController.trends);
router.get('/recent', scopeRules, validateRequest, dashboardController.recent);

export default router;
