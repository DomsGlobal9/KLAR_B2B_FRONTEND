// components/MobileTicketConfirmationPage.tsx
import React from 'react';
import TicketHeader from './TicketHeader';
import FlightDetails from './FlightDetails';
import PassengerDetails from './PassengerDetails';
import CheckinInstructions from './CheckinInstructions';
import PaymentSummary from './PaymentSummary';
import BottomNav from '../DashboardPage/BottomNav';
import TicketActions from './TicketActions';

interface MobileTicketConfirmationPageProps {
  onBack?: () => void;
  onHelp?: () => void;
}

const MobileTicketConfirmationPage: React.FC<MobileTicketConfirmationPageProps> = ({ 
  onBack, 
  onHelp 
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

        {/* Ticket Header */}
        <TicketHeader />

        {/* Flight Details */}
        <FlightDetails />

        {/* Passenger Details */}
        <PassengerDetails />

        {/* Check-in Instructions */}
        <CheckinInstructions />

        {/* Payment Summary */}
        <PaymentSummary />

        <TicketActions/>

        {/* Help Section */}
        <div className="block md:hidden lg:hidden text-center mt-4 mb-4">
          <span className="text-sm text-gray-500">Need help? </span>
          <button 
            onClick={onHelp}
            className="text-sm text-[#001B85] font-medium hover:underline"
          >
            Talk to our travel experts 24/7
          </button>
        </div>

        <BottomNav />
      </div>
    </div>
  );
};

export default MobileTicketConfirmationPage;