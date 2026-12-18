import React, { useEffect, useState } from 'react';
import { Upload, Building2, Landmark, CheckCircle2 } from 'lucide-react';
import { INDIAN_STATES } from '../../shared/finance';
import { apiFetch, uploadFile } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { BusinessProfile } from '../types';

interface BusinessProfileFormProps {
  onSaved?: (profile: BusinessProfile) => void;
  submitLabel?: string;
}

export const BusinessProfileForm: React.FC<BusinessProfileFormProps> = ({
  onSaved,
  submitLabel = 'Save Business Profile',
}) => {
  const { user, businessProfile, setBusinessProfile } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    business_name: '',
    owner_name: user?.full_name || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: 'Maharashtra',
    pin_code: '',
    country: 'India',
    gstin: '',
    logo_url: '',
    bank_name: '',
    account_name: '',
    account_number: '',
    ifsc_code: '',
    upi_id: '',
    default_terms: 'Payment due within 14 days of invoice date.',
  });

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (businessProfile) {
      setForm({
        business_name: businessProfile.business_name || '',
        owner_name: businessProfile.owner_name || '',
        email: businessProfile.email || '',
        phone: businessProfile.phone || '',
        address: businessProfile.address || '',
        city: businessProfile.city || '',
        state: businessProfile.state || 'Maharashtra',
        pin_code: businessProfile.pin_code || '',
        country: businessProfile.country || 'India',
        gstin: businessProfile.gstin || '',
        logo_url: businessProfile.logo_url || '',
        bank_name: businessProfile.bank_name || '',
        account_name: businessProfile.account_name || '',
        account_number: businessProfile.account_number || '',
        ifsc_code: businessProfile.ifsc_code || '',
        upi_id: businessProfile.upi_id || '',
        default_terms:
          businessProfile.default_terms || 'Payment due within 14 days of invoice date.',
      });
    } else if (user) {
      setForm((prev) => ({
        ...prev,
        owner_name: prev.owner_name || user.full_name,
        email: prev.email || user.email,
      }));
    }
  }, [businessProfile, user]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadFile(file);
      setForm((prev) => ({ ...prev, logo_url: res.url }));
      showToast('Business logo uploaded', 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = await apiFetch<{ profile: BusinessProfile }>('/api/business-profile', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      setBusinessProfile(data.profile);
      showToast('Business profile saved! Invoices will auto-populate these details.', 'success');
      onSaved?.(data.profile);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF0] text-sm bg-white focus:outline-none focus:border-[#142B50]';
  const labelClass = 'block text-xs font-semibold text-[#182230] mb-1.5';

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#E5EAF0] p-6 space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#E5EAF0]">
          <Building2 className="w-5 h-5 text-[#4F9B79]" />
          <h2 className="text-base font-semibold text-[#142B50]">Business & Tax Details</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Business Name *</label>
            <input
              type="text"
              required
              value={form.business_name}
              onChange={(e) => setForm({ ...form, business_name: e.target.value })}
              placeholder="Studio Arrosa Digital LLP"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Owner Name *</label>
            <input
              type="text"
              required
              value={form.owner_name}
              onChange={(e) => setForm({ ...form, owner_name: e.target.value })}
              placeholder="Aarav Mehta"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Business Email *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="billing@yourbusiness.in"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Phone Number *</label>
            <input
              type="text"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98200 11223"
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Business Address *</label>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Street, building, office suite"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>City *</label>
            <input
              type="text"
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="Mumbai"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>State (used for CGST/SGST vs IGST) *</label>
            <select
              required
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className={inputClass}
            >
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>PIN Code *</label>
            <input
              type="text"
              required
              value={form.pin_code}
              onChange={(e) => setForm({ ...form, pin_code: e.target.value })}
              placeholder="400013"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Country *</label>
            <input
              type="text"
              required
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>GSTIN (Optional)</label>
            <input
              type="text"
              value={form.gstin}
              onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
              placeholder="27AABCU9603R1ZM"
              className={`${inputClass} uppercase`}
            />
          </div>
          <div>
            <label className={labelClass}>Business Logo (Optional)</label>
            <div className="flex items-center gap-3">
              {form.logo_url && (
                <img
                  src={form.logo_url}
                  alt="Business Logo"
                  className="h-10 w-10 rounded-lg border border-[#E5EAF0] object-contain bg-white p-1"
                />
              )}
              <label className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] hover:bg-[#E5EAF0]/50 text-xs font-semibold text-[#142B50] cursor-pointer">
                <Upload className="w-4 h-4" />
                {uploading ? 'Uploading...' : form.logo_url ? 'Change Logo' : 'Upload Logo'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
              {form.logo_url && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, logo_url: '' })}
                  className="text-xs text-[#E16F62] hover:underline"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bank & Invoice Footer Details */}
      <div className="bg-white rounded-2xl border border-[#E5EAF0] p-6 space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#E5EAF0]">
          <Landmark className="w-5 h-5 text-[#4F9B79]" />
          <div>
            <h2 className="text-base font-semibold text-[#142B50]">
              Payment & Invoice Footer Details (Optional)
            </h2>
            <p className="text-xs text-[#758092]">
              Displayed automatically on your live invoice preview and exported A4 PDFs.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Bank Name</label>
            <input
              type="text"
              value={form.bank_name}
              onChange={(e) => setForm({ ...form, bank_name: e.target.value })}
              placeholder="HDFC Bank"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Account Holder Name</label>
            <input
              type="text"
              value={form.account_name}
              onChange={(e) => setForm({ ...form, account_name: e.target.value })}
              placeholder="Studio Arrosa Digital LLP"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Account Number</label>
            <input
              type="text"
              value={form.account_number}
              onChange={(e) => setForm({ ...form, account_number: e.target.value })}
              placeholder="50200048291045"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>IFSC Code</label>
            <input
              type="text"
              value={form.ifsc_code}
              onChange={(e) => setForm({ ...form, ifsc_code: e.target.value.toUpperCase() })}
              placeholder="HDFC0000240"
              className={`${inputClass} uppercase`}
            />
          </div>
          <div>
            <label className={labelClass}>UPI ID</label>
            <input
              type="text"
              value={form.upi_id}
              onChange={(e) => setForm({ ...form, upi_id: e.target.value })}
              placeholder="yourbusiness@upi"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Default Invoice Terms</label>
            <input
              type="text"
              value={form.default_terms}
              onChange={(e) => setForm({ ...form, default_terms: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#142B50] hover:bg-[#101D35] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" />
          {saving ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
};
