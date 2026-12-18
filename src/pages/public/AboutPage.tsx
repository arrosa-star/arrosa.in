import React from 'react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../../components/PublicLayout';
import { ShieldCheck, Target, Compass } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <PublicLayout>
      <section className="bg-white border-b border-[#E5EAF0] py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#4F9B79]">
            About ARROSA
          </span>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-[#142B50]">
            Eliminating financial complexity for small businesses & creators
          </h1>
          <p className="mt-4 text-[#758092] text-base leading-relaxed max-w-2xl mx-auto">
            ARROSA was created with one goal: giving individuals, freelancers, creators, and
            micro-entrepreneurs a calm, intelligent command center for invoices, payments,
            expenses, and GST compliance.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-[#E5EAF0] p-6">
            <Target className="w-6 h-6 text-[#4F9B79] mb-3" />
            <h3 className="text-lg font-semibold text-[#142B50]">Our Mission</h3>
            <p className="mt-2 text-sm text-[#758092] leading-relaxed">
              Help independent professionals spend less time wrestling with spreadsheets and more
              time growing their craft and serving customers.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#E5EAF0] p-6">
            <Compass className="w-6 h-6 text-[#4F9B79] mb-3" />
            <h3 className="text-lg font-semibold text-[#142B50]">Design Philosophy</h3>
            <p className="mt-2 text-sm text-[#758092] leading-relaxed">
              Every screen favors clarity, accurate numbers, and predictable workflows over visual
              noise or bloated enterprise menus.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#E5EAF0] p-6">
            <ShieldCheck className="w-6 h-6 text-[#4F9B79] mb-3" />
            <h3 className="text-lg font-semibold text-[#142B50]">Trust & Privacy</h3>
            <p className="mt-2 text-sm text-[#758092] leading-relaxed">
              Your business records belong strictly to you — protected by authenticated sessions,
              server-side validation, and per-user data isolation.
            </p>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
          <div className="bg-white rounded-2xl border border-[#E5EAF0] p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-xl font-bold text-[#142B50]">Experience ARROSA today</h2>
              <p className="text-sm text-[#758092] mt-1">
                Set up your business profile in under two minutes and create your first invoice.
              </p>
            </div>
            <Link
              to="/signup"
              className="px-5 py-2.5 rounded-xl bg-[#142B50] hover:bg-[#101D35] text-white text-sm font-semibold transition-colors shrink-0"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
