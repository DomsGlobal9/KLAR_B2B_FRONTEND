// import { useState, useCallback } from 'react';
// import { useNavigate, useLocation } from 'react-router-dom';
// import { useAuth } from '../../../features/authentication/hooks/useAuth';
// import { validateTravelerCounts, validateFlightSearch } from '@/types/dashboard/dashboard.searchCard';
// import type { FlightSearchState, TravelerDetails } from '@/types/dashboard/dashboard.searchCard';

// // Helper function to build query parameters
// function buildQueryParams(state: FlightSearchState, travelerDetails: TravelerDetails): URLSearchParams {
//   const params = new URLSearchParams();
  
//   // Trip type: R (Return), O (One Way), M (Multi-city)
//   const tripTypeMap: Record<string, string> = {
//     'return': 'R',
//     'one-way': 'O',
//     'multi-city': 'M'
//   };
//    const tripTypeCode = tripTypeMap[state.tripType] || 'R';
//   params.set('tripType', tripTypeCode);
//   params.set('cabinClass', state.travelClass);
  
//   // Pax type format: A-1_C-0_I-0 (Adults-Children-Infants)
//   const paxType = `A-${travelerDetails.adults}_C-${travelerDetails.children}_I-${travelerDetails.infants}`;
//   params.set('paxType', paxType);


//   console.log('Building query params for trip type:', state.tripType);
  
//   // Handle different trip types
//   if (state.tripType === 'multi-city') {
//     // For multi-city, encode segments as JSON or comma-separated
//     const segments = state.segments.map((seg) => ({
//       from: seg.from,
//       to: seg.to,
//       date: seg.date
//     }));
//     params.set('segments', JSON.stringify(segments));
//      console.log('Multi-city segments:', segments);
//   } else {
//    // One-way or Return
//     if (state.fromLocation) {
//       params.set('from', state.fromLocation);
//       console.log('From:', state.fromLocation);
//     }
//     if (state.toLocation) {
//       params.set('to', state.toLocation);
//       console.log('To:', state.toLocation);
//     }
//     if (state.departureDate) {
//       params.set('departureDate', state.departureDate);
//       console.log('Departure date:', state.departureDate);
//     }
//     if (state.tripType === 'return' && state.returnDate) {
//       params.set('returnDate', state.returnDate);
//       console.log('Return date:', state.returnDate);
//     }
//   }
//   return params;
// }

// // Helper to build search params (existing function)
// function buildSearchParams(state: FlightSearchState, travelerDetails: TravelerDetails) {
//   const searchParams: any = {
//     tripType: state.tripType,
//     travelers: state.travelers,
//     class: state.travelClass,
//     fareType: state.fareType,
//     travelerDetails: travelerDetails
//   };

//   if (state.tripType === 'multi-city') {
//     searchParams.segments = state.segments;
//   } else {
//     searchParams.from = state.fromLocation;
//     searchParams.to = state.toLocation;
//     searchParams.departureDate = state.departureDate;
//     searchParams.returnDate = state.returnDate;
//   }
//   return searchParams;
// }

// export function useFlightSearch(onFlightSearch?: (params: any) => void) {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const { user } = useAuth();
  
//   const [state, setState] = useState<FlightSearchState>({
//     tripType: 'return',
//     fromLocation: '',
//     toLocation: '',
//     departureDate: '',
//     returnDate: '',
//     travelers: '1 Traveler',
//     adults: 1,
//     children: 0,
//     infants: 0,
//     travelClass: 'ECONOMY',
//     fareType: 'Regular',
//     validationErrors: {},
//     segments: [
//       { from: '', to: '', date: '' },
//       { from: '', to: '', date: '' },
//     ]
//   });

//   // Function to parse URL params and populate form state
//   const parseUrlParams = useCallback(() => {
//     const params = new URLSearchParams(location.search);
    
//     // Trip type
//     const tripTypeMap: Record<string, string> = {
//       'R': 'return',
//       'O': 'one-way',
//       'M': 'multi-city'
//     };
//     const tripType = tripTypeMap[params.get('tripType') || 'R'] || 'return';
    
//     // Cabin class
//     const travelClass = params.get('cabinClass') || 'ECONOMY';
    
//     // Parse pax type (A-1_C-0_I-0)
//     const paxType = params.get('paxType') || 'A-1_C-0_I-0';
//     const paxMatch = paxType.match(/A-(\d+)_C-(\d+)_I-(\d+)/);
//     const adults = paxMatch ? parseInt(paxMatch[1]) : 1;
//     const children = paxMatch ? parseInt(paxMatch[2]) : 0;
//     const infants = paxMatch ? parseInt(paxMatch[3]) : 0;
    
//     // Update travelers string
//     const total = adults + children + infants;
//     const travelersString = `${total} Traveler${total > 1 ? 's' : ''}`;
    
