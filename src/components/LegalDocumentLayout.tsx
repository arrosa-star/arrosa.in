import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  FileText,
  ShieldCheck,
  Cookie,
  AlertCircle,
  Trash2,
  ChevronRight,
  Info,
  Mail,
} from 'lucide-react';
import { PublicLayout } from './PublicLayout';
import { usePageMeta } from './PageMeta';

export interface LegalTocItem {
  id: string;
  label: string;
}

interface LegalDocumentLayoutProps {
  title: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  summary: string;
  lastUpdated: string;
  effectiveNote?: string;
  toc: LegalTocItem[];
  children: React.ReactNode;
}

export const LEGAL_NAV_LINKS = [
  { label: 'Terms & Conditions', to: '/terms', icon: FileText },
  { label: 'Privacy Policy', to: '/privacy', icon: ShieldCheck },
  { label: 'Cookie Policy', to: '/cookies', icon: Cookie },
  { label: 'Disclaimer', to: '/disclaimer', icon: AlertCircle },
  { label: 'Data Deletion Policy', to: '/data-deletion', icon: Trash2 },
];

export const Placeholder: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="inline-block px-1.5 py-0.5 rounded bg-[#E7A443]/15 border border-[#E7A443]/40 text-[#142B50] font-mono text-[12px] font-medium">
    {children}
  </span>
);

export const LegalSection: React.FC<{
  id: string;
  number?: string;
  title: string;
  children: React.ReactNode;
}> = ({ id, number, title, children }) => (
  <section id={id} className="scroll-mt-24 pt-7 first:pt-0 border-t first:border-t-0 border-[#E5EAF0]">
    <h2 className="text-lg sm:text-xl font-bold text-[#142B50] leading-snug mb-3">
      {number ? `${number}. ` : ''}
      {title}
    </h2>
    <div className="space-y-3 text-sm sm:text-[15px] text-[#182230] leading-relaxed">{children}</div>
  </section>
);

export const LegalSubheading: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h3 className="text-sm sm:text-base font-semibold text-[#142B50] pt-2">{children}</h3>
);

export const LegalCallout: React.FC<{
  variant?: 'info' | 'warning' | 'green';
  title: string;
  children: React.ReactNode;
}> = ({ variant = 'info', title, children }) => {
  const styles =
    variant === 'warning'
      ? 'bg-[#E7A443]/10 border-[#E7A443]/35 text-[#182230]'
      : variant === 'green'
        ? 'bg-[#EAF5EF] border-[#4F9B79]/35 text-[#182230]'
        : 'bg-[#F7F9FC] border-[#E5EAF0] text-[#182230]';

  return (
    <div className={`rounded-xl border p-4 sm:p-5 ${styles}`}>
      <p className="text-sm font-semibold text-[#142B50] mb-1.5">{title}</p>
      <div className="text-sm text-[#182230]/90 leading-relaxed space-y-1.5">{children}</div>
    </div>
  );
};

export const LegalDocumentLayout: React.FC<LegalDocumentLayoutProps> = ({
  title,
  metaTitle,
  metaDescription,
  eyebrow,
  summary,
  lastUpdated,
  effectiveNote,
  toc,
  children,
}) => {
  usePageMeta({ title: metaTitle, description: metaDescription });

  return (
    <PublicLayout>
      {/* Header Banner */}
      <section className="bg-white border-b border-[#E5EAF0] py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-medium text-[#758092] mb-4"
          >
            <Link to="/" className="hover:text-[#142B50] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span>Legal &amp; Policies</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#142B50] font-semibold">{title}</span>
          </nav>

          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EAF5EF] text-[#4F9B79] text-xs font-semibold uppercase tracking-wider">
              {eyebrow}
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-bold text-[#142B50] tracking-tight leading-tight">
              {title}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#758092] leading-relaxed">{summary}</p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5 text-xs">
              <span className="px-3 py-1 rounded-lg bg-[#F7F9FC] border border-[#E5EAF0] text-[#142B50] font-medium">
                Last Updated: {lastUpdated}
              </span>
              <span className="px-3 py-1 rounded-lg bg-[#F7F9FC] border border-[#E5EAF0] text-[#758092]">
                Jurisdiction: India
              </span>
              {effectiveNote && (
                <span className="px-3 py-1 rounded-lg bg-[#F7F9FC] border border-[#E5EAF0] text-[#758092]">
                  {effectiveNote}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Sidebar Navigation */}
            <aside className="lg:col-span-4 xl:col-span-3 space-y-5 lg:sticky lg:top-24">
              <div className="bg-white rounded-2xl border border-[#E5EAF0] p-4 sm:p-5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#142B50] mb-3">
                  Legal Documents
                </h2>
                <nav aria-label="Legal documents navigation" className="space-y-1">
                  {LEGAL_NAV_LINKS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                            isActive
                              ? 'bg-[#EAF5EF] text-[#142B50] font-semibold'
                              : 'text-[#758092] hover:bg-[#F7F9FC] hover:text-[#142B50]'
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <Icon
                              className={`w-4 h-4 shrink-0 ${
                                isActive ? 'text-[#4F9B79]' : 'text-[#758092]'
                              }`}
                            />
                            <span>{item.label}</span>
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </nav>
              </div>

              {toc.length > 0 && (
                <div className="bg-white rounded-2xl border border-[#E5EAF0] p-4 sm:p-5">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#142B50] mb-3">
                    On This Page
                  </h2>
                  <ul className="space-y-1.5 max-h-[52vh] overflow-y-auto pr-1">
                    {toc.map((entry) => (
                      <li key={entry.id}>
                        <a
                          href={`#${entry.id}`}
                          className="block py-1 text-xs sm:text-[13px] text-[#758092] hover:text-[#142B50] transition-colors leading-snug"
                        >
                          {entry.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>

            {/* Document Body */}
            <div className="lg:col-span-8 xl:col-span-9 space-y-6">
              <div className="rounded-2xl border border-[#E7A443]/35 bg-[#E7A443]/10 p-4 sm:p-5 flex items-start gap-3">
                <Info className="w-5 h-5 text-[#142B50] shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm text-[#182230] leading-relaxed">
                  <span className="font-semibold text-[#142B50]">Notice on Placeholders: </span>
                  Bracketed fields such as <Placeholder>[Insert Legal Entity Name]</Placeholder> mark
                  operator, registration, and Grievance Officer details that must be completed and
                  reviewed with qualified Indian legal counsel before commercial launch.
                </div>
              </div>

              <article className="bg-white rounded-2xl border border-[#E5EAF0] p-6 sm:p-8 lg:p-10 space-y-7">
                {children}
              </article>

              {/* Footer Contact / Help Strip */}
              <div className="bg-white rounded-2xl border border-[#E5EAF0] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#EAF5EF] text-[#4F9B79] flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-[#142B50]">
                      Questions about this policy or your data?
                    </h2>
                    <p className="text-xs sm:text-sm text-[#758092] mt-0.5">
                      Reach our team via the Contact page or write to the designated Grievance /
                      Privacy contact listed in this document.
                    </p>
                  </div>
                </div>
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#142B50] hover:bg-[#101D35] text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
                >
                  Contact ARROSA
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
