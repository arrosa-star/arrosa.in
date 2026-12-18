import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Isolate test DB and disable remote network sync before importing app
const tmpDb = path.join(os.tmpdir(), `arrosa-e2e-${Date.now()}.db`);
process.env.ARROSA_DB_PATH = tmpDb;
process.env.ARROSA_DISABLE_SUPABASE_SYNC = '1';

const { createApp } = await import('./app.ts');
const { computeInvoiceTotals } = await import('../shared/finance.ts');

const app = createApp();
const server = app.listen(0);
const addr = server.address();
const port = typeof addr === 'object' && addr ? addr.port : 0;
const baseUrl = `http://127.0.0.1:${port}`;

async function req(
  method: string,
  urlPath: string,
  body?: unknown,
  cookie?: string
): Promise<{ status: number; data: Record<string, any>; cookie: string | undefined }> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const setCookie = res.headers.get('set-cookie')?.split(';')[0];
  const data = (await res.json().catch(() => ({}))) as Record<string, any>;
  return { status: res.status, data, cookie: setCookie || cookie };
}

try {
  // 1. Unit check GST calculation engine (Intra-state vs Inter-state & Inclusive vs Exclusive)
  const intra = computeInvoiceTotals({
    items: [
      { item_name: 'Website Design', quantity: 1, unit: 'project', rate: 15000, gst_rate: 18 },
    ],
    discountAmount: 0,
    taxMode: 'EXCLUSIVE',
    businessState: 'Maharashtra',
    placeOfSupply: 'Maharashtra',
  });
  assert.equal(intra.is_intra_state, true);
  assert.equal(intra.taxable_amount, 15000);
  assert.equal(intra.cgst_total, 1350);
  assert.equal(intra.sgst_total, 1350);
  assert.equal(intra.igst_total, 0);
  assert.equal(intra.grand_total, 17700);

  const inter = computeInvoiceTotals({
    items: [
      { item_name: 'Website Design', quantity: 1, unit: 'project', rate: 15000, gst_rate: 18 },
    ],
    discountAmount: 0,
    taxMode: 'EXCLUSIVE',
    businessState: 'Maharashtra',
    placeOfSupply: 'Karnataka',
  });
  assert.equal(inter.is_intra_state, false);
  assert.equal(inter.cgst_total, 0);
  assert.equal(inter.sgst_total, 0);
  assert.equal(inter.igst_total, 2700);
  assert.equal(inter.grand_total, 17700);

  const inclusive = computeInvoiceTotals({
    items: [
      { item_name: 'Consulting', quantity: 1, unit: 'hrs', rate: 11800, gst_rate: 18 },
    ],
    discountAmount: 0,
    taxMode: 'INCLUSIVE',
    businessState: 'Maharashtra',
    placeOfSupply: 'Maharashtra',
  });
  assert.equal(inclusive.taxable_amount, 10000);
  assert.equal(inclusive.cgst_total, 900);
  assert.equal(inclusive.sgst_total, 900);
  assert.equal(inclusive.grand_total, 11800);

  // 2. Reject registration without legal consent, then Register User A
  const regNoConsent = await req('POST', '/api/auth/register', {
    full_name: 'Priya Sharma',
    email: 'priya@studio.in',
    password: 'Password123!',
    accepted_terms: false,
  });
  assert.equal(regNoConsent.status, 400);

  const regA = await req('POST', '/api/auth/register', {
    full_name: 'Priya Sharma',
    email: 'priya@studio.in',
    password: 'Password123!',
    accepted_terms: true,
  });
  assert.equal(regA.status, 201);
  assert.ok(regA.cookie);
  const cookieA = regA.cookie;

  // Verify unauthenticated access is blocked
  const unauthDash = await req('GET', '/api/dashboard');
  assert.equal(unauthDash.status, 401);

  // 3. Create Business Profile for User A (Maharashtra)
  const bizRes = await req(
    'PUT',
    '/api/business-profile',
    {
      business_name: 'Priya Creative Studio',
      owner_name: 'Priya Sharma',
      email: 'billing@priyastudio.in',
      phone: '+91 98200 12345',
      address: '21, Carter Road, Bandra West',
      city: 'Mumbai',
      state: 'Maharashtra',
      pin_code: '400050',
      country: 'India',
      gstin: '27AABCP1234F1Z5',
    },
    cookieA
  );
  assert.equal(bizRes.status, 200);
  assert.equal(bizRes.data.profile.state, 'Maharashtra');

  // 4. Add Customer (Maharashtra -> Intra-state CGST + SGST)
  const custRes = await req(
    'POST',
    '/api/customers',
    {
      name: 'Apex Retail India',
      phone: '+91 98199 55555',
      email: 'ap@apexretail.in',
      billing_address: '101, Nariman Point, Mumbai',
      state: 'Maharashtra',
      gstin: '27AAACA9999B1Z1',
    },
    cookieA
  );
  assert.equal(custRes.status, 201);
  const customerId = custRes.data.customer.id;

  // 5. Create Invoice with mixed GST slabs (18% and 12%)
  const nextNum = await req('GET', '/api/invoices/next-number', undefined, cookieA);
  assert.equal(nextNum.status, 200);

  const invRes = await req(
    'POST',
    '/api/invoices',
    {
      invoice_number: nextNum.data.invoice_number,
      customer_id: customerId,
      invoice_date: '2026-12-04',
      due_date: '2026-12-18',
      place_of_supply: 'Maharashtra',
      payment_terms: 'Net 14',
      tax_mode: 'EXCLUSIVE',
      status: 'SENT',
      discount_amount: 0,
      items: [
        {
          item_name: 'Website Design',
          description: 'Landing + App UI',
          quantity: 1,
          unit: 'project',
          rate: 15000,
          gst_rate: 18,
        },
        {
          item_name: 'Print Brochure',
          description: 'Tri-fold print prep',
          quantity: 2,
          unit: 'unit',
          rate: 2500,
          gst_rate: 12,
        },
      ],
    },
    cookieA
  );
  assert.equal(invRes.status, 201);
  const invoice = invRes.data.invoice;
  // 15000 * 1.18 = 17700 (CGST 1350 + SGST 1350)
  // 5000 * 1.12 = 5600 (CGST 300 + SGST 300)
  // Total = 23300, CGST = 1650, SGST = 1650
  assert.equal(invoice.taxable_amount, 20000);
  assert.equal(invoice.cgst_total, 1650);
  assert.equal(invoice.sgst_total, 1650);
  assert.equal(invoice.igst_total, 0);
  assert.equal(invoice.grand_total, 23300);
  assert.equal(invoice.payment_status, 'UNPAID');
  assert.equal(invoice.balance_due, 23300);

  // 6. Record partial payment (₹10,000)
  const pay1 = await req(
    'POST',
    `/api/invoices/${invoice.id}/payments`,
    {
      amount: 10000,
      payment_date: '2026-12-04',
      payment_mode: 'UPI',
      transaction_ref: 'UPI123456',
    },
    cookieA
  );
  assert.equal(pay1.status, 201);
  assert.equal(pay1.data.invoice.payment_status, 'PARTIALLY_PAID');
  assert.equal(pay1.data.invoice.amount_paid, 10000);
  assert.equal(pay1.data.invoice.balance_due, 13300);

  // 7. Verify overpayment beyond ₹13,300 is rejected
  const overPay = await req(
    'POST',
    `/api/invoices/${invoice.id}/payments`,
    {
      amount: 15000,
      payment_date: '2026-12-04',
      payment_mode: 'Cash',
    },
    cookieA
  );
  assert.equal(overPay.status, 400);

  // 8. Record remaining payment (₹13,300)
  const pay2 = await req(
    'POST',
    `/api/invoices/${invoice.id}/payments`,
    {
      amount: 13300,
      payment_date: '2026-12-04',
      payment_mode: 'Bank Transfer',
      transaction_ref: 'NEFT987654',
    },
    cookieA
  );
  assert.equal(pay2.status, 201);
  assert.equal(pay2.data.invoice.payment_status, 'PAID');
  assert.equal(pay2.data.invoice.amount_paid, 23300);
  assert.equal(pay2.data.invoice.balance_due, 0);

  // 9. Log an expense (₹3,300) & verify dashboard updates
  const expRes = await req(
    'POST',
    '/api/expenses',
    {
      title: 'Cloud Hosting',
      category_name: 'Software',
      amount: 3300,
      expense_date: '2026-12-04',
      payment_method: 'Card',
    },
    cookieA
  );
  assert.equal(expRes.status, 201);

  const dashA = await req('GET', '/api/dashboard?months=6', undefined, cookieA);
  assert.equal(dashA.status, 200);
  assert.equal(dashA.data.kpis.total_revenue, 23300);
  assert.equal(dashA.data.kpis.total_billed, 23300);
  assert.equal(dashA.data.kpis.total_expenses, 3300);
  assert.equal(dashA.data.kpis.outstanding_payments, 0);
  assert.equal(dashA.data.kpis.net_profit, 20000);

  // 10. Register User B and verify strict data isolation (no demo or User A data leaks!)
  const regB = await req('POST', '/api/auth/register', {
    full_name: 'Karan Verma',
    email: 'karan@other.in',
    password: 'Password123!',
    accepted_terms: true,
  });
  assert.equal(regB.status, 201);
  const cookieB = regB.cookie;

  const dashB = await req('GET', '/api/dashboard?months=6', undefined, cookieB);
  assert.equal(dashB.data.kpis.total_revenue, 0);
  assert.equal(dashB.data.kpis.total_expenses, 0);

  const stealInv = await req('GET', `/api/invoices/${invoice.id}`, undefined, cookieB);
  assert.equal(stealInv.status, 404);

  const stealCust = await req('GET', `/api/customers/${customerId}`, undefined, cookieB);
  assert.equal(stealCust.status, 404);

  // 11. Verify AI status does not fake responses when unconfigured
  const aiStatus = await req('GET', '/api/ai/status', undefined, cookieA);
  assert.equal(aiStatus.status, 200);
  assert.equal(typeof aiStatus.data.configured, 'boolean');

  // 12. Forgot & Reset Password flow
  const forgot = await req('POST', '/api/auth/forgot-password', { email: 'priya@studio.in' });
  assert.equal(forgot.status, 200);
  assert.ok(forgot.data.resetToken);
  const reset = await req('POST', '/api/auth/reset-password', {
    token: forgot.data.resetToken,
    new_password: 'NewPassword456!',
  });
  assert.equal(reset.status, 200);
  const relogin = await req('POST', '/api/auth/login', {
    email: 'priya@studio.in',
    password: 'NewPassword456!',
  });
  assert.equal(relogin.status, 200);

  // 13. Public Contact Inquiry submission
  const badInquiry = await req('POST', '/api/inquiries', {
    name: '',
    email: 'bad',
    message: '',
  });
  assert.equal(badInquiry.status, 400);

  const okInquiry = await req('POST', '/api/inquiries', {
    name: 'Rohan Kulkarni',
    email: 'rohan@business.in',
    subject: 'GST Plan Question',
    message: 'Need details about multi-state GST invoicing.',
    source_page: '/contact',
  });
  assert.equal(okInquiry.status, 201);
  assert.equal(okInquiry.data.ok, true);
  assert.ok(okInquiry.data.id);

  console.log('ALL ARROSA E2E TESTS PASSED!');
} finally {
  server.close();
  for (const suffix of ['', '-wal', '-shm']) {
    if (fs.existsSync(tmpDb + suffix)) {
      try {
        fs.unlinkSync(tmpDb + suffix);
      } catch {
        // ignore cleanup lock on Windows
      }
    }
  }
}
