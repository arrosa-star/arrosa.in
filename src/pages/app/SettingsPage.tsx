import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Save, Lock, Building2, Bell, Sliders, ShieldCheck } from 'lucide-react';
import { GST_SLABS } from '../../../shared/finance';
import { apiFetch } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { User } from '../../types';

export const SettingsPage: React.FC = () => {
  const { user, businessProfile, setUser } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [currency, setCurrency] = useState(user?.currency || 'INR');
  const [country, setCountry] = useState(user?.country || 'India');
  const [invoicePrefix, setInvoicePrefix] = useState(user?.invoice_prefix || 'INV');
  const [defaultGst, setDefaultGst] = useState(user?.default_gst_rate ?? 18);
  const [taxInclusive, setTaxInclusive] = useState(Boolean(user?.default_tax_inclusive));
  const [notifyDue, setNotifyDue] = useState(Boolean(user?.notify_invoice_due ?? 1));
  const [notifyPaid, setNotifyPaid] = useState(Boolean(user?.notify_payment_received ?? 1));
  const [notifyWeekly, setNotifyWeekly] = useState(Boolean(user?.notify_weekly_summary ?? 1));
  const [savingSettings, setSavingSettings] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await apiFetch<{ user: User }>('/api/settings', {
        method: 'PUT',
        body: JSON.stringify({
          full_name: fullName,
          currency,
          country,
          invoice_prefix: invoicePrefix,
          default_gst_rate: Number(defaultGst),
          default_tax_inclusive: taxInclusive,
          notify_invoice_due: notifyDue,
          notify_payment_received: notifyPaid,
          notify_weekly_summary: notifyWeekly,
        }),
      });
      setUser(res.user);
      showToast('Settings saved successfully!', 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      await apiFetch('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      showToast('Password updated!', 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF0] text-sm bg-white focus:outline-none focus:border-[#142B50]';

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#142B50]">Settings</h1>
        <p className="text-sm text-[#758092] mt-1">
          Configure your personal profile, default GST & invoice preferences, currency, and
          notifications.
        </p>
      </div>

      {/* Personal, Invoice, GST & Notification Preferences */}
      <form onSubmit={handleSaveSettings} className="space-y-6">
        <div className="bg-white rounded-2xl border border-[#E5EAF0] p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E5EAF0]">
            <Sliders className="w-5 h-5 text-[#4F9B79]" />
            <h2 className="text-base font-semibold text-[#142B50]">
              Profile, Currency & Invoice Defaults
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Email Address</label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className={`${inputClass} bg-[#F7F9FC] text-[#758092]`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Default Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className={inputClass}
              >
                <option value="INR">INR (₹) — Indian Rupee</option>
                <option value="USD">USD ($) — US Dollar</option>
                <option value="EUR">EUR (€) — Euro</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Country</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Invoice Number Prefix</label>
              <input
                type="text"
                value={invoicePrefix}
                onChange={(e) => setInvoicePrefix(e.target.value.toUpperCase())}
                className={`${inputClass} uppercase`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Default GST Slab</label>
              <select
                value={defaultGst}
                onChange={(e) => setDefaultGst(Number(e.target.value))}
                className={inputClass}
              >
                {GST_SLABS.map((s) => (
                  <option key={s} value={s}>
                    {s}% GST
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-sm text-[#182230] pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={taxInclusive}
              onChange={(e) => setTaxInclusive(e.target.checked)}
              className="rounded border-[#E5EAF0]"
            />
            Default new invoices to Tax Inclusive pricing
          </label>
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-2xl border border-[#E5EAF0] p-6 space-y-3">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E5EAF0]">
            <Bell className="w-5 h-5 text-[#4F9B79]" />
            <h2 className="text-base font-semibold text-[#142B50]">Notification Preferences</h2>
          </div>

          <label className="flex items-center gap-2.5 text-sm text-[#182230] cursor-pointer">
            <input
              type="checkbox"
              checked={notifyDue}
              onChange={(e) => setNotifyDue(e.target.checked)}
            />
            Invoice due date reminders
          </label>
          <label className="flex items-center gap-2.5 text-sm text-[#182230] cursor-pointer">
            <input
              type="checkbox"
              checked={notifyPaid}
              onChange={(e) => setNotifyPaid(e.target.checked)}
            />
            Payment received alerts
          </label>
          <label className="flex items-center gap-2.5 text-sm text-[#182230] cursor-pointer">
            <input
              type="checkbox"
              checked={notifyWeekly}
              onChange={(e) => setNotifyWeekly(e.target.checked)}
            />
            Weekly financial summary digest
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingSettings}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#142B50] hover:bg-[#101D35] text-white text-sm font-semibold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {savingSettings ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </form>

      {/* Business Info Card */}
      <div className="bg-white rounded-2xl border border-[#E5EAF0] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Building2 className="w-5 h-5 text-[#4F9B79] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-semibold text-[#142B50]">Business Information</h2>
            <p className="text-xs text-[#758092] mt-0.5">
              {businessProfile
                ? `${businessProfile.business_name} • ${businessProfile.state}${businessProfile.gstin ? ` • ${businessProfile.gstin}` : ''}`
                : 'No business profile configured yet.'}
            </p>
          </div>
        </div>
        <Link
          to="/app/business-profile"
          className="px-4 py-2 rounded-xl border border-[#E5EAF0] hover:bg-[#F7F9FC] text-xs font-semibold text-[#142B50] shrink-0 text-center"
        >
          Edit Business Profile
        </Link>
      </div>

      {/* Password Management */}
      <form
        onSubmit={handleChangePassword}
        className="bg-white rounded-2xl border border-[#E5EAF0] p-6 space-y-4"
      >
        <div className="flex items-center gap-2 pb-3 border-b border-[#E5EAF0]">
          <Lock className="w-5 h-5 text-[#4F9B79]" />
          <h2 className="text-base font-semibold text-[#142B50]">Password Management</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">New Password (6+ chars)</label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingPassword}
            className="px-5 py-2 rounded-xl border border-[#142B50] text-[#142B50] hover:bg-[#142B50] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            {savingPassword ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>

      {/* Legal & Account Policies */}
      <div className="bg-white rounded-2xl border border-[#E5EAF0] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#4F9B79] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-semibold text-[#142B50]">Legal, Privacy &amp; Data Deletion</h2>
            <p className="text-xs text-[#758092] mt-0.5">
              Review ARROSA&apos;s Terms &amp; Conditions, Privacy Policy, Cookie Policy, Disclaimer,
              and how to request account deletion.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <Link
            to="/privacy"
            className="px-3.5 py-2 rounded-xl border border-[#E5EAF0] hover:bg-[#F7F9FC] text-xs font-semibold text-[#142B50]"
          >
            Privacy Policy
          </Link>
          <Link
            to="/terms"
            className="px-3.5 py-2 rounded-xl border border-[#E5EAF0] hover:bg-[#F7F9FC] text-xs font-semibold text-[#142B50]"
          >
            Terms
          </Link>
          <Link
            to="/data-deletion"
            className="px-3.5 py-2 rounded-xl border border-[#E5EAF0] hover:bg-[#F7F9FC] text-xs font-semibold text-[#142B50]"
          >
            Data Deletion
          </Link>
        </div>
      </div>
    </div>
  );
};
