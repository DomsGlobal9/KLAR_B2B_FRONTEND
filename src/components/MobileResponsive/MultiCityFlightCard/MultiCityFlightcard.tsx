// MultiCityFlightcard.tsx
import BottomNav from '../DashboardPage/BottomNav';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DomesticMultiCity from './DomesticMultiCity';
import InternationalMultiCity from './InternationalMultiCity';
import { getMultiCityFareDetails } from '../../../api/flightService.api';

interface SearchParams {
  tripType: string;
  from?: string;
  to?: string;
  departureDate?: string;
  returnDate?: string;
  travelers: string;
  class: string;
  fareType: string;
  travelerDetails?: {
    adults: number;
    children: number;
    infants: number;
    total: number;
  };
  segments?: Array<{
    from: string;
    fromCode: string;
    to: string;
    toCode: string;
    departureDate: string;
  }>;
}

// Domestic Types
interface DomesticFlightSegment {
  flightKey: string;
  airline: string;
  airlineCode: string;
  flightNumber: string;
  cabinClass: string;
  from: {
    city: string;
    airportCode: string;
    time: string;
    date: string;
    day: string;
  };
  to: {
    city: string;
    airportCode: string;
    time: string;
    date: string;
    day: string;
  };
  stops: number;
  duration: string;
  price: number;
}

interface DomesticRouteData {
  legIndex: number;
  flights: DomesticFlightSegment[];
}

// International Types
interface InternationalCityAirport {
  city: string;
  airportCode: string;
  time: string;
  date: string;
  day: string;
}

interface InternationalFlightLeg {
  legIndex: number;
  flightKey: string;
  airline: string;
  airlineCode: string;
  flightNumber: string;
  cabinClass: string;
  from: InternationalCityAirport;
  to: InternationalCityAirport;
  stops: number;
  duration: string;
  price: number;
}

interface InternationalItinerary {
  itineraryKey: string;
  totalPrice: number;
  legs: InternationalFlightLeg[];
}

