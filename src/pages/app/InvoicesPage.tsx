import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  Send,
} from 'lucide-react';
import { formatINR } from '../../../shared/finance';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { Invoice } from '../../types';

export const InvoicesPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');

  const loadInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (paymentFilter) qs.set('payment_status', paymentFilter);
      const data = await apiFetch<{ invoices: Invoice[] }>(`/api/invoices?${qs.toString()}`);
      setInvoices(data.invoices);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setLoading(false);
    }
  }, [search, paymentFilter, showToast]);

  useEffect(() => {
    loadInvoices();
  }, [loadInvoices]);

  const handleMarkSent = async (inv: Invoice) => {
    try {
      await apiFetch(`/api/invoices/${inv.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'SENT' }),
      });
      showToast(`${inv.invoice_number} marked as Sent.`, 'success');
      loadInvoices();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleDelete = async (inv: Invoice) => {
    if (!window.confirm(`Delete invoice ${inv.invoice_number}? This action cannot be undone.`)) {
      return;
    }
    try {
      await apiFetch(`/api/invoices/${inv.id}`, { method: 'DELETE' });
      showToast(`Deleted ${inv.invoice_number}`, 'info');
      loadInvoices();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const badgeForStatus = (status: string) => {
    if (status === 'PAID') return 'bg-[#EAF5EF] text-[#4F9B79]';
    if (status === 'PARTIALLY_PAID') return 'bg-[#E7A443]/15 text-[#E7A443]';
    return 'bg-[#E16F62]/15 text-[#E16F62]';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#142B50]">Invoices</h1>
          <p className="text-sm text-[#758092] mt-1">
            Create GST-compliant invoices, download A4 PDFs, and track customer payments.
          </p>
        </div>
        <Link
          to="/app/invoices/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#142B50] hover:bg-[#101D35] text-white text-sm font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" /> Create Invoice
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#E5EAF0] p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#758092] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by invoice #, customer, or place of supply..."
            className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-[#E5EAF0] text-sm focus:outline-none focus:border-[#142B50]"
          />
        </div>
        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-[#E5EAF0] text-sm bg-white focus:outline-none focus:border-[#142B50]"
        >
          <option value="">All Payment Statuses</option>
          <option value="UNPAID">Unpaid</option>
          <option value="PARTIALLY_PAID">Partially Paid</option>
          <option value="PAID">Paid</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#E5EAF0] overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-[#758092]">Loading invoices...</div>
        ) : invoices.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <FileText className="w-10 h-10 text-[#758092]/50 mx-auto" />
            <p className="text-sm font-semibold text-[#142B50]">No invoices found</p>
            <p className="text-xs text-[#758092]">
              Create your first GST invoice to start tracking sales and receivables.
            </p>
            <Link
              to="/app/invoices/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#142B50] text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" /> Create New Invoice
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F7F9FC] border-b border-[#E5EAF0] text-xs font-semibold text-[#758092]">
                  <th className="py-3.5 px-4">Invoice #</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Issue Date</th>
                  <th className="py-3.5 px-4">Due Date</th>
                  <th className="py-3.5 px-4 text-right">Total</th>
                  <th className="py-3.5 px-4 text-right">Balance Due</th>
                  <th className="py-3.5 px-4">Payment</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF0]">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#F7F9FC]/60">
                    <td className="py-3.5 px-4 font-semibold text-[#142B50]">
                      <Link to={`/app/invoices/${inv.id}`} className="hover:underline">
                        {inv.invoice_number}
                      </Link>
                      <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-[#F7F9FC] border border-[#E5EAF0] text-[#758092] font-medium">
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#182230]">{inv.customer_name}</td>
                    <td className="py-3.5 px-4 text-[#758092] tabular-nums">{inv.invoice_date}</td>
                    <td className="py-3.5 px-4 text-[#758092] tabular-nums">{inv.due_date}</td>
                    <td className="py-3.5 px-4 text-right font-semibold text-[#182230] tabular-nums">
                      {formatINR(inv.grand_total, user?.currency)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-[#142B50] tabular-nums">
                      {formatINR(inv.balance_due, user?.currency)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold ${badgeForStatus(
                          inv.payment_status
                        )}`}
                      >
                        {inv.payment_status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          to={`/app/invoices/${inv.id}`}
                          title="View & Record Payment"
                          className="p-1.5 rounded-lg text-[#758092] hover:text-[#142B50] hover:bg-[#F7F9FC]"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/app/invoices/${inv.id}/edit`}
                          title="Edit Invoice"
                          className="p-1.5 rounded-lg text-[#758092] hover:text-[#142B50] hover:bg-[#F7F9FC]"
                        >
                          <Pencil className="w-4 h-4" />
                        </Link>
                        {inv.status === 'DRAFT' && (
                          <button
                            onClick={() => handleMarkSent(inv)}
                            title="Mark as Sent"
                            className="p-1.5 rounded-lg text-[#758092] hover:text-[#4F9B79] hover:bg-[#EAF5EF] cursor-pointer"
                          >
                            <Send className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(inv)}
                          title="Delete Invoice"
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
    </div>
  );
};
