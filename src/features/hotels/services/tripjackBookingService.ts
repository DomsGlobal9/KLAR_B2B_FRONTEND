import axios from 'axios';
import { BOOKING_API_BASE_URL, BOOKING_API_ENDPOINTS } from '@/config/api.config';
import { tokenStore } from '@/utils/tokenStore';

const api = axios.create({
  baseURL: BOOKING_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 120000, // Increased from 60s to 120s for slow TripJack operations
});

api.interceptors.request.use(
  (config) => {
    const token = tokenStore.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

const extractTjError = (error: any): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as any;
    if (data?.description) return data.description;
    if (data?.message) return data.message;
    if (data?.errors?.[0]?.message) return data.errors[0].message;
    return error.message;
  }
  return error?.message || 'An unexpected error occurred';
};

/**
 * TripJack Step 3: Review (Precheck)
 * Returns bookingId
 */
export const precheckTJ = async (payload: any) => {
  try {

    const response = await api.post(BOOKING_API_ENDPOINTS.PRECHECK, payload);

    return response.data;
  } catch (error: any) {

    // Propagate the original error so that catch blocks in components can access err.response
    const errMsg = extractTjError(error);
    const enrichedError = new Error(errMsg);
    (enrichedError as any).response = error.response;
    throw enrichedError;
  }
};

/**
 * TripJack Step 4: Book (Commit)
 */
export const commitTJ = async (payload: any) => {
  try {

    const response = await api.post(BOOKING_API_ENDPOINTS.COMMIT, payload);

    return response.data;
  } catch (error: any) {

    const errMsg = extractTjError(error);
    const enrichedError = new Error(errMsg);
    (enrichedError as any).response = error.response;
    throw enrichedError;
  }
};

/**
 * TripJack: Cancel
 */
export const cancelTJ = async (bookingId: string) => {
  try {
    const response = await api.post(BOOKING_API_ENDPOINTS.CANCEL, { bookingId });
    return response.data;
  } catch (error: any) {
    throw new Error(extractTjError(error));
  }
};
