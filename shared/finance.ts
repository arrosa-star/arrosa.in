export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Lakshadweep',
] as const;

export const GST_SLABS = [0, 5, 12, 18, 28] as const;
export type GstSlab = (typeof GST_SLABS)[number];

export const PAYMENT_MODES = ['UPI', 'Cash', 'Bank Transfer', 'Cheque', 'Other'] as const;
export type PaymentMode = (typeof PAYMENT_MODES)[number];

export const EXPENSE_CATEGORIES = [
  'Office Expenses',
  'Marketing',
  'Transportation',
  'Software',
  'Equipment',
  'Rent',
  'Utilities',
  'Professional Services',
  'Other',
] as const;

export const EXPENSE_PAYMENT_METHODS = [
  'UPI',
  'Cash',
  'Bank Transfer',
  'Card',
  'Cheque',
  'Other',
] as const;

export const UNIT_OPTIONS = [
  'unit',
  'hrs',
  'days',
  'page',
  'project',
  'pcs',
  'kg',
  'month',
  'service',
] as const;

export const PAYMENT_TERMS = ['Due on Receipt', 'Net 7', 'Net 14', 'Net 30', 'Net 45', 'Net 60'] as const;

export type TaxMode = 'EXCLUSIVE' | 'INCLUSIVE';
export type InvoiceDocStatus = 'DRAFT' | 'SENT';
export type PaymentStatus = 'UNPAID' | 'PARTIALLY_PAID' | 'PAID';

export interface InvoiceLineInput {
  item_name: string;
  description?: string;
  quantity: number;
  unit: string;
  rate: number;
  gst_rate: number;
}

export interface ComputedInvoiceLine extends InvoiceLineInput {
  gross_amount: number;
  taxable_amount: number;
  cgst_amount: number;
  sgst_amount: number;
  igst_amount: number;
  line_total: number;
}

export interface ComputedInvoiceSummary {
  is_intra_state: boolean;
  tax_mode: TaxMode;
  subtotal: number;
  discount_amount: number;
  taxable_amount: number;
  cgst_total: number;
  sgst_total: number;
  igst_total: number;
  total_tax: number;
  grand_total: number;
  items: ComputedInvoiceLine[];
}

