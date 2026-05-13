import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import CommonSearchBar from './Common/CommonSearchBar';
import { parseLocation } from '../utils/utils';
import { FlightOption, FlightSegment } from '../types/types.multiCityFlight';
// import SegmentTabs from './MultiCity/SegmentTabs';
import FlightList from './MultiCity/FlightList';
import FareOptionsModal from './modals/FareOptionsModal';
import SelectedFlightsBottomBar from './MultiCity/SelectedFlightsBottomBar';
import DateSelector from './Common/DateSelector';
import FlightFilterSidebar from '../components/Common/filterSidebar';
import { searchMultiCityFlights } from '@/api/flightService.api';

interface MultiCityFlightProps {
  onBack: () => void;
  onBookNow?: () => void;
}

export default function MultiCityFlight({ onBack, onBookNow }: MultiCityFlightProps) {
  const navigate = useNavigate();
  const isEditingSearch = useRef(false);
  // Initialize segments from sessionStorage if available
  const getInitialSegments = () => {
    const paramsString = sessionStorage.getItem('flightSearchParams');
    if (paramsString) {
      const parsedParams = JSON.parse(paramsString);
      if (parsedParams.tripType === 'multicity') {
        let segmentsData = parsedParams.segments || parsedParams.multiCitySegments || [];
        if (segmentsData.length > 0 && segmentsData[0].id !== undefined) {
          segmentsData = segmentsData.map((seg: any) => ({
            from: seg.from,
            to: seg.to,
            date: seg.date
          }));
        }
        if (segmentsData.length > 0) {
          return segmentsData;
        }
      }
    }
    return [
      { from: '', to: '', date: '' },
      { from: '', to: '', date: '' },
    ];
  };

  const [segments, setSegments] = useState<FlightSegment[]>(getInitialSegments());
  const [currentSegment, setCurrentSegment] = useState(0);
  const [selectedFlights, setSelectedFlights] = useState<Map<number, FlightOption>>(new Map());
  const [legFlights, setLegFlights] = useState<Map<number, FlightOption[]>>(new Map());
  const [searchPayload, setSearchPayload] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Modal State
  const [showFlightDetailsModal, setShowFlightDetailsModal] = useState(false);
  const [modalFlight, setModalFlight] = useState<any>(null);
  const [showFareOptionsModal, setShowFareOptionsModal] = useState(false);
  const [selectedFareClass, setSelectedFareClass] = useState('');
  const FlightDetailsModal = React.lazy(() => import('./modals/FlightDetailsModal'));
  const [filteredFlightsPerSegment, setFilteredFlightsPerSegment] = useState<Map<number, FlightOption[]>>(new Map());
  const getInitialCabinClass = () => {
    const paramsString = sessionStorage.getItem('flightSearchParams');
    if (paramsString) {
      const parsedParams = JSON.parse(paramsString);
      return parsedParams.class || parsedParams.cabinClass || 'ECONOMY';
    }
    return 'ECONOMY';
  };

  const getInitialPaxInfo = () => {
    const paramsString = sessionStorage.getItem('flightSearchParams');
    if (paramsString) {
      const parsedParams = JSON.parse(paramsString);
      const travelerDetails = parsedParams.travelerDetails || parsedParams.paxInfo;
      return {
        ADULT: travelerDetails?.adults || travelerDetails?.ADULT || 1,
        CHILD: travelerDetails?.children || travelerDetails?.CHILD || 0,
        INFANT: travelerDetails?.infants || travelerDetails?.INFANT || 0,
      };
    }
    return { ADULT: 1, CHILD: 0, INFANT: 0 };
  };

  const [initialCabinClass, setInitialCabinClass] = useState(getInitialCabinClass());
  const [initialPaxInfo, setInitialPaxInfo] = useState(getInitialPaxInfo());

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

  useEffect(() => {
    if (filteredFlightsPerSegment.size > 0) {
      const flightsForCurrentSegment = filteredFlightsPerSegment.get(currentSegment);
      if (flightsForCurrentSegment) {
        const newLegFlights = new Map(legFlights);
        newLegFlights.set(currentSegment, flightsForCurrentSegment);
        setLegFlights(newLegFlights);
        setTotalFlights(flightsForCurrentSegment.length);
      }
    }
  }, [currentSegment, filteredFlightsPerSegment]);

  // Add this useEffect to handle segment updates from CommonSearchBar
  useEffect(() => {
    // If segments change and we're not in editing mode, update the search payload
    if (searchPayload && !isEditingSearch.current) {
      const extractCodeFromLocation = (locationString: string): string => {
        if (!locationString) return '';
        const match = locationString.match(/\(([^)]+)\)/);
        return match && match[1] ? match[1] : locationString;
      };

      const updatedRouteInfos = searchPayload.searchQuery.routeInfos.map((route: any, index: number) => {
        if (segments[index]) {
          return {
            ...route,
            fromCityOrAirport: { code: extractCodeFromLocation(segments[index].from) },
            toCityOrAirport: { code: extractCodeFromLocation(segments[index].to) },
            travelDate: segments[index].date
          };
        }
        return route;
      });

      const updatedPayload = {
        ...searchPayload,
        searchQuery: {
          ...searchPayload.searchQuery,
          routeInfos: updatedRouteInfos
        }
      };

      setSearchPayload(updatedPayload);
    }
  }, [segments]);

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

  const parseDuration = (durationString: string): number => {
    if (!durationString) return 0;

    let totalMinutes = 0;
    const hoursMatch = durationString.match(/(\d+)h/);
    const minutesMatch = durationString.match(/(\d+)m/);

    if (hoursMatch) {
      totalMinutes += parseInt(hoursMatch[1]) * 60;
    }
    if (minutesMatch) {
      totalMinutes += parseInt(minutesMatch[1]);
    }

    return totalMinutes;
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
            // Use stored flight object if available, even if legFlights for this segment aren't loaded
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
    console.log("=== DEBUG: legFlights Map Status ===");
    console.log("Map size:", legFlights.size);
    console.log("Current segment:", currentSegment);
    console.log("Flights for current segment:", legFlights.get(currentSegment));
    console.log("Number of flights:", legFlights.get(currentSegment)?.length);
    console.log("All segments available:", Array.from(legFlights.keys()));
  }, [legFlights, currentSegment]);

  useEffect(() => {
    // This will trigger a re-render of CommonSearchBar when segments are loaded
    console.log('Segments updated in MultiCityFlight:', segments);
  }, [segments]);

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
      const response = await searchMultiCityFlights(payload.searchQuery);
      sessionStorage.setItem("multiCitySessionId", response.data.sessionId);
      console.log("Full API Response:", JSON.stringify(response, null, 2));

      if (response.success && response.data && Array.isArray(response.data.flights)) {
        const newLegFlights = new Map<number, FlightOption[]>();

        response.data.flights.forEach((leg: any) => {
          const legIndex = leg.legIndex;
          const flightOptions = leg.flights || [];

          // Map each flight to the expected FlightOption format
          const mappedFlights = flightOptions.map((flight: any, idx: number) => ({
            flightId: `${flight.flightKey}-${idx}`,
            segmentId: flight.flightKey,
            airline: {
              name: flight.airline,
              code: flight.airlineCode
            },
            flightNumber: flight.flightNumber,
            departure: {
              airportCode: flight.from.airportCode,
              city: flight.from.city,
              time: flight.from.time,
              date: flight.from.date
            },
            arrival: {
              airportCode: flight.to.airportCode,
              city: flight.to.city,
              time: flight.to.time,
              date: flight.to.date
            },
            duration: parseDuration(flight.duration),
            stops: flight.stops,
            price: flight.price,
            fareOptions: [{
              fareIdentifier: flight.cabinClass,
              totalFare: flight.price
            }],
            cabinClass: flight.cabinClass,
            legIndex: legIndex
          }));

          console.log(`Leg ${legIndex} has ${mappedFlights.length} mapped flights`);
          newLegFlights.set(legIndex, mappedFlights);
        });

        setLegFlights(newLegFlights);
        const currentSegmentFlights = newLegFlights.get(currentSegment) || [];
        setTotalFlights(currentSegmentFlights.length);
        console.log("Successfully loaded flights for all legs:", newLegFlights.size);
        console.log("Flights for current segment:", currentSegmentFlights);
      } else {
        console.error('No flights array found in response. Response structure:', {
          success: response.success,
          hasData: !!response.data,
          dataKeys: response.data ? Object.keys(response.data) : [],
          hasFlights: response.data?.flights ? true : false
        });
        setLegFlights(new Map());
        setTotalFlights(0);
      }
    } catch (err) {
      console.error('Error fetching flights:', err);
      setLegFlights(new Map());
      setTotalFlights(0);
    } finally {
      setIsLoading(false);
    }
  }, [currentSegment]);

  useEffect(() => {
    // Skip if we're in the middle of an edit search
    if (isEditingSearch.current) {
      console.log('Skipping sessionStorage load during edit search');
      return;
    }

    const paramsString = sessionStorage.getItem('flightSearchParams');

    if (!paramsString) {
      console.warn('No flightSearchParams found in sessionStorage');
      return;
    }

    try {
      const parsedParams = JSON.parse(paramsString);
      let segmentsData = [];

      // Load cabin class
      const cabinClass = parsedParams.class || parsedParams.cabinClass;
      setInitialCabinClass(cabinClass?.toUpperCase() || 'ECONOMY');

      // Load pax info
      const travelerDetails = parsedParams.travelerDetails || parsedParams.paxInfo;
      setInitialPaxInfo({
        ADULT: travelerDetails?.adults || travelerDetails?.ADULT || 1,
        CHILD: travelerDetails?.children || travelerDetails?.CHILD || 0,
        INFANT: travelerDetails?.infants || travelerDetails?.INFANT || 0,
      });

      // Handle different trip types
      if (parsedParams.tripType === 'multicity') {
        segmentsData = parsedParams.segments || parsedParams.multiCitySegments || [];

        if (segmentsData.length > 0 && segmentsData[0].id !== undefined) {
          segmentsData = segmentsData.map((seg: any) => ({
            from: seg.from,
            to: seg.to,
            date: seg.date
          }));
        }
      } else if (parsedParams.tripType === 'return') {
        segmentsData = [
          {
            from: parsedParams.from,
            to: parsedParams.to,
            date: parsedParams.departureDate
          },
          {
            from: parsedParams.to,
            to: parsedParams.from,
            date: parsedParams.returnDate
          }
        ];
      } else {
        segmentsData = [
          {
            from: parsedParams.from,
            to: parsedParams.to,
            date: parsedParams.departureDate
          }
        ];
      }

      if (segmentsData.length === 0) {
        console.error('No segments found in stored params');
        return;
      }

      // Only update if segments have actually changed
      const currentSegmentsStr = JSON.stringify(segments);
      const newSegmentsStr = JSON.stringify(segmentsData);

      if (currentSegmentsStr !== newSegmentsStr) {
        console.log('Updating segments from sessionStorage:', segmentsData);
        setSegments(segmentsData);
      }

      // Build routeInfos for API
      const routeInfos = segmentsData.map((s: any) => ({
        fromCityOrAirport: { code: parseLocation(s.from).code },
        toCityOrAirport: { code: parseLocation(s.to).code },
        travelDate: s.date,
      }));

      const payload = {
        searchQuery: {
          cabinClass: parsedParams.class?.toUpperCase() || 'ECONOMY',
          paxInfo: {
            ADULT: travelerDetails?.adults || 1,
            CHILD: travelerDetails?.children || 0,
            INFANT: travelerDetails?.infants || 0
          },
          routeInfos: routeInfos,
          searchModifiers: { isDirectFlight: true, isConnectingFlight: true },
        },
      };

      console.log('MultiCityFlight - Setting search payload:', payload);
      setSearchPayload(payload);

    } catch (error) {
      console.error('Error parsing flightSearchParams:', error);
    }
  }, []);

  useEffect(() => {
    if (searchPayload) {
      // Validate that all segments have required data
      const isValid = searchPayload.searchQuery.routeInfos.every(
        (route: any) => route.fromCityOrAirport?.code &&
          route.toCityOrAirport?.code &&
          route.travelDate
      );

      if (!isValid) {
        console.error('Invalid search payload:', searchPayload);
        return;
      }

      // Reset pagination when new search is performed
      setCurrentPage(1);

      // Clear existing flights before new search
      setLegFlights(new Map());
      setFilteredFlightsPerSegment(new Map());

      loadFlights({
        ...searchPayload,
        searchQuery: {
          ...searchPayload.searchQuery,
          searchType: 'MULTICITY'
        },
        page: currentPage,
        limit: itemsPerPage,
      });
    }
  }, [searchPayload, loadFlights]);

  const handleSearch = async (payload: any) => {
    // Set flag to indicate we're doing an edit search
    isEditingSearch.current = true;

    const sq = payload.searchQuery;

    if (!sq.routeInfos || sq.routeInfos.length === 0) {
      console.error('No route information in search payload');
      return;
    }

    const newSegments = sq.routeInfos.map((r: any) => ({
      from: r.fromCityOrAirport.code,
      to: r.toCityOrAirport.code,
      date: r.travelDate,
    }));

    const hasEmptySegments = newSegments.some(
      (seg: { from: any; to: any; date: any; }) => !seg.from || !seg.to || !seg.date
    );

    if (hasEmptySegments) {
      console.error('Some segments have missing data');
      return;
    }

    // Directly update segments without waiting for sessionStorage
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

    // Update initial states
    setInitialCabinClass(sq.cabinClass?.toUpperCase() || 'ECONOMY');
    setInitialPaxInfo({
      ADULT: adults,
      CHILD: children,
      INFANT: infants,
    });

    // Update sessionStorage with new values
    const updatedSearchParams = {
      tripType: 'multicity',
      segments: newSegments,
      travelers: `${travelerDetails.total} Traveler${travelerDetails.total > 1 ? 's' : ''}, ${sq.cabinClass}`,
      class: sq.cabinClass,
      travelerDetails: travelerDetails,
      paxInfo: { ADULT: adults, CHILD: children, INFANT: infants }
    };

    sessionStorage.setItem('flightSearchParams', JSON.stringify(updatedSearchParams));
    sessionStorage.setItem('multiCitySearchParams', JSON.stringify(updatedSearchParams));

    setSearchPayload(payload);

    // Reset flag after a short delay
    setTimeout(() => {
      isEditingSearch.current = false;
    }, 500);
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

    // Update sessionStorage when a fare is selected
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

      // Get existing selections
      const existingSelections = sessionStorage.getItem('selectedMultiCityFares');
      let selections = [];

      if (existingSelections) {
        selections = JSON.parse(existingSelections);
        // Remove existing selection for this route
        selections = selections.filter((s: any) =>
          !(s.fromLocation?.code === fromCode && s.toLocation?.code === toCode)
        );
      }

      // Add new selection
      selections.push(newSelection);

      // Store back to sessionStorage
      sessionStorage.setItem('selectedMultiCityFares', JSON.stringify(selections));

      // Also update the fare IDs list
      const allFareIds = selections.map((s: any) => s.selectedFareId);
      sessionStorage.setItem('selectedFareIds', JSON.stringify(allFareIds));

      console.log("Updated stored fares:", selections);
      console.log("All fare IDs:", allFareIds);

      // Dispatch custom event to notify bottom bar
      window.dispatchEvent(new Event('selectedFaresUpdated'));
      window.dispatchEvent(new CustomEvent('fareIdsUpdated', { detail: allFareIds }));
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

  const getAllSelectedFareIds = useCallback(() => {
    const fareIds: string[] = [];

    // Get from selectedFlights
    selectedFlights.forEach(flight => {
      if (flight.id) {
        fareIds.push(flight.id);
      }
    });

    // Get from stored selections
    const stored = sessionStorage.getItem('selectedMultiCityFares');
    if (stored) {
      try {
        const storedSelections = JSON.parse(stored);
        storedSelections.forEach((selection: any) => {
          if (selection.selectedFareId && !fareIds.includes(selection.selectedFareId)) {
            fareIds.push(selection.selectedFareId);
          }
        });
      } catch (e) {
        console.error('Error parsing stored selections:', e);
      }
    }

    return fareIds;
  }, [selectedFlights]);

  // Add useEffect to sync fare IDs whenever selectedFlights changes
  useEffect(() => {
    const fareIds = getAllSelectedFareIds();
    if (fareIds.length > 0) {
      sessionStorage.setItem('selectedFareIds', JSON.stringify(fareIds));
      console.log("Synced fare IDs to sessionStorage:", fareIds);
    }
  }, [selectedFlights, getAllSelectedFareIds]);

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
    console.log("=== handleBookNow called ===");
    console.log("Selected flights count:", selectedFlights.size);
    console.log("Segments count:", segments.length);

    // Check if we have stored selections
    const storedFares = sessionStorage.getItem('selectedMultiCityFares');
    const priceResponse = sessionStorage.getItem('priceAvailabilityResponse');
    const reviewDetailsResponse = sessionStorage.getItem('reviewDetailsResponse');

    console.log("Stored fares exist:", !!storedFares);
    console.log("Price response exist:", !!priceResponse);
    console.log("Review details response exist:", !!reviewDetailsResponse);

    // If we have review details response, we already validated successfully
    if (reviewDetailsResponse) {
      console.log("Review already validated, proceeding to traveller info");

      try {
        const parsedReviewResponse = JSON.parse(reviewDetailsResponse);

        // Prepare booking data
        const firstSegment = segments[0];
        const lastSegment = segments[segments.length - 1] || segments[0];

        const firstFlight = Array.from(selectedFlights.values())[0];
        const lastFlight = Array.from(selectedFlights.values())[selectedFlights.size - 1];

        // Get stored selections
        let storedSelectionsData = [];
        if (storedFares) {
          try {
            storedSelectionsData = JSON.parse(storedFares);
            console.log("Stored selections data:", storedSelectionsData);
          } catch (e) {
            console.error('Error parsing stored fares:', e);
          }
        }

        // Build flight legs from stored selections
        const flightLegs = storedSelectionsData.map((selection: any, index: number) => ({
          legIndex: index,
          airline: selection.flight?.airline?.name || 'Unknown',
          flightNumber: selection.flight?.flightNumber || 'N/A',
          departure: selection.flight?.departure,
          arrival: selection.flight?.arrival,
          duration: selection.flight?.duration,
          price: selection.totalFare || 0,
          segmentId: selection.selectedFareId,
          fareIdentifier: selection.fareType || 'STANDARD',
          fromLocation: selection.fromLocation,
          toLocation: selection.toLocation
        }));

        // Get traveler details from search payload
        const travelerDetails = searchPayload?.searchQuery?.paxInfo || { ADULT: '1', CHILD: '0', INFANT: '0' };
        const adults = parseInt(travelerDetails.ADULT) || 1;
        const children = parseInt(travelerDetails.CHILD) || 0;
        const infants = parseInt(travelerDetails.INFANT) || 0;

        // Calculate total price from stored selections
        const totalPriceFromStored = storedSelectionsData.reduce((sum: number, selection: any) => sum + (selection.totalFare || 0), 0);

        const bookingData = {
          tripType: 'multicity',
          airline: firstFlight?.airline?.name || storedSelectionsData[0]?.flight?.airline?.name,
          flightNumber: firstFlight?.flightNumber || storedSelectionsData[0]?.flight?.flightNumber,
          from: firstSegment?.from,
          to: lastSegment?.to,
          departureDate: firstSegment?.date,
          departureTime: firstFlight?.departure?.time || storedSelectionsData[0]?.flight?.departure?.time,
          arrivalDate: lastSegment?.date,
          arrivalTime: lastFlight?.arrival?.time || storedSelectionsData[storedSelectionsData.length - 1]?.flight?.arrival?.time,
          duration: firstFlight?.duration || storedSelectionsData[0]?.flight?.duration,
          stops: `Multi-City (${segments.length} segments)`,
          basefare: totalPriceFromStored,
          taxes: 0,
          insurance: 0,
          flightLegs: flightLegs,
          segments: segments,
          selectedFlights: Array.from(selectedFlights.entries()).map(([index, flight]) => ({
            segmentIndex: index,
            flight: flight,
            from: segments[index]?.from,
            to: segments[index]?.to,
            date: segments[index]?.date
          })),
          storedSelections: storedSelectionsData,
          reviewDetailsResponse: parsedReviewResponse,
          totalPrice: totalPriceFromStored,
          travelerDetails: {
            adults,
            children,
            infants,
            total: adults + children + infants
          },
          cabinClass: searchPayload?.searchQuery?.cabinClass || ''
        };

        console.log("Saving booking data to sessionStorage:", bookingData);
        sessionStorage.setItem('selectedFlight', JSON.stringify(bookingData));

        // Navigate to traveller info
        if (onBookNow) {
          console.log("Calling onBookNow prop");
          onBookNow();
        } else {
          console.log("Navigating directly to /traveller-info");
          navigate('/traveller-info');
        }
        return;
      } catch (error) {
        console.error('Error parsing review details response:', error);
        alert('Something went wrong, please try again.');
        return;
      }
    }

    // If no review response, check if all segments are selected directly
    if (selectedFlights.size !== segments.length) {
      alert(`Please select a flight for all ${segments.length} segments before booking. You have selected ${selectedFlights.size} segment(s).`);
      return;
    }

    // Original booking flow when flights are selected directly (not from stored selections)
    console.log("No review response found, using direct selected flights");

    const firstSegment = segments[0];
    const lastSegment = segments[segments.length - 1] || segments[0];

    const firstFlight = Array.from(selectedFlights.values())[0];
    const lastFlight = Array.from(selectedFlights.values())[selectedFlights.size - 1];

    // Validate that all required data exists
    if (!firstFlight || !lastFlight) {
      console.error("Missing flight data");
      alert("Unable to proceed. Please select flights again.");
      return;
    }

    const flightLegs = Array.from(selectedFlights.entries()).map(([index, flight]) => ({
      legIndex: index,
      airline: flight.airline?.name || 'Unknown',
      flightNumber: flight.flightNumber,
      departure: flight.departure,
      arrival: flight.arrival,
      duration: flight.duration,
      price: getFlightPrice(flight),
      segmentId: flight.segmentId,
      fareIdentifier: flight.fareOptions?.[0]?.fareIdentifier || 'STANDARD'
    }));

    // Prepare traveler details from search payload
    const travelerDetails = searchPayload?.searchQuery?.paxInfo || { ADULT: '1', CHILD: '0', INFANT: '0' };
    const adults = parseInt(travelerDetails.ADULT) || 1;
    const children = parseInt(travelerDetails.CHILD) || 0;
    const infants = parseInt(travelerDetails.INFANT) || 0;

    const bookingData = {
      tripType: 'multicity',
      airline: firstFlight?.airline?.name,
      flightNumber: firstFlight?.flightNumber,
      from: firstSegment?.from,
      to: lastSegment?.to,
      departureDate: firstSegment?.date,
      departureTime: firstFlight?.departure?.time,
      arrivalDate: lastSegment?.date,
      arrivalTime: lastFlight?.arrival?.time,
      duration: firstFlight?.duration,
      stops: `Multi-City (${segments.length} segments)`,
      basefare: totalPrice,
      taxes: 0,
      insurance: 0,
      flightLegs: flightLegs,
      segments: segments,
      selectedFlights: Array.from(selectedFlights.entries()).map(([index, flight]) => ({
        segmentIndex: index,
        flight: flight,
        from: segments[index]?.from,
        to: segments[index]?.to,
        date: segments[index]?.date
      })),
      totalPrice: totalPrice,
      travelerDetails: {
        adults,
        children,
        infants,
        total: adults + children + infants
      },
      cabinClass: searchPayload?.searchQuery?.cabinClass || ''
    };

    console.log("Saving direct booking data to sessionStorage:", bookingData);
    sessionStorage.setItem('selectedFlight', JSON.stringify(bookingData));

    // Navigate to traveller info
    if (onBookNow) {
      console.log("Calling onBookNow prop");
      onBookNow();
    } else {
      console.log("Navigating directly to /traveller-info");
      navigate('/traveller-info');
    }
  };

  const currentFlights = legFlights.get(currentSegment) || [];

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
            key={segments.map(s => `${s.from}-${s.to}-${s.date}`).join('|')}
            onSearch={handleSearch}
            isLoading={isLoading}
            initialParams={{
              tripType: 'multicity',
              segments: segments.map((s) => ({
                from: s.from,
                to: s.to,
                date: s.date,
              })),
              cabinClass: initialCabinClass,
              paxInfo: initialPaxInfo,
            }}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 mb-10 w-full">

        {/* Two Column Layout */}
        <div className="flex gap-6">

          {/* LEFT COLUMN - Filter Sidebar */}
          <div className="w-80 flex-shrink-0">
            <FlightFilterSidebar
              searchQuery={searchPayload?.searchQuery || searchPayload}
              onFilterChange={(filteredResponse) => {
                console.log('Filtered response received:', filteredResponse);

                // Handle the response structure for multi-city
                let flightsByLeg = new Map<number, FlightOption[]>();

                // Check if response has the flights array structure
                if (filteredResponse && filteredResponse.data && Array.isArray(filteredResponse.data.flights)) {
                  filteredResponse.data.flights.forEach((leg: any) => {
                    const legIndex = leg.legIndex;
                    const mappedFlights = leg.flights.map((flight: any) => ({
                      flightId: flight.flightKey,
                      id: flight.flightKey,
                      segmentId: flight.flightKey,
                      flightKey: flight.flightKey,
                      airline: {
                        name: flight.airline,
                        code: flight.airlineCode
                      },
                      flightNumber: flight.flightNumber,
                      departure: {
                        airportCode: flight.from?.airportCode,
                        city: flight.from?.city,
                        time: flight.from?.time,
                        date: flight.from?.date,
                        day: flight.from?.day
                      },
                      arrival: {
                        airportCode: flight.to?.airportCode,
                        city: flight.to?.city,
                        time: flight.to?.time,
                        date: flight.to?.date,
                        day: flight.to?.day
                      },
                      duration: flight.duration,
                      stops: flight.stops,
                      price: flight.price,
                      fareOptions: [{
                        fareIdentifier: flight.cabinClass,
                        totalFare: flight.price
                      }],
                      cabinClass: flight.cabinClass,
                      legIndex: legIndex
                    }));
                    flightsByLeg.set(legIndex, mappedFlights);
                  });
                }
                else if (filteredResponse && filteredResponse.flights && Array.isArray(filteredResponse.flights)) {
                  filteredResponse.flights.forEach((leg: any) => {
                    const legIndex = leg.legIndex;
                    const mappedFlights = leg.flights.map((flight: any) => ({
                      flightId: flight.flightKey,
                      id: flight.flightKey,
                      segmentId: flight.flightKey,
                      flightKey: flight.flightKey,
                      airline: {
                        name: flight.airline,
                        code: flight.airlineCode
                      },
                      flightNumber: flight.flightNumber,
                      departure: {
                        airportCode: flight.from?.airportCode,
                        city: flight.from?.city,
                        time: flight.from?.time,
                        date: flight.from?.date,
                        day: flight.from?.day
                      },
                      arrival: {
                        airportCode: flight.to?.airportCode,
                        city: flight.to?.city,
                        time: flight.to?.time,
                        date: flight.to?.date,
                        day: flight.to?.day
                      },
                      duration: flight.duration,
                      stops: flight.stops,
                      price: flight.price,
                      fareOptions: [{
                        fareIdentifier: flight.cabinClass,
                        totalFare: flight.price
                      }],
                      cabinClass: flight.cabinClass,
                      legIndex: legIndex
                    }));
                    flightsByLeg.set(legIndex, mappedFlights);
                  });
                }

                // Update the filteredFlightsPerSegment state
                const newFilteredMap = new Map(filteredFlightsPerSegment);
                for (const [legIndex, mappedFlights] of flightsByLeg) {
                  newFilteredMap.set(legIndex, mappedFlights);
                }
                setFilteredFlightsPerSegment(newFilteredMap);

                // Also update legFlights to display the filtered results immediately
                const currentSegmentFlights = flightsByLeg.get(currentSegment) || [];
                if (currentSegmentFlights.length > 0) {
                  const newLegFlights = new Map(legFlights);
                  newLegFlights.set(currentSegment, currentSegmentFlights);
                  setLegFlights(newLegFlights);
                  setTotalFlights(currentSegmentFlights.length);
                }
              }}
              onLoadingChange={(isLoading) => {
                setIsLoading(isLoading);
              }}
              onError={(error) => {
                console.error('Filter error:', error);
              }}
              flightType="multicity"
            />
          </div>

          {/* RIGHT COLUMN - Existing Content */}
          <div className="flex-1">
            {/* Sticky Bottom Summary Bar */}
            <SelectedFlightsBottomBar
              segments={segments}
              selectedFlights={selectedFlights}
              onBookNow={handleBookNow}
              getFlightPrice={getFlightPrice}
              currentSegment={currentSegment}
              onSegmentClick={handleSegmentClick}
            />

            {/* <DateSelector
              dates={getDatesWithPrices()}
              selectedDate={selectedDate}
              onSelectDate={handleDateSelect}
            /> */}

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
        </div>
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

function parseDuration(duration: any) {
  throw new Error('Function not implemented.');
}
