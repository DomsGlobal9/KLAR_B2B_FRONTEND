import React, { useState, useEffect, useCallback } from "react";
import { Plane, ArrowLeft, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { searchFlights } from '../../../api/flights.api';
import CommonSearchBar from './Common/CommonSearchBar';
import { parseLocation } from '../utils/utils';

interface MultiCityFlightProps {
  onBack: () => void;
  onBookNow?: () => void;
}

interface FlightSegment {
  from: string;
  to: string;
  date: string;
}

interface Flight {
  id: string;
  airline: string;
  flightNumber: string;
  departureAirport: string;
  departureTime: string;
  arrivalAirport: string;
  arrivalTime: string;
  duration: string;
  stops: string;
  price: number;
  segment: number;
}

export default function MultiCityFlight({ onBack, onBookNow }: MultiCityFlightProps) {
  const [segments, setSegments] = useState<FlightSegment[]>([]);
  const [currentSegment, setCurrentSegment] = useState(0);
  const [selectedFlights, setSelectedFlights] = useState<Map<number, Flight>>(new Map());
  const [flights, setFlights] = useState<Flight[]>([]);
  const [sortBy, setSortBy] = useState('cheapest');
  const [earliestSort, setEarliestSort] = useState('departure');

  const [filters, setFilters] = useState({
    refundable: false,
    nonRefundable: false,
    holdAvailable: false,
    nonStop: false,
    oneStop: false,
    twoPlus: false,
    priceMin: 1433,
    priceMax: 10000,
    arrivalBefore6: false,
    arrival6to12: false,
    arrivalAfter6: true,
    arrival12to6: false,
    airIndia: false,
    indigo: false,
    indigoAlt: false,
  });
  const [isLoading, setIsLoading] = useState(false);

  const [showStopsFilter, setShowStopsFilter] = useState(true);
  const [showStopsCountFilter, setShowStopsCountFilter] = useState(true);
  const [showPriceFilter, setShowPriceFilter] = useState(true);
  const [showArrivalTimeFilter, setShowArrivalTimeFilter] = useState(true);
  const [showAirlinesFilter, setShowAirlinesFilter] = useState(true);

  const loadFlights = useCallback(async (payload: any) => {
    setIsLoading(true);
    try {
      const response = await searchFlights(payload);
      if (response.success && response.data && Array.isArray(response.data.flights)) {
        setFlights(response.data.flights);
      } else {
        setFlights([]);
      }
    } catch (err) {
      console.error('Error fetching flights:', err);
      setFlights([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const paramsString = sessionStorage.getItem('multiCitySearchParams');
    if (paramsString) {
      const parsedParams = JSON.parse(paramsString);
      setSegments(parsedParams.segments || []);

      if (parsedParams.segments && parsedParams.segments.length > 0) {
        const payload = {
          searchQuery: {
            cabinClass: 'ECONOMY',
            paxInfo: { ADULT: "1", CHILD: "0", INFANT: "0" },
            routeInfos: parsedParams.segments.map((s: any) => ({
              fromCityOrAirport: { code: parseLocation(s.from).code },
              toCityOrAirport: { code: parseLocation(s.to).code },
              travelDate: s.date
            })),
            searchModifiers: { isDirectFlight: false, isConnectingFlight: true }
          }
        };
        loadFlights(payload);
      }
    }
  }, [loadFlights]);

  const handleSearch = async (payload: any) => {
    const sq = payload.searchQuery;
    setSegments(sq.routeInfos.map((r: any) => ({
      from: r.fromCityOrAirport.code,
      to: r.toCityOrAirport.code,
      date: r.travelDate
    })));
    setCurrentSegment(0);
    setSelectedFlights(new Map());
    loadFlights(payload);
  };

  const handleSelectFlight = (flight: Flight) => {
    const newSelected = new Map(selectedFlights);
    newSelected.set(currentSegment, flight);
    setSelectedFlights(newSelected);
  };

  const handleNextFlight = () => {
    if (currentSegment < segments.length - 1) {
      setCurrentSegment(currentSegment + 1);
    }
  };

  const handleResetFilters = () => {
    setFilters({
      refundable: false,
      nonRefundable: false,
      holdAvailable: false,
      nonStop: false,
      oneStop: false,
      twoPlus: false,
      priceMin: 1433,
      priceMax: 10000,
      arrivalBefore6: false,
      arrival6to12: false,
      arrivalAfter6: true,
      arrival12to6: false,
      airIndia: false,
      indigo: false,
      indigoAlt: false,
    });
    setSortBy('cheapest');
    setEarliestSort('departure');
  };

  const getSegmentDate = (dateStr: string): string => {
    const date = new Date(dateStr);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${days[date.getDay()]}, ${date.getDate().toString().padStart(2, '0')} ${months[date.getMonth()]} ${date.getFullYear()} `;
  };

  const totalPrice = Array.from(selectedFlights.values()).reduce((sum, flight) => sum + flight.price, 0);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header & Common Search Bar */}
      <div className="bg-blue-600 pb-20 pt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 text-white mb-8">
            <button
              onClick={onBack}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-2xl font-bold">Search Results</h1>
          </div>
          <CommonSearchBar
            onSearch={handleSearch}
            isLoading={isLoading}
            initialParams={{
              tripType: 'multicity',
              segments: segments.map(s => ({
                from: s.from,
                to: s.to,
                date: s.date
              })),
              cabinClass: 'ECONOMY'
            }}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 mb-10 w-full">
        {/* Segment Tabs */}
        <div className="bg-white rounded-xl shadow-lg mb-6 p-4">
          <div className="flex flex-wrap gap-4">
            {segments.map((segment, index) => (
              <button
                key={index}
                onClick={() => setCurrentSegment(index)}
                className={`flex-1 min-w-[200px] px-4 py-3 rounded-lg border-2 transition-all ${currentSegment === index
                    ? 'border-blue-600 bg-blue-50'
                    : selectedFlights.has(index)
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-100 hover:border-gray-200 bg-gray-50'
                  }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-blue-600 uppercase">Segment {index + 1}</span>
                  {selectedFlights.has(index) && (
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  )}
                </div>
                <div className="text-sm font-bold text-gray-900 truncate">
                  {segment.from} → {segment.to}
                </div>
                <div className="text-xs text-gray-500 mt-1">{getSegmentDate(segment.date)}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Sidebar - Filters */}
          <div className="w-full lg:w-72 flex-shrink-0">
            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-gray-900">Filters</h3>
                <button
                  onClick={handleResetFilters}
                  className="text-xs font-bold text-blue-600 hover:text-blue-700"
                >
                  RESET ALL
                </button>
              </div>

              {/* Price Filter */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-bold text-gray-900">Price Range</h4>
                  <span className="text-xs text-gray-500">₹{filters.priceMax.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="1433"
                  max="10000"
                  value={filters.priceMax}
                  onChange={(e) => setFilters({ ...filters, priceMax: parseInt(e.target.value) })}
                  className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>

              {/* Stops Filter */}
              <div className="mb-8">
                <h4 className="text-sm font-bold text-gray-900 mb-4">Stops</h4>
                <div className="space-y-3">
                  {[
                    { id: 'nonStop', label: 'Non-stop' },
                    { id: 'oneStop', label: '1 Stop' },
                    { id: 'twoPlus', label: '2+ Stops' }
                  ].map(stop => (
                    <label key={stop.id} className="flex items-center group cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters[stop.id as keyof typeof filters] as boolean}
                        onChange={(e) => setFilters({ ...filters, [stop.id]: e.target.checked })}
                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 mr-3"
                      />
                      <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">{stop.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Airlines */}
              <div className="mb-8">
                <h4 className="text-sm font-bold text-gray-900 mb-4">Airlines</h4>
                <div className="space-y-3">
                  {[
                    { id: 'airIndia', label: 'Air India' },
                    { id: 'indigo', label: 'IndiGo' }
                  ].map(airline => (
                    <label key={airline.id} className="flex items-center group cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters[airline.id as keyof typeof filters] as boolean}
                        onChange={(e) => setFilters({ ...filters, [airline.id]: e.target.checked })}
                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 mr-3"
                      />
                      <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">{airline.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Main Content - Flight Results */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">
                Choose Segment {currentSegment + 1} Flight
              </h2>
              <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg shadow-sm border border-gray-100">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                <span className="text-xs font-bold text-gray-600 truncate">{flights.length} Flights Available</span>
              </div>
            </div>

            <div className="space-y-4">
              {isLoading ? (
                <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
                  <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600 font-medium">Finding the best flights for you...</p>
                </div>
              ) : flights.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
                  <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Plane className="w-8 h-8 text-gray-300" />
                  </div>
                  <p className="text-gray-900 font-bold mb-1">No flights found</p>
                  <p className="text-gray-500 text-sm">Try adjusting your filters or search for a different date.</p>
                </div>
              ) : (
                flights.map((flight) => (
                  <div
                    key={flight.id}
                    className={`bg-white rounded-2xl p-6 shadow-sm border-2 transition-all ${selectedFlights.get(currentSegment)?.id === flight.id
                        ? 'border-blue-600 ring-4 ring-blue-50'
                        : 'border-transparent hover:border-gray-200 hover:shadow-md'
                      }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center border border-gray-100">
                          <Plane className="w-6 h-6 text-gray-400" />
                        </div>
                        <div>
                          <div className="font-bold text-gray-900 uppercase tracking-tight">{flight.airline}</div>
                          <div className="text-xs font-bold text-blue-600">{flight.flightNumber}</div>
                        </div>
                      </div>

                      <div className="flex-1 flex items-center justify-between max-w-md mx-auto w-full">
                        <div className="text-center">
                          <div className="text-xl font-black text-gray-900">{flight.departureTime}</div>
                          <div className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-relaxed">{flight.departureAirport}</div>
                        </div>

                        <div className="flex-1 px-8 text-center">
                          <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{flight.duration}</div>
                          <div className="relative flex items-center justify-center">
                            <div className="w-full h-[2px] bg-gray-100"></div>
                            <div className="absolute w-2 h-2 bg-blue-600 rounded-full scale-110"></div>
                          </div>
                          <div className="text-[10px] font-bold text-blue-600 mt-1 uppercase tracking-widest">{flight.stops}</div>
                        </div>

                        <div className="text-center">
                          <div className="text-xl font-black text-gray-900">{flight.arrivalTime}</div>
                          <div className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-relaxed">{flight.arrivalAirport}</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:flex-col md:items-end gap-2 md:w-32">
                        <div className="text-right">
                          <div className="text-sm font-bold text-gray-400 leading-none">Price</div>
                          <div className="text-2xl font-black text-gray-900">₹{flight.price.toLocaleString()}</div>
                        </div>
                        <button
                          onClick={() => handleSelectFlight(flight)}
                          className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${selectedFlights.get(currentSegment)?.id === flight.id
                              ? 'bg-green-600 text-white shadow-lg shadow-green-100'
                              : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-100 hover:-translate-y-0.5'
                            }`}
                        >
                          {selectedFlights.get(currentSegment)?.id === flight.id ? 'Selected' : 'Select'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Summary Bar */}
      {selectedFlights.size > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-md text-white shadow-2xl z-50 animate-in slide-in-from-bottom duration-500">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex flex-wrap items-center gap-6 overflow-x-auto no-scrollbar py-1">
              {Array.from(selectedFlights.entries()).sort((a, b) => a[0] - b[0]).map(([idx, flight]) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center text-xs font-bold">
                    {idx + 1}
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest truncate">{flight.departureAirport} → {flight.arrivalAirport}</div>
                    <div className="text-sm font-black whitespace-nowrap">₹{flight.price.toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-8 pl-8 border-l border-white/10 ml-4 flex-shrink-0">
              <div className="text-right">
                <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Total Amount</div>
                <div className="text-2xl font-black text-blue-400">₹{(totalPrice + (selectedFlights.size * 1503)).toLocaleString()}</div>
                <div className="text-[10px] font-bold text-white/20 uppercase tracking-widest mt-0.5">Incl. Taxes & Fees</div>
              </div>

              {currentSegment < segments.length - 1 ? (
                <button
                  onClick={handleNextFlight}
                  disabled={!selectedFlights.has(currentSegment)}
                  className="bg-blue-600 hover:bg-blue-500 disabled:bg-gray-800 disabled:text-white/20 disabled:cursor-not-allowed text-white px-8 py-4 rounded-xl font-bold tracking-widest transition-all shadow-xl shadow-blue-900/40 hover:-translate-y-0.5"
                >
                  NEXT FLIGHT
                </button>
              ) : (
                <button
                  onClick={() => {
                    const firstSegment = segments[0];
                    const lastSegment = segments[segments.length - 1];
                    const totalCost = totalPrice;

                    sessionStorage.setItem('selectedFlight', JSON.stringify({
                      tripType: 'multicity',
                      airline: Array.from(selectedFlights.values())[0]?.airline,
                      flightNumber: Array.from(selectedFlights.values())[0]?.flightNumber,
                      from: firstSegment.from.match(/\(([A-Z]{3})\)/)?.[1] || firstSegment.from,
                      to: lastSegment.to.match(/\(([A-Z]{3})\)/)?.[1] || lastSegment.to,
                      departureDate: firstSegment.date,
                      departureTime: Array.from(selectedFlights.values())[0]?.departureTime,
                      arrivalDate: lastSegment.date,
                      arrivalTime: Array.from(selectedFlights.values())[selectedFlights.size - 1]?.arrivalTime,
                      duration: Array.from(selectedFlights.values())[0]?.duration,
                      stops: `Multi-City (${segments.length} segments)`,
                      basefare: totalCost,
                      taxes: 1503 * selectedFlights.size,
                      insurance: 0,
                    }));
                    onBookNow?.();
                  }}
                  className="bg-green-600 hover:bg-green-500 text-white px-8 py-4 rounded-xl font-bold tracking-widest transition-all shadow-xl shadow-green-900/40 hover:-translate-y-0.5"
                >
                  PROCEED TO BOOK
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
