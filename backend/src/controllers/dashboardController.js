import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import * as dashboardService from '../services/dashboardService.js';

export const summary = asyncHandler(async (req, res) => {
  const data = await dashboardService.getSummary(req.user, req.query);
  return sendSuccess(res, {
    message: 'Dashboard summary',
    data,
  });
});

export const category = asyncHandler(async (req, res) => {
  const data = await dashboardService.getCategoryBreakdown(req.user, req.query);
  return sendSuccess(res, {
    message: 'Category breakdown',
    data: { categories: data },
  });
});

export const trends = asyncHandler(async (req, res) => {
  const data = await dashboardService.getMonthlyTrends(req.user, req.query);
  return sendSuccess(res, {
    message: 'Monthly trends',
    data: { trends: data },
  });
});

export const recent = asyncHandler(async (req, res) => {
  const data = await dashboardService.getRecentTransactions(req.user, req.query);
  return sendSuccess(res, {
    message: 'Recent transactions',
    data: { transactions: data },
  });
});