export function round2(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function normalizeState(value?: string | null): string {
  return (value ?? '').trim().toLowerCase();
}

export function isIntraStateSupply(businessState?: string | null, placeOfSupply?: string | null): boolean {
  const b = normalizeState(businessState);
  const p = normalizeState(placeOfSupply);
  if (!b || !p) return true;
  return b === p;
}

export function computeInvoiceTotals(params: {
  items: InvoiceLineInput[];
  discountAmount: number;
  taxMode: TaxMode;
  businessState?: string | null;
  placeOfSupply?: string | null;
}): ComputedInvoiceSummary {
  const { items, discountAmount, taxMode, businessState, placeOfSupply } = params;
  const isIntra = isIntraStateSupply(businessState, placeOfSupply);

  const sanitized = items.map((item) => {
    const quantity = Math.max(0, Number(item.quantity) || 0);
    const rate = Math.max(0, Number(item.rate) || 0);
    const gst_rate = GST_SLABS.includes(Number(item.gst_rate) as GstSlab)
      ? Number(item.gst_rate)
      : 18;
    const gross_amount = round2(quantity * rate);
    return {
      ...item,
      quantity,
      rate,
      gst_rate,
      gross_amount,
    };
  });

  const subtotal = round2(sanitized.reduce((acc, item) => acc + item.gross_amount, 0));
  const clampedDiscount = round2(Math.min(Math.max(0, Number(discountAmount) || 0), subtotal));
  const discountFactor = subtotal > 0 ? (subtotal - clampedDiscount) / subtotal : 1;

  // Allocate discounted amounts cleanly across items so sum matches exactly
  let remainingDiscount = clampedDiscount;
  const afterDiscountAmounts = sanitized.map((item, idx) => {
    if (clampedDiscount === 0 || subtotal === 0) return item.gross_amount;
    if (idx === sanitized.length - 1) {
      return round2(Math.max(0, item.gross_amount - remainingDiscount));
    }
    const share = round2(item.gross_amount * (1 - discountFactor));
    remainingDiscount = round2(remainingDiscount - share);
    return round2(Math.max(0, item.gross_amount - share));
  });

  const computedItems: ComputedInvoiceLine[] = sanitized.map((item, idx) => {
    const netAmount = afterDiscountAmounts[idx];

    if (taxMode === 'INCLUSIVE') {
      const taxable_amount = round2(netAmount / (1 + item.gst_rate / 100));
      const lineTax = round2(netAmount - taxable_amount);
      let cgst_amount = 0;
      let sgst_amount = 0;
      let igst_amount = 0;

      if (isIntra) {
        cgst_amount = round2(lineTax / 2);
        sgst_amount = round2(lineTax - cgst_amount);
      } else {
        igst_amount = lineTax;
      }

      return {
        item_name: item.item_name,
        description: item.description ?? '',
        quantity: item.quantity,
        unit: item.unit || 'unit',
        rate: item.rate,
        gst_rate: item.gst_rate,
        gross_amount: item.gross_amount,
        taxable_amount,
        cgst_amount,
        sgst_amount,
        igst_amount,
        line_total: netAmount,
      };
    }

    // EXCLUSIVE tax mode
    const taxable_amount = netAmount;
    let cgst_amount = 0;
    let sgst_amount = 0;
    let igst_amount = 0;

    if (isIntra) {
      cgst_amount = round2((taxable_amount * (item.gst_rate / 2)) / 100);
      sgst_amount = round2((taxable_amount * (item.gst_rate / 2)) / 100);
    } else {
      igst_amount = round2((taxable_amount * item.gst_rate) / 100);
    }

    const line_total = round2(taxable_amount + cgst_amount + sgst_amount + igst_amount);

    return {
      item_name: item.item_name,
      description: item.description ?? '',
      quantity: item.quantity,
      unit: item.unit || 'unit',
      rate: item.rate,
      gst_rate: item.gst_rate,
      gross_amount: item.gross_amount,
      taxable_amount,
      cgst_amount,
      sgst_amount,
      igst_amount,
      line_total,
    };
  });

  const taxable_amount = round2(computedItems.reduce((sum, i) => sum + i.taxable_amount, 0));
  const cgst_total = round2(computedItems.reduce((sum, i) => sum + i.cgst_amount, 0));
  const sgst_total = round2(computedItems.reduce((sum, i) => sum + i.sgst_amount, 0));
  const igst_total = round2(computedItems.reduce((sum, i) => sum + i.igst_amount, 0));
  const total_tax = round2(cgst_total + sgst_total + igst_total);
  const grand_total = round2(taxable_amount + total_tax);

  return {
    is_intra_state: isIntra,
    tax_mode: taxMode,
    subtotal,
    discount_amount: clampedDiscount,
    taxable_amount,
    cgst_total,
    sgst_total,
    igst_total,
    total_tax,
    grand_total,
    items: computedItems,
  };
}

export function determinePaymentStatus(grandTotal: number, amountPaid: number): PaymentStatus {
  const total = round2(grandTotal);
  const paid = round2(amountPaid);
  if (paid <= 0) return 'UNPAID';
  if (paid + 0.005 >= total && total > 0) return 'PAID';
  if (total === 0 && paid === 0) return 'PAID';
  return 'PARTIALLY_PAID';
}

export function formatINR(amount: number | string | null | undefined, currency = 'INR'): string {
  const num = round2(Number(amount) || 0);
  const symbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₹';
  if (currency === 'INR') {
    return (
      (num < 0 ? '-' : '') +
      symbol +
      Math.abs(num).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    );
  }
  return (
    (num < 0 ? '-' : '') +
    symbol +
    Math.abs(num).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}
