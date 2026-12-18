import React, { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Receipt,
  Upload,
  ExternalLink,
  X,
} from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  EXPENSE_PAYMENT_METHODS,
  formatINR,
} from '../../../shared/finance';
import { apiFetch, uploadFile } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { ExpenseRecord } from '../../types';

interface ExpenseSummary {
  total_expenses: number;
  monthly_expenses: number;
  category_breakdown: Array<{ name: string; total: number; percentage: number }>;
}

export const ExpensesPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [summary, setSummary] = useState<ExpenseSummary>({
    total_expenses: 0,
    monthly_expenses: 0,
    category_breakdown: [],
  });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ExpenseRecord | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category_name: 'Office Expenses',
    amount: '',
    expense_date: new Date().toISOString().slice(0, 10),
    payment_method: 'UPI',
    description: '',
    receipt_url: '',
  });

  const loadExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (categoryFilter) qs.set('category', categoryFilter);
      if (fromDate) qs.set('from', fromDate);
      if (toDate) qs.set('to', toDate);
      const data = await apiFetch<{ expenses: ExpenseRecord[]; summary: ExpenseSummary }>(
        `/api/expenses?${qs.toString()}`
      );
      setExpenses(data.expenses);
      setSummary(data.summary);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, fromDate, toDate, showToast]);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  const openAdd = () => {
    setEditing(null);
    setForm({
      title: '',
      category_name: 'Office Expenses',
      amount: '',
      expense_date: new Date().toISOString().slice(0, 10),
      payment_method: 'UPI',
      description: '',
      receipt_url: '',
    });
    setModalOpen(true);
  };

  const openEdit = (e: ExpenseRecord) => {
    setEditing(e);
    setForm({
      title: e.title,
      category_name: e.category_name,
      amount: String(e.amount),
      expense_date: e.expense_date,
      payment_method: e.payment_method,
      description: e.description || '',
      receipt_url: e.receipt_url || '',
    });
    setModalOpen(true);
  };

  const handleReceiptUpload = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadFile(file);
      setForm((prev) => ({ ...prev, receipt_url: res.url }));
      showToast('Receipt uploaded', 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, amount: Number(form.amount) };
      if (editing) {
        await apiFetch(`/api/expenses/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Expense updated!', 'success');
      } else {
        await apiFetch('/api/expenses', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Expense added!', 'success');
      }
      setModalOpen(false);
      await loadExpenses();
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (e: ExpenseRecord) => {
    if (!window.confirm(`Delete expense "${e.title}"?`)) return;
    try {
      await apiFetch(`/api/expenses/${e.id}`, { method: 'DELETE' });
      showToast('Expense deleted.', 'info');
      await loadExpenses();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF0] text-sm bg-white focus:outline-none focus:border-[#142B50]';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#142B50]">Expenses</h1>
          <p className="text-sm text-[#758092] mt-1">
            Track business spending by category, attach receipts, and monitor monthly outflow.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#142B50] hover:bg-[#101D35] text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Expense
        </button>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#E5EAF0] p-5">
          <p className="text-xs font-medium text-[#758092]">Total Expenses</p>
          <p className="mt-1.5 text-2xl font-bold text-[#142B50] tabular-nums">
            {formatINR(summary.total_expenses, user?.currency)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5EAF0] p-5">
          <p className="text-xs font-medium text-[#758092]">This Month&apos;s Expenses</p>
          <p className="mt-1.5 text-2xl font-bold text-[#182230] tabular-nums">
            {formatINR(summary.monthly_expenses, user?.currency)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5EAF0] p-5">
          <p className="text-xs font-medium text-[#758092] mb-2">Top Categories</p>
          {summary.category_breakdown.length === 0 ? (
            <p className="text-xs text-[#758092]">No expenses logged yet.</p>
          ) : (
            <div className="space-y-1.5">
              {summary.category_breakdown.slice(0, 3).map((cat) => (
                <div key={cat.name} className="flex justify-between text-xs">
                  <span className="text-[#182230] font-medium truncate">{cat.name}</span>
                  <span className="text-[#758092] tabular-nums">
                    {formatINR(cat.total, user?.currency)} ({cat.percentage}%)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#E5EAF0] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#758092] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search expenses..."
            className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-[#E5EAF0] text-sm focus:outline-none focus:border-[#142B50]"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-[#E5EAF0] text-sm bg-white focus:outline-none focus:border-[#142B50]"
        >
          <option value="">All Categories</option>
          {EXPENSE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          aria-label="From date"
          className="px-3.5 py-2 rounded-xl border border-[#E5EAF0] text-sm focus:outline-none focus:border-[#142B50]"
        />
        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          aria-label="To date"
          className="px-3.5 py-2 rounded-xl border border-[#E5EAF0] text-sm focus:outline-none focus:border-[#142B50]"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#E5EAF0] overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-[#758092]">Loading expenses...</div>
        ) : expenses.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Receipt className="w-10 h-10 text-[#758092]/50 mx-auto" />
            <p className="text-sm font-semibold text-[#142B50]">No expenses recorded</p>
            <p className="text-xs text-[#758092]">
              Log your business expenses to calculate accurate net profit and P&L reports.
            </p>
            <button
              onClick={openAdd}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#142B50] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Expense
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F7F9FC] border-b border-[#E5EAF0] text-xs font-semibold text-[#758092]">
                  <th className="py-3.5 px-4">Title</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Method</th>
                  <th className="py-3.5 px-4 text-right">Amount</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF0]">
                {expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-[#F7F9FC]/60">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#182230]">{exp.title}</p>
                      {exp.description && (
                        <p className="text-xs text-[#758092] truncate max-w-xs">
                          {exp.description}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2.5 py-1 rounded-full bg-[#F7F9FC] border border-[#E5EAF0] text-xs font-medium text-[#142B50]">
                        {exp.category_name}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#758092] tabular-nums">{exp.expense_date}</td>
                    <td className="py-3.5 px-4 text-[#758092]">{exp.payment_method}</td>
                    <td className="py-3.5 px-4 text-right font-semibold text-[#182230] tabular-nums">
                      {formatINR(exp.amount, user?.currency)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1">
                        {exp.receipt_url && (
                          <a
                            href={exp.receipt_url}
                            target="_blank"
                            rel="noreferrer"
                            title="View Receipt"
                            className="p-1.5 rounded-lg text-[#4F9B79] hover:bg-[#EAF5EF]"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                        <button
                          onClick={() => openEdit(exp)}
                          className="p-1.5 rounded-lg text-[#758092] hover:text-[#142B50] hover:bg-[#F7F9FC] cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(exp)}
                          className="p-1.5 rounded-lg text-[#758092] hover:text-[#E16F62] hover:bg-[#E16F62]/10 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#101D35]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E5EAF0] max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#142B50]">
                {editing ? 'Edit Expense' : 'Add Expense'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="text-[#758092] hover:text-[#182230]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1">Expense Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Adobe Creative Cloud Subscription"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Category *</label>
                  <select
                    value={form.category_name}
                    onChange={(e) => setForm({ ...form, category_name: e.target.value })}
                    className={inputClass}
                  >
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Amount ({user?.currency || 'INR'}) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={form.expense_date}
                    onChange={(e) => setForm({ ...form, expense_date: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Payment Method *</label>
                  <select
                    value={form.payment_method}
                    onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                    className={inputClass}
                  >
                    {EXPENSE_PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Receipt Attachment (Optional)
                </label>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] text-xs font-semibold text-[#142B50] cursor-pointer">
                    <Upload className="w-4 h-4" />
                    {uploading
                      ? 'Uploading...'
                      : form.receipt_url
                        ? 'Replace Receipt'
                        : 'Upload Receipt'}
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleReceiptUpload}
                      className="hidden"
                    />
                  </label>
                  {form.receipt_url && (
                    <span className="text-xs text-[#4F9B79] font-medium">Attached</span>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E5EAF0] text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#142B50] hover:bg-[#101D35] text-white text-xs font-semibold cursor-pointer"
                >
                  {saving ? 'Saving...' : editing ? 'Update Expense' : 'Add Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
