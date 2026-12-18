import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Plus,
  ArrowUpRight,
} from 'lucide-react';
import { formatINR } from '../../../shared/finance';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface DashboardData {
  kpis: {
    total_revenue: number;
    total_billed: number;
    total_expenses: number;
    outstanding_payments: number;
    net_profit: number;
  };
  monthly_series: Array<{
    key: string;
    label: string;
    revenue: number;
    billed: number;
    expenses: number;
  }>;
  expense_categories: Array<{
    name: string;
    value: number;
    percentage: number;
    color: string;
  }>;
  payment_status: Array<{
    status: string;
    label: string;
    count: number;
    amount: number;
    color: string;
  }>;
  recent_activity: {
    invoices: Array<{
      id: string;
      invoice_number: string;
      invoice_date: string;
      grand_total: number;
      balance_due: number;
      payment_status: string;
      customer_name: string;
    }>;
    payments: Array<{
      id: string;
      amount: number;
      payment_date: string;
      payment_mode: string;
      invoice_number: string;
      customer_name: string;
    }>;
    expenses: Array<{
      id: string;
      title: string;
      category_name: string;
      amount: number;
      expense_date: string;
    }>;
  };
}

export const DashboardPage: React.FC = () => {
  const { user, businessProfile } = useAuth();
  const { showToast } = useToast();
  const [months, setMonths] = useState<6 | 12>(6);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<DashboardData>(`/api/dashboard?months=${months}`);
      setData(res);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setLoading(false);
    }
  }, [months, showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading || !data) {
    return (
      <div className="py-20 text-center text-sm text-[#758092]">
        Loading financial dashboard...
      </div>
    );
  }

  const currency = user?.currency || 'INR';
  const { kpis } = data;
  const profitMargin =
    kpis.total_revenue > 0 ? Math.round((kpis.net_profit / kpis.total_revenue) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Top Action Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#142B50]">Financial Overview</h1>
          <p className="text-sm text-[#758092] mt-0.5">
            {businessProfile
              ? `${businessProfile.business_name} • Live financial metrics`
              : 'Live metrics computed from your saved invoices, payments, and expenses'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {!businessProfile && (
            <Link
              to="/app/business-profile"
              className="px-4 py-2 rounded-xl border border-[#E7A443]/50 bg-[#E7A443]/10 text-[#142B50] text-xs font-semibold"
            >
              Setup Business Profile
            </Link>
          )}
          <Link
            to="/app/invoices/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#142B50] hover:bg-[#101D35] text-white text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" /> + Create New Invoice
          </Link>
        </div>
      </div>

      {/* 4 Financial Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#E5EAF0] p-5 flex flex-col justify-between">
          <span className="text-xs font-semibold text-[#758092]">Total Revenue</span>
          <p className="mt-3 text-2xl font-bold text-[#142B50] tabular-nums">
            {formatINR(kpis.total_revenue, currency)}
          </p>
          <p className="mt-1.5 text-xs text-[#758092] tabular-nums">
            Total Billed: {formatINR(kpis.total_billed, currency)}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5EAF0] p-5 flex flex-col justify-between">
          <span className="text-xs font-semibold text-[#758092]">Total Expenses</span>
          <p className="mt-3 text-2xl font-bold text-[#182230] tabular-nums">
            {formatINR(kpis.total_expenses, currency)}
          </p>
          <p className="mt-1.5 text-xs text-[#758092]">
            Across {data.expense_categories.length} categories
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5EAF0] p-5 flex flex-col justify-between">
          <span className="text-xs font-semibold text-[#758092]">Outstanding Payments</span>
          <p className="mt-3 text-2xl font-bold text-[#E7A443] tabular-nums">
            {formatINR(kpis.outstanding_payments, currency)}
          </p>
          <p className="mt-1.5 text-xs text-[#758092]">
            {data.payment_status
              .filter((p) => p.status !== 'PAID')
              .reduce((s, p) => s + p.count, 0)}{' '}
            pending invoices
          </p>
        </div>

        <div className="bg-[#142B50] rounded-2xl p-5 text-white flex flex-col justify-between">
          <span className="text-xs font-semibold text-white/75">Net Profit</span>
          <p
            className={`mt-3 text-2xl font-bold tabular-nums ${
              kpis.net_profit >= 0 ? 'text-white' : 'text-[#E16F62]'
            }`}
          >
            {formatINR(kpis.net_profit, currency)}
          </p>
          <p className="mt-1.5 text-xs text-[#4F9B79] font-medium">
            {kpis.total_revenue > 0 ? `${profitMargin}% net margin` : 'No collected revenue yet'}
          </p>
        </div>
      </div>

      {/* Primary Charts Row: Revenue vs Expenses + Expense Category Donut */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-white rounded-2xl border border-[#E5EAF0] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#142B50]">Revenue & Expenses</h2>
              <p className="text-xs text-[#758092]">Monthly cashflow comparison</p>
            </div>
            <div className="inline-flex rounded-xl border border-[#E5EAF0] p-0.5 bg-[#F7F9FC]">
              {([6, 12] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMonths(m)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    months === m
                      ? 'bg-[#142B50] text-white'
                      : 'text-[#758092] hover:text-[#142B50]'
                  }`}
                >
                  {m}M
                </button>
              ))}
            </div>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthly_series}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F9B79" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#4F9B79" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E16F62" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#E16F62" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#758092' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#758092' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value: number) => formatINR(value, currency)}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E5EAF0',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#4F9B79"
                  strokeWidth={2.5}
                  fill="url(#revGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  name="Expenses"
                  stroke="#E16F62"
                  strokeWidth={2}
                  fill="url(#expGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-5 bg-white rounded-2xl border border-[#E5EAF0] p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-[#142B50]">Expenses by Category</h2>
            <p className="text-xs text-[#758092]">Category-wise share of total expenses</p>
          </div>

          {data.expense_categories.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center">
              <p className="text-sm text-[#758092]">No expenses logged yet.</p>
              <Link
                to="/app/expenses"
                className="mt-2 text-xs font-semibold text-[#142B50] hover:underline"
              >
                Add an expense →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.expense_categories}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={2}
                    >
                      {data.expense_categories.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatINR(value, currency)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {data.expense_categories.map((cat) => (
                  <div key={cat.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="text-[#182230] truncate">{cat.name}</span>
                    </div>
                    <span className="font-semibold text-[#142B50] tabular-nums ml-2">
                      {cat.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Secondary Charts Row: Monthly Revenue Bar + Payment Status */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-white rounded-2xl border border-[#E5EAF0] p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-[#142B50]">Monthly Revenue</h2>
            <p className="text-xs text-[#758092]">Invoiced vs collected revenue per month</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthly_series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#758092' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#758092' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value: number) => formatINR(value, currency)}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E5EAF0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="billed" name="Billed" fill="#142B50" radius={[6, 6, 0, 0]} />
                <Bar dataKey="revenue" name="Collected" fill="#4F9B79" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-5 bg-white rounded-2xl border border-[#E5EAF0] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#142B50]">Payment Status Breakdown</h2>
            <p className="text-xs text-[#758092]">Distribution of Paid, Partially Paid & Unpaid invoices</p>
          </div>

          <div className="space-y-3.5 my-4">
            {data.payment_status.map((item) => (
              <div
                key={item.status}
                className="rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] p-3.5 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#142B50]">{item.label}</p>
                    <p className="text-xs text-[#758092]">{item.count} invoices</p>
                  </div>
                </div>
                <p className="text-sm font-bold text-[#182230] tabular-nums">
                  {formatINR(item.amount, currency)}
                </p>
              </div>
            ))}
          </div>

          <Link
            to="/app/invoices"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#142B50] hover:underline"
          >
            Manage all invoices <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Invoices */}
        <div className="bg-white rounded-2xl border border-[#E5EAF0] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#142B50]">Recent Invoices</h3>
            <Link to="/app/invoices" className="text-xs font-medium text-[#4F9B79] hover:underline">
              View all
            </Link>
          </div>
          {data.recent_activity.invoices.length === 0 ? (
            <p className="text-xs text-[#758092] py-4">No invoices yet.</p>
          ) : (
            <div className="space-y-2.5">
              {data.recent_activity.invoices.map((inv) => (
                <Link
                  key={inv.id}
                  to={`/app/invoices/${inv.id}`}
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-[#F7F9FC] border border-transparent hover:border-[#E5EAF0] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#142B50] truncate">
                      {inv.invoice_number} • {inv.customer_name}
                    </p>
                    <p className="text-[11px] text-[#758092]">{inv.invoice_date}</p>
                  </div>
                  <div className="text-right shrink-0 ml-2">
                    <p className="text-xs font-bold text-[#182230] tabular-nums">
                      {formatINR(inv.grand_total, currency)}
                    </p>
                    <span
                      className={`text-[10px] font-semibold ${
                        inv.payment_status === 'PAID'
                          ? 'text-[#4F9B79]'
                          : inv.payment_status === 'PARTIALLY_PAID'
                            ? 'text-[#E7A443]'
                            : 'text-[#E16F62]'
                      }`}
                    >
                      {inv.payment_status.replace(/_/g, ' ')}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Payments */}
        <div className="bg-white rounded-2xl border border-[#E5EAF0] p-5 space-y-4">
          <h3 className="text-sm font-semibold text-[#142B50]">Recent Payments</h3>
          {data.recent_activity.payments.length === 0 ? (
            <p className="text-xs text-[#758092] py-4">No payments recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {data.recent_activity.payments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[#F7F9FC] border border-[#E5EAF0]/70"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#142B50] truncate">
                      {p.customer_name}
                    </p>
                    <p className="text-[11px] text-[#758092]">
                      {p.invoice_number} • {p.payment_mode} • {p.payment_date}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#4F9B79] tabular-nums shrink-0 ml-2">
                    +{formatINR(p.amount, currency)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Expenses */}
        <div className="bg-white rounded-2xl border border-[#E5EAF0] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#142B50]">Recent Expenses</h3>
            <Link to="/app/expenses" className="text-xs font-medium text-[#4F9B79] hover:underline">
              View all
            </Link>
          </div>
          {data.recent_activity.expenses.length === 0 ? (
            <p className="text-xs text-[#758092] py-4">No expenses logged yet.</p>
          ) : (
            <div className="space-y-2.5">
              {data.recent_activity.expenses.map((e) => (
                <div
                  key={e.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[#F7F9FC] border border-[#E5EAF0]/70"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#182230] truncate">{e.title}</p>
                    <p className="text-[11px] text-[#758092]">
                      {e.category_name} • {e.expense_date}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#182230] tabular-nums shrink-0 ml-2">
                    -{formatINR(e.amount, currency)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
