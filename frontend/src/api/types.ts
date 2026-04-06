export type Role = 'viewer' | 'analyst' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface RecordItem {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  note: string;
  userId: string;
}

export interface PaginatedRecords {
  items: RecordItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface DashboardSummary {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
}

export interface CategoryRow {
  category: string;
  type: string;
  total: number;
}

export interface TrendRow {
  period: string;
  year: number;
  month: number;
  income: number;
  expense: number;
}
