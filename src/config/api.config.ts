import { config } from './env.config';

// API endpoint configuration
// In local dev: these are '' (empty) → requests go through Vite proxy
// In production (Vercel): these are the full live backend URLs (e.g. https://search-api.example.com)
export const SEARCH_API_BASE_URL = config.searchApiUrl.trim();
export const BOOKING_API_BASE_URL = config.bookingApiUrl.trim();

// Backward compatibility alias
export const API_BASE_URL = SEARCH_API_BASE_URL;

export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    LOGIN: '/api/booking/auth/login',
    LOGOUT: '/api/booking/auth/logout',
    REGISTER: '/api/booking/auth/register',
    REFRESH_TOKEN: '/api/booking/auth/refresh',
    VERIFY_EMAIL: '/api/booking/auth/verify-email',
  },

 MARKUP: {
  GET_ALL: '/api/markup/my-markup',
  BULK_UPDATE: '/api/markup/bulk-update',
  DELETE: (serviceType: string) => `/api/markup/${serviceType}`,
  MONTHLY_REVENUE: '/api/markup/monthly-revenue',
},

  // Flights
  FLIGHTS: {
    SEARCH: '/api/search/flights/search',
    DETAILS: (id: string) => `/api/search/flights/${id}`,
    AVAILABILITY: '/api/search/flights/availability',
  },

  // Bookings
  BOOKINGS: {
    CREATE: '/api/booking/bookings',
    LIST: '/api/booking/bookings',
    DETAILS: (id: string) => `/api/booking/bookings/${id}`,
    CANCEL: (id: string) => `/api/booking/bookings/${id}/cancel`,
  },

  // Payments
  PAYMENTS: {
    PROCESS: '/api/booking/payments/process',
    VERIFY: '/api/booking/payments/verify',
    METHODS: '/api/booking/payments/methods',
  },

  // Users
  USERS: {
    PROFILE: '/api/booking/users/profile',
    UPDATE_PROFILE: '/api/booking/users/profile',
    PREFERENCES: '/api/booking/users/preferences',
  },
} as const;

export const HOTEL_API_ENDPOINTS = {
  DESTINATIONS: '/api/search/destinations',
  SEARCH: '/api/search/hotels/search',
  PRODUCTS: (id: string) => `/api/search/hotels/${id}/products`,
};

export const BOOKING_API_ENDPOINTS = {
  SPECIAL_REQUESTS: '/api/booking/special-requests',
  PRECHECK: '/api/booking/precheck',
  COMMIT: '/api/booking/commit',
  CANCEL: '/api/booking/cancel',
  CREATE: '/api/booking/bookings',
  LIST: '/api/booking/bookings',
  DETAILS: (id: string) => `/api/booking/bookings/${id}`,
};
