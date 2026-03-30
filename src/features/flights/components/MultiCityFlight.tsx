import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useSearchParams } from 'react-router-dom'; // Add this import
import { searchFlights } from '../../../api/flights.api';
import CommonSearchBar from './Common/CommonSearchBar';
import { parseLocation } from '../utils/utils';
import { FlightOption, FlightSegment } from '../types/types.multiCityFlight';
import FlightList from './MultiCity/FlightList';
import FareOptionsModal from './modals/FareOptionsModal';
import SelectedFlightsBottomBar from './MultiCity/SelectedFlightsBottomBar';
import DateSelector from './Common/DateSelector';

interface MultiCityFlightProps {
  onBack: () => void;
  onBookNow?: () => void;
}

export default function MultiCityFlight({ onBack, onBookNow }: MultiCityFlightProps) {
  const [urlSearchParams] = useSearchParams(); // Get URL parameters
  
  // Parse search parameters from URL
  const getInitialSearchParams = () => {
    const hasUrlParams = Array.from(urlSearchParams.keys()).length > 0;
    const segmentsParam = urlSearchParams.get('segments');
    
    if (hasUrlParams && segmentsParam) {
      console.log('📡 MultiCityFlight: Reading from URL parameters');
      const paxType = urlSearchParams.get('paxType');
      const cabinClass = urlSearchParams.get('cabinClass');
      
      // Parse pax type: A-1_C-0_I-0
      let adults = 1, children = 0, infants = 0;
      if (paxType) {
        const match = paxType.match(/A-(\d+)_C-(\d+)_I-(\d+)/);
        if (match) {
          adults = parseInt(match[1]);
          children = parseInt(match[2]);
          infants = parseInt(match[3]);
        }
      }
      
      const travelerDetails = {
        adults,
        children,
        infants,
        total: adults + children + infants
      };
      
      // Parse segments from JSON
      let parsedSegments: FlightSegment[] = [
        { from: '', to: '', date: '' },
        { from: '', to: '', date: '' },
      ];
      
      if (segmentsParam) {
        try {
          const decodedSegments = JSON.parse(decodeURIComponent(segmentsParam));
          if (Array.isArray(decodedSegments) && decodedSegments.length >= 2) {
            parsedSegments = decodedSegments.map((seg: any) => ({
              from: seg.from || '',
              to: seg.to || '',
              date: seg.date || ''
            }));
          }
        } catch (e) {
          console.error('Failed to parse segments from URL:', e);
        }
      }
      
      return {
        segments: parsedSegments,
        cabinClass: cabinClass || 'ECONOMY',
        travelerDetails,
        class: cabinClass || 'ECONOMY'
      };
    }
    
    // Fallback to sessionStorage
    console.log('📡 MultiCityFlight: Reading from sessionStorage');
    const paramsString = sessionStorage.getItem('multiCitySearchParams');
    if (paramsString) {
      const parsedParams = JSON.parse(paramsString);
      const travelerDetails = parsedParams.travelerDetails || {
        adults: 1,
        children: 0,
        infants: 0
      };
      
      return {
        segments: parsedParams.segments || [
          { from: '', to: '', date: '' },
          { from: '', to: '', date: '' },
        ],
        cabinClass: parsedParams.class || 'ECONOMY',
        travelerDetails,
        class: parsedParams.class || 'ECONOMY'
      };
    }
    
    return null;
  };
  
  const initialParams = getInitialSearchParams();
  
  const [segments, setSegments] = useState<FlightSegment[]>(
    initialParams?.segments || [
      { from: '', to: '', date: '' },
      { from: '', to: '', date: '' },
    ]
  );
  const [currentSegment, setCurrentSegment] = useState(0);
  const [selectedFlights, setSelectedFlights] = useState<Map<number, FlightOption>>(new Map());
  const [legFlights, setLegFlights] = useState<Map<number, FlightOption[]>>(new Map());
  const [searchPayload, setSearchPayload] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Modal State
  const [showFlightDetailsModal, setShowFlightDetailsModal] = useState(false);
  const [modalFlight, setModalFlight] = useState<any>(null);
  const [showFareOptionsModal, setShowFareOptionsModal] = useState(false);
  const [selectedFareClass, setSelectedFareClass] = useState('economy');
  const FlightDetailsModal = React.lazy(() => import('./modals/FlightDetailsModal'));

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalFlights, setTotalFlights] = useState(0);
  const [selectedDate, setSelectedDate] = useState('');

  useEffect(() => {
    if (segments[currentSegment]) {
      setSelectedDate(segments[currentSegment].date);
    }
  }, [currentSegment, segments]);

  const getDatesWithPrices = () => {
    if (!selectedDate) return [];
    const dates = [];
    const baseDate = new Date(selectedDate);

    for (let i = -3; i <= 3; i++) {
      const date = new Date(baseDate);
      date.setDate(date.getDate() + i);
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
      const monthName = date.toLocaleDateString('en-US', { month: 'short' });
      const day = date.getDate();
      const price = 6299 + Math.floor(Math.random() * 3000);
      const dateStr = date.toISOString().split('T')[0];

      dates.push({
        dayName,
        monthName,
        day,
        price,
        dateStr: dateStr || '',
        isSelected: dateStr === selectedDate,
      });
    }

    return dates;
  };

  const handleDateSelect = (dateStr: string) => {
    setSelectedDate(dateStr);

    // Update the specific segment date
    const currentSeg = segments[currentSegment];
    if (!currentSeg) return;

    const updatedSegments = [...segments];
    updatedSegments[currentSegment] = {
      ...currentSeg,
      date: dateStr,
      from: currentSeg.from || '',
      to: currentSeg.to || ''
    };
    setSegments(updatedSegments);

    // Update the search payload and trigger new search
    if (searchPayload) {
      const updatedRouteInfos = [...searchPayload.searchQuery.routeInfos];
      updatedRouteInfos[currentSegment] = {
        ...updatedRouteInfos[currentSegment],
        travelDate: dateStr
      };

      const updatedPayload = {
        ...searchPayload,
        searchQuery: {
          ...searchPayload.searchQuery,
          routeInfos: updatedRouteInfos
        }
      };

      setSearchPayload(updatedPayload);
    }
  };

  const handleSegmentClick = (index: number) => {
    setCurrentSegment(index);
  };

  const extractCodeFromLocation = (locationString: string): string => {
    if (!locationString) return '';
    const match = locationString.match(/\(([^)]+)\)/);
    return match && match[1] ? match[1] : locationString;
  };

  const loadStoredFares = useCallback(() => {
    const storedFares = sessionStorage.getItem('selectedMultiCityFares');
    if (storedFares && legFlights.size > 0) {
      try {
        const parsedFares = JSON.parse(storedFares);
        console.log("Loading stored fares into selected flights:", parsedFares);

        const newSelectedFlights = new Map<number, FlightOption>();

        parsedFares.forEach((storedFare: any) => {
          const segmentIndex = segments.findIndex(seg => {
            const fromCode = extractCodeFromLocation(seg.from || '');
            const toCode = extractCodeFromLocation(seg.to || '');
            return fromCode === storedFare.fromLocation?.code &&
              toCode === storedFare.toLocation?.code;
          });

          if (segmentIndex !== -1) {
            if (storedFare.flight) {
              newSelectedFlights.set(segmentIndex, storedFare.flight);
            } else {
              const segmentFlights = legFlights.get(segmentIndex) || [];
              const matchingFlight = segmentFlights.find(
                flight => flight.id === storedFare.selectedFareId
              );

              if (matchingFlight) {
                newSelectedFlights.set(segmentIndex, matchingFlight);
              }
            }
          }
        });

        setSelectedFlights(newSelectedFlights);
      } catch (error) {
        console.error('Error loading stored fares:', error);
      }
    }
  }, [legFlights, segments]);

  useEffect(() => {
    loadStoredFares();
    window.addEventListener('selectedFaresUpdated', loadStoredFares);
    return () => {
      window.removeEventListener('selectedFaresUpdated', loadStoredFares);
    };
  }, [loadStoredFares]);

  const loadFlights = useCallback(async (payload: any) => {
    setIsLoading(true);
    setLegFlights(new Map());
    try {
      console.log("The multicity search payload we get", payload);
      const response = await searchFlights(payload);

      if (response.success && response.data && Array.isArray(response.data.flights)) {
        const legs = response.data.flights;
        const newLegFlights = new Map<number, FlightOption[]>();

        legs.forEach((leg: any) => {
          const legIndex = leg.legNumber - 1;
          const flightOptions = leg.flights || [];
          newLegFlights.set(legIndex, flightOptions);
        });

        setLegFlights(newLegFlights);
        setTotalFlights(response.data.totalFlights || legs.length);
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

  // Initialize search when component mounts (only once)
  useEffect(() => {
    if (initialParams && initialParams.segments && initialParams.segments.length > 0) {
      const hasValidSegments = initialParams.segments.some(
        seg => seg.from && seg.to && seg.date
      );
      
      if (hasValidSegments) {
        const travelerDetails = initialParams.travelerDetails || {
          adults: 1,
          children: 0,
          infants: 0
        };

        const payload = {
          searchQuery: {
            cabinClass: initialParams.cabinClass?.toUpperCase() || 'ECONOMY',
            paxInfo: {
              ADULT: travelerDetails.adults.toString(),
              CHILD: travelerDetails.children.toString(),
              INFANT: travelerDetails.infants.toString()
            },
            routeInfos: initialParams.segments.map((s: any) => ({
              fromCityOrAirport: { code: parseLocation(s.from).code },
              toCityOrAirport: { code: parseLocation(s.to).code },
              travelDate: s.date,
            })),
            searchModifiers: { isDirectFlight: false, isConnectingFlight: true },
          },
        };
        
        setSearchPayload(payload);
        
        // Store in sessionStorage for persistence
        sessionStorage.setItem(
          'multiCitySearchParams',
          JSON.stringify({
            segments: initialParams.segments,
            travelers: `${travelerDetails.total} Traveler${travelerDetails.total > 1 ? 's' : ''}, ${initialParams.cabinClass}`,
            class: initialParams.cabinClass,
            travelerDetails: travelerDetails
          }),
        );
      }
    }
  }, []); // Empty dependency array ensures this runs only once

  useEffect(() => {
    if (searchPayload) {
      loadFlights({
        ...searchPayload,
        searchQuery: { ...searchPayload.searchQuery, searchType: 'MULTICITY' },
        page: currentPage,
        limit: itemsPerPage,
      });
    }
  }, [searchPayload, currentPage, itemsPerPage, loadFlights]);

  const handleSearch = async (payload: any) => {
    const sq = payload.searchQuery;
    const newSegments = sq.routeInfos.map((r: any) => ({
      from: r.fromCityOrAirport.code,
      to: r.toCityOrAirport.code,
      date: r.travelDate,
    }));

    setSegments(newSegments);
    setCurrentSegment(0);
    setSelectedFlights(new Map());
    setCurrentPage(1);

    const adults = parseInt(sq.paxInfo.ADULT) || 1;
    const children = parseInt(sq.paxInfo.CHILD) || 0;
    const infants = parseInt(sq.paxInfo.INFANT) || 0;

    const travelerDetails = {
      adults,
      children,
      infants,
      total: adults + children + infants
    };

    sessionStorage.setItem(
      'multiCitySearchParams',
      JSON.stringify({
        segments: newSegments,
        travelers: `${travelerDetails.total} Traveler${travelerDetails.total > 1 ? 's' : ''}, ${sq.cabinClass}`,
        class: sq.cabinClass,
        travelerDetails: travelerDetails
      }),
    );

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

  const handleSelectFlight = async (flight: FlightOption) => {
    setModalFlight(flight);
    setShowFareOptionsModal(true);

    if (flight.searchId && searchPayload) {
      try {
        const { getFlightSegmentDetails } = await import('../../../api/flights.api');
        const { mapSegmentResponseToFlight } = await import('../utils/flightMapper');

        const detailedData = await getFlightSegmentDetails(flight.searchId, searchPayload);

        if (detailedData) {
          const detailedFlight = mapSegmentResponseToFlight(detailedData);
          setModalFlight((prev: any) => (prev ? { ...prev, ...detailedFlight } : detailedFlight));
        }
      } catch (err) {
        console.error('MultiCityFlight: Failed to fetch fare details', err);
      }
    }
  };

  const onFareSelected = (updatedFlight: FlightOption) => {
    const newSelected = new Map(selectedFlights);
    newSelected.set(currentSegment, updatedFlight);
    setSelectedFlights(newSelected);
    
    const segment = segments[currentSegment];
    if (segment) {
      const fromCode = extractCodeFromLocation(segment.from);
      const toCode = extractCodeFromLocation(segment.to);

      const newSelection = {
        fromLocation: { code: fromCode, city: segment.from.split(' (')[0] },
        toLocation: { code: toCode, city: segment.to.split(' (')[0] },
        selectedFareId: updatedFlight.id,
        fareType: updatedFlight.fareOptions?.[0]?.fareIdentifier || 'STANDARD',
        totalFare: getFlightPrice(updatedFlight),
        currency: 'INR',
        flight: updatedFlight
      };

      const existingSelections = sessionStorage.getItem('selectedMultiCityFares');
      let selections = [];

      if (existingSelections) {
        selections = JSON.parse(existingSelections);
        selections = selections.filter((s: any) =>
          !(s.fromLocation?.code === fromCode && s.toLocation?.code === toCode)
        );
      }

      selections.push(newSelection);
      sessionStorage.setItem('selectedMultiCityFares', JSON.stringify(selections));
      window.dispatchEvent(new Event('selectedFaresUpdated'));
    }
  };

  const handleViewDetails = async (flight: FlightOption) => {
    setModalFlight(flight);
    setShowFlightDetailsModal(true);

    if (flight.searchId && searchPayload) {
      try {
        const { getFlightSegmentDetails } = await import('../../../api/flights.api');
        const { mapSegmentResponseToFlight } = await import('../utils/flightMapper');

        const detailedData = await getFlightSegmentDetails(flight.searchId, searchPayload);

        if (detailedData) {
          const detailedFlight = mapSegmentResponseToFlight(detailedData);
          setModalFlight(detailedFlight);
        }
      } catch (err) {
        console.error('MultiCityFlight: Failed to fetch details', err);
      }
    }
  };

  const handleNextFlight = () => {
    if (currentSegment < segments.length - 1) {
      setCurrentSegment(currentSegment + 1);
    }
  };

  const getFlightPrice = (flight: FlightOption): number => {
    if (flight.fareOptions && flight.fareOptions.length > 0) {
      return flight.fareOptions[0]?.totalFare || 0;
    }
    return 0;
  };

  const totalPrice = Array.from(selectedFlights.values()).reduce(
    (sum, flight) => sum + getFlightPrice(flight),
    0,
  );

  const handleBookNow = () => {
    if (selectedFlights.size !== segments.length) {
      alert('Please select a flight for all segments before booking.');
      return;
    }

    const firstSegment = segments[0];
    const lastSegment = segments[segments.length - 1] || segments[0];

    const firstFlight = Array.from(selectedFlights.values())[0];
    const lastFlight = Array.from(selectedFlights.values())[selectedFlights.size - 1];

    const flightLegs = Array.from(selectedFlights.entries()).map(([index, flight]) => ({
      legIndex: index,
      airline: flight.airline.name,
      flightNumber: flight.flightNumber,
      departure: flight.departure,
      arrival: flight.arrival,
      duration: flight.duration,
      price: getFlightPrice(flight),
    }));

    sessionStorage.setItem(
      'selectedFlight',
      JSON.stringify({
        tripType: 'multicity',
        airline: firstFlight?.airline.name,
        flightNumber: firstFlight?.flightNumber,
        from: firstSegment?.from,
        to: lastSegment?.to,
        departureDate: firstSegment?.date,
        departureTime: firstFlight?.departure.time,
        arrivalDate: lastSegment?.date,
        arrivalTime: lastFlight?.arrival.time,
        duration: firstFlight?.duration,
        stops: `Multi-City (${segments.length} segments)`,
        basefare: totalPrice,
        taxes: 0,
        insurance: 0,
        flightLegs: flightLegs,
      }),
    );

    onBookNow?.();
  };

  const currentFlights = legFlights.get(currentSegment) || [];

  if (!initialParams) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading search parameters...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header & Common Search Bar */}
      <div className="bg-white pb-20 pt-35">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 text-white mb-8">
            <button
              onClick={onBack}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-2xl font-bold text-black">Search Results</h1>
          </div>
          <CommonSearchBar
            onSearch={handleSearch}
            isLoading={isLoading}
            initialParams={{
              tripType: 'multicity',
              segments: segments.map((s) => ({
                from: s.from,
                to: s.to,
                date: s.date,
              })),
              cabinClass: initialParams.cabinClass || 'ECONOMY',
            }}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 mb-10 w-full">
        {/* Sticky Bottom Summary Bar */}
        <SelectedFlightsBottomBar
          segments={segments}
          selectedFlights={selectedFlights}
          onBookNow={handleBookNow}
          getFlightPrice={getFlightPrice}
          currentSegment={currentSegment}
          onSegmentClick={handleSegmentClick}
        />

        <DateSelector
          dates={getDatesWithPrices()}
          selectedDate={selectedDate}
          onSelectDate={handleDateSelect}
        />

        {/* Main Content - Flight Results */}
        <FlightList
          currentSegment={currentSegment}
          flights={currentFlights}
          isLoading={isLoading}
          selectedFlightId={selectedFlights.get(currentSegment)?.flightId || ''}
          onSelectFlight={handleSelectFlight}
          onViewDetails={handleViewDetails}
          getFlightPrice={getFlightPrice}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          totalFlights={totalFlights}
          onPageChange={handlePageChange}
          onItemsPerPageChange={handleItemsPerPageChange}
        />
      </div>

      {/* Fare Options Modal */}
      {showFareOptionsModal && modalFlight && (
        <FareOptionsModal
          modalFlight={modalFlight as any}
          title={`Select Fare for Segment ${currentSegment + 1}`}
          selectedFareClass={selectedFareClass}
          setSelectedFareClass={setSelectedFareClass}
          onFareSelected={(updatedFlight) => onFareSelected(updatedFlight as any)}
          setShowFareOptionsModal={setShowFareOptionsModal}
          onBookNow={() => {
            handleNextFlight();
          }}
        />
      )}

      {/* Flight Details Modal */}
      {showFlightDetailsModal && modalFlight && (
        <React.Suspense fallback={null}>
          <FlightDetailsModal
            isOpen={showFlightDetailsModal}
            onClose={() => setShowFlightDetailsModal(false)}
            flightDetails={modalFlight}
            flightType={currentSegment === 0 ? 'departure' : 'return'}
          />
        </React.Suspense>
      )}
    </div>
  );
}