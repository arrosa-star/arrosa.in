import React, { useCallback, useEffect, useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatINR, round2 } from '../../../shared/finance';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { ExpenseRecord, Invoice, PaymentRecord } from '../../types';

type DatePreset =
  | 'this_month'
  | 'last_month'
  | 'last_3_months'
  | 'last_6_months'
  | 'this_year'
  | 'custom';

type ReportTab = 'pnl' | 'revenue' | 'expenses' | 'invoices' | 'outstanding';

interface ReportsResponse {
  range: { from: string; to: string };
  profit_and_loss: {
    total_invoiced: number;
    total_collected_revenue: number;
    total_tax_billed: number;
    total_expenses: number;
    net_profit_cash_basis: number;
    net_profit_accrual_basis: number;
    total_outstanding: number;
  };
  invoices: Invoice[];
  payments: PaymentRecord[];
  expenses: ExpenseRecord[];
  outstanding_invoices: Invoice[];
}

function computePresetRange(preset: DatePreset): { from: string; to: string } {
  const now = new Date();
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  if (preset === 'this_month') {
    return { from: fmt(new Date(now.getFullYear(), now.getMonth(), 1)), to: fmt(now) };
  }
  if (preset === 'last_month') {
    return {
      from: fmt(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
      to: fmt(new Date(now.getFullYear(), now.getMonth(), 0)),
    };
  }
  if (preset === 'last_3_months') {
    return { from: fmt(new Date(now.getFullYear(), now.getMonth() - 2, 1)), to: fmt(now) };
  }
  if (preset === 'last_6_months') {
    return { from: fmt(new Date(now.getFullYear(), now.getMonth() - 5, 1)), to: fmt(now) };
  }
  return { from: fmt(new Date(now.getFullYear(), 0, 1)), to: fmt(now) };
}

export const ReportsPage: React.FC = () => {
  const { user, businessProfile } = useAuth();
  const { showToast } = useToast();
  const currency = user?.currency || 'INR';

  const [preset, setPreset] = useState<DatePreset>('this_year');
  const initialRange = computePresetRange('this_year');
  const [from, setFrom] = useState(initialRange.from);
  const [to, setTo] = useState(initialRange.to);
  const [tab, setTab] = useState<ReportTab>('pnl');
  const [data, setData] = useState<ReportsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const handlePresetChange = (next: DatePreset) => {
    setPreset(next);
    if (next !== 'custom') {
      const r = computePresetRange(next);
      setFrom(r.from);
      setTo(r.to);
    }
  };

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<ReportsResponse>(
        `/api/reports?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
      );
      setData(res);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setLoading(false);
    }
  }, [from, to, showToast]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const exportCsv = () => {
    if (!data) return;
    let headers: string[] = [];
    let rows: Array<Array<string | number>> = [];

    if (tab === 'pnl') {
      headers = ['Metric', 'Amount'];
      const p = data.profit_and_loss;
      rows = [
        ['Total Invoiced', p.total_invoiced],
        ['Total Collected Revenue', p.total_collected_revenue],
        ['Total GST Billed', p.total_tax_billed],
        ['Total Expenses', p.total_expenses],
        ['Net Profit (Cash Basis)', p.net_profit_cash_basis],
        ['Net Profit (Accrual Basis)', p.net_profit_accrual_basis],
        ['Outstanding Receivables', p.total_outstanding],
      ];
    } else if (tab === 'revenue') {
      headers = ['Date', 'Invoice #', 'Customer', 'Mode', 'Reference', 'Amount'];
      rows = data.payments.map((p) => [
        p.payment_date,
        p.invoice_number || '',
        p.customer_name || '',
        p.payment_mode,
        p.transaction_ref || '',
        round2(p.amount),
      ]);
    } else if (tab === 'expenses') {
      headers = ['Date', 'Title', 'Category', 'Payment Method', 'Amount'];
      rows = data.expenses.map((e) => [
        e.expense_date,
        e.title,
        e.category_name,
        e.payment_method,
        round2(e.amount),
      ]);
    } else {
      const list = tab === 'outstanding' ? data.outstanding_invoices : data.invoices;
      headers = ['Invoice #', 'Customer', 'Date', 'Due Date', 'Status', 'Total', 'Paid', 'Balance'];
      rows = list.map((i) => [
        i.invoice_number,
        i.customer_name || '',
        i.invoice_date,
        i.due_date,
        i.payment_status,
        round2(i.grand_total),
        round2(i.amount_paid),
        round2(i.balance_due),
      ]);
    }

    const csvContent = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `arrosa-${tab}-report-${from}-to-${to}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPdf = () => {
    if (!data) return;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(20, 43, 80);
    doc.text(businessProfile?.business_name || 'ARROSA Finance', 15, 18);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(117, 128, 146);
    doc.text(`Financial Report: ${tab.toUpperCase()} (${from} to ${to})`, 15, 25);

    let head: string[] = [];
    let body: Array<Array<string>> = [];
    const cur = `${currency} `;

    if (tab === 'pnl') {
      const p = data.profit_and_loss;
      head = ['Line Item', 'Amount'];
      body = [
        ['Total Invoiced (Gross)', `${cur}${p.total_invoiced.toFixed(2)}`],
        ['Total Collected Revenue', `${cur}${p.total_collected_revenue.toFixed(2)}`],
        ['Total GST Billed', `${cur}${p.total_tax_billed.toFixed(2)}`],
        ['Total Business Expenses', `${cur}${p.total_expenses.toFixed(2)}`],
        ['Net Profit (Cash Basis)', `${cur}${p.net_profit_cash_basis.toFixed(2)}`],
        ['Net Profit (Accrual Basis)', `${cur}${p.net_profit_accrual_basis.toFixed(2)}`],
        ['Outstanding Receivables', `${cur}${p.total_outstanding.toFixed(2)}`],
      ];
    } else if (tab === 'revenue') {
      head = ['Date', 'Invoice #', 'Customer', 'Mode', 'Amount'];
      body = data.payments.map((p) => [
        p.payment_date,
        p.invoice_number || '',
        p.customer_name || '',
        p.payment_mode,
        `${cur}${Number(p.amount).toFixed(2)}`,
      ]);
    } else if (tab === 'expenses') {
      head = ['Date', 'Title', 'Category', 'Method', 'Amount'];
      body = data.expenses.map((e) => [
        e.expense_date,
        e.title,
        e.category_name,
        e.payment_method,
        `${cur}${Number(e.amount).toFixed(2)}`,
      ]);
    } else {
      const list = tab === 'outstanding' ? data.outstanding_invoices : data.invoices;
      head = ['Invoice #', 'Customer', 'Date', 'Status', 'Total', 'Balance'];
      body = list.map((i) => [
        i.invoice_number,
        i.customer_name || '',
        i.invoice_date,
        i.payment_status,
        `${cur}${Number(i.grand_total).toFixed(2)}`,
        `${cur}${Number(i.balance_due).toFixed(2)}`,
      ]);
    }

    autoTable(doc, {
      startY: 32,
      head: [head],
      body,
      headStyles: { fillColor: [20, 43, 80] },
    });

    doc.save(`arrosa-${tab}-report-${from}-to-${to}.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#142B50]">Financial Reports</h1>
          <p className="text-sm text-[#758092] mt-1">
            Generate Profit & Loss, Revenue, Expense, Invoice, and Outstanding statements.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={exportCsv}
            disabled={!data}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E5EAF0] bg-white hover:bg-[#F7F9FC] text-xs sm:text-sm font-semibold text-[#142B50] cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#4F9B79]" /> Export CSV
          </button>
          <button
            onClick={exportPdf}
            disabled={!data}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#142B50] hover:bg-[#101D35] text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Download className="w-4 h-4" /> Download PDF
          </button>
        </div>
      </div>

      {/* Date Range Controls */}
      <div className="bg-white rounded-2xl border border-[#E5EAF0] p-4 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['this_month', 'This Month'],
              ['last_month', 'Last Month'],
              ['last_3_months', 'Last 3 Months'],
              ['last_6_months', 'Last 6 Months'],
              ['this_year', 'This Year'],
              ['custom', 'Custom Range'],
            ] as Array<[DatePreset, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => handlePresetChange(key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                preset === key
                  ? 'bg-[#142B50] text-white'
                  : 'bg-[#F7F9FC] text-[#758092] hover:text-[#142B50]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <input
            type="date"
            value={from}
            onChange={(e) => {
              setPreset('custom');
              setFrom(e.target.value);
            }}
            className="px-3 py-1.5 rounded-xl border border-[#E5EAF0] text-xs"
          />
          <span className="text-xs text-[#758092]">to</span>
          <input
            type="date"
            value={to}
            onChange={(e) => {
              setPreset('custom');
              setTo(e.target.value);
            }}
            className="px-3 py-1.5 rounded-xl border border-[#E5EAF0] text-xs"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E5EAF0] pb-2">
        {(
          [
            ['pnl', 'Profit & Loss Summary'],
            ['revenue', 'Revenue Report'],
            ['expenses', 'Expense Report'],
            ['invoices', 'Invoice Report'],
            ['outstanding', 'Outstanding Payment Report'],
          ] as Array<[ReportTab, string]>
        ).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              tab === k
                ? 'bg-[#EAF5EF] text-[#142B50]'
                : 'text-[#758092] hover:text-[#142B50]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Report Body */}
      <div className="bg-white rounded-2xl border border-[#E5EAF0] p-6">
        {loading || !data ? (
          <div className="py-12 text-center text-sm text-[#758092]">Generating report...</div>
        ) : tab === 'pnl' ? (
          <div className="max-w-2xl space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-5 h-5 text-[#4F9B79]" />
              <h2 className="text-lg font-semibold text-[#142B50]">
                Profit & Loss Summary ({data.range.from} to {data.range.to})
              </h2>
            </div>
            <div className="divide-y divide-[#E5EAF0] text-sm">
              <div className="py-3 flex justify-between">
                <span className="text-[#758092]">Total Invoiced (Accrual Revenue)</span>
                <span className="font-semibold tabular-nums">
                  {formatINR(data.profit_and_loss.total_invoiced, currency)}
                </span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-[#758092]">Total Collected Payments (Cash Revenue)</span>
                <span className="font-semibold text-[#4F9B79] tabular-nums">
                  {formatINR(data.profit_and_loss.total_collected_revenue, currency)}
                </span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-[#758092]">Total GST Billed</span>
                <span className="font-medium tabular-nums">
                  {formatINR(data.profit_and_loss.total_tax_billed, currency)}
                </span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-[#758092]">Total Business Expenses</span>
                <span className="font-semibold text-[#E16F62] tabular-nums">
                  -{formatINR(data.profit_and_loss.total_expenses, currency)}
                </span>
              </div>
              <div className="py-3.5 flex justify-between font-bold text-[#142B50] text-base">
                <span>Net Profit (Cash Basis)</span>
                <span className="tabular-nums">
                  {formatINR(data.profit_and_loss.net_profit_cash_basis, currency)}
                </span>
              </div>
              <div className="py-3.5 flex justify-between font-semibold text-[#182230]">
                <span>Net Profit (Accrual Basis)</span>
                <span className="tabular-nums">
                  {formatINR(data.profit_and_loss.net_profit_accrual_basis, currency)}
                </span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-[#758092]">Outstanding Receivables in Period</span>
                <span className="font-semibold text-[#E7A443] tabular-nums">
                  {formatINR(data.profit_and_loss.total_outstanding, currency)}
                </span>
              </div>
            </div>
          </div>
        ) : tab === 'revenue' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#E5EAF0] text-xs text-[#758092]">
                  <th className="py-3 px-3">Payment Date</th>
                  <th className="py-3 px-3">Invoice #</th>
                  <th className="py-3 px-3">Customer</th>
                  <th className="py-3 px-3">Mode</th>
                  <th className="py-3 px-3 text-right">Amount Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF0]">
                {data.payments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-[#758092]">
                      No payments recorded in this date range.
                    </td>
                  </tr>
                ) : (
                  data.payments.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 px-3 tabular-nums">{p.payment_date}</td>
                      <td className="py-3 px-3 font-semibold text-[#142B50]">
                        {p.invoice_number}
                      </td>
                      <td className="py-3 px-3">{p.customer_name}</td>
                      <td className="py-3 px-3 text-[#758092]">{p.payment_mode}</td>
                      <td className="py-3 px-3 text-right font-semibold text-[#4F9B79] tabular-nums">
                        {formatINR(p.amount, currency)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : tab === 'expenses' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#E5EAF0] text-xs text-[#758092]">
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Title</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Method</th>
                  <th className="py-3 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF0]">
                {data.expenses.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-[#758092]">
                      No expenses in this date range.
                    </td>
                  </tr>
                ) : (
                  data.expenses.map((e) => (
                    <tr key={e.id}>
                      <td className="py-3 px-3 tabular-nums">{e.expense_date}</td>
                      <td className="py-3 px-3 font-medium">{e.title}</td>
                      <td className="py-3 px-3 text-[#758092]">{e.category_name}</td>
                      <td className="py-3 px-3 text-[#758092]">{e.payment_method}</td>
                      <td className="py-3 px-3 text-right font-semibold tabular-nums">
                        {formatINR(e.amount, currency)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#E5EAF0] text-xs text-[#758092]">
                  <th className="py-3 px-3">Invoice #</th>
                  <th className="py-3 px-3">Customer</th>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Total</th>
                  <th className="py-3 px-3 text-right">Paid</th>
                  <th className="py-3 px-3 text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF0]">
                {(tab === 'outstanding' ? data.outstanding_invoices : data.invoices).length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-xs text-[#758092]">
                      No matching invoices in this date range.
                    </td>
                  </tr>
                ) : (
                  (tab === 'outstanding' ? data.outstanding_invoices : data.invoices).map((i) => (
                    <tr key={i.id}>
                      <td className="py-3 px-3 font-semibold text-[#142B50]">{i.invoice_number}</td>
                      <td className="py-3 px-3">{i.customer_name}</td>
                      <td className="py-3 px-3 tabular-nums text-[#758092]">{i.invoice_date}</td>
                      <td className="py-3 px-3 text-xs font-semibold">
                        {i.payment_status.replace(/_/g, ' ')}
                      </td>
                      <td className="py-3 px-3 text-right tabular-nums">
                        {formatINR(i.grand_total, currency)}
                      </td>
                      <td className="py-3 px-3 text-right text-[#4F9B79] tabular-nums">
                        {formatINR(i.amount_paid, currency)}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold tabular-nums">
                        {formatINR(i.balance_due, currency)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
