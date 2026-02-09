// API endpoint configuration
export const API_BASE_URL = 'http://localhost:5000/api';

export const API_ENDPOINTS = {
    // Authentication
    AUTH: {
        LOGIN: '/auth/login',
        LOGOUT: '/auth/logout',
        REGISTER: '/auth/register',
        REFRESH_TOKEN: '/auth/refresh',
        VERIFY_EMAIL: '/auth/verify-email',
    },

    // Flights
    FLIGHTS: {
        SEARCH: '/flights/search',
        DETAILS: (id: string) => `/flights/${id}`,
        AVAILABILITY: '/flights/availability',
    },

    // Bookings
    BOOKINGS: {
        CREATE: '/bookings',
        LIST: '/bookings',
        DETAILS: (id: string) => `/bookings/${id}`,
        CANCEL: (id: string) => `/bookings/${id}/cancel`,
    },

    // Payments
    PAYMENTS: {
        PROCESS: '/payments/process',
        VERIFY: '/payments/verify',
        METHODS: '/payments/methods',
    },

    // Users
    USERS: {
        PROFILE: '/users/profile',
        UPDATE_PROFILE: '/users/profile',
        PREFERENCES: '/users/preferences',
    },
} as const;

export const HOTEL_API_ENDPOINTS = {
    DESTINATIONS: '/search/destinations',
    SEARCH: '/search/hotels/search',
    PRODUCTS: (propertyId: string) => `/search/hotels/${propertyId}/products`,
};

export const BOOKING_API_ENDPOINTS = {
    PRECHECK: '/booking/precheck',
    COMMIT: '/booking/commit',
    CANCEL: '/booking/cancel',
    SPECIAL_REQUESTS: '/booking/special-requests',
};
