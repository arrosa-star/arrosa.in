import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';

const dataDir = path.resolve(process.cwd(), 'server', 'data');
const uploadsDir = path.resolve(process.cwd(), 'server', 'uploads');

fs.mkdirSync(dataDir, { recursive: true });
fs.mkdirSync(uploadsDir, { recursive: true });

export const DB_PATH = process.env.ARROSA_DB_PATH || path.join(dataDir, 'arrosa.db');

export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      is_demo INTEGER NOT NULL DEFAULT 0,
      currency TEXT NOT NULL DEFAULT 'INR',
      country TEXT NOT NULL DEFAULT 'India',
      default_gst_rate NUMERIC NOT NULL DEFAULT 18,
      default_tax_inclusive INTEGER NOT NULL DEFAULT 0,
      invoice_prefix TEXT NOT NULL DEFAULT 'INV',
      notify_invoice_due INTEGER NOT NULL DEFAULT 1,
      notify_payment_received INTEGER NOT NULL DEFAULT 1,
      notify_weekly_summary INTEGER NOT NULL DEFAULT 1,
      terms_accepted_at TEXT,
      privacy_accepted_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS business_profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      business_name TEXT NOT NULL,
      owner_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      pin_code TEXT NOT NULL,
      country TEXT NOT NULL DEFAULT 'India',
      gstin TEXT,
      logo_url TEXT,
      bank_name TEXT,
      account_name TEXT,
      account_number TEXT,
      ifsc_code TEXT,
      upi_id TEXT,
      default_terms TEXT DEFAULT 'Payment due within 14 days of invoice date.',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      billing_address TEXT NOT NULL,
      state TEXT NOT NULL,
      gstin TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      customer_id TEXT NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
      invoice_number TEXT NOT NULL,
      invoice_date TEXT NOT NULL,
      due_date TEXT NOT NULL,
      place_of_supply TEXT NOT NULL,
      payment_terms TEXT NOT NULL DEFAULT 'Net 14',
      tax_mode TEXT NOT NULL DEFAULT 'EXCLUSIVE' CHECK (tax_mode IN ('EXCLUSIVE', 'INCLUSIVE')),
      status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'SENT')),
      payment_status TEXT NOT NULL DEFAULT 'UNPAID' CHECK (payment_status IN ('UNPAID', 'PARTIALLY_PAID', 'PAID')),
      subtotal NUMERIC NOT NULL DEFAULT 0,
      discount_amount NUMERIC NOT NULL DEFAULT 0,
      taxable_amount NUMERIC NOT NULL DEFAULT 0,
      cgst_total NUMERIC NOT NULL DEFAULT 0,
      sgst_total NUMERIC NOT NULL DEFAULT 0,
      igst_total NUMERIC NOT NULL DEFAULT 0,
      total_tax NUMERIC NOT NULL DEFAULT 0,
      grand_total NUMERIC NOT NULL DEFAULT 0,
      amount_paid NUMERIC NOT NULL DEFAULT 0,
      balance_due NUMERIC NOT NULL DEFAULT 0,
      notes TEXT,
      terms_and_conditions TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, invoice_number)
    );

    CREATE TABLE IF NOT EXISTS invoice_items (
      id TEXT PRIMARY KEY,
      invoice_id TEXT NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      item_name TEXT NOT NULL,
      description TEXT,
      quantity NUMERIC NOT NULL,
      unit TEXT NOT NULL DEFAULT 'unit',
      rate NUMERIC NOT NULL,
      gst_rate NUMERIC NOT NULL DEFAULT 18,
      taxable_amount NUMERIC NOT NULL DEFAULT 0,
      cgst_amount NUMERIC NOT NULL DEFAULT 0,
      sgst_amount NUMERIC NOT NULL DEFAULT 0,
      igst_amount NUMERIC NOT NULL DEFAULT 0,
      line_total NUMERIC NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      invoice_id TEXT NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
      amount NUMERIC NOT NULL,
      payment_date TEXT NOT NULL,
      payment_mode TEXT NOT NULL CHECK (payment_mode IN ('UPI', 'Cash', 'Bank Transfer', 'Cheque', 'Other')),
      transaction_ref TEXT,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS expense_categories (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      is_system INTEGER NOT NULL DEFAULT 1,
      color TEXT NOT NULL DEFAULT '#4F9B79',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS expenses (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      category_id TEXT REFERENCES expense_categories(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      category_name TEXT NOT NULL,
      amount NUMERIC NOT NULL,
      expense_date TEXT NOT NULL,
      payment_method TEXT NOT NULL CHECK (payment_method IN ('UPI', 'Cash', 'Bank Transfer', 'Card', 'Cheque', 'Other')),
      description TEXT,
      receipt_url TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'INFO' CHECK (type IN ('INFO', 'SUCCESS', 'WARNING', 'ALERT')),
      is_read INTEGER NOT NULL DEFAULT 0,
      link TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_inquiries (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT,
      message TEXT NOT NULL,
      source_page TEXT NOT NULL DEFAULT '/contact',
      status TEXT NOT NULL DEFAULT 'NEW',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_customers_user ON customers(user_id);
    CREATE INDEX IF NOT EXISTS idx_invoices_user ON invoices(user_id);
    CREATE INDEX IF NOT EXISTS idx_invoices_customer ON invoices(customer_id);
    CREATE INDEX IF NOT EXISTS idx_payments_invoice ON payments(invoice_id);
    CREATE INDEX IF NOT EXISTS idx_expenses_user_date ON expenses(user_id, expense_date);
    CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);
  `);

  const userCols = db.prepare('PRAGMA table_info(users)').all() as Array<{ name: string }>;
  const userColNames = new Set(userCols.map((c) => c.name));
  if (!userColNames.has('terms_accepted_at')) {
    db.exec('ALTER TABLE users ADD COLUMN terms_accepted_at TEXT;');
  }
  if (!userColNames.has('privacy_accepted_at')) {
    db.exec('ALTER TABLE users ADD COLUMN privacy_accepted_at TEXT;');
  }

  const existingCats = db.prepare('SELECT COUNT(*) as cnt FROM expense_categories WHERE is_system = 1').get() as {
    cnt: number;
  };
  if (existingCats.cnt === 0) {
    const categories = [
      ['Office Expenses', '#142B50'],
      ['Marketing', '#4F9B79'],
      ['Transportation', '#E7A443'],
      ['Software', '#2D5A9E'],
      ['Equipment', '#367C5D'],
      ['Rent', '#64748B'],
      ['Utilities', '#0284C7'],
      ['Professional Services', '#7C3AED'],
      ['Other', '#94A3B8'],
    ];
    const stmt = db.prepare(
      'INSERT INTO expense_categories (id, user_id, name, is_system, color) VALUES (?, NULL, ?, 1, ?)'
    );
    for (const [name, color] of categories) {
      stmt.run(crypto.randomUUID(), name, color);
    }
  }
}

export function newId(): string {
  return crypto.randomUUID();
}
