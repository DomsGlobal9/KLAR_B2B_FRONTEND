import React, { useState } from 'react';

interface FareRulesPageProps {
  fareType?: string;
  totalAmount?: string;
  baseFare?: string;
  taxAmount?: string;
  cabinClass?: string;
  classNA?: string;
  cabinBaggage?: string;
  checkinBaggage?: string;
  cancellationPolicy?: string;
  dateChangePolicy?: string;
  noShowPolicy?: string;
  seatPolicy?: string;
  onContinue?: () => void;
  onBack?: () => void;
}

interface SectionCardProps {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  isOpen?: boolean;
  onToggle?: () => void;
}

const SectionCard: React.FC<SectionCardProps> = ({ 
  title, 
  icon, 
  children, 
  isOpen = false, 
  onToggle 
}) => {
  return (
    <div 
      className="bg-white rounded-xl border border-[#C5C5D7] overflow-hidden mb-3 cursor-pointer transition-all hover:border-[#001B85]"
      onClick={onToggle}
    >
      <div className="flex items-center justify-between p-3 sm:p-4">
        <div className="flex items-center space-x-2 sm:space-x-3">
          {icon && <span className="text-[#001B85]">{icon}</span>}
          <h3 className="text-sm sm:text-base font-semibold text-gray-800">{title}</h3>
        </div>
        <svg
          className={`w-4 h-4 sm:w-5 sm:h-5 text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </div>
      <div 
        className={`transition-all duration-300 overflow-hidden ${
          isOpen ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-3 sm:px-4 pb-3 sm:pb-4 pt-0 border-t border-gray-100">
          {children}
        </div>
      </div>
    </div>
  );
};

const MobileFareRulesPage: React.FC<FareRulesPageProps> = ({
  fareType = 'VALUE',
  totalAmount = '₹4,110',
  baseFare = '₹1,888',
  taxAmount = '₹2,222',
  cabinClass = 'ECONOMY',
  classNA = 'NO',
  cabinBaggage = '7 Kg',
  checkinBaggage = '15 Kg (01 Piece only)',
  cancellationPolicy = 'Cancellation charges apply as per airline policy',
  dateChangePolicy = 'Date change allowed with applicable fees',
  noShowPolicy = 'No-show penalty applies',
  seatPolicy = 'Seat selection available at additional cost',
  onContinue,
  onBack
}) => {
  const [isChecked, setIsChecked] = useState(false);
  const [openSections, setOpenSections] = useState<string[]>([]);

  const toggleSection = (sectionId: string) => {
    setOpenSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  return (
    <div className="block md:hidden lg:hidden min-h-screen bg-gray-50 p-3 sm:p-4 pb-24">
      <div className="max-w-3xl mx-auto">
        {/* Back Button */}
        <button 
          className="flex items-center text-gray-600 hover:text-gray-800 mb-3 sm:mb-4 transition-colors"
          onClick={onBack}
        >
          <svg 
            className="w-4 h-4 sm:w-5 sm:h-5 mr-1" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          <span className="text-xs sm:text-sm font-medium">Back</span>
        </button>

        {/* Title */}
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">Fare Rules & Policies</h1>

        {/* Summary Section Card */}
        <SectionCard 
          title="Summary" 
          isOpen={openSections.includes('summary')}
          onToggle={() => toggleSection('summary')}
          icon={
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          }
        >
          <div className="space-y-3">
            <div>
              <h4 className="text-[10px] sm:text-xs font-semibold text-gray-500 mb-2">SELECTED FARE SUMMARY</h4>
              <div className="space-y-1.5 text-xs sm:text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Fare Type:</span>
                  <span className="text-gray-800 font-medium">{fareType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Total Amount:</span>
                  <span className="text-gray-800 font-medium">{totalAmount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Base:</span>
                  <span className="text-gray-800 font-medium">{baseFare} + Tax: {taxAmount}</span>
                </div>
              </div>
            </div>
            <div className="border-t border-gray-200 pt-3">
              <div className="space-y-1.5 text-xs sm:text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Cabin Class:</span>
                  <span className="text-gray-800 font-medium">{cabinClass}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Class N/A:</span>
                  <span className="text-gray-800 font-medium">{classNA}</span>
                </div>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Baggage Information Card */}
        <SectionCard 
          title="Baggage Information" 
          isOpen={openSections.includes('baggage')}
          onToggle={() => toggleSection('baggage')}
          icon={
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
            </svg>
          }
        >
          <div className="space-y-1.5 text-xs sm:text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Cabin Baggage:</span>
              <span className="text-gray-800 font-medium">{cabinBaggage}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Check-in Baggage:</span>
              <span className="text-gray-800 font-medium">{checkinBaggage}</span>
            </div>
          </div>
        </SectionCard>

        {/* Cancellation Card */}
        <SectionCard 
          title="Cancellation" 
          isOpen={openSections.includes('cancellation')}
          onToggle={() => toggleSection('cancellation')}
          icon={
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          }
        >
          <div className="space-y-2 text-xs sm:text-sm">
            <p className="text-gray-600">{cancellationPolicy}</p>
            <p className="text-gray-600">{dateChangePolicy}</p>
          </div>
        </SectionCard>

        {/* No Show Card */}
        <SectionCard 
          title="No Show" 
          isOpen={openSections.includes('noshow')}
          onToggle={() => toggleSection('noshow')}
          icon={
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        >
          <p className="text-xs sm:text-sm text-gray-600">{noShowPolicy}</p>
        </SectionCard>

        {/* Seat Policy Card */}
        <SectionCard 
          title="Seat Policy" 
          isOpen={openSections.includes('seat')}
          onToggle={() => toggleSection('seat')}
          icon={
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          }
        >
          <p className="text-xs sm:text-sm text-gray-600">{seatPolicy}</p>
        </SectionCard>

        {/* Footer - Total Fare & Continue Button */}
        <div className="bg-white rounded-xl border border-[#C5C5D7] p-4 sm:p-5 mt-4 sm:mt-6">
          {/* Total Fare */}
          <div className="flex justify-between items-center mb-3 sm:mb-4">
            <span className="text-sm sm:text-base font-semibold text-gray-800">Total Fare</span>
            <span className="text-xl sm:text-2xl font-bold text-[#EF4444]">{totalAmount}</span>
          </div>

          {/* Checkbox & Continue Button */}
          <div className="flex items-start space-x-2 sm:space-x-3 mb-3 sm:mb-4">
            <input
              type="checkbox"
              id="understand"
              checked={isChecked}
              onChange={(e) => setIsChecked(e.target.checked)}
              className="mt-1 w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
            />
            <label htmlFor="understand" className="text-xs sm:text-sm text-gray-600 cursor-pointer">
              I have read and understand the fare rules and policies
            </label>
          </div>

          <button
            onClick={onContinue}
            disabled={!isChecked}
            className={`w-full py-2.5 sm:py-3 px-3 sm:px-4 rounded-lg font-medium text-center transition-colors text-sm sm:text-base ${
              isChecked
                ? 'bg-[#001B85] hover:bg-blue-900 text-white cursor-pointer'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            I Understand, Continue
          </button>
        </div>
      </div>
    </div>
  );
};

export default MobileFareRulesPage;