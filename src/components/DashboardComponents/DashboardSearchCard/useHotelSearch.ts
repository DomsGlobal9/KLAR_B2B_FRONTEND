import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchHotels } from '../../../features/hotels/services/hotelSearchService';
import type { RoomOccupancy } from '../../../features/hotels/types/hotelTypes';

export function useHotelSearch() {
  const navigate = useNavigate();
  const [state, setState] = useState({
    hotelLocation: '',
    hotelDestinationCode: '',
    checkInDate: '',
    checkOutDate: '',
    hotelRooms: [{ Adults: 1, Children: 0 }] as RoomOccupancy[],
    isSearching: false,
    error: null as string | null,
  });

  const updateField = useCallback(<K extends keyof typeof state>(
    field: K,
    value: typeof state[K]
  ) => {
    setState(prev => ({ ...prev, [field]: value }));
    if (field === 'error') return;
    setState(prev => ({ ...prev, error: null }));
  }, []);

  const handleSearch = useCallback(async (bookForGroup: boolean) => {
    if (!state.hotelDestinationCode) {
      setState(prev => ({ ...prev, error: 'Please select a destination' }));
      return;
    }
    if (!state.checkInDate || !state.checkOutDate) {
      setState(prev => ({ ...prev, error: 'Please select check-in and check-out dates' }));
      return;
    }

    setState(prev => ({ ...prev, isSearching: true, error: null }));

    try {
      const response = await searchHotels({
        destinationCode: state.hotelDestinationCode,
        checkin: state.checkInDate,
        checkout: state.checkOutDate,
        Rooms: state.hotelRooms.map(room => ({
          ...room,
          paxes: room.Children > 0
            ? Array.from({ length: room.Children }, (_, i) => ({ age: room.childrenAges?.[i] || 5 }))
            : [],
        })),
      });

      sessionStorage.setItem('hotelSearchParams', JSON.stringify({
        location: state.hotelLocation,
        destinationCode: state.hotelDestinationCode,
        checkIn: state.checkInDate,
        checkOut: state.checkOutDate,
        rooms: state.hotelRooms,
        bookForGroup,
      }));
      sessionStorage.setItem('hotelSearchResults', JSON.stringify(response));
      navigate('/hotels/search');
    } catch (error) {
      console.error('Hotel search error:', error);
      setState(prev => ({ ...prev, error: 'Failed to search hotels. Please try again.' }));
    } finally {
      setState(prev => ({ ...prev, isSearching: false }));
    }
  }, [state, navigate]);

  return {
    ...state,
    updateField,
    handleSearch,
  };
}