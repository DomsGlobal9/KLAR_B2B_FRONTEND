import React, { useEffect, useState } from 'react';
import ReturnFlight from '../../features/flights/components/ReturnFlight';
import OneWayFlight from '../../features/flights/components/OneWayFlight';
import MultiCityFlight from '../../features/flights/components/MultiCityFlight';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';
import MainNavbar from '@/components/layout/Navbar/MainNavbar';

// Helper function to parse query params into search format
const parseQueryParamsToSearchParams = (searchParams: URLSearchParams) => {
  const tripType = searchParams.get('tripType');
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  const departureDate = searchParams.get('departureDate');
  const returnDate = searchParams.get('returnDate');
  const paxType = searchParams.get('paxType');
  const cabinClass = searchParams.get('cabinClass');
  const segmentsParam = searchParams.get('segments');
  
  // Parse pax type (A-1_C-0_I-0)
  let adults = 1, children = 0, infants = 0;
  if (paxType) {
    const match = paxType.match(/A-(\d+)_C-(\d+)_I-(\d+)/);
    if (match) {
      adults = parseInt(match[1]);
      children = parseInt(match[2]);
      infants = parseInt(match[3]);
    }
  }
  
  // Determine trip type
  let tripTypeString = 'return';
  if (tripType === 'O') tripTypeString = 'one-way';
  if (tripType === 'M') tripTypeString = 'multi-city';
  
  // Build search params object
  const searchParamsObj: any = {
    tripType: tripTypeString,
    travelers: `${adults + children + infants} Traveler${adults + children + infants > 1 ? 's' : ''}`,
    class: cabinClass || 'ECONOMY',
    fareType: 'Regular',
    travelerDetails: {
      adults,
      children,
      infants,
      total: adults + children + infants
    }
  };
  
  if (tripType === 'M' && segmentsParam) {
    try {
      const segments = JSON.parse(segmentsParam);
      searchParamsObj.segments = segments;
    } catch (e) {
      console.error('Failed to parse segments', e);
    }
  } else {
    searchParamsObj.from = from || '';
    searchParamsObj.to = to || '';
    searchParamsObj.departureDate = departureDate || '';
    searchParamsObj.returnDate = returnDate || '';
  }
  
  return searchParamsObj;
};

const SearchResultsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [searchData, setSearchData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    // Check if we have query parameters first
    const hasQueryParams = Array.from(searchParams.keys()).length > 0;
    
    if (hasQueryParams) {
      // Parse from URL query parameters
      const parsedParams = parseQueryParamsToSearchParams(searchParams);
      setSearchData(parsedParams);
      setIsLoading(false);
    } else {
      // Fallback to sessionStorage for backward compatibility
      const storedParams = sessionStorage.getItem('flightSearchParams');
      if (storedParams) {
        setSearchData(JSON.parse(storedParams));
      } else {
        // Try multi-city params
        const multiCityParams = sessionStorage.getItem('multiCitySearchParams');
        if (multiCityParams) {
          setSearchData(JSON.parse(multiCityParams));
        }
      }
      setIsLoading(false);
    }
  }, [searchParams]);
  
  const handleBookNow = () => {
    // Preserve search params when navigating to booking
    const queryString = searchParams.toString();
    navigate(`/booking/traveller-info${queryString ? `?${queryString}` : ''}`);
  };
  
  const handleBack = () => {
    navigate('/dashboard');
  };
  
  // Determine which flight component to show based on trip type or route
  const getFlightComponent = () => {
    if (isLoading) {
      return (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
        </div>
      );
    }
    
    // Check trip type from searchData first (more reliable)
    const tripType = searchData?.tripType || 
      (location.pathname.includes('oneway') ? 'one-way' : 
       location.pathname.includes('multicity') ? 'multi-city' : 'return');
    
    // Also check URL params for trip type
    const urlTripType = searchParams.get('tripType');
    if (urlTripType === 'O') {
      return <OneWayFlight onBack={handleBack} onBookNow={handleBookNow} />;
    }
    if (urlTripType === 'M') {
      return <MultiCityFlight onBack={handleBack} onBookNow={handleBookNow} />;
    }
    
    // Fallback to tripType from data
    if (tripType === 'one-way') {
      return <OneWayFlight onBack={handleBack} onBookNow={handleBookNow} />;
    }
    
    if (tripType === 'multi-city') {
      return <MultiCityFlight onBack={handleBack} onBookNow={handleBookNow} />;
    }
    
    // Default to return flight
    return (
      <ReturnFlight 
        searchParams={searchData || {}} 
        onBack={handleBack} 
        onBookNow={handleBookNow} 
      />
    );
  };
  
  return (
    <div className="min-h-screen flex flex-col">
      <MainNavbar activeService="flights" />
      <div className="flex-1">
        {getFlightComponent()}
      </div>
      <PackagesFooter />
    </div>
  );
};

export default SearchResultsPage;