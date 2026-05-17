import { useNavigate } from 'react-router-dom';
import { parseLocation } from '../utils/utils';
import FlightList from './MultiCity/FlightList';
import { ArrowLeft, Loader2 } from 'lucide-react';
import CommonSearchBar from './Common/CommonSearchBar';
import FareOptionsModal from './modals/FareOptionsModal';
import { searchMultiCityFlights } from '@/api/flightService.api';
import FlightFilterSidebar from '../components/Common/filterSidebar';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import SelectedFlightsBottomBar from './MultiCity/SelectedFlightsBottomBar';
import InternationalMultiFlightComboList from './MultiCity/InternationalMultiFlightComboList';
import { FlightOption, FlightSegment, InternationalItinerary } from '../types/types.multiCityFlight';

interface MultiCityFlightProps {
  onBack: () => void;
  onBookNow?: () => void;
}

export default function MultiCityFlight({ onBack, onBookNow }: MultiCityFlightProps) {
  const navigate = useNavigate();
  const isEditingSearch = useRef(false);
  const initialLoadDone = useRef(false);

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

  const [internationalItineraries, setInternationalItineraries] = useState<InternationalItinerary[]>([]);
  const [selectedInternationalItinerary, setSelectedInternationalItinerary] = useState<InternationalItinerary | null>(null);
  const [isInternationalFlight, setIsInternationalFlight] = useState(false);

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
    if (filteredFlightsPerSegment.size > 0 && !isInternationalFlight) {
      const flightsForCurrentSegment = filteredFlightsPerSegment.get(currentSegment);
      if (flightsForCurrentSegment) {
        const newLegFlights = new Map(legFlights);
        newLegFlights.set(currentSegment, flightsForCurrentSegment);
        setLegFlights(newLegFlights);
        setTotalFlights(flightsForCurrentSegment.length);
      }
    }
  }, [currentSegment, filteredFlightsPerSegment, isInternationalFlight]);

  useEffect(() => {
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

  const parseDuration = (durationString: string): number => {
    if (!durationString) return 0;

    let totalMinutes = 0;
    const hoursMatch = durationString.match(/(\d+)h/);
    const minutesMatch = durationString.match(/(\d+)m/);

    if (hoursMatch) {
      totalMinutes += parseInt(hoursMatch[1] as string) * 60;
    }
    if (minutesMatch) {
      totalMinutes += parseInt(minutesMatch[1] as string);
    }

    return totalMinutes;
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
    if (storedFares && legFlights.size > 0 && !isInternationalFlight) {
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
  }, [legFlights, segments, isInternationalFlight]);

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
    setInternationalItineraries([]);
    setIsInternationalFlight(false);

    try {
      const response = await searchMultiCityFlights(payload.searchQuery);
      sessionStorage.setItem("multiCitySessionId", response.data.sessionId);

      if (response.success && response.data) {
        if (response.data.flights && Array.isArray(response.data.flights) && response.data.flights.length > 0) {
          if (response.data.flights[0]?.legs) {
            const itineraries: InternationalItinerary[] = response.data.flights;
            setInternationalItineraries(itineraries);
            setIsInternationalFlight(true);
          }
          else if (response.data.flights[0]?.legIndex !== undefined && response.data.flights[0]?.flights) {
            const newLegFlights = new Map<number, FlightOption[]>();
            const newFilteredMap = new Map<number, FlightOption[]>();

            response.data.flights.forEach((leg: any) => {
              const legIndex = leg.legIndex;
              const flightOptions = leg.flights || [];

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

              newLegFlights.set(legIndex, mappedFlights);
              newFilteredMap.set(legIndex, mappedFlights);
            });

            setLegFlights(newLegFlights);
            setFilteredFlightsPerSegment(newFilteredMap);
            const currentSegmentFlights = newLegFlights.get(currentSegment) || [];
            setTotalFlights(currentSegmentFlights.length);
          }
        } else {
          setLegFlights(new Map());
          setTotalFlights(0);
        }
      } else {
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
    if (isEditingSearch.current) {
      console.log('Skipping sessionStorage load during edit search');
      return;
    }

    if (initialLoadDone.current) return;
    initialLoadDone.current = true;

    const paramsString = sessionStorage.getItem('flightSearchParams');

    if (!paramsString) {
      console.warn('No flightSearchParams found in sessionStorage');
      return;
    }

    try {
      const parsedParams = JSON.parse(paramsString);
      let segmentsData = [];

      const cabinClass = parsedParams.class || parsedParams.cabinClass;
      setInitialCabinClass(cabinClass?.toUpperCase() || 'ECONOMY');

      const travelerDetails = parsedParams.travelerDetails || parsedParams.paxInfo;
      setInitialPaxInfo({
        ADULT: travelerDetails?.adults || travelerDetails?.ADULT || 1,
        CHILD: travelerDetails?.children || travelerDetails?.CHILD || 0,
        INFANT: travelerDetails?.infants || travelerDetails?.INFANT || 0,
      });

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

      const currentSegmentsStr = JSON.stringify(segments);
      const newSegmentsStr = JSON.stringify(segmentsData);

      if (currentSegmentsStr !== newSegmentsStr) {
        console.log('Updating segments from sessionStorage:', segmentsData);
        setSegments(segmentsData);
      }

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

      setSearchPayload(payload);

    } catch (error) {
      console.error('Error parsing flightSearchParams:', error);
    }
  }, []);

  useEffect(() => {
    if (searchPayload) {
      const isValid = searchPayload.searchQuery.routeInfos.every(
        (route: any) => route.fromCityOrAirport?.code &&
          route.toCityOrAirport?.code &&
          route.travelDate
      );

      if (!isValid) {
        console.error('Invalid search payload:', searchPayload);
        return;
      }

      setCurrentPage(1);
      setLegFlights(new Map());
      setFilteredFlightsPerSegment(new Map());
      setInternationalItineraries([]);
      setIsInternationalFlight(false);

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
  }, [searchPayload]);

  const handleSearch = async (payload: any) => {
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

    setSegments(newSegments);
    setCurrentSegment(0);
    setSelectedFlights(new Map());
    setSelectedInternationalItinerary(null);
    setIsInternationalFlight(false);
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

    setInitialCabinClass(sq.cabinClass?.toUpperCase() || 'ECONOMY');
    setInitialPaxInfo({
      ADULT: adults,
      CHILD: children,
      INFANT: infants,
    });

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

      const allFareIds = selections.map((s: any) => s.selectedFareId);
      sessionStorage.setItem('selectedFareIds', JSON.stringify(allFareIds));

      console.log("Updated stored fares:", selections);
      console.log("All fare IDs:", allFareIds);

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

    selectedFlights.forEach(flight => {
      if (flight.id) {
        fareIds.push(flight.id);
      }
    });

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
    if (isInternationalFlight && selectedInternationalItinerary) {
      const bookingData = {
        tripType: 'multicity',
        flightType: 'international',
        itinerary: selectedInternationalItinerary,
        totalPrice: selectedInternationalItinerary.totalPrice,
        segments: segments,
        from: segments[0]?.from,
        to: segments[segments.length - 1]?.to,
      };
      sessionStorage.setItem('selectedFlight', JSON.stringify(bookingData));

      if (onBookNow) {
        onBookNow();
      } else {
        navigate('/traveller-info');
      }
      return;
    }

    const storedFares = sessionStorage.getItem('selectedMultiCityFares');
    const reviewDetailsResponse = sessionStorage.getItem('reviewDetailsResponse');

    if (reviewDetailsResponse) {
      try {
        const parsedReviewResponse = JSON.parse(reviewDetailsResponse);
        const firstSegment = segments[0];
        const lastSegment = segments[segments.length - 1] || segments[0];

        const firstFlight = Array.from(selectedFlights.values())[0];
        const lastFlight = Array.from(selectedFlights.values())[selectedFlights.size - 1];

        let storedSelectionsData = [];
        if (storedFares) {
          try {
            storedSelectionsData = JSON.parse(storedFares);
            console.log("Stored selections data:", storedSelectionsData);
          } catch (e) {
            console.error('Error parsing stored fares:', e);
          }
        }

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

        const travelerDetails = searchPayload?.searchQuery?.paxInfo || { ADULT: '1', CHILD: '0', INFANT: '0' };
        const adults = parseInt(travelerDetails.ADULT) || 1;
        const children = parseInt(travelerDetails.CHILD) || 0;
        const infants = parseInt(travelerDetails.INFANT) || 0;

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

        sessionStorage.setItem('selectedFlight', JSON.stringify(bookingData));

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

    if (selectedFlights.size !== segments.length) {
      alert(`Please select a flight for all ${segments.length} segments before booking. You have selected ${selectedFlights.size} segment(s).`);
      return;
    }

    const firstSegment = segments[0];
    const lastSegment = segments[segments.length - 1] || segments[0];

    const firstFlight = Array.from(selectedFlights.values())[0];
    const lastFlight = Array.from(selectedFlights.values())[selectedFlights.size - 1];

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

    sessionStorage.setItem('selectedFlight', JSON.stringify(bookingData));

    if (onBookNow) {
      console.log("Calling onBookNow prop");
      onBookNow();
    } else {
      console.log("Navigating directly to /traveller-info");
      navigate('/traveller-info');
    }
  };

  const handleSelectInternationalItinerary = (itinerary: InternationalItinerary) => {
    setSelectedInternationalItinerary(itinerary);
    setSelectedFlights(new Map());
  };

  const handleDeselectInternationalItinerary = () => {
    setSelectedInternationalItinerary(null);
  };

  const handleFareRuleLoaded = (fareRuleData: any, flightType: string, fareId: string) => {
    console.log("Fare rule loaded:", fareRuleData, flightType, fareId);
    if (flightType === 'departure') {
      sessionStorage.setItem('selectedDepartureFareId', fareId);
    }
  };

  const currentFlights = legFlights.get(currentSegment) || [];

  const shouldShowBookingButton = (isInternationalFlight && selectedInternationalItinerary) ||
    (!isInternationalFlight && selectedFlights.size === segments.length && segments.length > 0);

  const getBookingTotalPrice = () => {
    if (isInternationalFlight && selectedInternationalItinerary) {
      return selectedInternationalItinerary.totalPrice;
    }
    return totalPrice;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">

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
        <div className="flex gap-6">
          <div className="w-80 flex-shrink-0">
            <div className="sticky top-24 max-h-[calc(100vh-6rem)] overflow-y-auto scrollbar-hide">
              <FlightFilterSidebar
                searchQuery={searchPayload?.searchQuery || searchPayload}
                onFilterChange={(filteredResponse) => {
                  if (filteredResponse?.type === 'international') {
                    if (filteredResponse.data?.itineraries) {
                      setInternationalItineraries(filteredResponse.data.itineraries);
                      setIsInternationalFlight(true);
                      setSelectedInternationalItinerary(null);
                      setSelectedFlights(new Map());
                      return;
                    }
                    if (filteredResponse.data?.roundTrips) {
                      setInternationalItineraries(filteredResponse.data.roundTrips);
                      setIsInternationalFlight(true);
                      setSelectedInternationalItinerary(null);
                      setSelectedFlights(new Map());
                      return;
                    }
                  }

                  if (isInternationalFlight) return;

                  let flightsByLeg = new Map<number, FlightOption[]>();

                  if (filteredResponse && filteredResponse.data && Array.isArray(filteredResponse.data.flights)) {
                    filteredResponse.data.flights.forEach((leg: any) => {
                      const legIndex = leg.legIndex;
                      const flightOptions = leg.flights || [];

                      const mappedFlights = flightOptions.map((flight: any, idx: number) => ({
                        flightId: `${flight.flightKey}-${idx}`,
                        segmentId: flight.flightKey,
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
                        duration: typeof flight.duration === 'string' ? parseDuration(flight.duration) : flight.duration,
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
                  } else if (filteredResponse && filteredResponse.flights && Array.isArray(filteredResponse.flights)) {
                    filteredResponse.flights.forEach((leg: any) => {
                      const legIndex = leg.legIndex;
                      const flightOptions = leg.flights || [];

                      const mappedFlights = flightOptions.map((flight: any, idx: number) => ({
                        flightId: `${flight.flightKey}-${idx}`,
                        segmentId: flight.flightKey,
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
                        duration: typeof flight.duration === 'string' ? parseDuration(flight.duration) : flight.duration,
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
                  } else if (filteredResponse && Array.isArray(filteredResponse)) {
                    filteredResponse.forEach((leg: any) => {
                      const legIndex = leg.legIndex;
                      const flightOptions = leg.flights || [];

                      const mappedFlights = flightOptions.map((flight: any, idx: number) => ({
                        flightId: `${flight.flightKey}-${idx}`,
                        segmentId: flight.flightKey,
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
                        duration: typeof flight.duration === 'string' ? parseDuration(flight.duration) : flight.duration,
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

                  if (flightsByLeg.size > 0) {
                    const newFilteredMap = new Map(filteredFlightsPerSegment);
                    for (const [legIndex, mappedFlights] of flightsByLeg) {
                      newFilteredMap.set(legIndex, mappedFlights);
                    }
                    setFilteredFlightsPerSegment(newFilteredMap);

                    const updatedLegFlights = new Map(legFlights);
                    for (const [legIndex, mappedFlights] of flightsByLeg) {
                      updatedLegFlights.set(legIndex, mappedFlights);
                    }
                    setLegFlights(updatedLegFlights);

                    const currentSegmentFlights = flightsByLeg.get(currentSegment) || [];
                    setTotalFlights(currentSegmentFlights.length);

                    if (selectedFlights.has(currentSegment)) {
                      const stillExists = currentSegmentFlights.some(f => f.id === selectedFlights.get(currentSegment)?.id);
                      if (!stillExists) {
                        const newSelected = new Map(selectedFlights);
                        newSelected.delete(currentSegment);
                        setSelectedFlights(newSelected);
                      }
                    }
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
          </div>

          <div className="flex-1 min-w-0">
            <div className="max-h-[calc(100vh-8rem)] overflow-y-auto pr-2 scrollbar-hide">
              {!isInternationalFlight && segments.length > 0 && (
                <div className="mb-4">
                  <SelectedFlightsBottomBar
                    segments={segments}
                    selectedFlights={selectedFlights}
                    onBookNow={handleBookNow}
                    getFlightPrice={getFlightPrice}
                    currentSegment={currentSegment}
                    onSegmentClick={handleSegmentClick}
                  />
                </div>
              )}

              {isInternationalFlight && internationalItineraries.length > 0 && (
                <InternationalMultiFlightComboList
                  itineraries={internationalItineraries}
                  selectedItinerary={selectedInternationalItinerary}
                  onSelectItinerary={handleSelectInternationalItinerary}
                  onDeselectItinerary={handleDeselectInternationalItinerary}
                  onFareRuleLoaded={handleFareRuleLoaded}
                  isLoading={isLoading}
                  isReturnFlightSearch={true}
                />
              )}

              {!isInternationalFlight && !isLoading && legFlights.size > 0 && (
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
              )}

              {isLoading && (
                <div className="flex items-center justify-center py-20">
                  <div className="text-center">
                    <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900">Searching for flights</h3>
                    <p className="text-gray-500">Finding the best deals for you...</p>
                  </div>
                </div>
              )}

              {!isLoading && !isInternationalFlight && legFlights.size === 0 && currentFlights.length === 0 && (
                <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
                  <p className="text-gray-500">No flights found. Try different search criteria.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* {shouldShowBookingButton && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg p-4 z-40">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Price</p>
              <p className="text-2xl font-bold text-gray-900">
                ₹ {getBookingTotalPrice().toLocaleString()}
              </p>
              <p className="text-xs text-gray-500">Includes taxes and fees</p>
            </div>
            <button
              onClick={handleBookNow}
              className="px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700 transition-all"
            >
              Book Now
            </button>
          </div>
        </div>
      )} */}

      {showFareOptionsModal && modalFlight && !isInternationalFlight && (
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