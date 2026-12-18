import React from 'react';
import { BrandLogo } from './BrandLogo';

export const LoadingScreen: React.FC<{ message?: string }> = ({
  message = 'Preparing your ARROSA workspace...',
}) => {
  return (
    <div className="min-h-screen bg-[#F7F9FC] flex flex-col items-center justify-center p-6">
      <div className="bg-white border border-[#E5EAF0] rounded-2xl px-10 py-8 shadow-sm flex flex-col items-center gap-5 max-w-sm w-full">
        <BrandLogo height={42} />
        <div className="w-full h-1.5 bg-[#E5EAF0] rounded-full overflow-hidden">
          <div className="h-full w-1/2 bg-[#142B50] rounded-full animate-pulse" />
        </div>
        <p className="text-sm text-[#758092] font-medium text-center">{message}</p>
      </div>
    </div>
  );
};
