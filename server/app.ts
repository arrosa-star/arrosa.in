import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { db, initDatabase, newId } from './db.ts';
import {
  type AuthedRequest,
  clearAuthCookie,
  getUserById,
  hashPassword,
  requireAuth,
  setAuthCookie,
  signSessionToken,
  verifyPassword,
} from './auth.ts';
import { ensureDemoAccount } from './seed.ts';
import { askFinancialAssistant, getAiProviderStatus } from './ai.ts';
import {
  isSupabaseAdminSyncConfigured,
  isSupabaseInquiryConfigured,
  saveInquiryToSupabase,
  syncDeleteFromSupabase,
  syncPatchToSupabase,
  syncUpsertToSupabase,
} from './supabase.ts';
import {
  computeInvoiceTotals,
  determinePaymentStatus,
  round2,
  type InvoiceLineInput,
  type TaxMode,
} from '../shared/finance.ts';

export function createApp() {
  initDatabase();
  ensureDemoAccount();

  const app = express();
  app.use(
    cors({
      origin: true,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '5mb' }));
  app.use(cookieParser());

  const uploadsDir = path.resolve(process.cwd(), 'server', 'uploads');
  fs.mkdirSync(uploadsDir, { recursive: true });
  app.use('/uploads', express.static(uploadsDir));

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadsDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.bin';
      cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
    },
  });

  const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      const allowed = ['.png', '.jpg', '.jpeg', '.webp', '.svg', '.pdf'];
      const ext = path.extname(file.originalname).toLowerCase();
      if (allowed.includes(ext)) cb(null, true);
      else cb(new Error('Unsupported file type. Allowed: PNG, JPG, WEBP, SVG, PDF.'));
    },
  });

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'arrosa-api',
      supabaseInquiries: isSupabaseInquiryConfigured(),
      supabaseAdminSync: isSupabaseAdminSyncConfigured(),
    });
  });

  // ==================== PUBLIC WEBSITE INQUIRIES ====================

  app.post('/api/inquiries', async (req, res) => {
    try {
      const b = req.body ?? {};
      const name = String(b.name || '').trim();
      const email = String(b.email || '').trim().toLowerCase();
      const subject = String(b.subject || '').trim();
      const message = String(b.message || '').trim();
      const sourcePage = String(b.source_page || '/contact').trim().slice(0, 200) || '/contact';

      if (!name || name.length > 200) {
        res.status(400).json({ error: 'Please enter your name (up to 200 characters).' });
        return;
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 320) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      if (!message || message.length > 5000) {
        res.status(400).json({ error: 'Please enter your message (up to 5000 characters).' });
        return;
      }
      if (subject.length > 300) {
        res.status(400).json({ error: 'Subject must be 300 characters or fewer.' });
        return;
      }

      const id = newId();
      db.prepare(
        `INSERT INTO contact_inquiries (id, name, email, subject, message, source_page, status)
         VALUES (?, ?, ?, ?, ?, ?, 'NEW')`
      ).run(id, name, email, subject || null, message, sourcePage);

      let storedInSupabase = false;
      if (isSupabaseInquiryConfigured()) {
        const supa = await saveInquiryToSupabase({
          id,
          name,
          email,
          subject: subject || null,
          message,
          source_page: sourcePage,
          metadata: {
            user_agent: String(req.headers['user-agent'] || '').slice(0, 300),
          },
        });
        if (!supa.synced) {
          res.status(502).json({
            error: 'Could not save your inquiry to the cloud database. Please try again shortly.',
          });
          return;
        }
        storedInSupabase = true;
      }

      res.status(201).json({
        ok: true,
        id,
        storedInSupabase,
        message: 'Thank you. Your inquiry has been received and saved.',
      });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // ==================== AUTH ROUTES ====================

  app.post('/api/auth/register', (req, res) => {
    try {
      const { full_name, email, password, accepted_terms } = req.body ?? {};
      const cleanName = String(full_name || '').trim();
      const cleanEmail = String(email || '').trim().toLowerCase();
      const rawPw = String(password || '');

      if (!cleanName || cleanName.length < 2) {
        res.status(400).json({ error: 'Please enter your full name.' });
        return;
      }
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      if (rawPw.length < 6) {
        res.status(400).json({ error: 'Password must be at least 6 characters long.' });
        return;
      }
      if (accepted_terms !== true) {
        res.status(400).json({
          error: 'Please accept the Terms & Conditions and Privacy Policy to create an account.',
        });
        return;
      }

      const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
      if (existing) {
        res.status(409).json({ error: 'An account with this email already exists.' });
        return;
      }

      const userId = newId();
      const pwHash = hashPassword(rawPw);
      const acceptedAt = new Date().toISOString();
      db.prepare(
        `INSERT INTO users (id, email, password_hash, full_name, is_demo, terms_accepted_at, privacy_accepted_at)
         VALUES (?, ?, ?, ?, 0, ?, ?)`
      ).run(userId, cleanEmail, pwHash, cleanName, acceptedAt, acceptedAt);

      const notifId = newId();
      db.prepare(
        `INSERT INTO notifications (id, user_id, title, message, type, is_read, link)
         VALUES (?, ?, ?, ?, 'INFO', 0, '/app/business-profile')`
      ).run(
        notifId,
        userId,
        'Welcome to ARROSA',
        'Complete your Business Profile so your invoices automatically carry your details and GSTIN.'
      );

      const user = getUserById(userId)!;
      void syncUpsertToSupabase('users', {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        currency: user.currency,
        country: user.country,
        default_gst_rate: user.default_gst_rate,
        default_tax_inclusive: Boolean(user.default_tax_inclusive),
        invoice_prefix: user.invoice_prefix,
        notify_invoice_due: Boolean(user.notify_invoice_due),
        notify_payment_received: Boolean(user.notify_payment_received),
        notify_weekly_summary: Boolean(user.notify_weekly_summary),
        terms_accepted_at: acceptedAt,
        privacy_accepted_at: acceptedAt,
      }).then(() =>
        syncUpsertToSupabase('notifications', {
          id: notifId,
          user_id: userId,
          title: 'Welcome to ARROSA',
          message:
            'Complete your Business Profile so your invoices automatically carry your details and GSTIN.',
          type: 'INFO',
          is_read: false,
          link: '/app/business-profile',
        })
      );

      const token = signSessionToken(userId);
      setAuthCookie(res, token);
      res.status(201).json({ user, token, businessProfile: null });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    try {
      const { email, password } = req.body ?? {};
      const cleanEmail = String(email || '').trim().toLowerCase();
      const rawPw = String(password || '');

      if (!cleanEmail || !rawPw) {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }

      const row = db
        .prepare('SELECT id, password_hash FROM users WHERE email = ?')
        .get(cleanEmail) as { id: string; password_hash: string } | undefined;

      if (!row || !verifyPassword(rawPw, row.password_hash)) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const user = getUserById(row.id)!;
      const businessProfile = db
        .prepare('SELECT * FROM business_profiles WHERE user_id = ?')
        .get(user.id) ?? null;

      const token = signSessionToken(user.id);
      setAuthCookie(res, token);
      res.json({ user, token, businessProfile });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post('/api/auth/demo-login', (_req, res) => {
    try {
      ensureDemoAccount();
      const row = db
        .prepare('SELECT id FROM users WHERE email = ? AND is_demo = 1')
        .get('demo@arrosa.in') as { id: string } | undefined;
      if (!row) {
        res.status(404).json({ error: 'Demo account unavailable.' });
        return;
      }
      const user = getUserById(row.id)!;
      const businessProfile = db
        .prepare('SELECT * FROM business_profiles WHERE user_id = ?')
        .get(user.id) ?? null;
      const token = signSessionToken(user.id);
      setAuthCookie(res, token);
      res.json({ user, token, businessProfile });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post('/api/auth/logout', (_req, res) => {
    clearAuthCookie(res);
    res.json({ ok: true });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    const businessProfile =
      db.prepare('SELECT * FROM business_profiles WHERE user_id = ?').get(req.user!.id) ?? null;
    res.json({ user: req.user, businessProfile });
  });

  app.post('/api/auth/forgot-password', (req, res) => {
    try {
      const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
      if (!cleanEmail) {
        res.status(400).json({ error: 'Email is required.' });
        return;
      }
      const user = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail) as
        | { id: string }
        | undefined;

      if (!user) {
        res.json({
          ok: true,
          message: 'If an account matches that email, a password reset link has been generated.',
        });
        return;
      }

      const token = crypto.randomBytes(24).toString('hex');
      const expiresAt = new Date(Date.now() + 1000 * 60 * 30).toISOString();
      db.prepare(
        'INSERT INTO password_resets (id, user_id, token, expires_at, used) VALUES (?, ?, ?, ?, 0)'
      ).run(newId(), user.id, token, expiresAt);

      res.json({
        ok: true,
        message: 'Password reset token generated. Use the link below to reset your password.',
        resetToken: token,
      });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post('/api/auth/reset-password', (req, res) => {
    try {
      const { token, new_password } = req.body ?? {};
      const cleanToken = String(token || '').trim();
      const rawPw = String(new_password || '');

      if (!cleanToken || rawPw.length < 6) {
        res.status(400).json({ error: 'Valid reset token and password (6+ chars) are required.' });
        return;
      }

      const record = db
        .prepare('SELECT id, user_id, expires_at, used FROM password_resets WHERE token = ?')
        .get(cleanToken) as
        | { id: string; user_id: string; expires_at: string; used: number }
        | undefined;

      if (!record || record.used || new Date(record.expires_at).getTime() < Date.now()) {
        res.status(400).json({ error: 'Reset token is invalid or has expired.' });
        return;
      }

      const pwHash = hashPassword(rawPw);
      db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(
        pwHash,
        record.user_id
      );
      db.prepare('UPDATE password_resets SET used = 1 WHERE id = ?').run(record.id);

      res.json({ ok: true, message: 'Password updated successfully. You can now sign in.' });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post('/api/auth/change-password', requireAuth, (req: AuthedRequest, res) => {
    try {
      const { current_password, new_password } = req.body ?? {};
      if (!current_password || String(new_password || '').length < 6) {
        res.status(400).json({ error: 'Current password and new password (6+ chars) are required.' });
        return;
      }
      const row = db
        .prepare('SELECT password_hash FROM users WHERE id = ?')
        .get(req.user!.id) as { password_hash: string };

      if (!verifyPassword(String(current_password), row.password_hash)) {
        res.status(400).json({ error: 'Current password is incorrect.' });
        return;
      }

      const nextHash = hashPassword(String(new_password));
      db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(
        nextHash,
        req.user!.id
      );
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // ==================== UPLOADS ====================

  app.post('/api/uploads', requireAuth, upload.single('file'), (req, res) => {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded.' });
      return;
    }
    res.json({ url: `/uploads/${req.file.filename}`, filename: req.file.originalname });
  });

  // ==================== SETTINGS & BUSINESS PROFILE ====================

  app.put('/api/settings', requireAuth, (req: AuthedRequest, res) => {
    try {
      const {
        full_name,
        currency,
        country,
        default_gst_rate,
        default_tax_inclusive,
        invoice_prefix,
        notify_invoice_due,
        notify_payment_received,
        notify_weekly_summary,
      } = req.body ?? {};

      db.prepare(
        `UPDATE users SET
          full_name = COALESCE(?, full_name),
          currency = COALESCE(?, currency),
          country = COALESCE(?, country),
          default_gst_rate = COALESCE(?, default_gst_rate),
          default_tax_inclusive = COALESCE(?, default_tax_inclusive),
          invoice_prefix = COALESCE(?, invoice_prefix),
          notify_invoice_due = COALESCE(?, notify_invoice_due),
          notify_payment_received = COALESCE(?, notify_payment_received),
          notify_weekly_summary = COALESCE(?, notify_weekly_summary),
          updated_at = datetime('now')
         WHERE id = ?`
      ).run(
        full_name ? String(full_name).trim() : null,
        currency ? String(currency).trim() : null,
        country ? String(country).trim() : null,
        default_gst_rate !== undefined ? Number(default_gst_rate) : null,
        default_tax_inclusive !== undefined ? (default_tax_inclusive ? 1 : 0) : null,
        invoice_prefix ? String(invoice_prefix).trim().toUpperCase().slice(0, 12) : null,
        notify_invoice_due !== undefined ? (notify_invoice_due ? 1 : 0) : null,
        notify_payment_received !== undefined ? (notify_payment_received ? 1 : 0) : null,
        notify_weekly_summary !== undefined ? (notify_weekly_summary ? 1 : 0) : null,
        req.user!.id
      );

      const user = getUserById(req.user!.id)!;
      void syncUpsertToSupabase('users', {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        currency: user.currency,
        country: user.country,
        default_gst_rate: user.default_gst_rate,
        default_tax_inclusive: Boolean(user.default_tax_inclusive),
        invoice_prefix: user.invoice_prefix,
        notify_invoice_due: Boolean(user.notify_invoice_due),
        notify_payment_received: Boolean(user.notify_payment_received),
        notify_weekly_summary: Boolean(user.notify_weekly_summary),
      });
      res.json({ user });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.get('/api/business-profile', requireAuth, (req: AuthedRequest, res) => {
    const profile =
      db.prepare('SELECT * FROM business_profiles WHERE user_id = ?').get(req.user!.id) ?? null;
    res.json({ profile });
  });

  app.put('/api/business-profile', requireAuth, (req: AuthedRequest, res) => {
    try {
      const b = req.body ?? {};
      const required = ['business_name', 'owner_name', 'email', 'phone', 'address', 'city', 'state', 'pin_code'];
      for (const field of required) {
        if (!String(b[field] || '').trim()) {
          res.status(400).json({ error: `${field.replace(/_/g, ' ')} is required.` });
          return;
        }
      }

      const existing = db
        .prepare('SELECT id FROM business_profiles WHERE user_id = ?')
        .get(req.user!.id) as { id: string } | undefined;

      if (existing) {
        db.prepare(
          `UPDATE business_profiles SET
            business_name = ?, owner_name = ?, email = ?, phone = ?, address = ?,
            city = ?, state = ?, pin_code = ?, country = ?, gstin = ?, logo_url = ?,
            bank_name = ?, account_name = ?, account_number = ?, ifsc_code = ?,
            upi_id = ?, default_terms = ?, updated_at = datetime('now')
           WHERE user_id = ?`
        ).run(
          String(b.business_name).trim(),
          String(b.owner_name).trim(),
          String(b.email).trim(),
          String(b.phone).trim(),
          String(b.address).trim(),
          String(b.city).trim(),
          String(b.state).trim(),
          String(b.pin_code).trim(),
          String(b.country || 'India').trim(),
          String(b.gstin || '').trim().toUpperCase(),
          b.logo_url ? String(b.logo_url).trim() : null,
          String(b.bank_name || '').trim(),
          String(b.account_name || '').trim(),
          String(b.account_number || '').trim(),
          String(b.ifsc_code || '').trim().toUpperCase(),
          String(b.upi_id || '').trim(),
          String(b.default_terms || 'Payment due within 14 days of invoice date.').trim(),
          req.user!.id
        );
      } else {
        db.prepare(
          `INSERT INTO business_profiles (
            id, user_id, business_name, owner_name, email, phone, address, city, state,
            pin_code, country, gstin, logo_url, bank_name, account_name, account_number,
            ifsc_code, upi_id, default_terms
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
          newId(),
          req.user!.id,
          String(b.business_name).trim(),
          String(b.owner_name).trim(),
          String(b.email).trim(),
          String(b.phone).trim(),
          String(b.address).trim(),
          String(b.city).trim(),
          String(b.state).trim(),
          String(b.pin_code).trim(),
          String(b.country || 'India').trim(),
          String(b.gstin || '').trim().toUpperCase(),
          b.logo_url ? String(b.logo_url).trim() : null,
          String(b.bank_name || '').trim(),
          String(b.account_name || '').trim(),
          String(b.account_number || '').trim(),
          String(b.ifsc_code || '').trim().toUpperCase(),
          String(b.upi_id || '').trim(),
          String(b.default_terms || 'Payment due within 14 days of invoice date.').trim()
        );
      }

      const profile = db
        .prepare('SELECT * FROM business_profiles WHERE user_id = ?')
        .get(req.user!.id) as Record<string, unknown>;
      void syncUpsertToSupabase('business_profiles', profile);
      res.json({ profile });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // ==================== CUSTOMERS ====================

  app.get('/api/customers', requireAuth, (req: AuthedRequest, res) => {
    const search = String(req.query.search || '').trim().toLowerCase();
    const rows = db
      .prepare(
        `SELECT c.*,
                COUNT(i.id) AS total_invoices,
                COALESCE(ROUND(SUM(i.grand_total), 2), 0) AS total_billed,
                COALESCE(ROUND(SUM(i.amount_paid), 2), 0) AS amount_received,
                COALESCE(ROUND(SUM(i.balance_due), 2), 0) AS outstanding_balance
         FROM customers c
         LEFT JOIN invoices i ON i.customer_id = c.id AND i.user_id = c.user_id
         WHERE c.user_id = ?
         GROUP BY c.id
         ORDER BY c.created_at DESC`
      )
      .all(req.user!.id) as Array<Record<string, unknown>>;

    const filtered = search
      ? rows.filter((r) =>
          [r.name, r.email, r.phone, r.state, r.gstin]
            .map((v) => String(v || '').toLowerCase())
            .some((v) => v.includes(search))
        )
      : rows;

    res.json({ customers: filtered });
  });

  app.get('/api/customers/:id', requireAuth, (req: AuthedRequest, res) => {
    const id = String(req.params.id);
    const customer = db
      .prepare('SELECT * FROM customers WHERE id = ? AND user_id = ?')
      .get(id, req.user!.id);
    if (!customer) {
      res.status(404).json({ error: 'Customer not found.' });
      return;
    }
    const invoices = db
      .prepare(
        `SELECT id, invoice_number, invoice_date, due_date, status, payment_status,
                grand_total, amount_paid, balance_due
         FROM invoices
         WHERE customer_id = ? AND user_id = ?
         ORDER BY invoice_date DESC`
      )
      .all(id, req.user!.id);
    const payments = db
      .prepare(
        `SELECT p.*, i.invoice_number
         FROM payments p
         JOIN invoices i ON i.id = p.invoice_id
         WHERE i.customer_id = ? AND p.user_id = ?
         ORDER BY p.payment_date DESC`
      )
      .all(id, req.user!.id);

    res.json({ customer, invoices, payments });
  });

  app.post('/api/customers', requireAuth, (req: AuthedRequest, res) => {
    try {
      const c = req.body ?? {};
      if (!String(c.name || '').trim() || !String(c.phone || '').trim() || !String(c.billing_address || '').trim() || !String(c.state || '').trim()) {
        res.status(400).json({ error: 'Name, phone, billing address, and state are required.' });
        return;
      }

      const id = newId();
      db.prepare(
        `INSERT INTO customers (id, user_id, name, phone, email, billing_address, state, gstin)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        id,
        req.user!.id,
        String(c.name).trim(),
        String(c.phone).trim(),
        String(c.email || '').trim(),
        String(c.billing_address).trim(),
        String(c.state).trim(),
        String(c.gstin || '').trim().toUpperCase()
      );

      const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(id) as Record<string, unknown>;
      void syncUpsertToSupabase('customers', customer);
      res.status(201).json({ customer });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.put('/api/customers/:id', requireAuth, (req: AuthedRequest, res) => {
    try {
      const id = String(req.params.id);
      const existing = db
        .prepare('SELECT id FROM customers WHERE id = ? AND user_id = ?')
        .get(id, req.user!.id);
      if (!existing) {
        res.status(404).json({ error: 'Customer not found.' });
        return;
      }

      const c = req.body ?? {};
      if (!String(c.name || '').trim() || !String(c.phone || '').trim() || !String(c.billing_address || '').trim() || !String(c.state || '').trim()) {
        res.status(400).json({ error: 'Name, phone, billing address, and state are required.' });
        return;
      }

      db.prepare(
        `UPDATE customers SET
          name = ?, phone = ?, email = ?, billing_address = ?, state = ?, gstin = ?,
          updated_at = datetime('now')
         WHERE id = ? AND user_id = ?`
      ).run(
        String(c.name).trim(),
        String(c.phone).trim(),
        String(c.email || '').trim(),
        String(c.billing_address).trim(),
        String(c.state).trim(),
        String(c.gstin || '').trim().toUpperCase(),
        id,
        req.user!.id
      );

      const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(id) as Record<string, unknown>;
      void syncUpsertToSupabase('customers', customer);
      res.json({ customer });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.delete('/api/customers/:id', requireAuth, (req: AuthedRequest, res) => {
    const id = String(req.params.id);
    const invCount = db
      .prepare('SELECT COUNT(*) as cnt FROM invoices WHERE customer_id = ? AND user_id = ?')
      .get(id, req.user!.id) as { cnt: number };

    if (invCount.cnt > 0) {
      res.status(400).json({
        error: 'Cannot delete a customer with existing invoices. Delete their invoices first.',
      });
      return;
    }

    const result = db
      .prepare('DELETE FROM customers WHERE id = ? AND user_id = ?')
      .run(id, req.user!.id);
    if (result.changes === 0) {
      res.status(404).json({ error: 'Customer not found.' });
      return;
    }
    void syncDeleteFromSupabase('customers', { id, user_id: req.user!.id });
    res.json({ ok: true });
  });

  // ==================== INVOICES & PAYMENTS ====================

  app.get('/api/invoices/next-number', requireAuth, (req: AuthedRequest, res) => {
    const prefix = req.user!.invoice_prefix || 'INV';
    const year = new Date().getFullYear();
    const countRow = db
      .prepare('SELECT COUNT(*) as cnt FROM invoices WHERE user_id = ?')
      .get(req.user!.id) as { cnt: number };
    let seq = countRow.cnt + 1;
    let candidate = `${prefix}-${year}-${String(seq).padStart(3, '0')}`;
    while (
      db
        .prepare('SELECT id FROM invoices WHERE user_id = ? AND invoice_number = ?')
        .get(req.user!.id, candidate)
    ) {
      seq += 1;
      candidate = `${prefix}-${year}-${String(seq).padStart(3, '0')}`;
    }
    res.json({ invoice_number: candidate });
  });

  app.get('/api/invoices', requireAuth, (req: AuthedRequest, res) => {
    const search = String(req.query.search || '').trim().toLowerCase();
    const paymentStatus = String(req.query.payment_status || '').trim();
    const docStatus = String(req.query.status || '').trim();

    const rows = db
      .prepare(
        `SELECT i.*, c.name AS customer_name, c.email AS customer_email,
                c.phone AS customer_phone, c.billing_address AS customer_address,
                c.state AS customer_state, c.gstin AS customer_gstin
         FROM invoices i
         JOIN customers c ON c.id = i.customer_id
         WHERE i.user_id = ?
         ORDER BY i.invoice_date DESC, i.created_at DESC`
      )
      .all(req.user!.id) as Array<Record<string, unknown>>;

    const filtered = rows.filter((row) => {
      if (paymentStatus && row.payment_status !== paymentStatus) return false;
      if (docStatus && row.status !== docStatus) return false;
      if (search) {
        const hay = `${row.invoice_number} ${row.customer_name} ${row.place_of_supply}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    res.json({ invoices: filtered });
  });

  app.get('/api/invoices/:id', requireAuth, (req: AuthedRequest, res) => {
    const id = String(req.params.id);
    const invoice = db
      .prepare(
        `SELECT i.*, c.name AS customer_name, c.email AS customer_email,
                c.phone AS customer_phone, c.billing_address AS customer_address,
                c.state AS customer_state, c.gstin AS customer_gstin
         FROM invoices i
         JOIN customers c ON c.id = i.customer_id
         WHERE i.id = ? AND i.user_id = ?`
      )
      .get(id, req.user!.id);

    if (!invoice) {
      res.status(404).json({ error: 'Invoice not found.' });
      return;
    }

    const items = db
      .prepare('SELECT * FROM invoice_items WHERE invoice_id = ? AND user_id = ? ORDER BY sort_order ASC')
      .all(id, req.user!.id);

    const payments = db
      .prepare('SELECT * FROM payments WHERE invoice_id = ? AND user_id = ? ORDER BY payment_date DESC, created_at DESC')
      .all(id, req.user!.id);

    const businessProfile =
      db.prepare('SELECT * FROM business_profiles WHERE user_id = ?').get(req.user!.id) ?? null;

    res.json({ invoice, items, payments, businessProfile });
  });

  app.post('/api/invoices', requireAuth, (req: AuthedRequest, res) => {
    try {
      const body = req.body ?? {};
      const customerId = String(body.customer_id || '').trim();
      const customer = db
        .prepare('SELECT * FROM customers WHERE id = ? AND user_id = ?')
        .get(customerId, req.user!.id) as { id: string; name: string; state: string } | undefined;

      if (!customer) {
        res.status(400).json({ error: 'Please select a valid customer.' });
        return;
      }

      const rawItems = Array.isArray(body.items) ? (body.items as InvoiceLineInput[]) : [];
      const validItems = rawItems.filter((i) => String(i.item_name || '').trim().length > 0);
      if (validItems.length === 0) {
        res.status(400).json({ error: 'Please add at least one invoice line item.' });
        return;
      }

      const business = db
        .prepare('SELECT state FROM business_profiles WHERE user_id = ?')
        .get(req.user!.id) as { state: string } | undefined;

      const invoiceNumber = String(body.invoice_number || '').trim();
      if (!invoiceNumber) {
        res.status(400).json({ error: 'Invoice number is required.' });
        return;
      }

      const dup = db
        .prepare('SELECT id FROM invoices WHERE user_id = ? AND invoice_number = ?')
        .get(req.user!.id, invoiceNumber);
      if (dup) {
        res.status(409).json({ error: `Invoice number ${invoiceNumber} already exists.` });
        return;
      }

      const placeOfSupply = String(body.place_of_supply || customer.state || '').trim();
      const taxMode: TaxMode = body.tax_mode === 'INCLUSIVE' ? 'INCLUSIVE' : 'EXCLUSIVE';
      const status = body.status === 'SENT' ? 'SENT' : 'DRAFT';
      const discountAmount = Math.max(0, Number(body.discount_amount) || 0);

      const calc = computeInvoiceTotals({
        items: validItems,
        discountAmount,
        taxMode,
        businessState: business?.state || placeOfSupply,
        placeOfSupply,
      });

      const invoiceId = newId();
      db.exec('BEGIN');
      try {
        db.prepare(
          `INSERT INTO invoices (
            id, user_id, customer_id, invoice_number, invoice_date, due_date, place_of_supply,
            payment_terms, tax_mode, status, payment_status, subtotal, discount_amount,
            taxable_amount, cgst_total, sgst_total, igst_total, total_tax, grand_total,
            amount_paid, balance_due, notes, terms_and_conditions
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'UNPAID', ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)`
        ).run(
          invoiceId,
          req.user!.id,
          customer.id,
          invoiceNumber,
          String(body.invoice_date || new Date().toISOString().slice(0, 10)),
          String(body.due_date || new Date().toISOString().slice(0, 10)),
          placeOfSupply,
          String(body.payment_terms || 'Net 14'),
          taxMode,
          status,
          calc.subtotal,
          calc.discount_amount,
          calc.taxable_amount,
          calc.cgst_total,
          calc.sgst_total,
          calc.igst_total,
          calc.total_tax,
          calc.grand_total,
          calc.grand_total,
          String(body.notes || ''),
          String(body.terms_and_conditions || '')
        );

        const itemStmt = db.prepare(
          `INSERT INTO invoice_items (
            id, invoice_id, user_id, item_name, description, quantity, unit, rate, gst_rate,
            taxable_amount, cgst_amount, sgst_amount, igst_amount, line_total, sort_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        );
        calc.items.forEach((line, idx) => {
          itemStmt.run(
            newId(),
            invoiceId,
            req.user!.id,
            line.item_name.trim(),
            (line.description || '').trim(),
            line.quantity,
            line.unit || 'unit',
            line.rate,
            line.gst_rate,
            line.taxable_amount,
            line.cgst_amount,
            line.sgst_amount,
            line.igst_amount,
            line.line_total,
            idx
          );
        });

        db.exec('COMMIT');
      } catch (txErr) {
        db.exec('ROLLBACK');
        throw txErr;
      }

      let issuedNotif: Record<string, unknown> | null = null;
      if (status === 'SENT') {
        const notifId = newId();
        const msg = `Invoice ${invoiceNumber} for ${customer.name} created and marked as Sent.`;
        const link = `/app/invoices/${invoiceId}`;
        db.prepare(
          `INSERT INTO notifications (id, user_id, title, message, type, is_read, link)
           VALUES (?, ?, ?, ?, 'INFO', 0, ?)`
        ).run(notifId, req.user!.id, 'Invoice issued', msg, link);
        issuedNotif = {
          id: notifId,
          user_id: req.user!.id,
          title: 'Invoice issued',
          message: msg,
          type: 'INFO',
          is_read: false,
          link,
        };
      }

      const invoice = db.prepare('SELECT * FROM invoices WHERE id = ?').get(invoiceId) as Record<string, unknown>;
      const items = db
        .prepare('SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY sort_order')
        .all(invoiceId) as Array<Record<string, unknown>>;
      void syncUpsertToSupabase('invoices', invoice).then(async () => {
        await syncUpsertToSupabase('invoice_items', items);
        if (issuedNotif) await syncUpsertToSupabase('notifications', issuedNotif);
      });
      res.status(201).json({ invoice, items });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.put('/api/invoices/:id', requireAuth, (req: AuthedRequest, res) => {
    try {
      const id = String(req.params.id);
      const existing = db
        .prepare('SELECT * FROM invoices WHERE id = ? AND user_id = ?')
        .get(id, req.user!.id) as { id: string; amount_paid: number; invoice_number: string } | undefined;

      if (!existing) {
        res.status(404).json({ error: 'Invoice not found.' });
        return;
      }

      const body = req.body ?? {};
      const customerId = String(body.customer_id || '').trim();
      const customer = db
        .prepare('SELECT * FROM customers WHERE id = ? AND user_id = ?')
        .get(customerId, req.user!.id) as { id: string; state: string } | undefined;

      if (!customer) {
        res.status(400).json({ error: 'Please select a valid customer.' });
        return;
      }

      const rawItems = Array.isArray(body.items) ? (body.items as InvoiceLineInput[]) : [];
      const validItems = rawItems.filter((i) => String(i.item_name || '').trim().length > 0);
      if (validItems.length === 0) {
        res.status(400).json({ error: 'Please add at least one invoice line item.' });
        return;
      }

      const business = db
        .prepare('SELECT state FROM business_profiles WHERE user_id = ?')
        .get(req.user!.id) as { state: string } | undefined;

      const placeOfSupply = String(body.place_of_supply || customer.state || '').trim();
      const taxMode: TaxMode = body.tax_mode === 'INCLUSIVE' ? 'INCLUSIVE' : 'EXCLUSIVE';
      const status = body.status === 'SENT' ? 'SENT' : 'DRAFT';
      const discountAmount = Math.max(0, Number(body.discount_amount) || 0);

      const calc = computeInvoiceTotals({
        items: validItems,
        discountAmount,
        taxMode,
        businessState: business?.state || placeOfSupply,
        placeOfSupply,
      });

      const paidRow = db
        .prepare('SELECT COALESCE(SUM(amount), 0) AS total_paid FROM payments WHERE invoice_id = ? AND user_id = ?')
        .get(existing.id, req.user!.id) as { total_paid: number };
      const amountPaid = round2(paidRow.total_paid);

      if (calc.grand_total + 0.005 < amountPaid) {
        res.status(400).json({
          error: `Invoice total (₹${calc.grand_total}) cannot be less than already recorded payments (₹${amountPaid}).`,
        });
        return;
      }

      const balanceDue = round2(Math.max(0, calc.grand_total - amountPaid));
      const paymentStatus = determinePaymentStatus(calc.grand_total, amountPaid);

      db.exec('BEGIN');
      try {
        db.prepare(
          `UPDATE invoices SET
            customer_id = ?, invoice_number = ?, invoice_date = ?, due_date = ?,
            place_of_supply = ?, payment_terms = ?, tax_mode = ?, status = ?,
            payment_status = ?, subtotal = ?, discount_amount = ?, taxable_amount = ?,
            cgst_total = ?, sgst_total = ?, igst_total = ?, total_tax = ?,
            grand_total = ?, amount_paid = ?, balance_due = ?, notes = ?,
            terms_and_conditions = ?, updated_at = datetime('now')
           WHERE id = ? AND user_id = ?`
        ).run(
          customer.id,
          String(body.invoice_number || existing.invoice_number).trim(),
          String(body.invoice_date),
          String(body.due_date),
          placeOfSupply,
          String(body.payment_terms || 'Net 14'),
          taxMode,
          status,
          paymentStatus,
          calc.subtotal,
          calc.discount_amount,
          calc.taxable_amount,
          calc.cgst_total,
          calc.sgst_total,
          calc.igst_total,
          calc.total_tax,
          calc.grand_total,
          amountPaid,
          balanceDue,
          String(body.notes || ''),
          String(body.terms_and_conditions || ''),
          existing.id,
          req.user!.id
        );

        db.prepare('DELETE FROM invoice_items WHERE invoice_id = ? AND user_id = ?').run(
          existing.id,
          req.user!.id
        );

        const itemStmt = db.prepare(
          `INSERT INTO invoice_items (
            id, invoice_id, user_id, item_name, description, quantity, unit, rate, gst_rate,
            taxable_amount, cgst_amount, sgst_amount, igst_amount, line_total, sort_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        );
        calc.items.forEach((line, idx) => {
          itemStmt.run(
            newId(),
            existing.id,
            req.user!.id,
            line.item_name.trim(),
            (line.description || '').trim(),
            line.quantity,
            line.unit || 'unit',
            line.rate,
            line.gst_rate,
            line.taxable_amount,
            line.cgst_amount,
            line.sgst_amount,
            line.igst_amount,
            line.line_total,
            idx
          );
        });

        db.exec('COMMIT');
      } catch (txErr) {
        db.exec('ROLLBACK');
        throw txErr;
      }

      const invoice = db.prepare('SELECT * FROM invoices WHERE id = ?').get(existing.id) as Record<string, unknown>;
      const items = db
        .prepare('SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY sort_order')
        .all(existing.id) as Array<Record<string, unknown>>;
      void syncUpsertToSupabase('invoices', invoice).then(async () => {
        await syncDeleteFromSupabase('invoice_items', { invoice_id: existing.id, user_id: req.user!.id });
        await syncUpsertToSupabase('invoice_items', items);
      });
      res.json({ invoice, items });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.patch('/api/invoices/:id/status', requireAuth, (req: AuthedRequest, res) => {
    const id = String(req.params.id);
    const nextStatus = req.body?.status === 'SENT' ? 'SENT' : 'DRAFT';
    const result = db
      .prepare("UPDATE invoices SET status = ?, updated_at = datetime('now') WHERE id = ? AND user_id = ?")
      .run(nextStatus, id, req.user!.id);
    if (result.changes === 0) {
      res.status(404).json({ error: 'Invoice not found.' });
      return;
    }
    const invoice = db.prepare('SELECT * FROM invoices WHERE id = ?').get(id) as Record<string, unknown>;
    void syncPatchToSupabase('invoices', { id, user_id: req.user!.id }, { status: nextStatus });
    res.json({ invoice });
  });

  app.delete('/api/invoices/:id', requireAuth, (req: AuthedRequest, res) => {
    const id = String(req.params.id);
    const result = db
      .prepare('DELETE FROM invoices WHERE id = ? AND user_id = ?')
      .run(id, req.user!.id);
    if (result.changes === 0) {
      res.status(404).json({ error: 'Invoice not found.' });
      return;
    }
    void syncDeleteFromSupabase('invoices', { id, user_id: req.user!.id });
    res.json({ ok: true });
  });

  // Record payment on invoice
  app.post('/api/invoices/:id/payments', requireAuth, (req: AuthedRequest, res) => {
    try {
      const id = String(req.params.id);
      const invoice = db
        .prepare(
          `SELECT i.*, c.name AS customer_name
           FROM invoices i JOIN customers c ON c.id = i.customer_id
           WHERE i.id = ? AND i.user_id = ?`
        )
        .get(id, req.user!.id) as
        | {
            id: string;
            invoice_number: string;
            customer_name: string;
            grand_total: number;
            amount_paid: number;
            balance_due: number;
          }
        | undefined;

      if (!invoice) {
        res.status(404).json({ error: 'Invoice not found.' });
        return;
      }

      const amount = round2(Number(req.body?.amount));
      const paymentDate = String(req.body?.payment_date || new Date().toISOString().slice(0, 10));
      const paymentMode = String(req.body?.payment_mode || 'UPI');
      const transactionRef = String(req.body?.transaction_ref || '').trim();
      const notes = String(req.body?.notes || '').trim();

      if (!Number.isFinite(amount) || amount <= 0) {
        res.status(400).json({ error: 'Payment amount must be greater than ₹0.' });
        return;
      }

      if (amount > round2(invoice.balance_due) + 0.005) {
        res.status(400).json({
          error: `Payment amount (₹${amount.toFixed(2)}) exceeds remaining balance (₹${round2(invoice.balance_due).toFixed(2)}).`,
        });
        return;
      }

      const paymentId = newId();
      db.exec('BEGIN');
      let updatedInvoice: unknown;
      try {
        db.prepare(
          `INSERT INTO payments (id, user_id, invoice_id, amount, payment_date, payment_mode, transaction_ref, notes)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(paymentId, req.user!.id, invoice.id, amount, paymentDate, paymentMode, transactionRef, notes);

        const agg = db
          .prepare('SELECT COALESCE(SUM(amount), 0) AS total_paid FROM payments WHERE invoice_id = ? AND user_id = ?')
          .get(invoice.id, req.user!.id) as { total_paid: number };

        const newPaid = round2(Math.min(invoice.grand_total, agg.total_paid));
        const newBalance = round2(Math.max(0, invoice.grand_total - newPaid));
        const newStatus = determinePaymentStatus(invoice.grand_total, newPaid);

        db.prepare(
          `UPDATE invoices
           SET amount_paid = ?, balance_due = ?, payment_status = ?, status = 'SENT', updated_at = datetime('now')
           WHERE id = ? AND user_id = ?`
        ).run(newPaid, newBalance, newStatus, invoice.id, req.user!.id);

        updatedInvoice = db.prepare('SELECT * FROM invoices WHERE id = ?').get(invoice.id);
        db.exec('COMMIT');
      } catch (txErr) {
        db.exec('ROLLBACK');
        throw txErr;
      }

      let payNotif: Record<string, unknown> | null = null;
      if (req.user!.notify_payment_received) {
        const notifId = newId();
        const msg = `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })} received from ${invoice.customer_name} for ${invoice.invoice_number}.`;
        const link = `/app/invoices/${invoice.id}`;
        db.prepare(
          `INSERT INTO notifications (id, user_id, title, message, type, is_read, link)
           VALUES (?, ?, ?, ?, 'SUCCESS', 0, ?)`
        ).run(notifId, req.user!.id, 'Payment recorded', msg, link);
        payNotif = {
          id: notifId,
          user_id: req.user!.id,
          title: 'Payment recorded',
          message: msg,
          type: 'SUCCESS',
          is_read: false,
          link,
        };
      }

      const payment = db.prepare('SELECT * FROM payments WHERE id = ?').get(paymentId) as Record<string, unknown>;
      const payments = db
        .prepare('SELECT * FROM payments WHERE invoice_id = ? AND user_id = ? ORDER BY payment_date DESC')
        .all(invoice.id, req.user!.id);

      void syncUpsertToSupabase('invoices', updatedInvoice as Record<string, unknown>).then(async () => {
        await syncUpsertToSupabase('payments', payment);
        if (payNotif) await syncUpsertToSupabase('notifications', payNotif);
      });

      res.status(201).json({ payment, payments, invoice: updatedInvoice });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.delete('/api/invoices/:id/payments/:paymentId', requireAuth, (req: AuthedRequest, res) => {
    const id = String(req.params.id);
    const paymentId = String(req.params.paymentId);
    const invoice = db
      .prepare('SELECT id, grand_total FROM invoices WHERE id = ? AND user_id = ?')
      .get(id, req.user!.id) as { id: string; grand_total: number } | undefined;

    if (!invoice) {
      res.status(404).json({ error: 'Invoice not found.' });
      return;
    }

    const del = db
      .prepare('DELETE FROM payments WHERE id = ? AND invoice_id = ? AND user_id = ?')
      .run(paymentId, invoice.id, req.user!.id);
    if (del.changes === 0) {
      res.status(404).json({ error: 'Payment not found.' });
      return;
    }

    const agg = db
      .prepare('SELECT COALESCE(SUM(amount), 0) AS total_paid FROM payments WHERE invoice_id = ? AND user_id = ?')
      .get(invoice.id, req.user!.id) as { total_paid: number };

    const newPaid = round2(agg.total_paid);
    const newBalance = round2(Math.max(0, invoice.grand_total - newPaid));
    const newStatus = determinePaymentStatus(invoice.grand_total, newPaid);

    db.prepare(
      `UPDATE invoices SET amount_paid = ?, balance_due = ?, payment_status = ?, updated_at = datetime('now')
       WHERE id = ? AND user_id = ?`
    ).run(newPaid, newBalance, newStatus, invoice.id, req.user!.id);

    const updated = db.prepare('SELECT * FROM invoices WHERE id = ?').get(invoice.id) as Record<string, unknown>;
    void syncDeleteFromSupabase('payments', { id: paymentId, user_id: req.user!.id }).then(() =>
      syncUpsertToSupabase('invoices', updated)
    );
    res.json({ invoice: updated });
  });

  // ==================== EXPENSES ====================

  app.get('/api/expense-categories', requireAuth, (req: AuthedRequest, res) => {
    const categories = db
      .prepare('SELECT * FROM expense_categories WHERE is_system = 1 OR user_id = ? ORDER BY is_system DESC, name ASC')
      .all(req.user!.id);
    res.json({ categories });
  });

  app.get('/api/expenses', requireAuth, (req: AuthedRequest, res) => {
    const search = String(req.query.search || '').trim().toLowerCase();
    const category = String(req.query.category || '').trim();
    const from = String(req.query.from || '').trim();
    const to = String(req.query.to || '').trim();

    const rows = db
      .prepare('SELECT * FROM expenses WHERE user_id = ? ORDER BY expense_date DESC, created_at DESC')
      .all(req.user!.id) as Array<{
      id: string;
      title: string;
      category_name: string;
      amount: number;
      expense_date: string;
      payment_method: string;
      description: string;
      receipt_url: string | null;
    }>;

    const filtered = rows.filter((r) => {
      if (category && r.category_name !== category) return false;
      if (from && r.expense_date < from) return false;
      if (to && r.expense_date > to) return false;
      if (search) {
        const hay = `${r.title} ${r.category_name} ${r.description || ''} ${r.payment_method}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    const currentMonth = new Date().toISOString().slice(0, 7);
    const totalExpenses = round2(rows.reduce((sum, r) => sum + Number(r.amount), 0));
    const monthlyExpenses = round2(
      rows
        .filter((r) => r.expense_date.startsWith(currentMonth))
        .reduce((sum, r) => sum + Number(r.amount), 0)
    );

    const catMap = new Map<string, number>();
    for (const r of rows) {
      catMap.set(r.category_name, round2((catMap.get(r.category_name) || 0) + Number(r.amount)));
    }
    const categoryBreakdown = Array.from(catMap.entries())
      .map(([name, total]) => ({
        name,
        total,
        percentage: totalExpenses > 0 ? round2((total / totalExpenses) * 100) : 0,
      }))
      .sort((a, b) => b.total - a.total);

    res.json({
      expenses: filtered,
      summary: {
        total_expenses: totalExpenses,
        monthly_expenses: monthlyExpenses,
        category_breakdown: categoryBreakdown,
      },
    });
  });

  app.post('/api/expenses', requireAuth, (req: AuthedRequest, res) => {
    try {
      const e = req.body ?? {};
      const title = String(e.title || '').trim();
      const categoryName = String(e.category_name || '').trim();
      const amount = round2(Number(e.amount));
      const expenseDate = String(e.expense_date || new Date().toISOString().slice(0, 10));
      const paymentMethod = String(e.payment_method || 'UPI');

      if (!title || !categoryName || !Number.isFinite(amount) || amount <= 0) {
        res.status(400).json({ error: 'Title, category, and a positive amount are required.' });
        return;
      }

      const cat = db
        .prepare('SELECT id FROM expense_categories WHERE name = ? LIMIT 1')
        .get(categoryName) as { id: string } | undefined;

      const id = newId();
      db.prepare(
        `INSERT INTO expenses (
          id, user_id, category_id, title, category_name, amount, expense_date,
          payment_method, description, receipt_url
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        id,
        req.user!.id,
        cat?.id ?? null,
        title,
        categoryName,
        amount,
        expenseDate,
        paymentMethod,
        String(e.description || '').trim(),
        e.receipt_url ? String(e.receipt_url).trim() : null
      );

      const expense = db.prepare('SELECT * FROM expenses WHERE id = ?').get(id) as Record<string, unknown>;
      void syncUpsertToSupabase('expenses', { ...expense, category_id: null });
      res.status(201).json({ expense });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.put('/api/expenses/:id', requireAuth, (req: AuthedRequest, res) => {
    try {
      const id = String(req.params.id);
      const existing = db
        .prepare('SELECT id FROM expenses WHERE id = ? AND user_id = ?')
        .get(id, req.user!.id);
      if (!existing) {
        res.status(404).json({ error: 'Expense not found.' });
        return;
      }

      const e = req.body ?? {};
      const title = String(e.title || '').trim();
      const categoryName = String(e.category_name || '').trim();
      const amount = round2(Number(e.amount));

      if (!title || !categoryName || !Number.isFinite(amount) || amount <= 0) {
        res.status(400).json({ error: 'Title, category, and a positive amount are required.' });
        return;
      }

      const cat = db
        .prepare('SELECT id FROM expense_categories WHERE name = ? LIMIT 1')
        .get(categoryName) as { id: string } | undefined;

      db.prepare(
        `UPDATE expenses SET
          category_id = ?, title = ?, category_name = ?, amount = ?, expense_date = ?,
          payment_method = ?, description = ?, receipt_url = ?, updated_at = datetime('now')
         WHERE id = ? AND user_id = ?`
      ).run(
        cat?.id ?? null,
        title,
        categoryName,
        amount,
        String(e.expense_date),
        String(e.payment_method || 'UPI'),
        String(e.description || '').trim(),
        e.receipt_url ? String(e.receipt_url).trim() : null,
        id,
        req.user!.id
      );

      const expense = db.prepare('SELECT * FROM expenses WHERE id = ?').get(id) as Record<string, unknown>;
      void syncUpsertToSupabase('expenses', { ...expense, category_id: null });
      res.json({ expense });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.delete('/api/expenses/:id', requireAuth, (req: AuthedRequest, res) => {
    const id = String(req.params.id);
    const result = db
      .prepare('DELETE FROM expenses WHERE id = ? AND user_id = ?')
      .run(id, req.user!.id);
    if (result.changes === 0) {
      res.status(404).json({ error: 'Expense not found.' });
      return;
    }
    void syncDeleteFromSupabase('expenses', { id, user_id: req.user!.id });
    res.json({ ok: true });
  });

  // ==================== DASHBOARD ====================

  app.get('/api/dashboard', requireAuth, (req: AuthedRequest, res) => {
    const months = Number(req.query.months) === 12 ? 12 : 6;
    const uid = req.user!.id;

    const invAgg = db
      .prepare(
        `SELECT
           COALESCE(SUM(grand_total), 0) AS total_billed,
           COALESCE(SUM(amount_paid), 0) AS total_received,
           COALESCE(SUM(balance_due), 0) AS outstanding_payments
         FROM invoices WHERE user_id = ?`
      )
      .get(uid) as { total_billed: number; total_received: number; outstanding_payments: number };

    const expAgg = db
      .prepare('SELECT COALESCE(SUM(amount), 0) AS total_expenses FROM expenses WHERE user_id = ?')
      .get(uid) as { total_expenses: number };

    const totalRevenue = round2(invAgg.total_received);
    const totalBilled = round2(invAgg.total_billed);
    const totalExpenses = round2(expAgg.total_expenses);
    const outstandingPayments = round2(invAgg.outstanding_payments);
    const netProfit = round2(totalRevenue - totalExpenses);

    // Monthly series for last 6 or 12 months
    const now = new Date();
    const monthBuckets: Array<{ key: string; label: string; revenue: number; billed: number; expenses: number }> = [];
    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      monthBuckets.push({ key, label, revenue: 0, billed: 0, expenses: 0 });
    }

    const revRows = db
      .prepare(
        `SELECT substr(payment_date, 1, 7) AS m, SUM(amount) AS total
         FROM payments WHERE user_id = ?
         GROUP BY substr(payment_date, 1, 7)`
      )
      .all(uid) as Array<{ m: string; total: number }>;

    const billedRows = db
      .prepare(
        `SELECT substr(invoice_date, 1, 7) AS m, SUM(grand_total) AS total
         FROM invoices WHERE user_id = ?
         GROUP BY substr(invoice_date, 1, 7)`
      )
      .all(uid) as Array<{ m: string; total: number }>;

    const expRows = db
      .prepare(
        `SELECT substr(expense_date, 1, 7) AS m, SUM(amount) AS total
         FROM expenses WHERE user_id = ?
         GROUP BY substr(expense_date, 1, 7)`
      )
      .all(uid) as Array<{ m: string; total: number }>;

    for (const bucket of monthBuckets) {
      const r = revRows.find((x) => x.m === bucket.key);
      const b = billedRows.find((x) => x.m === bucket.key);
      const e = expRows.find((x) => x.m === bucket.key);
      bucket.revenue = round2(r?.total || 0);
      bucket.billed = round2(b?.total || 0);
      bucket.expenses = round2(e?.total || 0);
    }

    const catColors = db.prepare('SELECT name, color FROM expense_categories').all() as Array<{
      name: string;
      color: string;
    }>;
    const colorMap = new Map(catColors.map((c) => [c.name, c.color]));

    const rawCats = db
      .prepare(
        `SELECT category_name AS name, ROUND(SUM(amount), 2) AS value
         FROM expenses WHERE user_id = ?
         GROUP BY category_name
         ORDER BY value DESC`
      )
      .all(uid) as Array<{ name: string; value: number }>;

    const expenseCategories = rawCats.map((c) => ({
      name: c.name,
      value: round2(c.value),
      percentage: totalExpenses > 0 ? round2((c.value / totalExpenses) * 100) : 0,
      color: colorMap.get(c.name) || '#4F9B79',
    }));

    const statusCounts = db
      .prepare(
        `SELECT payment_status AS status, COUNT(*) AS count, ROUND(SUM(grand_total), 2) AS amount
         FROM invoices WHERE user_id = ?
         GROUP BY payment_status`
      )
      .all(uid) as Array<{ status: string; count: number; amount: number }>;

    const paymentStatusBreakdown = [
      {
        status: 'PAID',
        label: 'Paid',
        count: statusCounts.find((s) => s.status === 'PAID')?.count || 0,
        amount: round2(statusCounts.find((s) => s.status === 'PAID')?.amount || 0),
        color: '#4F9B79',
      },
      {
        status: 'PARTIALLY_PAID',
        label: 'Partially Paid',
        count: statusCounts.find((s) => s.status === 'PARTIALLY_PAID')?.count || 0,
        amount: round2(statusCounts.find((s) => s.status === 'PARTIALLY_PAID')?.amount || 0),
        color: '#E7A443',
      },
      {
        status: 'UNPAID',
        label: 'Unpaid',
        count: statusCounts.find((s) => s.status === 'UNPAID')?.count || 0,
        amount: round2(statusCounts.find((s) => s.status === 'UNPAID')?.amount || 0),
        color: '#E16F62',
      },
    ];

    const recentInvoices = db
      .prepare(
        `SELECT i.id, i.invoice_number, i.invoice_date, i.grand_total, i.balance_due,
                i.payment_status, i.status, c.name AS customer_name
         FROM invoices i
         JOIN customers c ON c.id = i.customer_id
         WHERE i.user_id = ?
         ORDER BY i.created_at DESC LIMIT 5`
      )
      .all(uid);

    const recentPayments = db
      .prepare(
        `SELECT p.id, p.amount, p.payment_date, p.payment_mode, i.invoice_number, c.name AS customer_name
         FROM payments p
         JOIN invoices i ON i.id = p.invoice_id
         JOIN customers c ON c.id = i.customer_id
         WHERE p.user_id = ?
         ORDER BY p.created_at DESC LIMIT 5`
      )
      .all(uid);

    const recentExpenses = db
      .prepare(
        `SELECT id, title, category_name, amount, expense_date, payment_method
         FROM expenses WHERE user_id = ?
         ORDER BY expense_date DESC, created_at DESC LIMIT 5`
      )
      .all(uid);

    res.json({
      kpis: {
        total_revenue: totalRevenue,
        total_billed: totalBilled,
        total_expenses: totalExpenses,
        outstanding_payments: outstandingPayments,
        net_profit: netProfit,
      },
      monthly_series: monthBuckets,
      expense_categories: expenseCategories,
      payment_status: paymentStatusBreakdown,
      recent_activity: {
        invoices: recentInvoices,
        payments: recentPayments,
        expenses: recentExpenses,
      },
    });
  });

  // ==================== REPORTS ====================

  app.get('/api/reports', requireAuth, (req: AuthedRequest, res) => {
    const uid = req.user!.id;
    const from = String(req.query.from || '2000-01-01');
    const to = String(req.query.to || '2099-12-31');

    const invoices = db
      .prepare(
        `SELECT i.*, c.name AS customer_name
         FROM invoices i
         JOIN customers c ON c.id = i.customer_id
         WHERE i.user_id = ? AND i.invoice_date BETWEEN ? AND ?
         ORDER BY i.invoice_date DESC`
      )
      .all(uid, from, to) as Array<Record<string, unknown>>;

    const payments = db
      .prepare(
        `SELECT p.*, i.invoice_number, c.name AS customer_name
         FROM payments p
         JOIN invoices i ON i.id = p.invoice_id
         JOIN customers c ON c.id = i.customer_id
         WHERE p.user_id = ? AND p.payment_date BETWEEN ? AND ?
         ORDER BY p.payment_date DESC`
      )
      .all(uid, from, to) as Array<Record<string, unknown>>;

    const expenses = db
      .prepare(
        `SELECT * FROM expenses
         WHERE user_id = ? AND expense_date BETWEEN ? AND ?
         ORDER BY expense_date DESC`
      )
      .all(uid, from, to) as Array<Record<string, unknown>>;

    const outstandingInvoices = invoices.filter(
      (i) => i.payment_status === 'UNPAID' || i.payment_status === 'PARTIALLY_PAID'
    );

    const totalInvoiced = round2(invoices.reduce((s, i) => s + Number(i.grand_total || 0), 0));
    const totalCollected = round2(payments.reduce((s, p) => s + Number(p.amount || 0), 0));
    const totalExpenses = round2(expenses.reduce((s, e) => s + Number(e.amount || 0), 0));
    const totalTaxCollected = round2(invoices.reduce((s, i) => s + Number(i.total_tax || 0), 0));
    const totalOutstanding = round2(
      outstandingInvoices.reduce((s, i) => s + Number(i.balance_due || 0), 0)
    );

    res.json({
      range: { from, to },
      profit_and_loss: {
        total_invoiced: totalInvoiced,
        total_collected_revenue: totalCollected,
        total_tax_billed: totalTaxCollected,
        total_expenses: totalExpenses,
        net_profit_cash_basis: round2(totalCollected - totalExpenses),
        net_profit_accrual_basis: round2(totalInvoiced - totalExpenses),
        total_outstanding: totalOutstanding,
      },
      invoices,
      payments,
      expenses,
      outstanding_invoices: outstandingInvoices,
    });
  });

  // ==================== NOTIFICATIONS ====================

  app.get('/api/notifications', requireAuth, (req: AuthedRequest, res) => {
    const notifications = db
      .prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20')
      .all(req.user!.id);
    res.json({ notifications });
  });

  app.patch('/api/notifications/:id/read', requireAuth, (req: AuthedRequest, res) => {
    const id = String(req.params.id);
    db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(
      id,
      req.user!.id
    );
    void syncPatchToSupabase('notifications', { id, user_id: req.user!.id }, { is_read: true });
    res.json({ ok: true });
  });

  app.post('/api/notifications/read-all', requireAuth, (req: AuthedRequest, res) => {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user!.id);
    void syncPatchToSupabase('notifications', { user_id: req.user!.id }, { is_read: true });
    res.json({ ok: true });
  });

  // ==================== AI ASSISTANT ====================

  app.get('/api/ai/status', requireAuth, (_req, res) => {
    res.json(getAiProviderStatus());
  });

  app.post('/api/ai/ask', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const question = String(req.body?.question || '').trim();
      const history = Array.isArray(req.body?.history) ? req.body.history : [];
      if (!question) {
        res.status(400).json({ error: 'Please enter a question.' });
        return;
      }
      const result = await askFinancialAssistant(req.user!.id, question, history);
      res.json(result);
    } catch (err) {
      res.status(502).json({ error: (err as Error).message });
    }
  });

  // Serve built static frontend in production if dist/ exists
  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}
