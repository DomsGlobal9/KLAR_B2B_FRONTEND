import React, { useState, useEffect, useCallback } from "react";
import { Plane, ArrowLeft, ChevronLeft, ChevronRight, ArrowUpCircle } from 'lucide-react';
import { searchFlights } from '../../../api/flights.api';
import CommonSearchBar from './Common/CommonSearchBar';
import { parseLocation } from '../utils/utils';
import { FlightOption } from '../types/types.multiCityFlight';

interface MultiCityFlightProps {
  onBack: () => void;
  onBookNow?: () => void;
}

interface FlightSegment {
  from: string;
  to: string;
  date: string;
}

export default function MultiCityFlight({ onBack, onBookNow }: MultiCityFlightProps) {
  const [segments, setSegments] = useState<FlightSegment[]>([
    { from: '', to: '', date: '' },
    { from: '', to: '', date: '' }
  ]);
  const [currentSegment, setCurrentSegment] = useState(0);
  const [selectedFlights, setSelectedFlights] = useState<Map<number, FlightOption>>(new Map());
  const [legFlights, setLegFlights] = useState<Map<number, FlightOption[]>>(new Map());
  const [searchPayload, setSearchPayload] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showFlightDetailsModal, setShowFlightDetailsModal] = useState(false);
  const [modalFlight, setModalFlight] = useState<any>(null);
  const [activeModalTab, setActiveModalTab] = useState('flight-details');
  const FlightDetailsModal = React.lazy(() => import('./modals/FlightDetailsModal'));

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalFlights, setTotalFlights] = useState(0);

  const loadFlights = useCallback(async (payload: any) => {
    console.log('MultiCityFlight: invoke loadFlights with payload:', JSON.stringify(payload, null, 2));
    setIsLoading(true);
    setLegFlights(new Map());
    try {
      const response = await searchFlights(payload);
      console.log('MultiCityFlight: searchFlights response:', response);

      if (response.success && response.data && Array.isArray(response.data.flights)) {
        const legs = response.data.flights; // array of leg objects

        const newLegFlights = new Map<number, FlightOption[]>();

        legs.forEach((leg: any) => {
          const legIndex = leg.legNumber - 1;
          const flightOptions = leg.flights || [];

          // flightOptions.sort((a: any, b: any) => {
          //   const priceA = a.fareOptions?.[0]?.totalFare || Infinity;
          //   const priceB = b.fareOptions?.[0]?.totalFare || Infinity;
          //   return priceA - priceB;
          // });

          newLegFlights.set(legIndex, flightOptions);
        });

        setLegFlights(newLegFlights);
        setTotalFlights(response.data.totalFlights || legs.length);
        console.log('Parsed legFlights map:', Object.fromEntries(newLegFlights));
      } else {
        setLegFlights(new Map());
      }
    } catch (err) {
      console.error('Error fetching flights:', err);
      setLegFlights(new Map());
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
          },
        };
        setSearchPayload(payload);
      }
    }
  }, []);

  useEffect(() => {
    if (searchPayload) {
      loadFlights({
        ...searchPayload,
        searchQuery: { ...searchPayload.searchQuery, searchType: 'MULTICITY' },
        page: currentPage,
        limit: itemsPerPage
      });
    }
  }, [searchPayload, currentPage, itemsPerPage, loadFlights]);

  const handleSearch = async (payload: any) => {
    console.log('MultiCityFlight: handleSearch called with:', payload);
    const sq = payload.searchQuery;
    const newSegments = sq.routeInfos.map((r: any) => ({
      from: r.fromCityOrAirport.code,
      to: r.toCityOrAirport.code,
      date: r.travelDate
    }));

    setSegments(newSegments);
    setCurrentSegment(0);
    setSelectedFlights(new Map());
    setCurrentPage(1);

    sessionStorage.setItem('multiCitySearchParams', JSON.stringify({
      segments: newSegments
    }));

    setSearchPayload(payload);
  };

  const handlePageChange = (newPage: number) => {
    const totalPages = Math.ceil((totalFlights || 0) / itemsPerPage);
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setItemsPerPage(parseInt(e.target.value));
    setCurrentPage(1);
  };

  const handleSelectFlight = (flight: FlightOption) => {
    const newSelected = new Map(selectedFlights);
    newSelected.set(currentSegment, flight);
    setSelectedFlights(newSelected);
  };

  const handleNextFlight = () => {
    if (currentSegment < segments.length - 1) {
      setCurrentSegment(currentSegment + 1);
    }
  };

  const getSegmentDate = (dateStr: string): string => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${days[date.getDay()]}, ${date.getDate().toString().padStart(2, '0')} ${months[date.getMonth()]} ${date.getFullYear()} `;
  };

  const getFlightPrice = (flight: FlightOption) => {
    if (flight.fareOptions && flight.fareOptions.length > 0) {
      return flight.fareOptions[0].totalFare;
    }
    return 0;
  };

  const totalPrice = Array.from(selectedFlights.values()).reduce((sum, flight) => sum + getFlightPrice(flight), 0);
  const totalPages = Math.ceil((totalFlights || 0) / itemsPerPage);
  const currentFlights = legFlights.get(currentSegment) || [];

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

        {/* Main Content - Flight Results */}
        <div className="w-full">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              Choose Segment {currentSegment + 1} Flight
            </h2>
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg shadow-sm border border-gray-100">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-xs font-bold text-gray-600 truncate">
                {currentFlights.length} Flights Available
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {isLoading ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600 font-medium">Finding the best flights for you...</p>
              </div>
            ) : currentFlights.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Plane className="w-8 h-8 text-gray-300" />
                </div>
                <p className="text-gray-900 font-bold mb-1">No flights found</p>
                <p className="text-gray-500 text-sm">Try adjusting your search or search for a different date.</p>
              </div>
            ) : (
              <>
                {currentFlights.map((flight) => (
                  <div
                    key={flight.flightId}
                    className={`bg-white rounded-2xl p-6 shadow-sm border-2 transition-all ${selectedFlights.get(currentSegment)?.flightId === flight.flightId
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
                          <div className="font-bold text-gray-900 uppercase tracking-tight">
                            {flight.airline?.name || 'Unknown Airline'}
                          </div>
                          <div className="text-xs font-bold text-blue-600">{flight.flightNumber}</div>
                        </div>
                      </div>

                      <div className="flex-1 flex items-center justify-between max-w-md mx-auto w-full">
                        <div className="text-center">
                          <div className="text-xl font-black text-gray-900">{flight.departure?.time}</div>
                          <div className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-relaxed">
                            {flight.departure?.airportCode}
                          </div>
                        </div>

                        <div className="flex-1 px-8 text-center">
                          <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
                            {Math.floor(flight.duration / 60)}h {flight.duration % 60}m
                          </div>
                          <div className="relative flex items-center justify-center">
                            <div className="w-full h-[2px] bg-gray-100"></div>
                            <div className="absolute w-2 h-2 bg-blue-600 rounded-full scale-110"></div>
                          </div>
                          <div className="text-[10px] font-bold text-blue-600 mt-1 uppercase tracking-widest">
                            {flight.stops === 0 ? 'Non-stop' : `${flight.stops} Stop${flight.stops > 1 ? 's' : ''}`}
                          </div>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowFlightDetailsModal(true);
                              setModalFlight(flight);
                              setActiveModalTab('flight-details');

                              if (flight.searchId && searchPayload) {
                                import('../../../api/flights.api').then(({ getFlightSegmentDetails }) => {
                                  import('../utils/flightMapper').then(({ mapSegmentResponseToFlight }) => {
                                    getFlightSegmentDetails(flight.searchId!, searchPayload).then(detailedData => {
                                      if (detailedData) {
                                        const detailedFlight = mapSegmentResponseToFlight(detailedData);
                                        setModalFlight(detailedFlight);
                                      }
                                    }).catch(console.error);
                                  });
                                });
                              }
                            }}
                            className="text-xs text-blue-600 font-semibold mt-2 hover:underline"
                          >
                            Flight Details
                          </button>
                        </div>

                        <div className="text-center">
                          <div className="text-xl font-black text-gray-900">{flight.arrival?.time}</div>
                          <div className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-relaxed">
                            {flight.arrival?.airportCode}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:flex-col md:items-end gap-2 md:w-32">
                        <div className="text-right">
                          <div className="text-sm font-bold text-gray-400 leading-none">Price</div>
                          <div className="text-2xl font-black text-gray-900">
                            ₹{getFlightPrice(flight).toLocaleString()}
                          </div>
                        </div>
                        <button
                          onClick={() => handleSelectFlight(flight)}
                          className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${selectedFlights.get(currentSegment)?.flightId === flight.flightId
                            ? 'bg-green-600 text-white shadow-lg shadow-green-100'
                            : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-100 hover:-translate-y-0.5'
                            }`}
                        >
                          {selectedFlights.get(currentSegment)?.flightId === flight.flightId ? 'Selected' : 'Select'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-4 py-4 bg-white rounded-lg shadow-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Items per page:</span>
                      <select
                        value={itemsPerPage}
                        onChange={handleItemsPerPageChange}
                        className="border rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="10">10</option>
                        <option value="20">20</option>
                        <option value="50">50</option>
                      </select>
                    </div>

                    <div className="text-sm text-gray-600">
                      Page <span className="font-bold">{currentPage}</span> of <span className="font-bold">{totalPages}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handlePageChange(1)}
                        disabled={currentPage === 1}
                        className="p-2 hover:bg-gray-100 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        title="First Page"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="p-2 hover:bg-gray-100 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        title="Previous Page"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>

                      <div className="flex items-center gap-1">
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                          let pageNum;
                          if (totalPages <= 5) {
                            pageNum = i + 1;
                          } else if (currentPage <= 3) {
                            pageNum = i + 1;
                          } else if (currentPage >= totalPages - 2) {
                            pageNum = totalPages - 4 + i;
                          } else {
                            pageNum = currentPage - 2 + i;
                          }

                          return (
                            <button
                              key={pageNum}
                              onClick={() => handlePageChange(pageNum)}
                              className={`w-8 h-8 rounded-full text-sm font-medium transition-all ${currentPage === pageNum
                                ? 'bg-blue-600 text-white shadow-md'
                                : 'hover:bg-gray-100 text-gray-700'
                                }`}
                            >
                              {pageNum}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className="p-2 hover:bg-gray-100 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        title="Next Page"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handlePageChange(totalPages)}
                        disabled={currentPage === totalPages}
                        className="p-2 hover:bg-gray-100 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        title="Last Page"
                      >
                        <ArrowUpCircle className="w-4 h-4 rotate-90" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Sticky Bottom Summary Bar */}
      {selectedFlights.size > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-md text-white shadow-2xl z-50 animate-in slide-in-from-bottom duration-500">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex flex-wrap items-center gap-6 overflow-x-auto no-scrollbar py-1">
              {Array.from(selectedFlights.entries())
                .sort((a, b) => a[0] - b[0])
                .map(([idx, flight]) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center text-xs font-bold">
                      {idx + 1}
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest truncate">
                        {flight.departure.airportCode} → {flight.arrival.airportCode}
                      </div>
                      <div className="text-sm font-black whitespace-nowrap">
                        ₹{getFlightPrice(flight).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            <div className="flex items-center gap-8 pl-8 border-l border-white/10 ml-4 flex-shrink-0">
              <div className="text-right">
                <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Total Amount</div>
                <div className="text-2xl font-black text-blue-400">₹{totalPrice.toLocaleString()}</div>
                <div className="text-[10px] font-bold text-white/20 uppercase tracking-widest mt-0.5">
                  Incl. Taxes & Fees
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
      {/* Flight Details Modal */}
      {showFlightDetailsModal && modalFlight && (
        <React.Suspense fallback={null}>
          <FlightDetailsModal
            modalFlight={modalFlight}
            activeModalTab={activeModalTab}
            setActiveModalTab={setActiveModalTab}
            setShowFlightDetailsModal={async (show: boolean, flight?: any) => {
              setShowFlightDetailsModal(show);
              if (show && flight) {
                setModalFlight(flight); // Initial set
                setActiveModalTab('flight-details');
                if (flight.searchId && searchPayload) {
                  try {
                    const { getFlightSegmentDetails } = await import('../../../api/flights.api');
                    const { mapSegmentResponseToFlight } = await import('../utils/flightMapper');
                    console.log('Fetching details for segment:', flight.searchId);
                    const detailedData = await getFlightSegmentDetails(flight.searchId, searchPayload);
                    if (detailedData) {
                      const detailedFlight = mapSegmentResponseToFlight(detailedData);
                      setModalFlight(detailedFlight);
                    }
                  } catch (err) {
                    console.error('Failed to fetch flight details:', err);
                  }
                }
              }
            }}
          />
        </React.Suspense>
      )}
    </div>
  );
}