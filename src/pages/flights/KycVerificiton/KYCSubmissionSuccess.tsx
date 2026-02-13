// KYCSubmissionSuccess.tsx
import React from 'react';
import { CheckCircle2, Copy, ShieldCheck } from 'lucide-react';

export default function KYCSubmissionSuccess() {
  const refId = "#KYC-2026-233T308";

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-2xl shadow-lg text-center">
      <CheckCircle2 className="mx-auto text-green-500 mb-6" size={64} />

      <h1 className="text-2xl font-bold text-gray-900 mb-3">
        Submission Successful!
      </h1>
      <p className="text-gray-600 mb-8">
        Your documents have been submitted for KYC verification
      </p>

      <div className="bg-gray-50 p-4 rounded-xl mb-8">
        <p className="text-sm text-gray-600 mb-2">REFERENCE ID</p>
        <div className="flex items-center justify-center gap-3 bg-white p-3 rounded-lg border">
          <strong className="text-xl font-mono text-gray-900">{refId}</strong>
          <button className="text-gray-500 hover:text-gray-700">
            <Copy size={20} />
          </button>
        </div>
      </div>

      <div className="space-y-6 text-left mb-10">
        <h3 className="font-semibold text-gray-800">What happens next?</h3>

        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="text-green-600" size={20} />
          </div>
          <div>
            <p className="font-medium">Under Review</p>
            <p className="text-sm text-gray-500">Our team is verifying your documents</p>
          </div>
        </div>

        {/* Add more steps similarly */}
      </div>

      <p className="text-sm text-amber-700 bg-amber-50 p-4 rounded-xl mb-8">
        Verification typically completes within 24-48 hours. You'll receive email and SMS notifications.
      </p>

      <div className="flex gap-4">
        <button className="flex-1 py-3 border border-gray-300 rounded-xl font-medium hover:bg-gray-50">
          Track Status
        </button>
        <button className="flex-1 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700">
          Done
        </button>
      </div>
    </div>
  );
}