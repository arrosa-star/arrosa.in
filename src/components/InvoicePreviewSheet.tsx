import React from 'react';
import type { ComputedInvoiceSummary } from '../../shared/finance';
import { formatINR, round2 } from '../../shared/finance';
import type { BusinessProfile } from '../types';

interface InvoicePreviewSheetProps {
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  paymentTerms: string;
  placeOfSupply: string;
  status: string;
  paymentStatus: string;
  amountPaid: number;
  currency?: string;
  business: Partial<BusinessProfile> | null;
  customer: {
    name: string;
    billing_address: string;
    state: string;
    gstin?: string;
    phone?: string;
    email?: string;
  } | null;
  summary: ComputedInvoiceSummary;
  notes?: string;
  terms?: string;
}

export const InvoicePreviewSheet: React.FC<InvoicePreviewSheetProps> = ({
  invoiceNumber,
  invoiceDate,
  dueDate,
  paymentTerms,
  placeOfSupply,
  paymentStatus,
  amountPaid,
  currency = 'INR',
  business,
  customer,
  summary,
  notes,
  terms,
}) => {
  const balanceDue = round2(Math.max(0, summary.grand_total - amountPaid));

  return (
    <div className="bg-white rounded-xl border border-[#E5EAF0] shadow-xs p-6 sm:p-8 text-[#182230] text-xs leading-relaxed print-only-sheet">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E5EAF0]">
        <div>
          <img
            src={business?.logo_url || '/arrosa-logo.png'}
            alt={business?.business_name || 'ARROSA Finance'}
            className="h-9 w-auto object-contain"
          />
          {business?.logo_url && (
            <p className="mt-1 text-[10px] text-[#758092]">Powered by ARROSA Finance</p>
          )}
        </div>
        <div className="text-right">
          <p className="text-base font-bold tracking-wide text-[#142B50]">TAX INVOICE</p>
          <p className="text-xs font-semibold text-[#182230] mt-0.5">{invoiceNumber || 'INV-DRAFT'}</p>
          <span
            className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
              paymentStatus === 'PAID'
                ? 'bg-[#EAF5EF] text-[#4F9B79]'
                : paymentStatus === 'PARTIALLY_PAID'
                  ? 'bg-[#E7A443]/15 text-[#E7A443]'
                  : 'bg-[#E16F62]/15 text-[#E16F62]'
            }`}
          >
            {paymentStatus.replace(/_/g, ' ')}
          </span>
        </div>
      </div>

      {/* Metadata strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-b border-[#E5EAF0]">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[#758092] font-semibold">
            Issue Date
          </p>
          <p className="font-semibold text-[#182230] mt-0.5">{invoiceDate || '-'}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[#758092] font-semibold">
            Due Date
          </p>
          <p className="font-semibold text-[#182230] mt-0.5">{dueDate || '-'}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[#758092] font-semibold">
            Payment Terms
          </p>
          <p className="font-semibold text-[#182230] mt-0.5">{paymentTerms || '-'}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[#758092] font-semibold">
            Place of Supply
          </p>
          <p className="font-semibold text-[#182230] mt-0.5">{placeOfSupply || '-'}</p>
        </div>
      </div>

      {/* Billed By & Billed To */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-4 border-b border-[#E5EAF0]">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[#758092] font-semibold mb-1">
            Billed By
          </p>
          <p className="font-semibold text-[#142B50] text-sm">
            {business?.business_name || 'Your Business Name'}
          </p>
          {business?.address && <p className="text-[#758092]">{business.address}</p>}
          {(business?.city || business?.state || business?.pin_code) && (
            <p className="text-[#758092]">
              {[business.city, business.state, business.pin_code].filter(Boolean).join(', ')}
            </p>
          )}
          {business?.gstin && (
            <p className="text-[#182230] font-medium mt-0.5">GSTIN: {business.gstin}</p>
          )}
          {business?.email && <p className="text-[#758092]">{business.email}</p>}
        </div>

        <div>
          <p className="text-[10px] uppercase tracking-wider text-[#758092] font-semibold mb-1">
            Billed To
          </p>
          <p className="font-semibold text-[#142B50] text-sm">
            {customer?.name || 'Select a customer'}
          </p>
          {customer?.billing_address && <p className="text-[#758092]">{customer.billing_address}</p>}
          {customer?.state && <p className="text-[#758092]">State: {customer.state}</p>}
          {customer?.gstin && (
            <p className="text-[#182230] font-medium mt-0.5">GSTIN: {customer.gstin}</p>
          )}
          {customer?.phone && <p className="text-[#758092]">{customer.phone}</p>}
        </div>
      </div>

      {/* Line Items Table */}
      <div className="py-4 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E5EAF0] text-[10px] uppercase tracking-wider text-[#758092]">
              <th className="py-2 pr-2 font-semibold">Item</th>
              <th className="py-2 px-2 text-right font-semibold">Qty</th>
              <th className="py-2 px-2 text-right font-semibold">Rate</th>
              <th className="py-2 px-2 text-center font-semibold">GST</th>
              <th className="py-2 pl-2 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5EAF0]/70">
            {summary.items.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-[#758092]">
                  Add line items on the left to preview invoice breakdown.
                </td>
              </tr>
            ) : (
              summary.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-2.5 pr-2 align-top">
                    <p className="font-medium text-[#182230]">{item.item_name || 'Untitled Item'}</p>
                    {item.description && (
                      <p className="text-[11px] text-[#758092]">{item.description}</p>
                    )}
                  </td>
                  <td className="py-2.5 px-2 text-right align-top tabular-nums whitespace-nowrap">
                    {item.quantity} {item.unit}
                  </td>
                  <td className="py-2.5 px-2 text-right align-top tabular-nums whitespace-nowrap">
                    {formatINR(item.rate, currency)}
                  </td>
                  <td className="py-2.5 px-2 text-center align-top tabular-nums">
                    {item.gst_rate}%
                  </td>
                  <td className="py-2.5 pl-2 text-right align-top font-semibold tabular-nums whitespace-nowrap">
                    {formatINR(item.line_total, currency)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Summary & Bank Info */}
      <div className="pt-4 border-t border-[#E5EAF0] grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-1 text-[11px] text-[#758092]">
          {(business?.bank_name || business?.account_number || business?.upi_id) && (
            <>
              <p className="text-[10px] uppercase tracking-wider font-semibold text-[#142B50] mb-1">
                Payment Details
              </p>
              {business.bank_name && <p>Bank: {business.bank_name}</p>}
              {business.account_name && <p>Account Name: {business.account_name}</p>}
              {business.account_number && <p>Account No: {business.account_number}</p>}
              {business.ifsc_code && <p>IFSC: {business.ifsc_code}</p>}
              {business.upi_id && <p>UPI ID: {business.upi_id}</p>}
            </>
          )}
        </div>

        <div className="space-y-1.5 text-xs">
          <div className="flex justify-between text-[#758092]">
            <span>Subtotal</span>
            <span className="tabular-nums text-[#182230]">
              {formatINR(summary.subtotal, currency)}
            </span>
          </div>
          {summary.discount_amount > 0 && (
            <div className="flex justify-between text-[#758092]">
              <span>Discount</span>
              <span className="tabular-nums text-[#4F9B79]">
                -{formatINR(summary.discount_amount, currency)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-[#758092]">
            <span>
              Taxable Value ({summary.tax_mode === 'INCLUSIVE' ? 'Tax Incl.' : 'Tax Excl.'})
            </span>
            <span className="tabular-nums text-[#182230]">
              {formatINR(summary.taxable_amount, currency)}
            </span>
          </div>

          {summary.is_intra_state ? (
            <>
              <div className="flex justify-between text-[#758092]">
                <span>CGST (Intra-state)</span>
                <span className="tabular-nums text-[#182230]">
                  {formatINR(summary.cgst_total, currency)}
                </span>
              </div>
              <div className="flex justify-between text-[#758092]">
                <span>SGST (Intra-state)</span>
                <span className="tabular-nums text-[#182230]">
                  {formatINR(summary.sgst_total, currency)}
                </span>
              </div>
            </>
          ) : (
            <div className="flex justify-between text-[#758092]">
              <span>IGST (Inter-state)</span>
              <span className="tabular-nums text-[#182230]">
                {formatINR(summary.igst_total, currency)}
              </span>
            </div>
          )}

          <div className="flex justify-between pt-2 border-t border-[#E5EAF0] font-bold text-sm text-[#142B50]">
            <span>Grand Total</span>
            <span className="tabular-nums">{formatINR(summary.grand_total, currency)}</span>
          </div>

          {amountPaid > 0 && (
            <>
              <div className="flex justify-between text-[#4F9B79] font-medium">
                <span>Amount Paid</span>
                <span className="tabular-nums">{formatINR(amountPaid, currency)}</span>
              </div>
              <div className="flex justify-between font-semibold text-[#142B50]">
                <span>Remaining Balance</span>
                <span className="tabular-nums">{formatINR(balanceDue, currency)}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Notes & Terms */}
      {(notes || terms) && (
        <div className="mt-5 pt-4 border-t border-[#E5EAF0] space-y-2 text-[11px] text-[#758092]">
          {notes && (
            <div>
              <p className="font-semibold text-[#182230]">Notes</p>
              <p>{notes}</p>
            </div>
          )}
          {terms && (
            <div>
              <p className="font-semibold text-[#182230]">Terms & Conditions</p>
              <p>{terms}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
