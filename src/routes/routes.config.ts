// Route configuration constants
export const ROUTES = {
  // Public routes
  LOGIN: '/login',
  SIGNUP: '/signup',

  // Protected routes
  DASHBOARD: '/dashboard',

  // Flight routes
  FLIGHT_SEARCH: '/flights',
  // FLIGHT_ONEWAY: '/flights/oneway',
  // FLIGHT_RETURN: '/flights/return',
  // FLIGHT_MULTICITY: '/flights/multicity',

    // Keep for backward compatibility (redirects)
  FLIGHT_ONEWAY: '/flights/oneway',
  FLIGHT_RETURN: '/flights/return',
  FLIGHT_MULTICITY: '/flights/multicity',

  // Hotel routes
  HOTEL_SEARCH: '/hotels/search',
  HOTEL_DETAILS: '/hotels/:id',
  HOTEL_REVIEW_BOOKING: '/hotels/review-booking',
  HOTEL_BOOKING_CONFIRMED: '/hotels/booking-confirmed',

  // Booking routes
  TRAVELLER_INFO: '/booking/traveller-info',
  SEAT_SELECTION: '/booking/seat-selection',
  PAYMENT: '/booking/payment',
  BOOKING_CONFIRMATION: '/book/confirm',

  // Visa routes
  VISA_SELECTION: '/visa',
  VISA_ELIGIBILITY: '/visa/eligibility',
  VISA_DOCUMENTS: '/visa/documents',
  VISA_FORM: '/visa/form',
  VISA_APPOINTMENT: '/visa/appointment',
  VISA_PAYMENT: '/visa/payment',
  VISA_TRACKING: '/visa/tracking',
  VISA_DECISION: '/visa/decision',

  // Profile routes
  PROFILE: '/profile',
  MY_BOOKINGS: '/my-bookings',
  SETTINGS: '/settings',
  CONTACT_US: '/contact-us',
  ABOUT_US: '/about-us',

  // Error routes
  NOT_FOUND: '/404',
  ERROR: '/error',
} as const;

export type RouteKey = keyof typeof ROUTES;
export type RoutePath = (typeof ROUTES)[RouteKey];
