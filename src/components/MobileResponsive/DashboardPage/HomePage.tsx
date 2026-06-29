import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../../components/MobileResponsive/DashboardPage/Navbar';
import Hero from './Hero';
import {
  searchOneWayFlights,
  searchReturnFlights,
  searchMultiCityFlights,
} from '@/api/flightService.api';
import SearchForm from '../FlightSearchSection/SearchForm';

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
  const navigate = useNavigate();
  const [tripType, setTripType] = useState<'oneway' | 'round' | 'multi'>('oneway');
  const [isSearching, setIsSearching] = useState(false);

  const getCabinClass = (travelClass: string): string => {
    const classMap: Record<string, string> = {
      Economy: 'ECONOMY',
      'Premium Economy': 'PREMIUM_ECONOMY',
      Business: 'BUSINESS',
      'First Class': 'FIRST',
    };
    return classMap[travelClass] || 'ECONOMY';
  };

  const handleMobileSearch = async (formData: any) => {
    console.log('🔍 HomePage - Received formData:', formData);
    console.log('🔍 HomePage - Trip type in formData:', formData.tripType);
    console.log('🔍 HomePage - Current state tripType:', tripType);

    // Validation based on trip type
    if (formData.tripType === 'oneway') {
      if (!formData.fromCode && !formData.from) {
        alert('Please select departure city');
        return;
      }
      if (!formData.toCode && !formData.to) {
        alert('Please select destination city');
        return;
      }
      if (!formData.departDate) {
        alert('Please select departure date');
        return;
      }
    } else if (formData.tripType === 'round') {
      if (!formData.fromCode && !formData.from) {
        alert('Please select departure city');
        return;
      }
      if (!formData.toCode && !formData.to) {
        alert('Please select destination city');
        return;
      }
      if (!formData.departDate) {
        alert('Please select departure date');
        return;
      }
      if (!formData.returnDate) {
        alert('Please select return date');
        return;
      }
    } else if (formData.tripType === 'multi') {
      const hasEmptySegment = formData.segments.some(
        (seg: any) => !seg.from || !seg.to || !seg.departureDate,
      );
      if (hasEmptySegment) {
        alert('Please fill in all fields for each segment');
        return;
      }
    }

    setIsSearching(true);

    try {
      let payload: any = {
        cabinClass: getCabinClass(formData.travelClass),
        paxInfo: {
          ADULT: formData.passengers.adults || 1,
          CHILD: formData.passengers.children || 0,
          INFANT: formData.passengers.infants || 0,
        },
        searchModifiers: {
          isDirectFlight: true,
          isConnectingFlight: true,
          pft: 'REGULAR',
        },
      };

      // Build routeInfos based on trip type
      if (formData.tripType === 'oneway') {
        payload.routeInfos = [
          {
            fromCityOrAirport: { code: formData.fromCode || formData.from },
            toCityOrAirport: { code: formData.toCode || formData.to },
            travelDate: formData.departDate,
          },
        ];
      } else if (formData.tripType === 'round') {
        payload.routeInfos = [
          {
            fromCityOrAirport: { code: formData.fromCode || formData.from },
            toCityOrAirport: { code: formData.toCode || formData.to },
            travelDate: formData.departDate,
          },
          {
            fromCityOrAirport: { code: formData.toCode || formData.to },
            toCityOrAirport: { code: formData.fromCode || formData.from },
            travelDate: formData.returnDate,
          },
        ];
      } else if (formData.tripType === 'multi') {
        payload.routeInfos = formData.segments.map((segment: any) => ({
          fromCityOrAirport: { code: segment.fromCode || segment.from },
          toCityOrAirport: { code: segment.toCode || segment.to },
          travelDate: segment.departureDate,
        }));
        delete payload.searchModifiers.pft;
      }

      console.log('📤 Sending payload to API:', payload);
      console.log('🎯 Trip type for API call:', formData.tripType);

      // Choose the appropriate API based on trip type
      let response;
      if (formData.tripType === 'round') {
        console.log('🔵🔵🔵 Calling RETURN flight API');
        response = await searchReturnFlights(payload);
      } else if (formData.tripType === 'multi') {
        console.log('🟣🟣🟣 Calling MULTI-CITY flight API');
        const multiCityPayload = {
          cabinClass: payload.cabinClass,
          paxInfo: payload.paxInfo,
          routeInfos: payload.routeInfos,
          searchModifiers: {
            isDirectFlight: payload.searchModifiers.isDirectFlight,
            isConnectingFlight: payload.searchModifiers.isConnectingFlight,
          },
        };
        response = await searchMultiCityFlights(multiCityPayload);
      } else {
        console.log('🟢🟢🟢 Calling ONEWAY flight API');
        response = await searchOneWayFlights(payload);
      }

      console.log('📥 API Response:', response);

      if (response.success === true) {
        const totalPassengers =
          formData.passengers.adults + formData.passengers.children + formData.passengers.infants;

        // Prepare params for navigation
        let params: any = {
          tripType: formData.tripType,
          from: formData.from || formData.segments?.[0]?.from || '',
          to: formData.to || formData.segments?.[0]?.to || '',
          departureDate: formData.departDate || formData.segments?.[0]?.departureDate || '',
          returnDate: formData.returnDate || '',
          travelers: `${totalPassengers} Traveler${totalPassengers > 1 ? 's' : ''}`,
          class: formData.travelClass,
          fareType: 'REGULAR',
          travelerDetails: {
            adults: formData.passengers.adults,
            children: formData.passengers.children,
            infants: formData.passengers.infants,
            total: totalPassengers,
          },
        };

        // For multi-city, add segments
        if (formData.tripType === 'multi') {
          params.segments = formData.segments;
          params.from = formData.segments[0]?.from || '';
          params.to = formData.segments[formData.segments.length - 1]?.to || '';
          params.departureDate = formData.segments[0]?.departureDate || '';
          params.returnDate = formData.segments[formData.segments.length - 1]?.departureDate || '';
        }

        sessionStorage.setItem('flightSearchParams', JSON.stringify(params));

        // Store session ID based on trip type
        if (response.data?.sessionId) {
          if (formData.tripType === 'round') {
            sessionStorage.setItem('roundFlightSessionId', response.data.sessionId);
          } else if (formData.tripType === 'multi') {
            sessionStorage.setItem('multiCityFlightSessionId', response.data.sessionId);
          } else {
            sessionStorage.setItem('flightSessionId', response.data.sessionId);
            sessionStorage.setItem('onewayFlightSessionId', response.data.sessionId);
          }
        }

        // Store flight results based on trip type
        if (response.data?.flights) {
          if (formData.tripType === 'round') {
            sessionStorage.setItem('roundFlightResults', JSON.stringify(response.data));
          } else if (formData.tripType === 'multi') {
            sessionStorage.setItem('multiCityFlightResults', JSON.stringify(response.data.flights));
          } else {
            sessionStorage.setItem('flightResults', JSON.stringify(response.data.flights));
            sessionStorage.setItem('onewayFlightResults', JSON.stringify(response.data));
          }
        }

        if (onFlightSearch) {
          onFlightSearch(params);
        }

        // Navigate based on trip type
        if (formData.tripType === 'oneway') {
          console.log('🟢 Navigating to oneway-mobile');
          navigate('/mobile-oneway-card');
        } else if (formData.tripType === 'round') {
          console.log('🔵🔵🔵 Navigating to mobile-return-card');
          navigate('/mobile-return-card');
        } else if (formData.tripType === 'multi') {
          console.log('🟣 Navigating to multi-mobile');
          navigate('/flights/multi-mobile');
        }
      } else {
        const errorMessage =
          response.message || 'No flights found. Please try different search criteria.';
        alert(errorMessage);
      }
    } catch (error: any) {
      console.error('❌ Search error:', error);
      if (error?.code === 'NETWORK_ERROR') {
        alert('Network error. Please check your internet connection.');
      } else if (error?.response?.status === 500) {
        alert('Server error. Please try again later.');
      }
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <Hero />
        {/* <div className="px-4 mt-4">
          <SearchForm
            tripType={tripType}
            setTripType={setTripType}
            onSearch={handleMobileSearch}
            isLoading={isSearching}
          />
        </div> */}
      </main>
    </div>
  );
};

export default HomePage;
