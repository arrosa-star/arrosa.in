import { db, newId } from './db.ts';
import { hashPassword } from './auth.ts';
import { computeInvoiceTotals } from '../shared/finance.ts';

export function ensureDemoAccount(): void {
  const existing = db
    .prepare('SELECT id FROM users WHERE email = ?')
    .get('demo@arrosa.in') as { id: string } | undefined;

  if (existing) return;

  const userId = newId();
  const pwHash = hashPassword('Demo@1234');

  db.prepare(
    `INSERT INTO users (id, email, password_hash, full_name, is_demo, currency, country, default_gst_rate, invoice_prefix)
     VALUES (?, ?, ?, ?, 1, 'INR', 'India', 18, 'INV')`
  ).run(userId, 'demo@arrosa.in', pwHash, 'Aarav Mehta');

  db.prepare(
    `INSERT INTO business_profiles (
      id, user_id, business_name, owner_name, email, phone, address, city, state, pin_code,
      country, gstin, bank_name, account_name, account_number, ifsc_code, upi_id, default_terms
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    newId(),
    userId,
    'Studio Arrosa Digital LLP',
    'Aarav Mehta',
    'billing@studioarrosa.in',
    '+91 98204 51230',
    '402, Trade World Tower, Lower Parel',
    'Mumbai',
    'Maharashtra',
    '400013',
    'India',
    '27AABCU9603R1ZM',
    'HDFC Bank',
    'Studio Arrosa Digital LLP',
    '50200048291045',
    'HDFC0000240',
    'studioarrosa@hdfcbank',
    'Payment due within 14 days. Please include invoice number in transfer reference.'
  );

  const c1 = newId();
  const c2 = newId();
  const c3 = newId();
  const c4 = newId();

  const custStmt = db.prepare(
    `INSERT INTO customers (id, user_id, name, phone, email, billing_address, state, gstin)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  custStmt.run(
    c1,
    userId,
    'Nakshatra Retail Pvt Ltd',
    '+91 98192 44011',
    'accounts@nakshatraretail.in',
    '14, Linking Road, Bandra West, Mumbai - 400050',
    'Maharashtra',
    '27AAACN1234F1Z5'
  );
  custStmt.run(
    c2,
    userId,
    'Kaveri Wellness Studio',
    '+91 97401 33890',
    'finance@kaveriwellness.in',
    '88, 100 Feet Road, Indiranagar, Bengaluru - 560038',
    'Karnataka',
    '29AABCK7741D1Z2'
  );
  custStmt.run(
    c3,
    userId,
    'VedaCraft Artisans Co.',
    '+91 98290 11204',
    'orders@vedacraft.co',
    '22, MI Road, Jaipur - 302001',
    'Rajasthan',
    ''
  );
  custStmt.run(
    c4,
    userId,
    'Horizon FinConsult LLP',
    '+91 98201 77610',
    'ap@horizonfin.in',
    '905, One BKC, Bandra Kurla Complex, Mumbai - 400051',
    'Maharashtra',
    '27AABCH8812L1Z9'
  );

  // Create realistic historical invoices over the last 6 months relative to current date
  const now = new Date();
  const fmtDate = (monthsAgo: number, day: number) => {
    const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, day);
    return d.toISOString().slice(0, 10);
  };

  const demoInvoices = [
    {
      num: 'INV-2026-001',
      customerId: c1,
      place: 'Maharashtra',
      date: fmtDate(4, 5),
      due: fmtDate(4, 19),
      terms: 'Net 14',
      status: 'SENT',
      discount: 0,
      paid: 47200,
      mode: 'Bank Transfer',
      items: [
        { item_name: 'E-Commerce Brand Redesign', description: 'UI/UX design & design system', quantity: 1, unit: 'project', rate: 40000, gst_rate: 18 },
      ],
    },
    {
      num: 'INV-2026-002',
      customerId: c2,
      place: 'Karnataka',
      date: fmtDate(3, 10),
      due: fmtDate(3, 24),
      terms: 'Net 14',
      status: 'SENT',
      discount: 2000,
      paid: 56640,
      mode: 'UPI',
      items: [
        { item_name: 'Booking Web Portal', description: 'Frontend & payment integration', quantity: 1, unit: 'project', rate: 50000, gst_rate: 18 },
      ],
    },
    {
      num: 'INV-2026-003',
      customerId: c3,
      place: 'Rajasthan',
      date: fmtDate(2, 8),
      due: fmtDate(2, 22),
      terms: 'Net 14',
      status: 'SENT',
      discount: 0,
      paid: 35400,
      mode: 'Bank Transfer',
      items: [
        { item_name: 'Product Photography & Catalog', description: '40 SKU shoot & retouching', quantity: 1, unit: 'project', rate: 30000, gst_rate: 18 },
      ],
    },
    {
      num: 'INV-2026-004',
      customerId: c4,
      place: 'Maharashtra',
      date: fmtDate(1, 12),
      due: fmtDate(1, 26),
      terms: 'Net 14',
      status: 'SENT',
      discount: 0,
      paid: 52800,
      mode: 'Bank Transfer',
      items: [
        { item_name: 'Quarterly Design Retainer', description: 'Dashboard components & pitch deck', quantity: 1, unit: 'month', rate: 40000, gst_rate: 18 },
        { item_name: 'Print Brochure Collateral', description: 'A4 tri-fold print prep', quantity: 1, unit: 'unit', rate: 5000, gst_rate: 12 },
      ],
    },
    {
      num: 'INV-2026-005',
      customerId: c1,
      place: 'Maharashtra',
      date: fmtDate(0, 3),
      due: fmtDate(0, 17),
      terms: 'Net 14',
      status: 'SENT',
      discount: 0,
      paid: 25000,
      mode: 'UPI',
      items: [
        { item_name: 'Website Design & Development', description: 'Responsive marketing site + CMS', quantity: 1, unit: 'project', rate: 35000, gst_rate: 18 },
        { item_name: 'SEO & Analytics Setup', description: 'Technical audit & tracking', quantity: 1, unit: 'service', rate: 8000, gst_rate: 18 },
      ],
    },
    {
      num: 'INV-2026-006',
      customerId: c2,
      place: 'Karnataka',
      date: fmtDate(0, 7),
      due: fmtDate(0, 21),
      terms: 'Net 14',
      status: 'SENT',
      discount: 0,
      paid: 0,
      mode: 'UPI',
      items: [
        { item_name: 'Mobile App UI Kit', description: 'iOS & Android component kit', quantity: 15, unit: 'page', rate: 1800, gst_rate: 18 },
      ],
    },
  ];

  const invStmt = db.prepare(
    `INSERT INTO invoices (
      id, user_id, customer_id, invoice_number, invoice_date, due_date, place_of_supply,
      payment_terms, tax_mode, status, payment_status, subtotal, discount_amount,
      taxable_amount, cgst_total, sgst_total, igst_total, total_tax, grand_total,
      amount_paid, balance_due, notes, terms_and_conditions
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'EXCLUSIVE', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const itemStmt = db.prepare(
    `INSERT INTO invoice_items (
      id, invoice_id, user_id, item_name, description, quantity, unit, rate, gst_rate,
      taxable_amount, cgst_amount, sgst_amount, igst_amount, line_total, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const payStmt = db.prepare(
    `INSERT INTO payments (id, user_id, invoice_id, amount, payment_date, payment_mode, transaction_ref, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );

  for (const inv of demoInvoices) {
    const calc = computeInvoiceTotals({
      items: inv.items,
      discountAmount: inv.discount,
      taxMode: 'EXCLUSIVE',
      businessState: 'Maharashtra',
      placeOfSupply: inv.place,
    });
    const invId = newId();
    const paid = Math.min(inv.paid, calc.grand_total);
    const balance = Math.round((calc.grand_total - paid) * 100) / 100;
    const pStatus = paid <= 0 ? 'UNPAID' : balance <= 0.01 ? 'PAID' : 'PARTIALLY_PAID';

    invStmt.run(
      invId,
      userId,
      inv.customerId,
      inv.num,
      inv.date,
      inv.due,
      inv.place,
      inv.terms,
      inv.status,
      pStatus,
      calc.subtotal,
      calc.discount_amount,
      calc.taxable_amount,
      calc.cgst_total,
      calc.sgst_total,
      calc.igst_total,
      calc.total_tax,
      calc.grand_total,
      paid,
      balance,
      'Thank you for your business.',
      'Payment due within 14 days of invoice date.'
    );

    calc.items.forEach((line, idx) => {
      itemStmt.run(
        newId(),
        invId,
        userId,
        line.item_name,
        line.description ?? '',
        line.quantity,
        line.unit,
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

    if (paid > 0) {
      payStmt.run(
        newId(),
        userId,
        invId,
        paid,
        inv.date,
        inv.mode,
        `UTR${Math.floor(10000000 + Math.random() * 89999999)}`,
        pStatus === 'PAID' ? 'Full settlement received' : 'Advance milestone payment'
      );
    }
  }

  const demoExpenses = [
    { title: 'Lower Parel Studio Rent', cat: 'Rent', amount: 18500, date: fmtDate(0, 2), method: 'Bank Transfer', desc: 'Monthly coworking desk & studio space' },
    { title: 'Figma & Adobe Creative Cloud', cat: 'Software', amount: 4200, date: fmtDate(0, 4), method: 'Card', desc: 'Monthly design software subscriptions' },
    { title: 'Meta & LinkedIn Campaign', cat: 'Marketing', amount: 6800, date: fmtDate(0, 5), method: 'UPI', desc: 'Lead generation campaign for Q4' },
    { title: 'Fiber Internet & Power', cat: 'Utilities', amount: 2450, date: fmtDate(1, 14), method: 'UPI', desc: 'Office broadband & electricity bill' },
    { title: 'CA Quarterly GST Filing', cat: 'Professional Services', amount: 5500, date: fmtDate(1, 20), method: 'Bank Transfer', desc: 'GSTR-1 & GSTR-3B filing fees' },
    { title: 'Client Visit Cab & Metro', cat: 'Transportation', amount: 1650, date: fmtDate(2, 11), method: 'UPI', desc: 'BKC & Bandra client meetings' },
    { title: 'Dell 27" 4K Monitor', cat: 'Equipment', amount: 24900, date: fmtDate(3, 6), method: 'Card', desc: 'Design workstation display upgrade' },
    { title: 'Stationery & Print Proofs', cat: 'Office Expenses', amount: 1800, date: fmtDate(4, 15), method: 'Cash', desc: 'Paper stock & color test prints' },
  ];

  const catLookup = db.prepare('SELECT id FROM expense_categories WHERE name = ? LIMIT 1');
  const expStmt = db.prepare(
    `INSERT INTO expenses (id, user_id, category_id, title, category_name, amount, expense_date, payment_method, description)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const e of demoExpenses) {
    const cat = catLookup.get(e.cat) as { id: string } | undefined;
    expStmt.run(newId(), userId, cat?.id ?? null, e.title, e.cat, e.amount, e.date, e.method, e.desc);
  }

  const notifStmt = db.prepare(
    `INSERT INTO notifications (id, user_id, title, message, type, is_read, link)
     VALUES (?, ?, ?, ?, ?, 0, ?)`
  );
  notifStmt.run(
    newId(),
    userId,
    'Partial payment received',
    '₹25,000.00 received from Nakshatra Retail Pvt Ltd for INV-2026-005.',
    'SUCCESS',
    '/app/invoices'
  );
  notifStmt.run(
    newId(),
    userId,
    'Invoice awaiting payment',
    'INV-2026-006 (₹31,860.00) for Kaveri Wellness Studio is unpaid.',
    'WARNING',
    '/app/invoices'
  );
}
