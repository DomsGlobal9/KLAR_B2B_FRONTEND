// KYCProcessing.tsx
import React from 'react';

export default function KYCProcessing() {
  return (
    <div className="max-w-md mx-auto p-8 bg-white rounded-2xl shadow-lg text-center">
      <div className="mb-8">
        <div className="inline-block relative w-24 h-24">
          <div className="absolute inset-0 border-8 border-red-500 border-t-transparent rounded-full animate-spin"></div>
          <div className="absolute inset-2 border-8 border-gray-200 border-t-red-500 rounded-full animate-spin-slow"></div>
        </div>
      </div>

      <h2 className="text-2xl font-bold text-gray-900 mb-3">
        Processing Submission
      </h2>
      <p className="text-gray-600 mb-10">
        Submitting to KYC team...
      </p>

      <div className="w-full bg-gray-100 rounded-full h-3 mb-4 overflow-hidden">
        <div className="bg-red-500 h-3 rounded-full w-3/4 animate-pulse"></div>
      </div>

      <p className="text-sm text-gray-500">
        Step 3 of 4
      </p>
    </div>
  );
}