import React from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Users,
  CreditCard,
  Receipt,
  BarChart3,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { PublicLayout } from '../../components/PublicLayout';
import { BrandLogo } from '../../components/BrandLogo';

const FEATURES = [
  {
    icon: FileText,
    title: 'Smart Invoice Generator',
    description:
      'Create GST-ready invoices with split-screen live preview, CGST/SGST/IGST automation, and instant A4 PDF export.',
  },
  {
    icon: Users,
    title: 'Customer Management',
    description:
      'Maintain customer records, GSTINs, billing addresses, invoice history, and real-time outstanding balances in one place.',
  },
  {
    icon: CreditCard,
    title: 'Payment Tracking',
    description:
      'Record UPI, Bank Transfer, Cash, or Cheque payments with automatic partial/full settlement status updates.',
  },
  {
    icon: Receipt,
    title: 'Expense Management',
    description:
      'Log business expenses across structured categories, attach receipts, and monitor monthly spending patterns.',
  },
  {
    icon: BarChart3,
    title: 'Financial Dashboard',
    description:
      'Understand revenue, expenses, receivables, and net profit immediately through clean, accurate analytics.',
  },
  {
    icon: Sparkles,
    title: 'AI Financial Assistant',
    description:
      'Ask plain-language questions about your cashflow, unpaid invoices, and top expenses grounded in your real data.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Create Your Account',
    description:
      'Sign up in seconds with secure authentication. Your financial workspace is private and strictly isolated to your account.',
  },
  {
    step: '02',
    title: 'Add Your Business and Financial Information',
    description:
      'Enter your business name, address, state, GSTIN, and bank details once. ARROSA auto-fills them across every invoice and PDF.',
  },
  {
    step: '03',
    title: 'Manage Your Finances with ARROSA',
    description:
      'Issue GST-compliant invoices, track partial or full payments, categorize expenses, and review reports from one dashboard.',
  },
];

