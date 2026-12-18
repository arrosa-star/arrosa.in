import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CreditCard,
  Download,
  Pencil,
  Printer,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import {
  computeInvoiceTotals,
  formatINR,
  PAYMENT_MODES,
  round2,
} from '../../../shared/finance';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { BusinessProfile, Invoice, InvoiceItemRecord, PaymentRecord } from '../../types';
import { InvoicePreviewSheet } from '../../components/InvoicePreviewSheet';
import { generateInvoicePdf } from '../../lib/invoicePdf';

export const InvoiceDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [items, setItems] = useState<InvoiceItemRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Payment Modal
  const [showPayModal, setShowPayModal] = useState(false);
  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState(new Date().toISOString().slice(0, 10));
  const [payMode, setPayMode] = useState('UPI');
  const [payRef, setPayRef] = useState('');
  const [payNotes, setPayNotes] = useState('');
  const [submittingPay, setSubmittingPay] = useState(false);

  const loadData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await apiFetch<{
        invoice: Invoice;
        items: InvoiceItemRecord[];
        payments: PaymentRecord[];
        businessProfile: BusinessProfile | null;
      }>(`/api/invoices/${id}`);
      setInvoice(data.invoice);
      setItems(data.items);
      setPayments(data.payments);
      setBusinessProfile(data.businessProfile);
      setPayAmount(String(round2(data.invoice.balance_due)));
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const summary = useMemo(() => {
    if (!invoice) return null;
    return computeInvoiceTotals({
      items: items.map((i) => ({
        item_name: i.item_name,
        description: i.description,
        quantity: Number(i.quantity),
        unit: i.unit,
        rate: Number(i.rate),
        gst_rate: Number(i.gst_rate),
      })),
      discountAmount: Number(invoice.discount_amount) || 0,
      taxMode: invoice.tax_mode,
      businessState: businessProfile?.state || invoice.place_of_supply,
      placeOfSupply: invoice.place_of_supply,
    });
  }, [invoice, items, businessProfile?.state]);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoice) return;
    setSubmittingPay(true);
    try {
      await apiFetch(`/api/invoices/${invoice.id}/payments`, {
        method: 'POST',
        body: JSON.stringify({
          amount: Number(payAmount),
          payment_date: payDate,
          payment_mode: payMode,
          transaction_ref: payRef,
          notes: payNotes,
        }),
      });
      showToast('Payment recorded successfully!', 'success');
      setShowPayModal(false);
      setPayRef('');
      setPayNotes('');
      await loadData();
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmittingPay(false);
    }
  };

  const handleDeletePayment = async (paymentId: string) => {
    if (!invoice || !window.confirm('Remove this payment record?')) return;
    try {
      await apiFetch(`/api/invoices/${invoice.id}/payments/${paymentId}`, {
        method: 'DELETE',
      });
      showToast('Payment removed and invoice balance recalculated.', 'info');
      await loadData();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleMarkSent = async () => {
    if (!invoice) return;
    await apiFetch(`/api/invoices/${invoice.id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'SENT' }),
    });
    showToast('Invoice marked as Sent.', 'success');
    await loadData();
  };

  const handleDownloadPdf = async () => {
    if (!invoice || !summary) return;
    await generateInvoicePdf({
      invoice_number: invoice.invoice_number,
      invoice_date: invoice.invoice_date,
      due_date: invoice.due_date,
      place_of_supply: invoice.place_of_supply,
      payment_terms: invoice.payment_terms,
      status: invoice.status,
      payment_status: invoice.payment_status,
      tax_mode: invoice.tax_mode,
      amount_paid: Number(invoice.amount_paid),
      notes: invoice.notes,
      terms_and_conditions: invoice.terms_and_conditions,
      customer: {
        name: invoice.customer_name || 'Customer',
        billing_address: invoice.customer_address || '',
        state: invoice.customer_state || invoice.place_of_supply,
        phone: invoice.customer_phone,
        email: invoice.customer_email,
        gstin: invoice.customer_gstin,
      },
      business: businessProfile,
      summary,
      currency: user?.currency || 'INR',
    });
  };

  if (loading || !invoice || !summary) {
    return <div className="py-20 text-center text-sm text-[#758092]">Loading invoice...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <Link
            to="/app/invoices"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#758092] hover:text-[#142B50] mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Invoices
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-[#142B50]">{invoice.invoice_number}</h1>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                invoice.payment_status === 'PAID'
                  ? 'bg-[#EAF5EF] text-[#4F9B79]'
                  : invoice.payment_status === 'PARTIALLY_PAID'
                    ? 'bg-[#E7A443]/15 text-[#E7A443]'
                    : 'bg-[#E16F62]/15 text-[#E16F62]'
              }`}
            >
              {invoice.payment_status.replace(/_/g, ' ')}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to={`/app/invoices/${invoice.id}/edit`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5EAF0] bg-white hover:bg-[#F7F9FC] text-xs sm:text-sm font-semibold text-[#182230]"
          >
            <Pencil className="w-4 h-4" /> Edit
          </Link>
          {invoice.status === 'DRAFT' && (
            <button
              onClick={handleMarkSent}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5EAF0] bg-white hover:bg-[#F7F9FC] text-xs sm:text-sm font-semibold text-[#142B50] cursor-pointer"
            >
              <Send className="w-4 h-4" /> Mark as Sent
            </button>
          )}
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5EAF0] bg-white hover:bg-[#F7F9FC] text-xs sm:text-sm font-semibold text-[#182230] cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print
          </button>
          <button
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5EAF0] bg-white hover:bg-[#F7F9FC] text-xs sm:text-sm font-semibold text-[#142B50] cursor-pointer"
          >
            <Download className="w-4 h-4" /> Download PDF
          </button>
          {round2(invoice.balance_due) > 0 && (
            <button
              onClick={() => {
                setPayAmount(String(round2(invoice.balance_due)));
                setShowPayModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4F9B79] hover:bg-[#428668] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <CreditCard className="w-4 h-4" /> Record Payment
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          <InvoicePreviewSheet
            invoiceNumber={invoice.invoice_number}
            invoiceDate={invoice.invoice_date}
            dueDate={invoice.due_date}
            paymentTerms={invoice.payment_terms}
            placeOfSupply={invoice.place_of_supply}
            status={invoice.status}
            paymentStatus={invoice.payment_status}
            amountPaid={Number(invoice.amount_paid)}
            currency={user?.currency}
            business={businessProfile}
            customer={{
              name: invoice.customer_name || '',
              billing_address: invoice.customer_address || '',
              state: invoice.customer_state || '',
              gstin: invoice.customer_gstin,
              phone: invoice.customer_phone,
              email: invoice.customer_email,
            }}
            summary={summary}
            notes={invoice.notes}
            terms={invoice.terms_and_conditions}
          />
        </div>

        {/* Payment Summary & History Sidebar */}
        <div className="lg:col-span-4 space-y-5 no-print">
          <div className="bg-white rounded-2xl border border-[#E5EAF0] p-5 space-y-4">
            <h2 className="text-base font-semibold text-[#142B50]">Payment Summary</h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#758092]">Invoice Total</span>
                <span className="font-semibold text-[#182230] tabular-nums">
                  {formatINR(invoice.grand_total, user?.currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#758092]">Total Received</span>
                <span className="font-semibold text-[#4F9B79] tabular-nums">
                  {formatINR(invoice.amount_paid, user?.currency)}
                </span>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-[#E5EAF0]">
                <span className="font-semibold text-[#142B50]">Remaining Balance</span>
                <span className="font-bold text-[#142B50] tabular-nums">
                  {formatINR(invoice.balance_due, user?.currency)}
                </span>
              </div>
            </div>

            {round2(invoice.balance_due) > 0 && (
              <button
                onClick={() => {
                  setPayAmount(String(round2(invoice.balance_due)));
                  setShowPayModal(true);
                }}
                className="w-full py-2.5 rounded-xl bg-[#142B50] hover:bg-[#101D35] text-white text-xs font-semibold cursor-pointer"
              >
                + Record Payment
              </button>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-[#E5EAF0] p-5 space-y-4">
            <h2 className="text-base font-semibold text-[#142B50]">Payment History</h2>
            {payments.length === 0 ? (
              <p className="text-xs text-[#758092]">No payments recorded for this invoice yet.</p>
            ) : (
              <div className="space-y-3">
                {payments.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] p-3 flex items-start justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#4F9B79] tabular-nums">
                        {formatINR(p.amount, user?.currency)}
                      </p>
                      <p className="text-xs text-[#182230] font-medium mt-0.5">
                        {p.payment_mode} • {p.payment_date}
                      </p>
                      {p.transaction_ref && (
                        <p className="text-[11px] text-[#758092]">Ref: {p.transaction_ref}</p>
                      )}
                      {p.notes && <p className="text-[11px] text-[#758092] mt-0.5">{p.notes}</p>}
                    </div>
                    <button
                      onClick={() => handleDeletePayment(p.id)}
                      className="p-1.5 rounded-lg text-[#758092] hover:text-[#E16F62] hover:bg-[#E16F62]/10 cursor-pointer"
                      title="Delete payment"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Record Payment Modal */}
      {showPayModal && (
        <div className="fixed inset-0 z-50 bg-[#101D35]/50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-2xl border border-[#E5EAF0] max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-[#142B50]">Record Payment</h3>
                <p className="text-xs text-[#758092]">
                  Remaining balance: {formatINR(invoice.balance_due, user?.currency)}
                </p>
              </div>
              <button
                onClick={() => setShowPayModal(false)}
                className="text-[#758092] hover:text-[#182230]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#182230] mb-1">
                  Payment Amount *
                </label>
                <input
                  type="number"
                  required
                  min="0.01"
                  max={round2(invoice.balance_due)}
                  step="0.01"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF0] text-sm tabular-nums focus:outline-none focus:border-[#142B50]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#182230] mb-1">
                    Payment Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={payDate}
                    onChange={(e) => setPayDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF0] text-sm focus:outline-none focus:border-[#142B50]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#182230] mb-1">
                    Payment Mode *
                  </label>
                  <select
                    value={payMode}
                    onChange={(e) => setPayMode(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF0] text-sm bg-white focus:outline-none focus:border-[#142B50]"
                  >
                    {PAYMENT_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#182230] mb-1">
                  Transaction Reference (Optional)
                </label>
                <input
                  type="text"
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  placeholder="UTR / UPI Ref / Cheque #"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF0] text-sm focus:outline-none focus:border-[#142B50]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#182230] mb-1">
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  placeholder="Milestone 1 or final settlement"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF0] text-sm focus:outline-none focus:border-[#142B50]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPayModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#E5EAF0] text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingPay}
                  className="px-5 py-2 rounded-xl bg-[#4F9B79] hover:bg-[#428668] text-white text-xs font-semibold cursor-pointer"
                >
                  {submittingPay ? 'Recording...' : 'Save Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
