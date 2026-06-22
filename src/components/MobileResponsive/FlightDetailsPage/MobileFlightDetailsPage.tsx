// components/MobileFlightDetailsPage.tsx
import React, { useState } from 'react';
import SectionCard from './SectionCard';
import MobileFlightHeader from './FlightHeader';
import MobileExtraBaggage from './ExtraBaggage';
import MobileSeatSelection from './MobileSeatSelection';
import MobileInflightMeals from './InflightMeals';
import MobileTravellerInfo from './MobileTravellerInfo';
import SeatLogo from '../../../../public/logo/Seat.png';
import MobilePriceInformation from './MobilePriceInformation';

interface FlightDetailsPageProps {
  onBack?: () => void;
  onContinue?: () => void;
}

const MobileFlightDetailsPage: React.FC<FlightDetailsPageProps> = ({ onBack, onContinue }) => {
  const [title, setTitle] = useState('Mr.');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [openSections, setOpenSections] = useState<string[]>(['flight']);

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
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">Flight Details</h1>

        {/* Flight Header Card */}
        <SectionCard 
          title="Flight Information" 
          isOpen={openSections.includes('flight')}
          onToggle={() => toggleSection('flight')}
          icon={
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          }
        >
          <MobileFlightHeader />
        </SectionCard>

        {/* Extra Baggage Card */}
        <SectionCard 
          title="Extra Baggage" 
          isOpen={openSections.includes('baggage')}
          onToggle={() => toggleSection('baggage')}
          icon={
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
            </svg>
          }
        >
          <MobileExtraBaggage onAdd={() => console.log('Add extra baggage')} />
        </SectionCard>

        {/* Seat Selection Card - Using Seat Logo */}
        <SectionCard 
          title="Seat Selection" 
          isOpen={openSections.includes('seat')}
          onToggle={() => toggleSection('seat')}
          icon={
            <img 
              src={SeatLogo} 
              alt="Seat" 
              className="w-4 h-4 sm:w-5 sm:h-5 object-contain"
            />
          }
        >
          <MobileSeatSelection onSelect={() => console.log('Select seat')} />
        </SectionCard>

        {/* In-flight Meals Card */}
        <SectionCard 
          title="In-flight Meals" 
          isOpen={openSections.includes('meals')}
          onToggle={() => toggleSection('meals')}
          icon={
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
            </svg>
          }
        >
          <div>
            <MobileInflightMeals onViewMenu={() => console.log('View menu')} />
          </div>
        </SectionCard>

        {/* Traveller Information Card */}
        <SectionCard 
          title="Traveller Information" 
          isOpen={openSections.includes('traveller')}
          onToggle={() => toggleSection('traveller')}
          icon={
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          }
        >
          <MobileTravellerInfo
            title={title}
            firstName={firstName}
            lastName={lastName}
            onTitleChange={setTitle}
            onFirstNameChange={setFirstName}
            onLastNameChange={setLastName}
          />
        </SectionCard>
        
        <MobilePriceInformation/>

        {/* Continue Button */}
        <button
          onClick={onContinue}
          className="w-full bg-[#001B85] hover:bg-blue-900 text-white font-medium py-2.5 sm:py-3 px-3 sm:px-4 rounded-lg transition-colors mt-3 sm:mt-4 text-sm sm:text-base"
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default MobileFlightDetailsPage;