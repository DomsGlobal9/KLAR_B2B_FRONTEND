import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../features/authentication/hooks/useAuth';
import { validateTravelerCounts, validateFlightSearch } from '@/types/dashboard/dashboard.searchCard';
import type { FlightSearchState, TravelerDetails } from '@/types/dashboard/dashboard.searchCard';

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
    
    // Store search params in sessionStorage for persistence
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
      navigate('/login');
      return;
    }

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