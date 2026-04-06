import mongoose from 'mongoose';
import { FinancialRecord } from '../models/Record.js';
import { ROLES } from '../utils/constants.js';
import { ValidationError, NotFoundError } from '../utils/errors.js';
import { logAction } from '../utils/auditLogger.js';

function baseMatchForUser(actor) {
  if (actor.role === ROLES.ADMIN) {
    return { isDeleted: false };
  }
  return { userId: actor._id, isDeleted: false };
}

function parseDate(value, endOfDay = false) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  if (endOfDay) {
    d.setHours(23, 59, 59, 999);
  }
  return d;
}

export async function createRecord(actor, payload) {
  const { amount, type, category, date, note, userId: ownerId } = payload;

  const targetUserId =
    actor.role === ROLES.ADMIN && ownerId
      ? new mongoose.Types.ObjectId(ownerId)
      : actor._id;

  if (actor.role === ROLES.ADMIN && ownerId && !mongoose.Types.ObjectId.isValid(ownerId)) {
    throw new ValidationError('Invalid userId', [{ field: 'userId', message: 'invalid ObjectId' }]);
  }

  const record = await FinancialRecord.create({
    amount,
    type,
    category,
    date: new Date(date),
    note: note ?? '',
    userId: targetUserId,
  });

  logAction(actor._id, 'record.created', {
    recordId: record._id.toString(),
    ownerUserId: targetUserId.toString(),
  });

  return record;
}

export async function listRecords(actor, query) {
  const match = { ...baseMatchForUser(actor) };

  if (actor.role === ROLES.ADMIN && query.userId) {
    if (!mongoose.Types.ObjectId.isValid(query.userId)) {
      throw new ValidationError('Invalid userId filter', [
        { field: 'userId', message: 'invalid ObjectId' },
      ]);
    }
    match.userId = new mongoose.Types.ObjectId(query.userId);
  }

  const from = parseDate(query.dateFrom, false);
  const to = parseDate(query.dateTo, true);
  if (query.dateFrom && !from) {
    throw new ValidationError('Invalid dateFrom', [
      { field: 'dateFrom', message: 'must be a valid ISO date' },
    ]);
  }
  if (query.dateTo && !to) {
    throw new ValidationError('Invalid dateTo', [
      { field: 'dateTo', message: 'must be a valid ISO date' },
    ]);
  }

  if (from || to) {
    match.date = {};
    if (from) match.date.$gte = from;
    if (to) match.date.$lte = to;
  }

  if (query.category) {
    match.category = new RegExp(`^${escapeRegex(query.category)}$`, 'i');
  }

  if (query.type) {
    match.type = query.type;
  }

  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    FinancialRecord.find(match).sort({ date: -1 }).skip(skip).limit(limit).lean(),
    FinancialRecord.countDocuments(match),
  ]);

  return {
    items: items.map(serializeRecord),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 0,
    },
  };
}

export async function updateRecord(actor, id, updates) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ValidationError('Invalid record id', [{ field: 'id', message: 'invalid ObjectId' }]);
  }

  const match = { _id: id, isDeleted: false };
  if (actor.role !== ROLES.ADMIN) {
    match.userId = actor._id;
  }

  const payload = {};
  if (updates.amount !== undefined) payload.amount = updates.amount;
  if (updates.type !== undefined) payload.type = updates.type;
  if (updates.category !== undefined) payload.category = updates.category;
  if (updates.date !== undefined) payload.date = new Date(updates.date);
  if (updates.note !== undefined) payload.note = updates.note;
  if (actor.role === ROLES.ADMIN && updates.userId !== undefined) {
    if (!mongoose.Types.ObjectId.isValid(updates.userId)) {
      throw new ValidationError('Invalid userId', [{ field: 'userId', message: 'invalid ObjectId' }]);
    }
    payload.userId = updates.userId;
  }

  const record = await FinancialRecord.findOneAndUpdate(match, payload, {
    new: true,
    runValidators: true,
  });

  if (!record) {
    throw new NotFoundError('Record not found');
  }

  logAction(actor._id, 'record.updated', {
    recordId: record._id.toString(),
    ownerUserId: record.userId?.toString?.() ?? null,
  });

  return record;
}

export async function softDeleteRecord(actor, id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ValidationError('Invalid record id', [{ field: 'id', message: 'invalid ObjectId' }]);
  }

  const match = { _id: id, isDeleted: false };
  if (actor.role !== ROLES.ADMIN) {
    match.userId = actor._id;
  }

  const record = await FinancialRecord.findOneAndUpdate(
    match,
    { isDeleted: true, deletedAt: new Date() },
    { new: true }
  );

  if (!record) {
    throw new NotFoundError('Record not found');
  }

  logAction(actor._id, 'record.deleted', {
    recordId: record._id.toString(),
    ownerUserId: record.userId?.toString?.() ?? null,
  });

  return record;
}

export function serializeRecord(doc) {
  const r = doc.toObject ? doc.toObject() : doc;
  return {
    id: r._id.toString(),
    amount: r.amount,
    type: r.type,
    category: r.category,
    date: r.date,
    note: r.note,
    userId: r.userId.toString(),
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
