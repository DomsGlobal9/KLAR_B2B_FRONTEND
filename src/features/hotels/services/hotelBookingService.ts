import axios, { AxiosError } from 'axios';
import { BOOKING_API_BASE_URL, BOOKING_API_ENDPOINTS } from '@/config/api.config';
import {
  BookingPayload,
  PrecheckResponse,
  CommitResponse,
} from '@/features/bookings/types/booking.types';

const api = axios.create({
  baseURL: BOOKING_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds default timeout
});

console.log('🏨 Hotel Booking API initialized with baseURL:', api.defaults.baseURL);

// TODO: Add auth interceptor when authentication is implemented
// api.interceptors.request.use(
//     (config) => {
//         const token = localStorage.getItem('token');
//         if (token) {
//             config.headers.Authorization = `Bearer ${token}`;
//         }
//         return config;
//     },
//     (error) => Promise.reject(error)
// );

/**
 * Generate unique request ID for tracking
 */
const generateRequestId = (): string => {
  return `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Extract detailed error message from API response
 */
const extractErrorMessage = (error: any): string => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError;

    // Log the full response for debugging
    if (axiosError.response?.data) {
      console.error('🔍 Full backend error response:', JSON.stringify(axiosError.response.data, null, 2));
    }

    // Check for response data with error message
    if (axiosError.response?.data) {
      const data = axiosError.response.data as any;
      if (data.description) return data.description;
      if (data.message) return data.message;
      if (data.error) return data.error;
      if (data.errors) return JSON.stringify(data.errors);
    }

    // Network or timeout errors
    if (axiosError.code === 'ECONNABORTED') {
      return 'Request timeout. Please check your internet connection and try again.';
    }
    if (axiosError.code === 'ERR_NETWORK') {
      return 'Network error. Please check your internet connection.';
    }

    // HTTP status errors (fallback if no message in response body)
    if (axiosError.response?.status === 400) {
      return 'Invalid booking data. Please verify all details and try again.';
    }
    if (axiosError.response?.status === 404) {
      return 'Booking service not found. Please contact support.';
    }
    if (axiosError.response?.status === 500) {
      return 'Server error. Please try again later or contact support.';
    }

    return axiosError.message || 'An unexpected error occurred';
  }

  return error?.message || 'An unexpected error occurred';
};

/**
 * Fetch available special requests
 */
export const getSpecialRequests = async () => {
  try {
    const requestId = generateRequestId();
    console.log(`[${requestId}] Fetching special requests...`);

    const response = await api.get(BOOKING_API_ENDPOINTS.SPECIAL_REQUESTS);

    console.log(`[${requestId}] Special requests fetched successfully:`, response.data);
    // API returns a direct array, but we also handle wrapped body just in case
    const data = response.data;
    return Array.isArray(data) ? data : data.body || [];
  } catch (error) {
    console.error('Error fetching special requests:', error);
    const errorMessage = extractErrorMessage(error);
    throw new Error(errorMessage);
  }
};

/**
 * Perform a booking precheck with retry logic
 */
export const precheckBooking = async (bookingData: any, retries = 2): Promise<PrecheckResponse> => {
  const requestId = generateRequestId();

  try {
    const payload: BookingPayload = {
      BookReservation: bookingData,
    };

    console.log(`[${requestId}] 🔍 PRECHECK - Sending payload:`, JSON.stringify(payload, null, 2));

    const response = await api.post(BOOKING_API_ENDPOINTS.PRECHECK, payload, {
      timeout: 30000, // 30 seconds for precheck
    });

    console.log(`[${requestId}] ✅ PRECHECK SUCCESS:`, {
      status: response.data.status,
      totalNet: response.data.body?.preCheckResponse?.totalNet || response.data.body?.totalNet,
      sellingRate: response.data.body?.preCheckResponse?.sellingRate || response.data.body?.sellingRate,
      fullBody: response.data.body,
    });

    return {
      status: response.data.status || 'success',
      statusCode: response.data.statusCode || response.status,
      body: response.data.body,
      message: response.data.message,
    };
  } catch (error) {
    console.error(`[${requestId}] ❌ PRECHECK FAILED:`, error);

    // Retry logic for network errors
    if (retries > 0 && axios.isAxiosError(error) && error.code === 'ERR_NETWORK') {
      console.log(`[${requestId}] Retrying precheck... (${retries} attempts left)`);
      await new Promise((resolve) => setTimeout(resolve, 1000)); // Wait 1 second
      return precheckBooking(bookingData, retries - 1);
    }

    const errorMessage = extractErrorMessage(error);
    console.error(`[${requestId}] Precheck error message:`, errorMessage);

    throw new Error(errorMessage);
  }
};

/**
 * Finalize the booking commitment with retry logic
 */
export const commitBooking = async (bookingData: any, retries = 2): Promise<CommitResponse> => {
  const requestId = generateRequestId();

  try {
    const payload: BookingPayload = {
      BookReservation: bookingData,
    };

    console.log(`[${requestId}] 📝 COMMIT - Sending payload:`, JSON.stringify(payload, null, 2));

    const response = await api.post(BOOKING_API_ENDPOINTS.COMMIT, payload, {
      timeout: 60000, // 60 seconds for commit (longer timeout)
    });

    console.log(`[${requestId}] ✅ COMMIT SUCCESS:`, response.data);

    return {
      status: response.data.status || 'success',
      statusCode: response.data.statusCode || response.status,
      body: response.data.body,
      message: response.data.message,
    };
  } catch (error) {
    console.error(`[${requestId}] ❌ COMMIT FAILED:`, error);

    // Retry logic for network errors
    if (retries > 0 && axios.isAxiosError(error) && error.code === 'ERR_NETWORK') {
      console.log(`[${requestId}] Retrying commit... (${retries} attempts left)`);
      await new Promise((resolve) => setTimeout(resolve, 1500)); // Wait 1.5 seconds
      return commitBooking(bookingData, retries - 1);
    }

    const errorMessage = extractErrorMessage(error);
    console.error(`[${requestId}] Commit error message:`, errorMessage);

    throw new Error(errorMessage);
  }
};

/**
 * Cancel a booking
 */
export const cancelBooking = async (cancelData: any) => {
  const requestId = generateRequestId();

  try {
    console.log(`[${requestId}] Canceling booking:`, cancelData);

    const response = await api.post(BOOKING_API_ENDPOINTS.CANCEL, cancelData);

    console.log(`[${requestId}] Booking canceled successfully:`, response.data);
    return response.data;
  } catch (error) {
    console.error(`[${requestId}] Error canceling booking:`, error);
    const errorMessage = extractErrorMessage(error);
    throw new Error(errorMessage);
  }
};

/**
 * Get all bookings
 */
export const getHotelBookings = async () => {
  const requestId = generateRequestId();

  try {
    console.log(`[${requestId}] Fetching all bookings...`);
    const response = await api.get(BOOKING_API_ENDPOINTS.LIST);

    console.log(`[${requestId}] Bookings fetched successfully:`, response.data);
    return response.data.body || [];
  } catch (error) {
    console.error(`[${requestId}] Error fetching bookings:`, error);
    const errorMessage = extractErrorMessage(error);
    throw new Error(errorMessage);
  }
};

/**
 * Get specific booking details
 */
export const getHotelBookingDetails = async (id: string) => {
  const requestId = generateRequestId();

  try {
    console.log(`[${requestId}] Fetching booking details for:`, id);
    const response = await api.get(BOOKING_API_ENDPOINTS.DETAILS(id));

    console.log(`[${requestId}] Booking details fetched successfully:`, response.data);
    return response.data.body;
  } catch (error) {
    console.error(`[${requestId}] Error fetching booking details:`, error);
    const errorMessage = extractErrorMessage(error);
    throw new Error(errorMessage);
  }
};
