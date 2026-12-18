import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Users,
  History,
  X,
} from 'lucide-react';
import { formatINR, INDIAN_STATES } from '../../../shared/finance';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { Customer, Invoice, PaymentRecord } from '../../types';

export const CustomersPage: React.FC = () => {
  const { user, businessProfile } = useAuth();
  const { showToast } = useToast();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Add/Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    billing_address: '',
    state: businessProfile?.state || 'Maharashtra',
    gstin: '',
  });
  const [saving, setSaving] = useState(false);

  // History Drawer/Modal
  const [historyCustomer, setHistoryCustomer] = useState<Customer | null>(null);
  const [historyInvoices, setHistoryInvoices] = useState<Invoice[]>([]);
  const [historyPayments, setHistoryPayments] = useState<PaymentRecord[]>([]);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
      const data = await apiFetch<{ customers: Customer[] }>(`/api/customers${qs}`);
      setCustomers(data.customers);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setLoading(false);
    }
  }, [search, showToast]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const openAdd = () => {
    setEditing(null);
    setForm({
      name: '',
      phone: '',
      email: '',
      billing_address: '',
      state: businessProfile?.state || 'Maharashtra',
      gstin: '',
    });
    setModalOpen(true);
  };

  const openEdit = (c: Customer) => {
    setEditing(c);
    setForm({
      name: c.name,
      phone: c.phone,
      email: c.email || '',
      billing_address: c.billing_address,
      state: c.state,
      gstin: c.gstin || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await apiFetch(`/api/customers/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
        showToast('Customer updated!', 'success');
      } else {
        await apiFetch('/api/customers', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        showToast('Customer added!', 'success');
      }
      setModalOpen(false);
      await loadCustomers();
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c: Customer) => {
    if (!window.confirm(`Delete customer "${c.name}"?`)) return;
    try {
      await apiFetch(`/api/customers/${c.id}`, { method: 'DELETE' });
      showToast('Customer deleted.', 'info');
      await loadCustomers();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const openHistory = async (c: Customer) => {
    try {
      const data = await apiFetch<{
        customer: Customer;
        invoices: Invoice[];
        payments: PaymentRecord[];
      }>(`/api/customers/${c.id}`);
      setHistoryCustomer(c);
      setHistoryInvoices(data.invoices);
      setHistoryPayments(data.payments);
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
          <h1 className="text-2xl font-bold text-[#142B50]">Customers</h1>
          <p className="text-sm text-[#758092] mt-1">
            Manage client details, GSTINs, billing history, and outstanding balances.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#142B50] hover:bg-[#101D35] text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Customer
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-[#E5EAF0] p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#758092] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers by name, phone, email, state, or GSTIN..."
            className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-[#E5EAF0] text-sm focus:outline-none focus:border-[#142B50]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#E5EAF0] overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-[#758092]">Loading customers...</div>
        ) : customers.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Users className="w-10 h-10 text-[#758092]/50 mx-auto" />
            <p className="text-sm font-semibold text-[#142B50]">No customers yet</p>
            <p className="text-xs text-[#758092]">
              Add your first customer to quickly auto-fill invoices and track balances.
            </p>
            <button
              onClick={openAdd}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#142B50] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Customer
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F7F9FC] border-b border-[#E5EAF0] text-xs font-semibold text-[#758092]">
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">State / GSTIN</th>
                  <th className="py-3.5 px-4 text-center">Invoices</th>
                  <th className="py-3.5 px-4 text-right">Total Billed</th>
                  <th className="py-3.5 px-4 text-right">Received</th>
                  <th className="py-3.5 px-4 text-right">Outstanding</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF0]">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F7F9FC]/60">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#142B50]">{c.name}</p>
                      <p className="text-xs text-[#758092]">
                        {c.phone}
                        {c.email ? ` • ${c.email}` : ''}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-[#182230]">{c.state}</p>
                      <p className="text-xs text-[#758092]">{c.gstin || 'Unregistered'}</p>
                    </td>
                    <td className="py-3.5 px-4 text-center font-medium tabular-nums">
                      {c.total_invoices || 0}
                    </td>
                    <td className="py-3.5 px-4 text-right font-medium tabular-nums">
                      {formatINR(c.total_billed, user?.currency)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-medium text-[#4F9B79] tabular-nums">
                      {formatINR(c.amount_received, user?.currency)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-[#142B50] tabular-nums">
                      {formatINR(c.outstanding_balance, user?.currency)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openHistory(c)}
                          title="View Customer History"
                          className="p-1.5 rounded-lg text-[#758092] hover:text-[#142B50] hover:bg-[#F7F9FC] cursor-pointer"
                        >
                          <History className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEdit(c)}
                          title="Edit Customer"
                          className="p-1.5 rounded-lg text-[#758092] hover:text-[#142B50] hover:bg-[#F7F9FC] cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(c)}
                          title="Delete Customer"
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

      {/* Add/Edit Customer Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#101D35]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E5EAF0] max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#142B50]">
                {editing ? 'Edit Customer' : 'Add Customer'}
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
                <label className="block text-xs font-semibold mb-1">Customer Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Nakshatra Retail Pvt Ltd"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98192 44011"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="accounts@company.in"
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Billing Address *</label>
                <input
                  type="text"
                  required
                  value={form.billing_address}
                  onChange={(e) => setForm({ ...form, billing_address: e.target.value })}
                  placeholder="14, Linking Road, Bandra West, Mumbai"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">State *</label>
                  <select
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className={inputClass}
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">GSTIN (Optional)</label>
                  <input
                    type="text"
                    value={form.gstin}
                    onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
                    placeholder="27AAACN1234F1Z5"
                    className={`${inputClass} uppercase`}
                  />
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
                  {saving ? 'Saving...' : editing ? 'Update Customer' : 'Add Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* History Modal */}
      {historyCustomer && (
        <div className="fixed inset-0 z-50 bg-[#101D35]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E5EAF0] max-w-2xl w-full p-6 space-y-5 shadow-xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#142B50]">{historyCustomer.name}</h2>
                <p className="text-xs text-[#758092]">
                  {historyCustomer.billing_address} • {historyCustomer.state}
                </p>
              </div>
              <button
                onClick={() => setHistoryCustomer(null)}
                className="text-[#758092] hover:text-[#182230]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#F7F9FC] border border-[#E5EAF0] p-3">
                <p className="text-[11px] text-[#758092]">Total Billed</p>
                <p className="text-sm font-bold text-[#142B50] tabular-nums">
                  {formatINR(historyCustomer.total_billed, user?.currency)}
                </p>
              </div>
              <div className="rounded-xl bg-[#EAF5EF] border border-[#4F9B79]/25 p-3">
                <p className="text-[11px] text-[#4F9B79]">Amount Received</p>
                <p className="text-sm font-bold text-[#4F9B79] tabular-nums">
                  {formatINR(historyCustomer.amount_received, user?.currency)}
                </p>
              </div>
              <div className="rounded-xl bg-[#F7F9FC] border border-[#E5EAF0] p-3">
                <p className="text-[11px] text-[#758092]">Outstanding</p>
                <p className="text-sm font-bold text-[#E7A443] tabular-nums">
                  {formatINR(historyCustomer.outstanding_balance, user?.currency)}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#758092] mb-2">
                Invoices ({historyInvoices.length})
              </h3>
              {historyInvoices.length === 0 ? (
                <p className="text-xs text-[#758092]">No invoices yet.</p>
              ) : (
                <div className="space-y-2">
                  {historyInvoices.map((inv) => (
                    <Link
                      key={inv.id}
                      to={`/app/invoices/${inv.id}`}
                      onClick={() => setHistoryCustomer(null)}
                      className="flex items-center justify-between p-3 rounded-xl border border-[#E5EAF0] hover:bg-[#F7F9FC]"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#142B50]">
                          {inv.invoice_number}
                        </p>
                        <p className="text-[11px] text-[#758092]">
                          {inv.invoice_date} • {inv.payment_status.replace(/_/g, ' ')}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold text-[#182230] tabular-nums">
                          {formatINR(inv.grand_total, user?.currency)}
                        </p>
                        <p className="text-[11px] text-[#758092] tabular-nums">
                          Due: {formatINR(inv.balance_due, user?.currency)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {historyPayments.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#758092] mb-2">
                  Payments ({historyPayments.length})
                </h3>
                <div className="space-y-2">
                  {historyPayments.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#F7F9FC] border border-[#E5EAF0] text-xs"
                    >
                      <span>
                        {p.invoice_number} • {p.payment_mode} • {p.payment_date}
                      </span>
                      <span className="font-semibold text-[#4F9B79] tabular-nums">
                        {formatINR(p.amount, user?.currency)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
