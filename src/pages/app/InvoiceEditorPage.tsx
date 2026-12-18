import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Plus,
  Printer,
  Save,
  Send,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  computeInvoiceTotals,
  formatINR,
  GST_SLABS,
  INDIAN_STATES,
  PAYMENT_TERMS,
  UNIT_OPTIONS,
  type InvoiceLineInput,
  type TaxMode,
} from '../../../shared/finance';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { Customer, Invoice, InvoiceItemRecord } from '../../types';
import { InvoicePreviewSheet } from '../../components/InvoicePreviewSheet';
import { generateInvoicePdf } from '../../lib/invoicePdf';

function addDaysToIso(dateIso: string, days: number): string {
  const d = new Date(dateIso);
  if (Number.isNaN(d.getTime())) return dateIso;
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function daysForTerm(term: string): number {
  if (term === 'Due on Receipt') return 0;
  if (term === 'Net 7') return 7;
  if (term === 'Net 14') return 14;
  if (term === 'Net 30') return 30;
  if (term === 'Net 45') return 45;
  if (term === 'Net 60') return 60;
  return 14;
}

export const InvoiceEditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { user, businessProfile } = useAuth();
  const { showToast } = useToast();

  const today = new Date().toISOString().slice(0, 10);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Invoice fields
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [customerGstin, setCustomerGstin] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(today);
  const [dueDate, setDueDate] = useState(addDaysToIso(today, 14));
  const [paymentTerms, setPaymentTerms] = useState('Net 14');
  const [placeOfSupply, setPlaceOfSupply] = useState(businessProfile?.state || 'Maharashtra');
  const [taxMode, setTaxMode] = useState<TaxMode>(
    user?.default_tax_inclusive ? 'INCLUSIVE' : 'EXCLUSIVE'
  );
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [amountPaid, setAmountPaid] = useState<number>(0);
  const [paymentStatus, setPaymentStatus] = useState('UNPAID');
  const [notes, setNotes] = useState('Thank you for your business. Please remit payment by the due date.');
  const [terms, setTerms] = useState(
    businessProfile?.default_terms || 'Payment due within 14 days of invoice date.'
  );
  const [items, setItems] = useState<InvoiceLineInput[]>([
    {
      item_name: '',
      description: '',
      quantity: 1,
      unit: 'unit',
      rate: 0,
      gst_rate: user?.default_gst_rate ?? 18,
    },
  ]);

  // Quick Add Customer Modal
  const [showCustModal, setShowCustModal] = useState(false);
  const [newCust, setNewCust] = useState({
    name: '',
    phone: '',
    email: '',
    billing_address: '',
    state: businessProfile?.state || 'Maharashtra',
    gstin: '',
  });
  const [creatingCust, setCreatingCust] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const custRes = await apiFetch<{ customers: Customer[] }>('/api/customers');
        if (!active) return;
        setCustomers(custRes.customers);

        if (isEditing && id) {
          const invRes = await apiFetch<{ invoice: Invoice; items: InvoiceItemRecord[] }>(
            `/api/invoices/${id}`
          );
          if (!active) return;
          const inv = invRes.invoice;
          setInvoiceNumber(inv.invoice_number);
          setCustomerId(inv.customer_id);
          setBillingAddress(inv.customer_address || '');
          setCustomerGstin(inv.customer_gstin || '');
          setInvoiceDate(inv.invoice_date);
          setDueDate(inv.due_date);
          setPaymentTerms(inv.payment_terms);
          setPlaceOfSupply(inv.place_of_supply);
          setTaxMode(inv.tax_mode);
          setDiscountAmount(Number(inv.discount_amount) || 0);
          setAmountPaid(Number(inv.amount_paid) || 0);
          setPaymentStatus(inv.payment_status);
          setNotes(inv.notes || '');
          setTerms(inv.terms_and_conditions || '');
          setItems(
            invRes.items.map((it) => ({
              item_name: it.item_name,
              description: it.description || '',
              quantity: Number(it.quantity),
              unit: it.unit,
              rate: Number(it.rate),
              gst_rate: Number(it.gst_rate),
            }))
          );
        } else {
          const nextRes = await apiFetch<{ invoice_number: string }>('/api/invoices/next-number');
          if (!active) return;
          setInvoiceNumber(nextRes.invoice_number);
          if (custRes.customers.length > 0) {
            const first = custRes.customers[0];
            setCustomerId(first.id);
            setBillingAddress(first.billing_address);
            setCustomerGstin(first.gstin || '');
            setPlaceOfSupply(first.state);
          }
        }
      } catch (err) {
        showToast((err as Error).message, 'error');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, isEditing, showToast]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === customerId) || null,
    [customers, customerId]
  );

  const handleSelectCustomer = (cid: string) => {
    setCustomerId(cid);
    const c = customers.find((x) => x.id === cid);
    if (c) {
      setBillingAddress(c.billing_address);
      setCustomerGstin(c.gstin || '');
      setPlaceOfSupply(c.state);
    }
  };

  const summary = useMemo(
    () =>
      computeInvoiceTotals({
        items,
        discountAmount,
        taxMode,
        businessState: businessProfile?.state || placeOfSupply,
        placeOfSupply,
      }),
    [items, discountAmount, taxMode, businessProfile?.state, placeOfSupply]
  );

  const updateItem = (idx: number, patch: Partial<InvoiceLineInput>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        item_name: '',
        description: '',
        quantity: 1,
        unit: 'unit',
        rate: 0,
        gst_rate: user?.default_gst_rate ?? 18,
      },
    ]);
  };

  const removeItem = (idx: number) => {
    if (items.length === 1) {
      showToast('An invoice must have at least one item row.', 'info');
      return;
    }
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async (docStatus: 'DRAFT' | 'SENT') => {
    if (!customerId) {
      showToast('Please select or add a customer first.', 'error');
      return;
    }
    if (items.every((i) => !i.item_name.trim())) {
      showToast('Please enter at least one item name.', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        invoice_number: invoiceNumber,
        customer_id: customerId,
        invoice_date: invoiceDate,
        due_date: dueDate,
        place_of_supply: placeOfSupply,
        payment_terms: paymentTerms,
        tax_mode: taxMode,
        status: docStatus,
        discount_amount: discountAmount,
        notes,
        terms_and_conditions: terms,
        items,
      };

      const res = isEditing
        ? await apiFetch<{ invoice: Invoice }>(`/api/invoices/${id}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
          })
        : await apiFetch<{ invoice: Invoice }>('/api/invoices', {
            method: 'POST',
            body: JSON.stringify(payload),
          });

      showToast(
        docStatus === 'SENT' ? 'Invoice saved and marked as Sent!' : 'Invoice saved as Draft.',
        'success'
      );
      navigate(`/app/invoices/${res.invoice.id}`);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingCust(true);
    try {
      const res = await apiFetch<{ customer: Customer }>('/api/customers', {
        method: 'POST',
        body: JSON.stringify(newCust),
      });
      setCustomers((prev) => [res.customer, ...prev]);
      setCustomerId(res.customer.id);
      setBillingAddress(res.customer.billing_address);
      setCustomerGstin(res.customer.gstin || '');
      setPlaceOfSupply(res.customer.state);
      setShowCustModal(false);
      setNewCust({
        name: '',
        phone: '',
        email: '',
        billing_address: '',
        state: businessProfile?.state || 'Maharashtra',
        gstin: '',
      });
      showToast('Customer added and selected!', 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setCreatingCust(false);
    }
  };

  const handleDownloadPdf = async () => {
    await generateInvoicePdf({
      invoice_number: invoiceNumber || 'INV-DRAFT',
      invoice_date: invoiceDate,
      due_date: dueDate,
      place_of_supply: placeOfSupply,
      payment_terms: paymentTerms,
      status: 'DRAFT',
      payment_status: paymentStatus,
      tax_mode: taxMode,
      amount_paid: amountPaid,
      notes,
      terms_and_conditions: terms,
      customer: {
        name: selectedCustomer?.name || 'Customer',
        billing_address: billingAddress,
        state: selectedCustomer?.state || placeOfSupply,
        phone: selectedCustomer?.phone,
        email: selectedCustomer?.email,
        gstin: customerGstin,
      },
      business: businessProfile,
      summary,
      currency: user?.currency || 'INR',
    });
  };

  const inputClass =
    'w-full px-3 py-2 rounded-xl border border-[#E5EAF0] text-sm bg-white focus:outline-none focus:border-[#142B50]';

  if (loading) {
    return (
      <div className="py-20 text-center text-sm text-[#758092]">Loading invoice editor...</div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <Link
            to="/app/invoices"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#758092] hover:text-[#142B50] mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Invoices
          </Link>
          <h1 className="text-2xl font-bold text-[#142B50]">
            {isEditing ? `Edit Invoice ${invoiceNumber}` : 'Create New Invoice'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5EAF0] bg-white hover:bg-[#F7F9FC] text-xs sm:text-sm font-semibold text-[#182230] cursor-pointer"
          >
            <Download className="w-4 h-4" /> Download PDF
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5EAF0] bg-white hover:bg-[#F7F9FC] text-xs sm:text-sm font-semibold text-[#182230] cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('DRAFT')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#142B50]/25 bg-white hover:bg-[#F7F9FC] text-xs sm:text-sm font-semibold text-[#142B50] cursor-pointer"
          >
            <Save className="w-4 h-4" /> Save as Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('SENT')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#142B50] hover:bg-[#101D35] text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Send className="w-4 h-4" /> {saving ? 'Saving...' : 'Send Invoice'}
          </button>
        </div>
      </div>

      {/* Split Screen Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT SIDE: Invoice Form */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-[#E5EAF0] p-5 sm:p-6 space-y-6 no-print">
          <div className="flex items-center justify-between pb-3 border-b border-[#E5EAF0]">
            <h2 className="text-base font-semibold text-[#142B50]">Invoice Details</h2>
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                summary.is_intra_state
                  ? 'bg-[#EAF5EF] text-[#4F9B79]'
                  : 'bg-[#142B50]/10 text-[#142B50]'
              }`}
            >
              {summary.is_intra_state ? 'Intra-State: CGST + SGST' : 'Inter-State: IGST'}
            </span>
          </div>

          {/* Invoice & Customer Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#182230] mb-1.5">
                Invoice Number *
              </label>
              <input
                type="text"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#182230]">Customer *</label>
                <button
                  type="button"
                  onClick={() => setShowCustModal(true)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4F9B79] hover:underline cursor-pointer"
                >
                  <UserPlus className="w-3 h-3" /> Quick Add
                </button>
              </div>
              <select
                value={customerId}
                onChange={(e) => handleSelectCustomer(e.target.value)}
                className={inputClass}
              >
                <option value="">-- Select a customer --</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.state})
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#182230] mb-1.5">
                Billing Address
              </label>
              <input
                type="text"
                value={billingAddress}
                onChange={(e) => setBillingAddress(e.target.value)}
                placeholder="Customer billing address"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#182230] mb-1.5">
                Customer GSTIN (Optional)
              </label>
              <input
                type="text"
                value={customerGstin}
                onChange={(e) => setCustomerGstin(e.target.value.toUpperCase())}
                placeholder="27AAACN1234F1Z5"
                className={`${inputClass} uppercase`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#182230] mb-1.5">
                Place of Supply *
              </label>
              <select
                value={placeOfSupply}
                onChange={(e) => setPlaceOfSupply(e.target.value)}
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
              <label className="block text-xs font-semibold text-[#182230] mb-1.5">
                Invoice Date *
              </label>
              <input
                type="date"
                value={invoiceDate}
                onChange={(e) => {
                  const next = e.target.value;
                  setInvoiceDate(next);
                  setDueDate(addDaysToIso(next, daysForTerm(paymentTerms)));
                }}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#182230] mb-1.5">
                Due Date *
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#182230] mb-1.5">
                Payment Terms
              </label>
              <select
                value={paymentTerms}
                onChange={(e) => {
                  const term = e.target.value;
                  setPaymentTerms(term);
                  setDueDate(addDaysToIso(invoiceDate, daysForTerm(term)));
                }}
                className={inputClass}
              >
                {PAYMENT_TERMS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#182230] mb-1.5">
                Tax Pricing Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['EXCLUSIVE', 'INCLUSIVE'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setTaxMode(mode)}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      taxMode === mode
                        ? 'bg-[#142B50] border-[#142B50] text-white'
                        : 'bg-white border-[#E5EAF0] text-[#758092] hover:text-[#142B50]'
                    }`}
                  >
                    {mode === 'EXCLUSIVE' ? 'Tax Exclusive' : 'Tax Inclusive'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Line Items */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#142B50]">Items Details</h3>
              <button
                type="button"
                onClick={addItem}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F9B79] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Item
              </button>
            </div>

            <div className="space-y-3">
              {items.map((item, idx) => {
                const computedLine = summary.items[idx];
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#E5EAF0] bg-[#F7F9FC]/60 p-3.5 space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-start">
                      <div className="sm:col-span-5">
                        <label className="block text-[11px] font-medium text-[#758092] mb-1">
                          Item Name *
                        </label>
                        <input
                          type="text"
                          value={item.item_name}
                          onChange={(e) => updateItem(idx, { item_name: e.target.value })}
                          placeholder="Website Design"
                          className={inputClass}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-medium text-[#758092] mb-1">
                          Qty
                        </label>
                        <input
                          type="number"
                          min="0.01"
                          step="any"
                          value={item.quantity}
                          onChange={(e) =>
                            updateItem(idx, { quantity: Math.max(0, Number(e.target.value) || 0) })
                          }
                          className={`${inputClass} tabular-nums`}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-medium text-[#758092] mb-1">
                          Unit
                        </label>
                        <select
                          value={item.unit}
                          onChange={(e) => updateItem(idx, { unit: e.target.value })}
                          className={inputClass}
                        >
                          {UNIT_OPTIONS.map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-medium text-[#758092] mb-1">
                          Rate ({user?.currency || 'INR'})
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={item.rate}
                          onChange={(e) =>
                            updateItem(idx, { rate: Math.max(0, Number(e.target.value) || 0) })
                          }
                          className={`${inputClass} tabular-nums`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                      <div className="sm:col-span-5">
                        <input
                          type="text"
                          value={item.description || ''}
                          onChange={(e) => updateItem(idx, { description: e.target.value })}
                          placeholder="Optional description or HSN/SAC"
                          className={inputClass}
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <select
                          value={item.gst_rate}
                          onChange={(e) => updateItem(idx, { gst_rate: Number(e.target.value) })}
                          className={inputClass}
                        >
                          {GST_SLABS.map((slab) => (
                            <option key={slab} value={slab}>
                              GST {slab}%
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-3 text-right">
                        <span className="text-[11px] text-[#758092] block">Line Amount</span>
                        <span className="text-sm font-semibold text-[#142B50] tabular-nums">
                          {formatINR(computedLine?.gross_amount || 0, user?.currency)}
                        </span>
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          className="p-2 rounded-lg text-[#758092] hover:text-[#E16F62] hover:bg-[#E16F62]/10 cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={addItem}
              className="w-full py-2.5 rounded-xl border border-dashed border-[#E5EAF0] hover:border-[#142B50]/40 text-xs font-semibold text-[#142B50] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Another Item
            </button>
          </div>

          {/* Discount & Summary Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#E5EAF0]">
            <div>
              <label className="block text-xs font-semibold text-[#182230] mb-1.5">
                Discount ({user?.currency || 'INR'})
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={discountAmount}
                onChange={(e) => setDiscountAmount(Math.max(0, Number(e.target.value) || 0))}
                className={`${inputClass} tabular-nums`}
              />
            </div>
            <div className="rounded-xl bg-[#F7F9FC] border border-[#E5EAF0] px-3.5 py-2">
              <span className="text-[11px] text-[#758092]">Total GST</span>
              <p className="text-sm font-bold text-[#4F9B79] tabular-nums mt-0.5">
                {formatINR(summary.total_tax, user?.currency)}
              </p>
            </div>
            <div className="rounded-xl bg-[#142B50] px-3.5 py-2 text-white">
              <span className="text-[11px] text-white/75">Grand Total</span>
              <p className="text-sm font-bold tabular-nums mt-0.5">
                {formatINR(summary.grand_total, user?.currency)}
              </p>
            </div>
          </div>

          {/* Notes & Terms */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#182230] mb-1.5">
                Notes to Customer
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#182230] mb-1.5">
                Terms & Conditions
              </label>
              <textarea
                rows={3}
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* RIGHT SIDE: Live Invoice Preview */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-[#E5EAF0] p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3 no-print">
            <h2 className="text-sm font-semibold text-[#142B50]">Live Preview</h2>
            <span className="text-[11px] text-[#758092]">A4 Document Preview</span>
          </div>
          <div className="bg-[#F7F9FC] rounded-xl p-2 sm:p-4 border border-[#E5EAF0]">
            <InvoicePreviewSheet
              invoiceNumber={invoiceNumber}
              invoiceDate={invoiceDate}
              dueDate={dueDate}
              paymentTerms={paymentTerms}
              placeOfSupply={placeOfSupply}
              status="DRAFT"
              paymentStatus={paymentStatus}
              amountPaid={amountPaid}
              currency={user?.currency}
              business={businessProfile}
              customer={
                selectedCustomer
                  ? {
                      ...selectedCustomer,
                      billing_address: billingAddress,
                      gstin: customerGstin,
                    }
                  : null
              }
              summary={summary}
              notes={notes}
              terms={terms}
            />
          </div>
        </div>
      </div>

      {/* Quick Add Customer Modal */}
      {showCustModal && (
        <div className="fixed inset-0 z-50 bg-[#101D35]/50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-2xl border border-[#E5EAF0] max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[#142B50]">Quick Add Customer</h3>
              <button
                onClick={() => setShowCustModal(false)}
                className="text-[#758092] hover:text-[#182230]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleQuickCreateCustomer} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Customer Name *</label>
                <input
                  type="text"
                  required
                  value={newCust.name}
                  onChange={(e) => setNewCust({ ...newCust, name: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Phone *</label>
                  <input
                    type="text"
                    required
                    value={newCust.phone}
                    onChange={(e) => setNewCust({ ...newCust, phone: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Email</label>
                  <input
                    type="email"
                    value={newCust.email}
                    onChange={(e) => setNewCust({ ...newCust, email: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Billing Address *</label>
                <input
                  type="text"
                  required
                  value={newCust.billing_address}
                  onChange={(e) => setNewCust({ ...newCust, billing_address: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">State *</label>
                  <select
                    value={newCust.state}
                    onChange={(e) => setNewCust({ ...newCust, state: e.target.value })}
                    className={inputClass}
                  >
                    {INDIAN_STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">GSTIN</label>
                  <input
                    type="text"
                    value={newCust.gstin}
                    onChange={(e) =>
                      setNewCust({ ...newCust, gstin: e.target.value.toUpperCase() })
                    }
                    className={`${inputClass} uppercase`}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCustModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#E5EAF0] text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingCust}
                  className="px-4 py-2 rounded-xl bg-[#142B50] text-white text-xs font-semibold"
                >
                  {creatingCust ? 'Adding...' : 'Save Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
