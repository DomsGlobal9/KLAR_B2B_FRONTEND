import axios from 'axios';

const cabsAPI = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_CABS_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Search for locations using strings
 */
export const searchCabLocations = async (input: string) => {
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
    const response = await cabsAPI.post('/search/quotes', searchParams);
    return response.data;
  } catch (error) {
    console.error('Error fetching cab quotes:', error);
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

export default {
  searchCabLocations,
  getCabLatLong,
  getCabQuotes,
  createCabBooking,
  getCabBookingDetails
};
