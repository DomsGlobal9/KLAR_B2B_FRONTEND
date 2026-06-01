import axios from 'axios';



const cabsAPI = axios.create({
  baseURL: (import.meta.env.VITE_BACKEND_CABS_URL || 'http://localhost:5016').replace(/\/$/, ''),
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Search for locations using strings
 */
export const searchCabLocations = async (input: string) => {
  console.log("CABS URL:", import.meta.env.VITE_BACKEND_CABS_URL);
  try {
    const response = await cabsAPI.post('/search/location', { input });
    return response.data;
  } catch (error) {
    console.error('Error searching cab locations:', error);
    throw error;
  }
};

/**
 * Get latitude and longitude for a placeId
 */
export const getCabLatLong = async (placeId: string) => {
  try {
    const response = await cabsAPI.post('/search/lat-long', { placeId });
    return response.data;
  } catch (error) {
    console.error('Error getting cab lat-long:', error);
    throw error;
  }
};

/**
 * Get cab quotes based on search criteria
 */
export const getCabQuotes = async (searchParams: any) => {
  try {
    console.log('Fetching cab quotes with payload:', JSON.stringify(searchParams, null, 2));
    const response = await cabsAPI.post('/search/quotes', searchParams);
    console.log('Cab quotes response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching cab quotes:', error);
    if (error.response) {
      console.error('Error Response Data:', error.response.data);
      console.error('Error Response Status:', error.response.status);
    }
    throw error;
  }
};

/**
 * Create a new cab booking
 */
export const createCabBooking = async (bookingData: any) => {
  try {
    const response = await cabsAPI.post('/booking/create', bookingData);
    return response.data;
  } catch (error) {
    console.error('Error creating cab booking:', error);
    throw error;
  }
};

/**
 * Get booking details
 */
export const getCabBookingDetails = async (bookingIds: string) => {
  try {
    const response = await cabsAPI.get('/booking/details', {
      params: { bookingIds }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching cab booking details:', error);
    throw error;
  }
};

/**
 * Get user's cab bookings from DB
 */
export const getMyCabBookings = async (userId: string) => {
  try {
    const response = await cabsAPI.get('/booking/my-bookings', {
      params: { userId }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching my cab bookings:', error);
    throw error;
  }
};

/**
 * Get cancellation charges for a cab booking
 */
export const getCabAmendmentCharges = async (bookingId: string) => {
  try {
    const response = await cabsAPI.get('/amendment/charges', {
      params: { bookingId, type: 'CANCELLATION' }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching cab cancellation charges:', error);
    throw error;
  }
};

/**
 * Cancel a cab booking
 */
export const cancelCabBooking = async (bookingId: string, remarks: string = "User requested cancellation") => {
  try {
    const response = await cabsAPI.post('/amendment/cancel', {
      bookingId,
      remarks,
      amendmentType: 'CANCELLATION'
    });
    return response.data;
  } catch (error) {
    console.error('Error cancelling cab booking:', error);
    throw error;
  }
};

export default {
  searchCabLocations,
  getCabLatLong,
  getCabQuotes,
  createCabBooking,
  getCabBookingDetails,
  getMyCabBookings,
  getCabAmendmentCharges,
  cancelCabBooking
};
