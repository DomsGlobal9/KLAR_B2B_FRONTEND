// Route configuration constants
export const ROUTES = {
  // Public routes
  LOGIN: '/b2b',
  SIGNUP: '/signup',

  // Protected routes
  DASHBOARD: '/dashboard',

  // Flight routes
  FLIGHT_SEARCH: '/flights/search',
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
  WALLET: '/b2b/wallet',

  EXPLORE_OFFERS: '/explore-offers',
  

  // Visa routes
  VISA_SELECTION: '/visa',
  VISA_FORM: '/visa/form',

  // Profile routes
  PROFILE: '/profile',
  MY_BOOKINGS: '/my-bookings',
  INSURANCE_BOOKINGS: '/insurance/bookings',
  SETTINGS: '/settings',
  CONTACT_US: '/contact-us',
  ABOUT_US: '/about-us',
  TERMS_AND_CONDITIONS: '/terms-and-conditions',
  KLAR_TERMS: '/klar-terms',
  PRIVACY_POLICY: '/privacy-policy',
  AGENT_DASHBOARD: '/agent-dashboard',
  KLAR_PRIVACY: '/klar-privacy',
  COOKIE_POLICY: '/cookie-policy',
  REPORT_SECURITY: '/report-security',
  CUSTOMER_SUPPORT: '/customer-support',
  PAYMENT_SECURITY: '/payment-security',
  ESCALATION: '/escalation',

  // Cab routes
  CAB_SEARCH: '/cabs/search',
  CAB_REVIEW: '/cabs/review',

  // Error routes
  NOT_FOUND: '/404',
  ERROR: '/error',
} as const;

export type RouteKey = keyof typeof ROUTES;
export type RoutePath = (typeof ROUTES)[RouteKey];
