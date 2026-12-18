import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Users,
  Receipt,
  BarChart3,
  Sparkles,
  Building2,
  Settings,
  Bell,
  Plus,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import type { NotificationItem } from '../types';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/app/dashboard', icon: LayoutDashboard },
  { label: 'Invoices', to: '/app/invoices', icon: FileText },
  { label: 'Customers', to: '/app/customers', icon: Users },
  { label: 'Expenses', to: '/app/expenses', icon: Receipt },
  { label: 'Reports', to: '/app/reports', icon: BarChart3 },
  { label: 'AI Assistant', to: '/app/ai-assistant', icon: Sparkles },
  { label: 'Business Profile', to: '/app/business-profile', icon: Building2 },
  { label: 'Settings', to: '/app/settings', icon: Settings },
];

export const AppLayout: React.FC = () => {
  const { user, businessProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const loadNotifications = async () => {
    try {
      const data = await apiFetch<{ notifications: NotificationItem[] }>('/api/notifications');
      setNotifications(data.notifications);
    } catch {
      // ignore background poll failures
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const markAllRead = async () => {
    await apiFetch('/api/notifications/read-all', { method: 'POST' });
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = (user?.full_name || 'A')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-[#E5EAF0]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#E5EAF0]">
        <Link to="/app/dashboard" onClick={() => setSidebarOpen(false)}>
          <BrandLogo height={30} />
        </Link>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#758092] hover:bg-[#F7F9FC]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#EAF5EF] text-[#142B50] font-semibold'
                    : 'text-[#758092] hover:bg-[#F7F9FC] hover:text-[#182230]'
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

      <div className="p-3 border-t border-[#E5EAF0] space-y-2">
        {businessProfile ? (
          <div className="px-3 py-2.5 rounded-xl bg-[#F7F9FC] border border-[#E5EAF0]">
            <p className="text-xs font-semibold text-[#142B50] truncate">
              {businessProfile.business_name}
            </p>
            <p className="text-[11px] text-[#758092] truncate">
              {businessProfile.state}
              {businessProfile.gstin ? ` • ${businessProfile.gstin}` : ''}
            </p>
          </div>
        ) : (
          <Link
            to="/app/business-profile"
            onClick={() => setSidebarOpen(false)}
            className="block px-3 py-2.5 rounded-xl bg-[#E7A443]/10 border border-[#E7A443]/30 text-xs font-medium text-[#142B50]"
          >
            Complete Business Profile →
          </Link>
        )}

        <Link
          to="/privacy"
          onClick={() => setSidebarOpen(false)}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium text-[#758092] hover:text-[#142B50] hover:bg-[#F7F9FC] transition-colors"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Legal &amp; Policies</span>
        </Link>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium text-[#758092] hover:text-[#E16F62] hover:bg-[#E16F62]/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen no-print">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-[#101D35]/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E5EAF0] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#182230] hover:bg-[#F7F9FC]"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="truncate">
              <p className="text-sm sm:text-base font-semibold text-[#142B50] truncate">
                Welcome Back, {user?.full_name?.split(' ')[0] || 'User'}
              </p>
              {user?.is_demo === 1 && (
                <p className="text-[11px] font-medium text-[#4F9B79]">Demo Workspace</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              to="/app/invoices/new"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#142B50] hover:bg-[#101D35] text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Create New Invoice</span>
              <span className="sm:hidden">Invoice</span>
            </Link>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen(!notifOpen);
                  setProfileOpen(false);
                }}
                className="relative p-2 rounded-xl border border-[#E5EAF0] bg-white hover:bg-[#F7F9FC] text-[#182230] cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#4F9B79] text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-[#E5EAF0] shadow-lg p-3 z-50">
                  <div className="flex items-center justify-between px-2 py-1.5 border-b border-[#E5EAF0] mb-2">
                    <span className="text-xs font-semibold text-[#142B50]">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllRead}
                        className="text-[11px] font-medium text-[#4F9B79] hover:underline flex items-center gap-1"
                      >
                        <Check className="w-3 h-3" /> Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto space-y-1.5">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-[#758092] py-6 text-center">
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          onClick={async () => {
                            if (!n.is_read) {
                              await apiFetch(`/api/notifications/${n.id}/read`, { method: 'PATCH' });
                              setNotifications((prev) =>
                                prev.map((x) => (x.id === n.id ? { ...x, is_read: 1 } : x))
                              );
                            }
                            setNotifOpen(false);
                            if (n.link) navigate(n.link);
                          }}
                          className={`w-full text-left p-2.5 rounded-xl transition-colors ${
                            n.is_read ? 'bg-white hover:bg-[#F7F9FC]' : 'bg-[#EAF5EF]/60 hover:bg-[#EAF5EF]'
                          }`}
                        >
                          <p className="text-xs font-semibold text-[#142B50]">{n.title}</p>
                          <p className="text-xs text-[#758092] mt-0.5 leading-snug">{n.message}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div className="relative">
              <button
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-xl border border-[#E5EAF0] hover:bg-[#F7F9FC] cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-[#142B50] text-white text-xs font-bold flex items-center justify-center">
                  {initials}
                </div>
                <span className="hidden md:inline text-xs font-medium text-[#182230] max-w-[120px] truncate">
                  {user?.full_name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#758092]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-[#E5EAF0] shadow-lg p-2 z-50 text-sm">
                  <div className="px-3 py-2 border-b border-[#E5EAF0] mb-1">
                    <p className="font-semibold text-[#142B50] truncate">{user?.full_name}</p>
                    <p className="text-xs text-[#758092] truncate">{user?.email}</p>
                  </div>
                  <Link
                    to="/app/business-profile"
                    onClick={() => setProfileOpen(false)}
                    className="block px-3 py-2 rounded-xl text-xs font-medium text-[#182230] hover:bg-[#F7F9FC]"
                  >
                    Business Profile
                  </Link>
                  <Link
                    to="/app/settings"
                    onClick={() => setProfileOpen(false)}
                    className="block px-3 py-2 rounded-xl text-xs font-medium text-[#182230] hover:bg-[#F7F9FC]"
                  >
                    Account Settings
                  </Link>
                  <Link
                    to="/privacy"
                    onClick={() => setProfileOpen(false)}
                    className="block px-3 py-2 rounded-xl text-xs font-medium text-[#182230] hover:bg-[#F7F9FC]"
                  >
                    Legal &amp; Policies
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-[#E16F62] hover:bg-[#E16F62]/10 mt-1 cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
