import mongoose from 'mongoose';
import { FinancialRecord } from '../models/Record.js';
import { ROLES, RECORD_TYPES } from '../utils/constants.js';
import { ValidationError } from '../utils/errors.js';

function scopeMatch(actor, query) {
  const base = { isDeleted: false };
  if (actor.role === ROLES.ADMIN && query.userId) {
    if (!mongoose.Types.ObjectId.isValid(query.userId)) {
      throw new ValidationError('Invalid userId filter', [
        { field: 'userId', message: 'invalid ObjectId' },
      ]);
    }
    return { ...base, userId: new mongoose.Types.ObjectId(query.userId) };
  }
  if (actor.role === ROLES.ADMIN) {
    return base;
  }
  return { ...base, userId: actor._id };
}

export async function getSummary(actor, query) {
  const match = scopeMatch(actor, query);

  const pipeline = [
    { $match: match },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' },
      },
    },
  ];

  const rows = await FinancialRecord.aggregate(pipeline);
  let totalIncome = 0;
  let totalExpense = 0;
  for (const row of rows) {
    if (row._id === RECORD_TYPES.INCOME) totalIncome = row.total;
    if (row._id === RECORD_TYPES.EXPENSE) totalExpense = row.total;
  }

  return {
    totalIncome,
    totalExpense,
    netBalance: totalIncome - totalExpense,
  };
}

export async function getCategoryBreakdown(actor, query) {
  const match = scopeMatch(actor, query);

  const pipeline = [
    { $match: match },
    {
      $group: {
        _id: { category: '$category', type: '$type' },
        total: { $sum: '$amount' },
      },
    },
    { $sort: { '_id.category': 1 } },
  ];

  const rows = await FinancialRecord.aggregate(pipeline);
  return rows.map((r) => ({
    category: r._id.category,
    type: r._id.type,
    total: r.total,
  }));
}

export async function getMonthlyTrends(actor, query) {
  const match = scopeMatch(actor, query);

  const pipeline = [
    { $match: match },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          type: '$type',
        },
        total: { $sum: '$amount' },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ];

  const rows = await FinancialRecord.aggregate(pipeline);
  const byPeriod = new Map();

  for (const row of rows) {
    const key = `${row._id.year}-${String(row._id.month).padStart(2, '0')}`;
    if (!byPeriod.has(key)) {
      byPeriod.set(key, {
        period: key,
        year: row._id.year,
        month: row._id.month,
        income: 0,
        expense: 0,
      });
    }
    const entry = byPeriod.get(key);
    if (row._id.type === RECORD_TYPES.INCOME) entry.income = row.total;
    if (row._id.type === RECORD_TYPES.EXPENSE) entry.expense = row.total;
  }

  return [...byPeriod.values()];
}

export async function getRecentTransactions(actor, query) {
  const match = scopeMatch(actor, query);

  const items = await FinancialRecord.find(match).sort({ date: -1, createdAt: -1 }).limit(5).lean();

  return items.map((r) => ({
    id: r._id.toString(),
    amount: r.amount,
    type: r.type,
    category: r.category,
    date: r.date,
    note: r.note,
    userId: r.userId.toString(),
  }));
}
