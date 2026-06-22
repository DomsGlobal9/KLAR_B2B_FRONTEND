// components/MobilePriceInformation.tsx
import React from 'react';

interface PriceInformationProps {
  baseFare?: string;
  seatMealBaggage?: string;
  insurance?: string;
  taxesFees?: string;
  totalAmount?: string;
  currency?: string;
}

const MobilePriceInformation: React.FC<PriceInformationProps> = ({
  baseFare = '10284.72',
  seatMealBaggage = '0.00',
  insurance = '0.00',
  taxesFees = '1503',
  totalAmount = '11787.72',
  currency = 'INR'
}) => {
  return (
    <div className="bg-white rounded-xl border border-[#E7E2D9] p-5">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Price Information</h3>
      
      {/* Price Breakdown */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Base Fare</span>
          <span className="text-sm font-semibold text-gray-800">{currency} {baseFare}</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Seat / Meal / Extra Baggage</span>
          <span className="text-sm font-semibold text-gray-800">{currency} {seatMealBaggage}</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Insurance</span>
          <span className="text-sm font-semibold text-gray-800">{currency} {insurance}</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Taxes & Fees</span>
          <span className="text-sm font-semibold text-gray-800">{currency} {taxesFees}</span>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-[#E7E2D9] my-4"></div>

      {/* Total Amount */}
      <div className="flex justify-between items-center">
        <span className="text-base font-bold text-gray-800">Total Amount</span>
        <span className="text-xl font-bold text-[#EF4444]">{currency} {totalAmount}</span>
      </div>
    </div>
  );
};

export default MobilePriceInformation;