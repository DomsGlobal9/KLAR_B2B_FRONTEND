// KYCApproved.tsx
import React from 'react';
import { CheckCircle2, BadgeCheck, Zap, Headphones, Percent } from 'lucide-react';

export default function KYCApproved() {
  return (
    <div className="max-w-2xl mx-auto p-8 bg-gradient-to-b from-green-50 to-white rounded-3xl shadow-xl text-center">
      <div className="inline-block p-4 bg-green-100 rounded-full mb-6">
        <CheckCircle2 className="text-green-600" size={48} />
      </div>

      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        Account Activated!
      </h1>
      <p className="text-gray-600 mb-10">
        Your account is now fully verified and all premium features are unlocked
      </p>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-green-100 mb-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-sm text-gray-600">Reference</p>
            <p className="font-mono font-bold text-green-700">#KYC-2026-K7WWFU</p>
          </div>
          <div className="bg-green-100 text-green-800 px-4 py-1 rounded-full text-sm font-medium">
            PREMIUM
          </div>
        </div>

        <h3 className="font-bold text-lg mb-6 border-b pb-4">Unlocked Features</h3>

        <div className="grid grid-cols-2 gap-6">
          <div className="text-center">
            <BadgeCheck className="mx-auto text-green-600 mb-2" size={32} />
            <p className="font-medium">Verified Badge</p>
            <p className="text-xs text-gray-500">Display on profile</p>
          </div>
          <div className="text-center">
            <Zap className="mx-auto text-green-600 mb-2" size={32} />
            <p className="font-medium">Instant Withdrawals</p>
            <p className="text-xs text-gray-500">2-4 hour processing</p>
          </div>
          {/* Add Priority Support, Better Rates similarly */}
        </div>
      </div>

      <div className="flex gap-4 justify-center">
        <button className="px-8 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700">
          Continue
        </button>
      </div>
    </div>
  );
}