import React from 'react';
import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './features/authentication/hooks/useAuth';
import { Provider } from 'react-redux';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { store } from './app/store';
import { PublicRoute } from './routes/PublicRoute';
import { ROUTES } from './routes/routes.config';
import AuthContainer from './features/authentication/AuthContainer';
import Dashboard from './pages/DashboardPage/DashboardPage';
import BookingConfirmation from './userinfoandseatinfo/BookingConfirmation';
import FlightBooking from './components/B2CLandingAndLoginPages/FlightsLandingPage/FlightBooking';

// Loading component
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900 mx-auto"></div>
      <p className="mt-4 text-gray-600">Loading...</p>
    </div>
  </div>
);

// Lazy load pages
const HomePage = lazy(() => import('./pages/Home'));
const SearchResultsPage = lazy(() => import('./pages/Search'));
const BookingPage = lazy(() => import('./pages/Booking'));
const PaymentPage = lazy(() => import('./pages/Payment'));
const ProfilePage = lazy(() => import('./pages/Profile'));
const SettingsPage = lazy(() => import('./pages/Profile/SettingsPage'));
const MyBookingsPage = lazy(() => import('./pages/MyBookings'));
const NotFoundPage = lazy(() => import('./pages/Error'));

// Visa Pages
const VisaSelection = lazy(() => import('./pages/Visa/VisaSelection'));
const VisaEligibility = lazy(() => import('./pages/Visa/VisaEligibility'));
const VisaDocuments = lazy(() => import('./pages/Visa/VisaDocuments'));
const VisaApplicationForm = lazy(() => import('./pages/Visa/VisaApplicationForm'));
const VisaAppointment = lazy(() => import('./pages/Visa/VisaAppointment'));
const VisaPayment = lazy(() => import('./pages/Visa/VisaPayment'));
const VisaTracking = lazy(() => import('./pages/Visa/VisaTracking'));
const VisaDecision = lazy(() => import('./pages/Visa/VisaDecision'));

// Hotel Pages
const HotelSearchPage = lazy(() => import('./pages/Hotels/HotelSearchPage'));
const HotelDetailPage = lazy(() => import('./pages/Hotels/HotelDetailPage'));
const HotelReviewBooking = lazy(() => import('./pages/Hotels/HotelReviewBooking'));
const HotelBookingConfirmed = lazy(() => import('./pages/Hotels/HotelBookingConfirmed'));

// Tour & Package Pages
const PackagesPage = lazy(() => import('./pages/Packages/PackagesPage'));
const ToursPage = lazy(() => import('./pages/Tours/ToursPage'));
const PackageDetailPage = lazy(() => import('./pages/Packages/PackageDetailPage'));

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public Root */}
            <Route path="/" element={<HomePage />} />
            

            {/* Public Routes - Auth Container handles both login and signup */}
            <Route element={<PublicRoute />}>
              <Route path={ROUTES.LOGIN} element={<AuthContainer />} />
              <Route path={ROUTES.SIGNUP} element={<AuthContainer />} />
            </Route>

            {/* Hotel Routes - Public */}
            <Route path={ROUTES.HOTEL_SEARCH} element={<HotelSearchPage />} />
            <Route path={ROUTES.HOTEL_DETAILS} element={<HotelDetailPage />} />
            <Route path={ROUTES.HOTEL_REVIEW_BOOKING} element={<HotelReviewBooking />} />
            <Route path={ROUTES.HOTEL_BOOKING_CONFIRMED} element={<HotelBookingConfirmed />} />

            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path={ROUTES.DASHBOARD} element={<HomePage />} />

              {/* Flight Search Routes */}
              <Route path={ROUTES.FLIGHT_SEARCH} element={<SearchResultsPage />} />
              <Route path={ROUTES.FLIGHT_ONEWAY} element={<SearchResultsPage />} />
              <Route path={ROUTES.FLIGHT_RETURN} element={<SearchResultsPage />} />
              <Route path={ROUTES.FLIGHT_MULTICITY} element={<SearchResultsPage />} />
              <Route path="/flight-booking" element={<FlightBooking />}></Route>

              {/* Booking Routes */}
              <Route path={ROUTES.TRAVELLER_INFO} element={<BookingPage />} />
              <Route path={ROUTES.SEAT_SELECTION} element={<BookingPage />} />
              <Route path={ROUTES.PAYMENT} element={<PaymentPage />} />

              {/* Visa Routes */}
              <Route path={ROUTES.VISA_SELECTION} element={<VisaSelection />} />
              <Route path={ROUTES.VISA_ELIGIBILITY} element={<VisaEligibility />} />
              <Route path={ROUTES.VISA_DOCUMENTS} element={<VisaDocuments />} />
              <Route path={ROUTES.VISA_FORM} element={<VisaApplicationForm />} />
              <Route path={ROUTES.VISA_APPOINTMENT} element={<VisaAppointment />} />
              <Route path={ROUTES.VISA_PAYMENT} element={<VisaPayment />} />
              <Route path={ROUTES.VISA_TRACKING} element={<VisaTracking />} />
              <Route path={ROUTES.VISA_DECISION} element={<VisaDecision />} />

              {/* Profile & Bookings */}
              <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
              <Route path={ROUTES.MY_BOOKINGS} element={<MyBookingsPage />} />
              <Route path={ROUTES.SETTINGS} element={<SettingsPage />} />

              {/* Tour & Package Routes */}
              <Route path="/packages/search" element={<PackagesPage />} />
              <Route path="/tours/search" element={<ToursPage />} />
              <Route path="/packages/:id" element={<PackageDetailPage />} />
              <Route path="/booking-confirmation" element={<BookingConfirmation />} />
              
            </Route>

            {/* Error Routes */}
            <Route path={ROUTES.NOT_FOUND} element={<NotFoundPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
