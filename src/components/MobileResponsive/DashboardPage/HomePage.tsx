import React from 'react';
import Navbar from '../../../components/MobileResponsive/DashboardPage/Navbar';
import Hero from './Hero';
import FlightSearchPage from '../../MobileResponsive/FlightSearchSection/FlightSearchPage';


interface HomePageProps {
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

const HomePage: React.FC<HomePageProps> = ({ onFlightSearch }) => {
  const handleFlightSearch = (params: any) => {
    console.log('Search params from mobile:', params);
    if (onFlightSearch) {
      onFlightSearch(params);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <Hero />
        <div className="px-4 mt-4">
          <FlightSearchPage onFlightSearch={handleFlightSearch} />
        </div>
      </main>
    </div>
  );
};

export default HomePage;