//     if (tripType === 'multi-city') {
//       // Parse segments from JSON
//       const segmentsParam = params.get('segments');
//       if (segmentsParam) {
//         try {
//           const segments = JSON.parse(segmentsParam);
//           setState(prev => ({
//             ...prev,
//             tripType,
//             travelClass,
//             adults,
//             children,
//             infants,
//             travelers: travelersString,
//             segments: [...segments, ...(segments.length < 2 ? [{ from: '', to: '', date: '' }] : [])]
//           }));
//           return;
//         } catch (e) {
//           console.error('Failed to parse segments', e);
//         }
//       }
//     } else {
//       // One-way or Return
//       const fromLocation = params.get('from') || '';
//       const toLocation = params.get('to') || '';
//       const departureDate = params.get('departureDate') || '';
//       const returnDate = params.get('returnDate') || '';
      
//       setState(prev => ({
//         ...prev,
//         tripType,
//         fromLocation,
//         toLocation,
//         departureDate,
//         returnDate: returnDate || prev.returnDate,
//         travelClass,
//         adults,
//         children,
//         infants,
//         travelers: travelersString,
//       }));
//     }
//   }, [location.search]);

//   // Parse URL params on mount
//   useState(() => {
//     parseUrlParams();
//   });

//   const updateField = useCallback(<K extends keyof FlightSearchState>(
//     field: K,
//     value: FlightSearchState[K]
//   ) => {
//     setState(prev => ({ ...prev, [field]: value }));
//   }, []);

//   const addSegment = useCallback(() => {
//     setState(prev => {
//       const currentSegments = prev.segments || [];
//       if (currentSegments.length < 6) {
//         return {
//           ...prev,
//           segments: [...currentSegments, { from: '', to: '', date: '' }]
//         };
//       }
//       return prev;
//     });
//   }, []);

//   const removeSegment = useCallback((index: number) => {
//     setState(prev => {
//       const currentSegments = prev.segments || [];
//       if (currentSegments.length > 2) {
//         return {
//           ...prev,
//           segments: currentSegments.filter((_, i) => i !== index)
//         };
//       }
//       return prev;
//     });
//   }, []);

//   const updateSegment = useCallback((index: number, field: string, value: string) => {
//     setState(prev => ({
//       ...prev,
//       segments: (prev.segments || []).map((s, i) => i === index ? { ...s, [field]: value } : s)
//     }));
//   }, []);

//   const travelerDetails: TravelerDetails = {
//     adults: state.adults,
//     children: state.children,
//     infants: state.infants,
//     total: state.adults + state.children + state.infants,
//   };

//   const handleSearch = useCallback(() => {
//     const travelerValidation = validateTravelerCounts(travelerDetails);
//     if (!travelerValidation.isValid) {
//       alert(travelerValidation.error);
//       return;
//     }

//     const flightValidation = validateFlightSearch(state);
//     if (!flightValidation.isValid) {
//       setState(prev => ({ ...prev, validationErrors: flightValidation.errors }));
//       return;
//     }

//     const searchParams = buildSearchParams(state, travelerDetails);
    
//     // Build URL query parameters
//     const queryParams = buildQueryParams(state, travelerDetails);
//     const queryString = queryParams.toString();
    
//     // Store search params in sessionStorage for persistence
//     if (state.tripType === 'multi-city') {
//       sessionStorage.setItem('multiCitySearchParams', JSON.stringify(searchParams));
//     } else {
//       sessionStorage.setItem('flightSearchParams', JSON.stringify(searchParams));
//     }

//     if (!user) {
//       sessionStorage.setItem('pendingFlightSearch', JSON.stringify({
//         type: 'flights',
//         params: searchParams
//       }));
//       navigate(`/login?redirect=${encodeURIComponent(`/flights?${queryString}`)}`);
//       return;
//     }

//     // Update URL with query parameters and navigate
//     navigate(`/flights?${queryString}`, { replace: false });
    
//     // Call the callback if provided
//     onFlightSearch?.(searchParams);
//   }, [state, travelerDetails, user, navigate, onFlightSearch]);

//   return {
//     ...state,
//     updateField,
//     addSegment,
//     removeSegment,
//     updateSegment,
//     canAddMoreSegments: (state.segments?.length || 0) < 6,
//     travelerDetails,
//     handleSearch,
//   };
// }


