import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../../components/BrandLogo';
import { BusinessProfileForm } from '../../components/BusinessProfileForm';

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F7F9FC] py-10 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <BrandLogo height={34} />
          <Link
            to="/app/dashboard"
            className="text-xs font-semibold text-[#758092] hover:text-[#142B50]"
          >
            Skip for now →
          </Link>
        </div>

        <div className="mb-6">
          <span className="inline-block px-3 py-1 rounded-full bg-[#EAF5EF] text-[#4F9B79] text-xs font-semibold">
            Step 2 of 2 • Business Setup
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-[#142B50]">
            Tell us about your business
          </h1>
          <p className="mt-1.5 text-sm text-[#758092]">
            Enter your business details once. ARROSA uses this information to calculate GST
            accurately and populate every invoice and PDF automatically.
          </p>
        </div>

        <BusinessProfileForm
          submitLabel="Complete Setup & Go to Dashboard"
          onSaved={() => navigate('/app/dashboard')}
        />
      </div>
    </div>
  );
};