const MultiCityFlightcard: React.FC = () => {
  const navigate = useNavigate();
  const [flightType, setFlightType] = useState<'domestic' | 'international'>('domestic');
  const [domesticData, setDomesticData] = useState<DomesticRouteData[]>([]);
  const [internationalData, setInternationalData] = useState<InternationalItinerary[]>([]);
  const [searchParams, setSearchParams] = useState<SearchParams | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectingFlight, setSelectingFlight] = useState<string | null>(null);

  useEffect(() => {
    const loadData = () => {
      try {
        const paramsStr = sessionStorage.getItem('flightSearchParams');
        if (paramsStr) {
          const params = JSON.parse(paramsStr);
          setSearchParams(params);
        }

        const resultsStr = sessionStorage.getItem('multiCityFlightResults');
        if (resultsStr) {
          const results = JSON.parse(resultsStr);

          let parsedData: any[] = [];

          if (results.data?.flights) {
            parsedData = results.data.flights;
          } else if (Array.isArray(results)) {
            parsedData = results;
          } else if (results.flights) {
            parsedData = results.flights;
          }

          // Detect flight type
          let isInternational = false;
          if (parsedData.length > 0) {
            const firstItem = parsedData[0];
            if (firstItem?.itineraryKey && firstItem?.legs) {
              isInternational = true;
            }
          }

          setFlightType(isInternational ? 'international' : 'domestic');

          if (isInternational) {
            setInternationalData(parsedData);
          } else {
            setDomesticData(parsedData);
          }
        }
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const getCities = () => {
    if (searchParams?.segments && searchParams.segments.length > 0) {
      return searchParams.segments.map((seg) => ({
        from: seg.from || seg.fromCode || '',
        to: seg.to || seg.toCode || '',
        date: seg.departureDate || '',
      }));
    }
    return [
      {
        from: searchParams?.from || 'From',
        to: searchParams?.to || 'To',
        date: searchParams?.departureDate || '',
      },
    ];
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleSelectDomesticFlight = async (flight: DomesticFlightSegment) => {
    if (selectingFlight) return;

    setSelectingFlight(flight.flightKey);

    try {
      const sessionId = sessionStorage.getItem('multiCityFlightSessionId');

      if (!sessionId) {
        sessionStorage.setItem('selectedMultiCityFlight', JSON.stringify(flight));
        navigate('/multi-city-fare-details');
        return;
      }

      const payload = {
        sessionId: sessionId,
        legIndex: [0],
        flightKey: flight.flightKey,
      };

      const response = await getMultiCityFareDetails(payload);

      if (response.success && response.data) {
        sessionStorage.setItem('selectedMultiCityFlight', JSON.stringify(flight));
        sessionStorage.setItem('multiCityFareDetails', JSON.stringify(response));
        navigate('/multi-city-fare-details');
      } else {
        alert('Failed to fetch fare details. Please try again.');
      }
    } catch (error) {
      console.error('Error fetching fare details:', error);
      alert('An error occurred. Please try again.');
    } finally {
      setSelectingFlight(null);
    }
  };

  const handleSelectInternationalItinerary = async (itinerary: InternationalItinerary) => {
    if (selectingFlight) return;

    setSelectingFlight(itinerary.itineraryKey);

    try {
      const sessionId = sessionStorage.getItem('multiCityFlightSessionId');

      if (!sessionId) {
        sessionStorage.setItem('selectedMultiCityItinerary', JSON.stringify(itinerary));
        navigate('/multi-city-fare-details');
        return;
      }

      const legIndices = itinerary.legs.map((leg) => leg.legIndex);
      const flightKey = itinerary.legs[0]?.flightKey || itinerary.itineraryKey;

      const payload = {
        sessionId: sessionId,
        legIndex: legIndices,
        flightKey: flightKey,
      };

      const response = await getMultiCityFareDetails(payload);

      if (response.success && response.data) {
        // Store selected itinerary
        sessionStorage.setItem('selectedMultiCityItinerary', JSON.stringify(itinerary));

        // ✅ CRITICAL: Store fare details in the format expected by FareSelectionPage
        sessionStorage.setItem(
          'fareDetails',
          JSON.stringify({
            success: true,
            data: response.data, // This matches the one-way fare response
          }),
        );

        // ✅ Store selected flight
        sessionStorage.setItem(
          'selectedFlight',
          JSON.stringify({
            flightKey: itinerary.itineraryKey,
            // Add basic flight info for header
            origin: itinerary.legs[0]?.from?.city || '',
            destination: itinerary.legs[itinerary.legs.length - 1]?.to?.city || '',
            airline: itinerary.legs[0]?.airline || '',
            // Store all legs for display
            legs: itinerary.legs,
          }),
        );

        // ✅ Store flow type to identify as multi-city
        sessionStorage.setItem('flowType', 'multicity');

        // Navigate to existing fare card page
        navigate('/mobile-oneway-fare-card');
      } else {
        alert('Failed to fetch fare details. Please try again.');
      }
    } catch (error) {
      console.error('Error fetching fare details:', error);
      alert('An error occurred. Please try again.');
    } finally {
      setSelectingFlight(null);
    }
  };

  const cities = getCities();

  if (isLoading) {
    return (
      <div className="block md:hidden lg:hidden min-h-screen bg-gray-100 p-4 pb-24">
        <div className="max-w-3xl mx-auto">
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#060E49] mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading flights...</p>
          </div>
        </div>
      </div>
    );
  }

  const hasData =
    flightType === 'domestic' ? domesticData.length > 0 : internationalData.length > 0;

  if (!hasData) {
    return (
      <div className="block md:hidden lg:hidden min-h-screen bg-gray-100 p-4 pb-24">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-xl p-8 text-center shadow-lg">
            <div className="text-6xl mb-4">✈️</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No Flights Found</h3>
            <p className="text-gray-600 mb-6">
              We couldn't find any flights matching your search criteria. Please try different dates
              or routes.
            </p>
            <button
              onClick={() => navigate('/flights')}
              className="bg-[#060E49] text-white px-6 py-2 rounded-lg hover:bg-blue-800 transition-colors"
            >
              Modify Search
            </button>
          </div>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="block md:hidden lg:hidden min-h-screen bg-gray-100 p-4 pb-24">
      <div className="max-w-3xl mx-auto">
        {flightType === 'domestic' ? (
          <DomesticMultiCity
            flightsData={domesticData}
            searchParams={searchParams}
            cities={cities}
            onBack={handleBack}
            onSelectFlight={handleSelectDomesticFlight}
            isSelecting={selectingFlight}
          />
        ) : (
          <InternationalMultiCity
            itineraries={internationalData}
            searchParams={searchParams}
            cities={cities}
            onBack={handleBack}
            onSelectItinerary={handleSelectInternationalItinerary}
            isSelecting={selectingFlight}
          />
        )}
      </div>
      <BottomNav />
    </div>
  );
};

export default MultiCityFlightcard;
