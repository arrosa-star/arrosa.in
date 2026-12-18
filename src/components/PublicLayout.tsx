import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAuth } from '../context/AuthContext';

const LEGAL_PATHS = ['/terms', '/privacy', '/cookies', '/disclaimer', '/data-deletion'];

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isLegalRoute = LEGAL_PATHS.includes(pathname);

  const navItems = [
    { label: 'Home', to: '/' },
    { label: 'Features', to: '/features' },
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
    { label: 'Legal', to: '/privacy' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#182230]">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E5EAF0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center shrink-0">
            <BrandLogo height={34} />
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive || (item.label === 'Legal' && isLegalRoute)
                      ? 'text-[#142B50] font-semibold'
                      : 'text-[#758092] hover:text-[#142B50]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <button
                onClick={() => navigate('/app/dashboard')}
                className="px-4 py-2 rounded-lg bg-[#142B50] hover:bg-[#101D35] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                Open Dashboard
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-lg text-sm font-medium text-[#142B50] hover:bg-[#F7F9FC] transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 rounded-lg bg-[#142B50] hover:bg-[#101D35] text-white text-sm font-medium transition-colors shadow-xs"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            className="md:hidden p-2 rounded-lg text-[#182230] hover:bg-[#F7F9FC]"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-[#E5EAF0] bg-white px-4 py-4 space-y-3">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-sm font-medium text-[#182230] hover:text-[#142B50]"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-[#E5EAF0] flex flex-col gap-2">
              {user ? (
                <Link
                  to="/app/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-lg bg-[#142B50] text-white text-sm font-medium"
                >
                  Open Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center px-4 py-2.5 rounded-lg border border-[#E5EAF0] text-[#142B50] text-sm font-medium"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center px-4 py-2.5 rounded-lg bg-[#142B50] text-white text-sm font-medium"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-white border-t border-[#E5EAF0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2 space-y-3">
              <BrandLogo height={34} />
              <p className="text-sm text-[#758092] max-w-md leading-relaxed">
                Run Your Business. Not Your Paperwork. ARROSA is an AI-powered personal finance and
                small-business management platform built for Indian freelancers, creators, and
                micro-entrepreneurs.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#142B50] mb-3">
                Platform
              </h4>
              <ul className="space-y-2 text-sm text-[#758092]">
                <li>
                  <Link to="/features" className="hover:text-[#142B50] transition-colors">
                    Features
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-[#142B50] transition-colors">
                    About
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-[#142B50] transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#142B50] mb-3">
                Legal
              </h4>
              <ul className="space-y-2 text-sm text-[#758092]">
                <li>
                  <Link to="/terms" className="hover:text-[#142B50] transition-colors">
                    Terms &amp; Conditions
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-[#142B50] transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/cookies" className="hover:text-[#142B50] transition-colors">
                    Cookie Policy
                  </Link>
                </li>
                <li>
                  <Link to="/disclaimer" className="hover:text-[#142B50] transition-colors">
                    Disclaimer
                  </Link>
                </li>
                <li>
                  <Link to="/data-deletion" className="hover:text-[#142B50] transition-colors">
                    Data Deletion Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#E5EAF0] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#758092]">
            <p>© {new Date().getFullYear()} ARROSA Finance. All rights reserved.</p>
            <p>Built for clarity, GST compliance, and confident cashflow management.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