export const HomePage: React.FC = () => {
  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="bg-white border-b border-[#E5EAF0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-tight text-[#142B50] leading-[1.12]">
              Run Your Business. Not Your Paperwork.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#758092] leading-relaxed max-w-2xl mx-auto">
              Create professional invoices, track payments, manage expenses, and understand your
              business performance with ARROSA.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                to="/signup"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#142B50] hover:bg-[#101D35] text-white text-sm font-semibold transition-colors shadow-sm"
              >
                Get Started Free
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#features"
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-xl bg-white border border-[#E5EAF0] hover:border-[#142B50]/30 text-[#142B50] text-sm font-semibold transition-colors"
              >
                Explore Features
              </a>
            </div>
          </div>

          {/* Dashboard Preview Window */}
          <div className="mt-14 max-w-5xl mx-auto">
            <div className="rounded-2xl border border-[#E5EAF0] bg-[#F7F9FC] p-3 sm:p-5 shadow-sm">
              <div className="bg-white rounded-xl border border-[#E5EAF0] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E5EAF0]">
                  <div className="flex items-center gap-3">
                    <BrandLogo height={26} />
                    <span className="text-xs font-medium text-[#758092] border-l border-[#E5EAF0] pl-3">
                      Business Overview
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EAF5EF] text-[#4F9B79] text-xs font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      GST Ready
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#F7F9FC] border border-[#E5EAF0] text-[#142B50] text-xs font-medium">
                      INR (₹)
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
                  <div className="rounded-xl border border-[#E5EAF0] p-4 bg-white">
                    <p className="text-xs font-medium text-[#758092]">Total Revenue</p>
                    <p className="mt-1.5 text-xl font-bold text-[#142B50] tabular-nums">
                      ₹2,48,500.00
                    </p>
                    <p className="mt-1 text-xs font-medium text-[#4F9B79] flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5" /> +14.2% vs last month
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E5EAF0] p-4 bg-white">
                    <p className="text-xs font-medium text-[#758092]">Total Expenses</p>
                    <p className="mt-1.5 text-xl font-bold text-[#182230] tabular-nums">
                      ₹48,200.00
                    </p>
                    <p className="mt-1 text-xs text-[#758092]">Across 6 categories</p>
                  </div>
                  <div className="rounded-xl border border-[#E5EAF0] p-4 bg-white">
                    <p className="text-xs font-medium text-[#758092]">Outstanding Payments</p>
                    <p className="mt-1.5 text-xl font-bold text-[#E7A443] tabular-nums">
                      ₹56,500.00
                    </p>
                    <p className="mt-1 text-xs text-[#758092]">2 pending invoices</p>
                  </div>
                  <div className="rounded-xl border border-[#E5EAF0] p-4 bg-[#EAF5EF]/60">
                    <p className="text-xs font-medium text-[#142B50]">Net Profit</p>
                    <p className="mt-1.5 text-xl font-bold text-[#4F9B79] tabular-nums">
                      ₹2,00,300.00
                    </p>
                    <p className="mt-1 text-xs font-medium text-[#4F9B79]">80.6% profit margin</p>
                  </div>
                </div>

                {/* Clean mini bar preview */}
                <div className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div className="lg:col-span-2 rounded-xl border border-[#E5EAF0] p-4 bg-[#F7F9FC]/60">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold text-[#142B50]">
                        Monthly Revenue vs Expenses
                      </span>
                      <span className="text-[11px] text-[#758092]">Sample Preview</span>
                    </div>
                    <div className="h-28 flex items-end gap-3 px-2">
                      {[
                        { m: 'Jul', r: 58, e: 24 },
                        { m: 'Aug', r: 72, e: 28 },
                        { m: 'Sep', r: 64, e: 22 },
                        { m: 'Oct', r: 85, e: 30 },
                        { m: 'Nov', r: 78, e: 26 },
                        { m: 'Dec', r: 94, e: 29 },
                      ].map((bar) => (
                        <div key={bar.m} className="flex-1 flex flex-col items-center gap-1.5">
                          <div className="w-full flex items-end justify-center gap-1 h-20">
                            <div
                              style={{ height: `${bar.r}%` }}
                              className="w-3 sm:w-4 rounded-t bg-[#142B50]"
                            />
                            <div
                              style={{ height: `${bar.e}%` }}
                              className="w-3 sm:w-4 rounded-t bg-[#4F9B79]"
                            />
                          </div>
                          <span className="text-[11px] text-[#758092]">{bar.m}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E5EAF0] p-4 bg-white flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-semibold text-[#142B50]">
                        Split-Screen GST Invoicing
                      </span>
                      <p className="text-xs text-[#758092] mt-1">
                        Automatic CGST / SGST & IGST calculation with instant A4 PDF export.
                      </p>
                    </div>
                    <div className="mt-3 space-y-2 text-xs">
                      <div className="flex justify-between py-1 border-b border-[#E5EAF0]">
                        <span className="text-[#758092]">Taxable Value</span>
                        <span className="font-medium text-[#182230] tabular-nums">₹43,000.00</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-[#E5EAF0]">
                        <span className="text-[#758092]">CGST (9%) + SGST (9%)</span>
                        <span className="font-medium text-[#4F9B79] tabular-nums">₹7,740.00</span>
                      </div>
                      <div className="flex justify-between pt-1 font-semibold text-[#142B50]">
                        <span>Grand Total</span>
                        <span className="tabular-nums">₹50,740.00</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-[#F7F9FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-12">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#4F9B79]">
              Core Capabilities
            </span>
            <h2 className="mt-2 text-3xl font-bold text-[#142B50]">
              Everything you need to stay financially organized
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#758092]">
              Designed without clutter so you can send invoices faster, monitor cashflow, and
              keep clean records year-round.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="group bg-white rounded-2xl border border-[#E5EAF0] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#4F9B79]/50 hover:shadow-md"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#EAF5EF] text-[#4F9B79] flex items-center justify-center mb-4 group-hover:bg-[#142B50] group-hover:text-white transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#142B50]">{feat.title}</h3>
                  <p className="mt-2 text-sm text-[#758092] leading-relaxed">{feat.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white border-y border-[#E5EAF0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-12">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#4F9B79]">
              How It Works
            </span>
            <h2 className="mt-2 text-3xl font-bold text-[#142B50]">
              Up and running in three simple steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-[#E5EAF0] bg-[#F7F9FC] p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#142B50] text-white text-xs font-bold">
                    {item.step}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-[#142B50]">{item.title}</h3>
                  <p className="mt-2 text-sm text-[#758092] leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-[#F7F9FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl border border-[#E5EAF0] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#4F9B79]">
                About ARROSA
              </span>
              <h2 className="mt-2 text-3xl font-bold text-[#142B50]">
                Financial clarity for individuals, freelancers, creators, and small businesses
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#758092] leading-relaxed">
                Spreadsheets and scattered PDFs cost small business owners hours every week. ARROSA
                unifies invoicing, customer balances, GST calculations, expense tracking, and
                AI-powered financial insights into a single, trustworthy workspace.
              </p>
              <div className="mt-6 flex flex-wrap gap-4">
                <div className="flex items-center gap-2 text-sm text-[#182230] font-medium">
                  <ShieldCheck className="w-4 h-4 text-[#4F9B79]" />
                  Strict data isolation
                </div>
                <div className="flex items-center gap-2 text-sm text-[#182230] font-medium">
                  <CheckCircle2 className="w-4 h-4 text-[#4F9B79]" />
                  Accurate Indian GST engine
                </div>
              </div>
            </div>

            <div className="bg-[#142B50] text-white rounded-2xl p-8 space-y-5">
              <h3 className="text-xl font-semibold">Ready to simplify your business finances?</h3>
              <p className="text-sm text-white/80 leading-relaxed">
                Create your free ARROSA account, configure your business profile once, and generate
                your first GST invoice in under two minutes.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/signup"
                  className="px-5 py-2.5 rounded-xl bg-[#4F9B79] hover:bg-[#438768] text-white text-sm font-semibold transition-colors"
                >
                  Create Free Account
                </Link>
                <Link
                  to="/login"
                  className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-semibold transition-colors"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
