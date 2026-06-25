// MultiCityFlightcard.tsx
import BottomNav from '../DashboardPage/BottomNav';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface FlightSegment {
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

interface RouteData {
  legIndex: number;
  flights: FlightSegment[];
}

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

const MultiCityFlightcard: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<number>(0);
  const [flightsData, setFlightsData] = useState<RouteData[]>([]);
  const [searchParams, setSearchParams] = useState<SearchParams | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedFlight, setExpandedFlight] = useState<string | null>(null);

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

          let parsedData: RouteData[] = [];

          if (Array.isArray(results)) {
            parsedData = results;
          } else if (results.data && Array.isArray(results.data)) {
            parsedData = results.data;
          } else if (results.flights && Array.isArray(results.flights)) {
            parsedData = results.flights;
          } else {
            const dataArray = Object.values(results).find(
              (value) => Array.isArray(value) && value.length > 0 && value[0]?.legIndex !== undefined
            );
            if (dataArray && Array.isArray(dataArray)) {
              parsedData = dataArray;
            }
          }

          setFlightsData(parsedData);
        }
      } catch (error) {
        console.error('Error loading data:', error);
        setFlightsData([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const getTravellerDisplay = () => {
    if (!searchParams?.travelerDetails) return '1 Adult';
    const { adults, children, infants } = searchParams.travelerDetails;
    const parts = [];
    if (adults > 0) parts.push(`${adults} Adult${adults > 1 ? 's' : ''}`);
    if (children > 0) parts.push(`${children} Child${children > 1 ? 'ren' : ''}`);
    if (infants > 0) parts.push(`${infants} Infant${infants > 1 ? 's' : ''}`);
    return parts.join(' • ') || '1 Adult';
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  const getCities = () => {
    if (searchParams?.segments && searchParams.segments.length > 0) {
      return searchParams.segments.map(seg => ({
        from: seg.from || seg.fromCode || '',
        to: seg.to || seg.toCode || '',
        date: seg.departureDate || ''
      }));
    }
    return [
      { from: searchParams?.from || 'From', to: searchParams?.to || 'To', date: searchParams?.departureDate || '' }
    ];
  };

  const getFilteredFlights = () => {
    // Find the route that matches the current legIndex
    const route = flightsData.find(r => r.legIndex === activeTab);

    if (route && route.flights && Array.isArray(route.flights)) {
      return route.flights;
    }

    // Fallback: try by array index
    if (flightsData[activeTab] && flightsData[activeTab].flights) {
      return flightsData[activeTab].flights;
    }

    return [];
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleSelectFlight = (flight: FlightSegment) => {
    sessionStorage.setItem('selectedMultiCityFlight', JSON.stringify(flight));
    navigate('/flight-booking');
  };

  const toggleFlightDetails = (flightKey: string) => {
    setExpandedFlight(expandedFlight === flightKey ? null : flightKey);
  };

  const renderAirlineLogo = (airlineCode: string, airline: string) => {
    const airlineLogo = airlineCode ? `/airline-logos/${airlineCode}.png` : null;

    if (airlineLogo) {
      return (
        <img
          src={airlineLogo}
          alt={airline}
          className="w-10 h-10 object-contain rounded-lg"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            const parent = e.currentTarget.parentElement;
            if (parent) {
              const fallback = document.createElement('span');
              fallback.className = 'text-sm font-bold text-blue-600';
              fallback.textContent = airlineCode || airline?.substring(0, 2) || 'NA';
              parent.appendChild(fallback);
            }
          }}
        />
      );
    }

    return (
      <span className="text-sm font-bold text-blue-600">
        {airlineCode || airline?.substring(0, 2) || 'NA'}
      </span>
    );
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

  if (!flightsData || flightsData.length === 0) {
    return (
      <div className="block md:hidden lg:hidden min-h-screen bg-gray-100 p-4 pb-24">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-xl p-8 text-center shadow-lg">
            <div className="text-6xl mb-4">✈️</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No Flights Found</h3>
            <p className="text-gray-600 mb-6">
              We couldn't find any flights matching your search criteria.
              Please try different dates or routes.
            </p>
            <button
              onClick={() => navigate('/flights')}
              className="bg-[#060E49] text-white px-6 py-2 rounded-lg hover:bg-blue-800 transition-colors"
            >
              Modify Search
            </button>
          </div>
        </div>
      </div>
    );
  }

  // REMOVE THIS LINE - Don't calculate here
  // const currentFlights = getFilteredFlights();

  return (
    <div className="block md:hidden lg:hidden min-h-screen bg-gray-100 p-4 pb-24">
      <div className="max-w-3xl mx-auto">
        {/* Header - Route & Trip Details */}
        <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <button
                className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
                onClick={handleBack}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
              </button>

              <div className="flex items-center space-x-1">
                <span
                  className="font-bold tracking-normal text-xl sm:text-2xl"
                  style={{
                    fontFamily: 'Playfair Display, serif',
                    fontWeight: 700,
                    color: '#060E49'
                  }}
                >
                  {cities[0]?.from || 'From'}
                </span>
                <span className="font-bold text-xl sm:text-2xl text-[#060E49]">→</span>
                <span
                  className="font-bold tracking-normal text-xl sm:text-2xl"
                  style={{
                    fontFamily: 'Playfair Display, serif',
                    fontWeight: 700,
                    color: '#060E49'
                  }}
                >
                  {cities[cities.length - 1]?.to || 'To'}
                </span>
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-gray-500">{searchParams?.class || 'Economy'}</div>
              <div className="text-xs text-gray-500">{getTravellerDisplay()}</div>
            </div>
          </div>

          {/* Trip Details */}
          <div className="mt-3 pt-3 border-t border-gray-100">
            <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
              {cities.map((city, index) => (
                <React.Fragment key={index}>
                  <span className="font-medium text-gray-700">
                    {city.from} → {city.to}
                  </span>
                  <span className="text-gray-400">{formatDate(city.date)}</span>
                  {index < cities.length - 1 && (
                    <span className="text-gray-300">•</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        {/* Route Tabs */}
        <div className="flex flex-nowrap gap-1 sm:gap-2 mb-4 overflow-x-auto pb-1">
          {cities.map((city, index) => {
            const route = flightsData.find(r => r.legIndex === index);
            const flightCount = route?.flights?.length ||
              (flightsData[index]?.flights?.length || 0);

            return (
              <button
                key={index}
                onClick={() => setActiveTab(index)}
                className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap flex-shrink-0 ${activeTab === index
                  ? 'bg-[#060E49] text-white shadow-md'
                  : 'bg-white text-gray-600 hover:bg-gray-100 shadow-sm'
                  }`}
              >
                <span className="font-semibold">{city.from}</span>
                <span className="mx-1">→</span>
                <span className="font-semibold">{city.to}</span>
                <span className="ml-1 text-[10px] opacity-75">
                  ({flightCount})
                </span>
              </button>
            );
          })}
        </div>

        {/* Flight Cards - CALCULATE INSIDE RENDER */}
        <div className="space-y-3 sm:space-y-4">
          {(() => {
            // Calculate current flights here - this will update when activeTab changes
            const currentFlights = getFilteredFlights();

            if (currentFlights.length === 0) {
              return (
                <div className="bg-white rounded-xl p-8 text-center shadow-lg">
                  <div className="text-4xl mb-3">🛫</div>
                  <p className="text-gray-600">No flights available for this route</p>
                  <p className="text-xs text-gray-400 mt-1">Try selecting a different route or date</p>
                </div>
              );
            }

            return currentFlights.map((flight, index) => {
              const isExpanded = expandedFlight === flight.flightKey;
              const stopsText = flight.stops === 0 ? 'Non-stop' : `${flight.stops} Stop${flight.stops > 1 ? 's' : ''}`;

              const uniqueKey = `${flight.flightKey}-${flight.airlineCode}-${flight.from.airportCode}-${flight.to.airportCode}-${flight.from.time}-${index}`;

              return (
                <div
                  key={uniqueKey}
                  className="bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300"
                >
                  <div className="p-3 sm:p-5">
                    {/* Airline & Flight Info */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        {renderAirlineLogo(flight.airlineCode, flight.airline)}
                        <div>
                          <div className="font-semibold text-gray-800 text-sm sm:text-base">
                            {flight.airline}
                          </div>
                          <div className="text-xs text-gray-500">
                            {flight.flightNumber}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] sm:text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full font-medium">
                          {flight.cabinClass}
                        </span>
                        {flight.stops === 0 && (
                          <span className="text-[10px] sm:text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full font-medium">
                            Direct
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Route Info */}
                    <div className="flex items-center justify-between py-2">
                      <div className="flex-1">
                        <div className="font-bold text-gray-800 text-lg sm:text-xl">
                          {flight.from.time}
                        </div>
                        <div className="text-xs text-gray-600 font-medium">
                          {flight.from.airportCode}
                        </div>
                        <div className="text-[10px] text-gray-400">
                          {flight.from.city}
                        </div>
                        <div className="text-[10px] text-gray-400">
                          {flight.from.date}
                        </div>
                      </div>

                      <div className="flex-1 text-center px-2">
                        <div className="text-xs text-gray-500 font-medium">
                          {flight.duration}
                        </div>
                        <div className="relative my-2">
                          <div className="border-t border-gray-300 w-full"></div>
                          <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
                            <div className="w-2 h-2 bg-[#EF4444] rounded-full"></div>
                          </div>
                        </div>
                        <div className="text-[10px] text-[#EF4444] font-medium">
                          {stopsText}
                        </div>
                      </div>

                      <div className="flex-1 text-right">
                        <div className="font-bold text-gray-800 text-lg sm:text-xl">
                          {flight.to.time}
                        </div>
                        <div className="text-xs text-gray-600 font-medium">
                          {flight.to.airportCode}
                        </div>
                        <div className="text-[10px] text-gray-400">
                          {flight.to.city}
                        </div>
                        <div className="text-[10px] text-gray-400">
                          {flight.to.date}
                        </div>
                      </div>
                    </div>

                    {/* Price & Action */}
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => toggleFlightDetails(flight.flightKey)}
                            className="text-xs text-[#B01616] hover:underline flex items-center"
                          >
                            {isExpanded ? 'Hide Details ▲' : 'Flight Details ▼'}
                          </button>
                        </div>

                        <div className="flex items-center space-x-3">
                          <div className="text-right">
                            <div className="font-bold text-[#EF4444] text-lg sm:text-xl">
                              ₹ {flight.price.toLocaleString()}
                            </div>
                            <div className="text-[10px] text-gray-400">PER ADULT</div>
                          </div>
                          <button
                            onClick={() => handleSelectFlight(flight)}
                            className="bg-[#060E49] hover:bg-blue-800 text-white px-4 sm:px-6 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors shadow-md hover:shadow-lg"
                          >
                            Select
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <span className="text-gray-500">Flight Key:</span>
                              <span className="ml-1 text-gray-700">{flight.flightKey}</span>
                            </div>
                            <div>
                              <span className="text-gray-500">Airline Code:</span>
                              <span className="ml-1 text-gray-700">{flight.airlineCode}</span>
                            </div>
                            <div>
                              <span className="text-gray-500">Departure Day:</span>
                              <span className="ml-1 text-gray-700">{flight.from.day}</span>
                            </div>
                            <div>
                              <span className="text-gray-500">Arrival Day:</span>
                              <span className="ml-1 text-gray-700">{flight.to.day}</span>
                            </div>
                            <div className="col-span-2">
                              <span className="text-gray-500">Route:</span>
                              <span className="ml-1 text-gray-700">
                                {flight.from.city} ({flight.from.airportCode}) → {flight.to.city} ({flight.to.airportCode})
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            });
          })()}
        </div>

        {/* Flight Count Summary - CALCULATE INSIDE RENDER */}
        <div className="mt-4 text-center text-xs text-gray-500">
          {(() => {
            const currentFlights = getFilteredFlights();
            return `Showing ${currentFlights.length} flight${currentFlights.length > 1 ? 's' : ''} for ${cities[activeTab]?.from} → ${cities[activeTab]?.to}`;
          })()}
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default MultiCityFlightcard;