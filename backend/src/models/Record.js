import mongoose from 'mongoose';
import { RECORD_TYPES } from '../utils/constants.js';

const recordSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: true,
      min: [0.01, 'amount must be greater than 0'],
    },
    type: {
      type: String,
      enum: Object.values(RECORD_TYPES),
      required: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      minlength: [1, 'category cannot be empty'],
    },
    date: {
      type: Date,
      required: true,
      validate: {
        validator: (value) => value instanceof Date && !Number.isNaN(value.getTime()),
        message: 'date must be a valid date',
      },
    },
    note: {
      type: String,
      default: '',
      trim: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

recordSchema.index({ userId: 1, date: -1 });
recordSchema.index({ userId: 1, category: 1 });
recordSchema.index({ userId: 1, type: 1 });

export const FinancialRecord = mongoose.model('FinancialRecord', recordSchema);
