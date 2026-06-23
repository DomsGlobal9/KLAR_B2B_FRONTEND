import React from 'react';
import PaymentHeader from './PaymentHeader';
import PriceInformation from './PriceInformation';
import BottomNav from '../DashboardPage/BottomNav';

interface MobilePaymentPageProps {
  onBack?: () => void;
  onPay?: () => void;
  onContinue?: () => void;
}

const MobilePaymentPage: React.FC<MobilePaymentPageProps> = ({ 
  onBack, 
  onPay,
  onContinue 
}) => {

  return (
    <div className="min-h-screen bg-gray-50 p-4 pb-24">
      <div className="max-w-3xl mx-auto">
        {/* Back Button */}
        <button 
          className="flex items-center text-gray-600 hover:text-gray-800 mb-4 transition-colors"
          onClick={onBack}
        >
          <svg 
            className="w-5 h-5 mr-1" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          <span className="text-sm font-medium">Back</span>
        </button>

        {/* Title */}
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Review Booking</h1>

        {/* Payment Header - Review Tracking */}
        <div className="block md:hidden lg:hidden">
          <PaymentHeader />
        </div>

        {/* Price Information */}
        <div className="block md:hidden lg:hidden">
          <PriceInformation />
        </div>

        {/* Continue Button */}
        <div className="block md:hidden lg:hidden">
          <button
            onClick={onContinue || onPay}
            className="w-full bg-[#001B85] hover:bg-blue-900 text-white font-bold py-3 px-4 rounded-lg transition-colors text-center text-lg mt-4 shadow-md hover:shadow-lg"
          >
            Continue
          </button>
        </div>

        <BottomNav/>
      </div>
    </div>
  );
};

export default MobilePaymentPage;