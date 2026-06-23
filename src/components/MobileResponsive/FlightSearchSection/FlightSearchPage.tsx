import React, { useState } from 'react';
import Header from './Header';
import HeroSection from './HeroSection';
import SearchForm from './SearchForm';
import QuickLinks from './QuickLinks';
import PopularDestinations from './PopularDestinations';
import Footer from './Footer';
import BottomNav from '../DashboardPage/BottomNav';

// Match the exact type from Dashboard
interface FlightSearchPageProps {
  onFlightSearch?: (params: {
    tripType: string;
    from?: string;
    to?: string;
    departureDate?: string;
    returnDate?: string;
    travelers: string;
    class: string;
    fareType: string;
    travelerDetails?: any;
    segments?: any[];
  }) => void;
}

const FlightSearchPage: React.FC<FlightSearchPageProps> = ({ onFlightSearch }) => {
  // Add state for trip type
  const [tripType, setTripType] = useState<'round' | 'oneway' | 'multi'>('oneway');

  const handleFlightSearch = (params: any) => {
    console.log('Search params:', params);
    if (onFlightSearch) {
      onFlightSearch(params);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-transparent min-h-screen relative overflow-y-auto">
      <div className="px-4 pb-20">
        {/* <Header /> */}
        <HeroSection />
        {/* Pass tripType and setTripType to SearchForm */}
        <div id="search-section">
          <SearchForm tripType={tripType} setTripType={setTripType} />
        </div>
        <QuickLinks />
        <PopularDestinations />
      </div>
      <BottomNav />
    </div>
  );
};

export default FlightSearchPage;