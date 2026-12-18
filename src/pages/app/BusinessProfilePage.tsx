import React from 'react';
import { BusinessProfileForm } from '../../components/BusinessProfileForm';

export const BusinessProfilePage: React.FC = () => {
  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#142B50]">Business Profile</h1>
        <p className="text-sm text-[#758092] mt-1">
          Your business identity, state for GST determination, and payment details for invoice PDFs.
        </p>
      </div>
      <BusinessProfileForm />
    </div>
  );
};
