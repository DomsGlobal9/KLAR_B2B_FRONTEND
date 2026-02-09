export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const HOTEL_API_ENDPOINTS = {
    DESTINATIONS: '/api/search/destinations',
    SEARCH: '/api/search/hotels/search',
    PRODUCTS: (propertyId: string) => `/api/search/hotels/${propertyId}/products`,
};

export const BOOKING_API_ENDPOINTS = {
    SPECIAL_REQUESTS: '/api/booking/special-requests',
    PRECHECK: '/api/booking/precheck',
    COMMIT: '/api/booking/commit',
    CANCEL: '/api/booking/cancel',
};
