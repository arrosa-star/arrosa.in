import React from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Users,
  CreditCard,
  Receipt,
  BarChart3,
  Sparkles,
  Check,
  ArrowRight,
} from 'lucide-react';
import { PublicLayout } from '../../components/PublicLayout';

const MODULES = [
  {
    icon: FileText,
    title: 'Smart Invoice Generator & GST Engine',
    points: [
      'Split-screen editor with instant live A4 invoice preview',
      'Automatic Intra-state (CGST + SGST) vs Inter-state (IGST) calculation',
      'Item-level GST slabs (0%, 5%, 12%, 18%, 28%) and inclusive/exclusive toggle',
      'Auto-generated sequential invoice numbers and clean A4 PDF export',
    ],
  },
  {
    icon: Users,
    title: 'Customer Directory & Ledger',
    points: [
      'Store billing addresses, states, phone numbers, and GSTINs',
      'One-click customer auto-fill inside invoice creation',
      'Track total invoices, total billed, amount received, and outstanding balance',
      'Search customers instantly and review complete invoice & payment history',
    ],
  },
  {
    icon: CreditCard,
    title: 'Payment Tracking System',
    points: [
      'Supports UPI, Cash, Bank Transfer, Cheque, and Other modes',
      'Automatic status updates across UNPAID, PARTIALLY PAID, and PAID',
      'Prevents accidental overpayment beyond remaining invoice balance',
      'Full per-invoice payment audit history with transaction references',
    ],
  },
  {
    icon: Receipt,
    title: 'Expense Management',
    points: [
      'Nine structured business expense categories out of the box',
      'Search and date-range filtering with monthly totals',
      'Optional receipt file attachment (PNG, JPG, PDF)',
      'Category breakdown synced automatically with your P&L and dashboard',
    ],
  },
  {
    icon: BarChart3,
    title: 'Dashboard & Financial Reports',
    points: [
      'Live KPI cards calculated strictly from saved financial records',
      'Revenue vs Expenses (6M/12M), Expense Donut, Payment Status & Monthly Revenue charts',
      'Profit & Loss Summary, Revenue, Expense, Invoice, and Outstanding reports',
      'One-click CSV and PDF report exports with custom date ranges',
    ],
  },
  {
    icon: Sparkles,
    title: 'AI Financial Assistant',
    points: [
      'Queries your authenticated financial snapshot securely on the backend',
      'Answers revenue, expense, unpaid customer, and month-over-month comparisons',
      'Never exposes API keys in frontend code',
      'Clear configuration guidance when AI API keys are not yet connected',
    ],
  },
];

export const FeaturesPage: React.FC = () => {
  return (
    <PublicLayout>
      <section className="bg-white border-b border-[#E5EAF0] py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#4F9B79]">
            Platform Features
          </span>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-[#142B50]">
            Built for accurate billing and effortless cashflow clarity
          </h1>
          <p className="mt-4 text-[#758092] text-base max-w-2xl mx-auto">
            Every module in ARROSA is interconnected — creating an invoice, recording a payment,
            or logging an expense updates your customers, reports, and dashboard automatically.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.title}
                className="bg-white rounded-2xl border border-[#E5EAF0] p-6 sm:p-8 flex flex-col justify-between"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[#EAF5EF] text-[#4F9B79] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-semibold text-[#142B50]">{mod.title}</h2>
                  <ul className="mt-4 space-y-2.5">
                    {mod.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5 text-sm text-[#758092]">
                        <Check className="w-4 h-4 text-[#4F9B79] shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        <div className="max-w-3xl mx-auto px-4 mt-14 text-center">
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#142B50] hover:bg-[#101D35] text-white text-sm font-semibold transition-colors"
          >
            Start Using ARROSA Free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
};
