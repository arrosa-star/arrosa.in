import type { InvoiceDocStatus, PaymentMode, PaymentStatus, TaxMode } from '../../shared/finance';

export interface User {
  id: string;
  email: string;
  full_name: string;
  is_demo: number;
  currency: string;
  country: string;
  default_gst_rate: number;
  default_tax_inclusive: number;
  invoice_prefix: string;
  notify_invoice_due: number;
  notify_payment_received: number;
  notify_weekly_summary: number;
}

export interface BusinessProfile {
  id: string;
  user_id: string;
  business_name: string;
  owner_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pin_code: string;
  country: string;
  gstin?: string;
  logo_url?: string | null;
  bank_name?: string;
  account_name?: string;
  account_number?: string;
  ifsc_code?: string;
  upi_id?: string;
  default_terms?: string;
}

export interface Customer {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  email?: string;
  billing_address: string;
  state: string;
  gstin?: string;
  total_invoices?: number;
  total_billed?: number;
  amount_received?: number;
  outstanding_balance?: number;
  created_at: string;
}

export interface InvoiceItemRecord {
  id?: string;
  item_name: string;
  description?: string;
  quantity: number;
  unit: string;
  rate: number;
  gst_rate: number;
  taxable_amount: number;
  cgst_amount: number;
  sgst_amount: number;
  igst_amount: number;
  line_total: number;
}

export interface Invoice {
  id: string;
  user_id: string;
  customer_id: string;
  invoice_number: string;
  invoice_date: string;
  due_date: string;
  place_of_supply: string;
  payment_terms: string;
  tax_mode: TaxMode;
  status: InvoiceDocStatus;
  payment_status: PaymentStatus;
  subtotal: number;
  discount_amount: number;
  taxable_amount: number;
  cgst_total: number;
  sgst_total: number;
  igst_total: number;
  total_tax: number;
  grand_total: number;
  amount_paid: number;
  balance_due: number;
  notes?: string;
  terms_and_conditions?: string;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  customer_address?: string;
  customer_state?: string;
  customer_gstin?: string;
  created_at: string;
}

export interface PaymentRecord {
  id: string;
  invoice_id: string;
  amount: number;
  payment_date: string;
  payment_mode: PaymentMode;
  transaction_ref?: string;
  notes?: string;
  invoice_number?: string;
  customer_name?: string;
  created_at: string;
}

export interface ExpenseRecord {
  id: string;
  user_id: string;
  title: string;
  category_name: string;
  amount: number;
  expense_date: string;
  payment_method: string;
  description?: string;
  receipt_url?: string | null;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ALERT';
  is_read: number;
  link?: string;
  created_at: string;
}
