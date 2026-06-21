// components/FareSummary.tsx
import React, { useState } from 'react';

interface FareSummaryProps {
  totalFare: string;
  adultCount?: number;
  childCount?: number;
  infantCount?: number;
  baseFare?: string;
  taxes?: string;
  fees?: string;
  onContinue?: () => void;
}

const FareSummary: React.FC<FareSummaryProps> = ({
  totalFare = '₹4,110',
  adultCount = 1,
  childCount = 0,
  infantCount = 0,
  baseFare = '₹3,500',
  taxes = '₹410',
  fees = '₹200',
  onContinue
}) => {
  const [showPriceBreakup, setShowPriceBreakup] = useState(false);

  const getPassengerText = () => {
    const parts = [];
    if (adultCount > 0) parts.push(`${adultCount} Adult${adultCount > 1 ? 's' : ''}`);
    if (childCount > 0) parts.push(`${childCount} Child${childCount > 1 ? 'ren' : ''}`);
    if (infantCount > 0) parts.push(`${infantCount} Infant${infantCount > 1 ? 's' : ''}`);
    return parts.join(' • ');
  };

  return (
    <div className="bg-white rounded-xl border border-[#C5C5D7] p-5 mb-4">
      {/* Total Fare */}
      <div className="flex justify-between items-center mb-3">
        <div>
          <div className="text-sm text-gray-600">
            Total Fare ({getPassengerText()})
          </div>
        </div>
        <div className="text-2xl font-bold text-[#EF4444]">
          {totalFare}
        </div>
      </div>

      {/* Price Breakup Toggle */}
      <button
        onClick={() => setShowPriceBreakup(!showPriceBreakup)}
        className="flex items-center text-sm text-blue-600 hover:text-blue-800 transition-colors mb-3"
      >
        <span>Price Breakup</span>
        <svg
          className={`w-4 h-4 ml-1 transition-transform duration-200 ${showPriceBreakup ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Price Breakup Details */}
      {showPriceBreakup && (
        <div className="bg-gray-50 rounded-lg p-4 mb-4 space-y-2 border border-gray-100">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Base Fare</span>
            <span className="text-gray-800 font-medium">{baseFare}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Taxes & Surcharges</span>
            <span className="text-gray-800 font-medium">{taxes}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Convenience Fees</span>
            <span className="text-gray-800 font-medium">{fees}</span>
          </div>
          <div className="border-t border-gray-200 pt-2 mt-2">
            <div className="flex justify-between text-sm font-bold">
              <span className="text-gray-800">Total</span>
              <span className="text-[#EF4444]">{totalFare}</span>
            </div>
          </div>
        </div>
      )}

      {/* Continue Booking Button */}
      <button
        onClick={onContinue}
        className="w-full bg-[#001B85] hover:bg-blue-900 text-white font-medium py-3 px-4 rounded-lg transition-colors text-center"
      >
        Continue Booking
      </button>
    </div>
  );
};

export default FareSummary;