import { useState, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../features/authentication/hooks/useAuth';
import { validateTravelerCounts, validateFlightSearch } from '@/types/dashboard/dashboard.searchCard';
import type { FlightSearchState, TravelerDetails } from '@/types/dashboard/dashboard.searchCard';

function buildQueryParams(state: FlightSearchState, travelerDetails: TravelerDetails): URLSearchParams {
  const params = new URLSearchParams();
  
  // Trip type mapping
  const tripTypeMap: Record<string, string> = {
    'return': 'R',
    'one-way': 'O',
    'multi-city': 'M'
  };
  
  const tripTypeCode = tripTypeMap[state.tripType] || 'R';
  params.set('tripType', tripTypeCode);
  params.set('cabinClass', state.travelClass);
  
  // Format: A-1_C-0_I-0
  const paxType = `A-${travelerDetails.adults}_C-${travelerDetails.children}_I-${travelerDetails.infants}`;
  params.set('paxType', paxType);
  
  if (state.tripType === 'multi-city') {
    const segments = state.segments.map(seg => ({
      from: seg.from,
      to: seg.to,
      date: seg.date
    }));
    params.set('segments', JSON.stringify(segments));
  } else {
    if (state.fromLocation) params.set('from', state.fromLocation);
    if (state.toLocation) params.set('to', state.toLocation);
    if (state.departureDate) params.set('departureDate', state.departureDate);
    if (state.tripType === 'return' && state.returnDate) {
      params.set('returnDate', state.returnDate);
    }
  }
  
  return params;
}

function buildSearchParams(state: FlightSearchState, travelerDetails: TravelerDetails) {
  const searchParams: any = {
    tripType: state.tripType,
    travelers: state.travelers,
    class: state.travelClass,
    fareType: state.fareType,
    travelerDetails: travelerDetails
  };

  if (state.tripType === 'multi-city') {
    searchParams.segments = state.segments;
  } else {
    searchParams.from = state.fromLocation;
    searchParams.to = state.toLocation;
    searchParams.departureDate = state.departureDate;
    searchParams.returnDate = state.returnDate;
  }
  return searchParams;
}

export function useFlightSearch(onFlightSearch?: (params: any) => void) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  
  const [state, setState] = useState<FlightSearchState>({
    tripType: 'return',
    fromLocation: '',
    toLocation: '',
    departureDate: '',
    returnDate: '',
    travelers: '1 Traveler',
    adults: 1,
    children: 0,
    infants: 0,
    travelClass: 'ECONOMY',
    fareType: 'Regular',
    validationErrors: {},
    segments: [
      { from: '', to: '', date: '' },
      { from: '', to: '', date: '' },
    ]
  });

  const updateField = useCallback(<K extends keyof FlightSearchState>(
    field: K,
    value: FlightSearchState[K]
  ) => {
    setState(prev => ({ ...prev, [field]: value }));
  }, []);

  const addSegment = useCallback(() => {
    setState(prev => {
      const currentSegments = prev.segments || [];
      if (currentSegments.length < 6) {
        return {
          ...prev,
          segments: [...currentSegments, { from: '', to: '', date: '' }]
        };
      }
      return prev;
    });
  }, []);

  const removeSegment = useCallback((index: number) => {
    setState(prev => {
      const currentSegments = prev.segments || [];
      if (currentSegments.length > 2) {
        return {
          ...prev,
          segments: currentSegments.filter((_, i) => i !== index)
        };
      }
      return prev;
    });
  }, []);

  const updateSegment = useCallback((index: number, field: string, value: string) => {
    setState(prev => ({
      ...prev,
      segments: (prev.segments || []).map((s, i) => i === index ? { ...s, [field]: value } : s)
    }));
  }, []);

  const travelerDetails: TravelerDetails = {
    adults: state.adults,
    children: state.children,
    infants: state.infants,
    total: state.adults + state.children + state.infants,
  };

  const handleSearch = useCallback(() => {
    console.log('🔍 Starting search...');
    
    const travelerValidation = validateTravelerCounts(travelerDetails);
    if (!travelerValidation.isValid) {
      alert(travelerValidation.error);
      return;
    }

    const flightValidation = validateFlightSearch(state);
    if (!flightValidation.isValid) {
      setState(prev => ({ ...prev, validationErrors: flightValidation.errors }));
      return;
    }

    const searchParams = buildSearchParams(state, travelerDetails);
    
    // Build URL query parameters
    const queryParams = buildQueryParams(state, travelerDetails);
    const queryString = queryParams.toString();
    
    console.log('Query string to navigate:', queryString);
    
    // Store in sessionStorage
    if (state.tripType === 'multi-city') {
      sessionStorage.setItem('multiCitySearchParams', JSON.stringify(searchParams));
    } else {
      sessionStorage.setItem('flightSearchParams', JSON.stringify(searchParams));
    }

    if (!user) {
      sessionStorage.setItem('pendingFlightSearch', JSON.stringify({
        type: 'flights',
        params: searchParams
      }));
      navigate(`/login?redirect=${encodeURIComponent(`/flights?${queryString}`)}`);
      return;
    }

    // Navigate with query parameters
    const targetUrl = `/flights?${queryString}`;
    console.log('Navigating to:', targetUrl);
    navigate(targetUrl, { replace: true });
    
    onFlightSearch?.(searchParams);
  }, [state, travelerDetails, user, navigate, onFlightSearch]);

  return {
    ...state,
    updateField,
    addSegment,
    removeSegment,
    updateSegment,
    canAddMoreSegments: (state.segments?.length || 0) < 6,
    travelerDetails,
    handleSearch,
  };
}