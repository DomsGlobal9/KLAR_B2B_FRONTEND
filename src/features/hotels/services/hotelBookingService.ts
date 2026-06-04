import axios, { AxiosError } from 'axios';
import { BOOKING_API_BASE_URL, BOOKING_API_ENDPOINTS } from '@/config/api.config';
import { tokenStore } from '@/utils/tokenStore';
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
  timeout: 120000, // Increased to 120s for slow TripJack operations (e.g. cancellations/holds)
});

console.log('🏨 Hotel Booking API initialized with baseURL:', api.defaults.baseURL);

// Attach auth token to every request via tokenStore (set by AuthContext on login/rehydration)
api.interceptors.request.use(
    (config) => {
        const token = tokenStore.getToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

/**
 * Generate unique request ID for tracking
 */
const generateRequestId = (): string => {
  return `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * RateGain error code → user-friendly message map
 */
const RATEGAIN_ERROR_MESSAGES: Record<string, string> = {
  '1999': 'The room rate has expired or is no longer available. Please go back and search again.',
  '1001': 'Invalid request sent to the hotel supplier. Please try a different room or contact support.',
  '1002': 'Authentication failed with the hotel supplier. Please contact support.',
  '1003': 'The requested room type is no longer available. Please select a different room.',
  '1004': 'Rate mismatch detected. The room price has changed. Please search again for updated rates.',
  '1005': 'The hotel is fully booked for your selected dates. Please try different dates.',
};

/**
 * Parse RateGain-style error descriptions (e.g. "Message:... ; ErrorCode:1999")
 */
const parseRateGainError = (description: string): string | null => {
  if (!description) return null;
  const match = description.match(/ErrorCode:(\d+)/);
  if (match && match[1]) {
    const code: string = match[1];
    return RATEGAIN_ERROR_MESSAGES[code] || null;
  }
  return null;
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

      // Try to parse RateGain error codes for user-friendly messages
      const rateGainMsg = parseRateGainError(data.description || data.message || '');
      if (rateGainMsg) return rateGainMsg;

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

    console.log(`[${requestId}] ✅ PRECHECK SUCCESS:`, JSON.stringify({
      status: response.data.status,
      totalNet: response.data.body?.preCheckResponse?.totalNet || response.data.body?.totalNet,
      sellingRate: response.data.body?.preCheckResponse?.sellingRate || response.data.body?.sellingRate,
      fullBody: response.data.body,
    }, null, 2));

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

    console.log(`[${requestId}] ✅ COMMIT SUCCESS:`, JSON.stringify(response.data, null, 2));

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
 * Finalize the booking commitment using the unified agnostic payload (MMT-Style)
 */
export const commitUnifiedBooking = async (payload: { bookingFormData: any, providerContext: any, meta: any }, retries = 2): Promise<CommitResponse> => {
  const requestId = generateRequestId();

  try {
    console.log(`[${requestId}] 📝 UNIFIED COMMIT - Sending payload:`, JSON.stringify(payload, null, 2));

    const response = await api.post(BOOKING_API_ENDPOINTS.COMMIT, payload, {
      timeout: 60000, // 60 seconds for commit
    });

    console.log(`[${requestId}] ✅ UNIFIED COMMIT SUCCESS:`, JSON.stringify(response.data, null, 2));

    return {
      status: response.data.status || 'success',
      statusCode: response.data.statusCode || response.status,
      body: response.data.body,
      message: response.data.message,
    };
  } catch (error) {
    console.error(`[${requestId}] ❌ UNIFIED COMMIT FAILED:`, error);

    if (retries > 0 && axios.isAxiosError(error) && error.code === 'ERR_NETWORK') {
      console.log(`[${requestId}] Retrying unified commit... (${retries} attempts left)`);
      await new Promise((resolve) => setTimeout(resolve, 1500));
      return commitUnifiedBooking(payload, retries - 1);
    }

    const errorMessage = extractErrorMessage(error);
    console.error(`[${requestId}] Unified commit error message:`, errorMessage);

    throw new Error(errorMessage);
  }
};

/**
 * Confirm a held booking
 */
export const confirmBooking = async (payload: { bookingId: string, paymentInfos?: any[] }) => {
  const requestId = generateRequestId();

  try {
    console.log(`[${requestId}] 💳 CONFIRM - Sending payload:`, JSON.stringify(payload, null, 2));

    const response = await api.post(BOOKING_API_ENDPOINTS.CONFIRM, payload, {
      timeout: 120000, // 120s — TripJack confirm-book can be slow (payment processing)
    });

    console.log(`[${requestId}] ✅ CONFIRM SUCCESS:`, JSON.stringify(response.data, null, 2));

    return response.data;
  } catch (error) {
    console.error(`[${requestId}] ❌ CONFIRM FAILED:`, error);
    const errorMessage = extractErrorMessage(error);
    throw new Error(errorMessage);
  }
};

/**
 * Fetch bookings list from the backend
 */
export const getBookings = async (status?: string) => {
  const requestId = generateRequestId();

  try {
    const params: any = {};
    if (status) params.status = status;

    console.log(`[${requestId}] Fetching bookings...`, params);

    const response = await api.get(BOOKING_API_ENDPOINTS.LIST, { params });

    console.log(`[${requestId}] Bookings fetched successfully:`, response.data);
    return response.data;
  } catch (error) {
    console.error(`[${requestId}] Error fetching bookings:`, error);
    const errorMessage = extractErrorMessage(error);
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
 * Get cancellation charges for a booking
 */
export const getCancelCharges = async (bookingId: string) => {
  const requestId = generateRequestId();

  try {
    console.log(`[${requestId}] Fetching cancellation charges for:`, bookingId);
    const response = await api.get(BOOKING_API_ENDPOINTS.CANCEL_CHARGES, {
      params: { bookingId }
    });

    console.log(`[${requestId}] Cancellation charges fetched successfully:`, response.data);
    return response.data;
  } catch (error) {
    console.error(`[${requestId}] Error fetching cancellation charges:`, error);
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
/**
 * Get modification policy for a booking
 */
export const getModificationPolicy = async (confirmationNumber: string) => {
  const requestId = generateRequestId();

  try {
    console.log(`[${requestId}] Fetching modification policy for:`, confirmationNumber);
    const response = await api.get(BOOKING_API_ENDPOINTS.AMEND_POLICY, {
      params: { confirmationNumber }
    });

    console.log(`[${requestId}] Modification policy fetched successfully:`, response.data);
    return response.data;
  } catch (error) {
    console.error(`[${requestId}] Error fetching modification policy:`, error);
    const errorMessage = extractErrorMessage(error);
    throw new Error(errorMessage);
  }
};
