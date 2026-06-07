import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../features/authentication/hooks/useAuth';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicRoute } from './PublicRoute';
import { ROUTES } from './routes.config';
import InsuranceSearchPage from '@/components/Insurance/InsuranceSearchPage';
import KlarTravellerDossier from '@/components/Insurance/KlarTravellerDossier';
import InsurancePaymentVault from '@/components/Insurance/InsurancePaymentVault';
import InsuranceBookingConfirmationDossier from '@/components/Insurance/InsuranceBookingConfirmationDossier';

// Import specific components
import AuthContainer from '../features/authentication/AuthContainer';
import FlightBookingConfirmation from '@/features/flights/components/OneWayFlights/bookingConfirmation';
import SimpleBookingConfirmation from '../userinfoandseatinfo/BookingConfirmation';
import WalletPage from '@/pages/Wallet';
import AgentDashboard from '@/pages/AgentDashboard/AgentDashboard';
import TourPackageDetailPage from '@/features/Tours/components/[id]/page';
import ToursPackagesPage from '@/features/Tours/page';

// Loading component
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900 mx-auto"></div>
      <p className="mt-4 text-gray-600">Loading...</p>
    </div>
  </div>
);

// Common Pages
// const ContactInfo = lazy(() => import('../components/ProfileComponents/settings/profile/ContactInfo'));
const ContactInfo = lazy(() => import('../pages/ContactUS/index'));
const AboutUS = lazy(() => import('../pages/AboutUS/index'));

// Lazy load pages for code splitting
const HomePage = lazy(() => import('../pages/Home'));
const SearchResultsPage = lazy(() => import('../pages/Search'));
const BookingPage = lazy(() => import('../pages/Booking'));
const PaymentPage = lazy(() => import('../pages/Payment'));
const ProfilePage = lazy(() => import('../pages/Profile'));
const SettingsPage = lazy(() => import('../pages/Profile/SettingsPage'));
const MyBookingsPage = lazy(() => import('../pages/MyBookings'));
const InsuranceBookingsPage = lazy(() => import('../pages/Insurance/InsuranceBookingsPage'));
const NotFoundPage = lazy(() => import('../pages/Error'));
const TermsAndConditions = lazy(() => import('../pages/Terms/TermsAndConditions'));
const PrivacyPolicy = lazy(() => import('../pages/Terms/PrivacyPolicy'));
const FareRulesPage = lazy(() => import('../features/flights/components/OneWayFlights/FareRuleDetails'));
const KlarTerms = lazy(() => import('../pages/FooterPages/Terms&Conditions'));
const KlarPrivacy = lazy(() => import('../pages/FooterPages/PrivacyPolicy'));
const CookiePolicy = lazy(() => import('../pages/FooterPages/CookiePolicy'));
const ReportSecurity = lazy(() => import('../pages/FooterPages/Report&SecurityIssue'));
const CustomerSupport = lazy(() => import('../pages/FooterPages/CustomerSupport'));
const PaymentSecurity = lazy(() => import('../pages/FooterPages/PaymentSecurity'));
const Escalation = lazy(() => import('../pages/FooterPages/Escalation'));

const ExploreOffersPage = lazy(() => import('../pages/Offer/ExploreOffersPage'));


// Visa Pages
const VisaSelection = lazy(() => import('../pages/Visa/VisaSelection'));
// const VisaEligibility = lazy(() => import('../pages/Visa/VisaEligibility'));
// const VisaDocuments = lazy(() => import('../pages/Visa/VisaDocuments'));
const VisaApplicationForm = lazy(() => import('../pages/Visa/VisaApplicationForm'));
// const VisaAppointment = lazy(() => import('../pages/Visa/VisaAppointment'));
// const VisaPayment = lazy(() => import('../pages/Visa/VisaPayment'));
// const VisaTracking = lazy(() => import('../pages/Visa/VisaTracking'));
// const VisaDecision = lazy(() => import('../pages/Visa/VisaDecision'));

// Hotel Pages
const HotelSearchPage = lazy(() => import('../pages/Hotels/HotelSearchPage'));
const HotelDetailPage = lazy(() => import('../pages/Hotels/HotelDetailPage'));
const HotelReviewBooking = lazy(() => import('../pages/Hotels/HotelReviewBooking'));
const HotelBookingConfirmed = lazy(() => import('../pages/Hotels/HotelBookingConfirmed'));

// Tour & Package Pages
const PackagesPage = lazy(() => import('../pages/Packages/PackagesPage'));
const ToursPage = lazy(() => import('../pages/Tours/ToursPage'));
const PackageDetailPage = lazy(() => import('../pages/Packages/PackageDetailPage'));

// Cab Pages
const CabSearchResultsPage = lazy(() => import('../pages/Cabs/CabSearchResultsPage'));
const CabReviewPage = lazy(() => import('../features/cabs/components/CabReviewPage'));

/**
 * Main Application Router
 * Implements React Router v6 with code splitting and protected routes
 */
export const AppRouter = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Root redirect or Home */}
            <Route path="/" element={<HomePage />} />

            {/* Public Routes - Auth Container handles both login and signup flows */}
            <Route element={<PublicRoute />}>
              <Route path={ROUTES.LOGIN} element={<AuthContainer />} />
              <Route path={ROUTES.SIGNUP} element={<AuthContainer />} />
            </Route>

            {/* Protected Routes - Require authentication */}
            <Route element={<ProtectedRoute />}>
              {/* Dashboard */}
              <Route path={ROUTES.DASHBOARD} element={<HomePage />} />

              {/* Flight Search Routes */}
              <Route path={ROUTES.FLIGHT_SEARCH} element={<SearchResultsPage />} />
              <Route path={ROUTES.FLIGHT_ONEWAY} element={<SearchResultsPage />} />
              <Route path={ROUTES.FLIGHT_RETURN} element={<SearchResultsPage />} />
              <Route path={ROUTES.FLIGHT_MULTICITY} element={<SearchResultsPage />} />

              {/* Booking Routes */}
              <Route path={ROUTES.TRAVELLER_INFO} element={<BookingPage />} />
              <Route path={ROUTES.SEAT_SELECTION} element={<BookingPage />} />
              <Route path={ROUTES.PAYMENT} element={<PaymentPage />} />

              {/* Visa Routes */}
              <Route path={ROUTES.VISA_SELECTION} element={<VisaSelection />} />
              {/* <Route path={ROUTES.VISA_ELIGIBILITY} element={<VisaEligibility />} /> */}
              {/* <Route path={ROUTES.VISA_DOCUMENTS} element={<VisaDocuments />} /> */}
              <Route path={ROUTES.VISA_FORM} element={<VisaApplicationForm />} />
              {/* <Route path={ROUTES.VISA_APPOINTMENT} element={<VisaAppointment />} /> */}
              {/* <Route path={ROUTES.VISA_PAYMENT} element={<VisaPayment />} /> */}
              {/* <Route path={ROUTES.VISA_TRACKING} element={<VisaTracking />} /> */}
              {/* <Route path={ROUTES.VISA_DECISION} element={<VisaDecision />} /> */}

              {/* Profile & Bookings */}
              <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
              <Route path={ROUTES.MY_BOOKINGS} element={<MyBookingsPage />} />
              <Route path={ROUTES.INSURANCE_BOOKINGS} element={<InsuranceBookingsPage />} />
              <Route path={ROUTES.SETTINGS} element={<SettingsPage />} />
              <Route path={ROUTES.BOOKING_CONFIRMATION} element={<FlightBookingConfirmation />} />
              <Route path="/booking-confirmation" element={<SimpleBookingConfirmation />} />
              <Route path={ROUTES.WALLET} element={<WalletPage />} />
              <Route path={ROUTES.AGENT_DASHBOARD} element={<AgentDashboard />} />

              {/* Tour & Package Routes */}
              <Route path="/packages/search" element={<PackagesPage />} />
              <Route path="/tours/search" element={<ToursPage />} />
              <Route path="/packages/:id" element={<PackageDetailPage />} />

              <Route path="/tours-packages" element={<ToursPackagesPage />} />
              <Route path="/tours-packages/:id" element={<TourPackageDetailPage />} />

              {/* Cab Routes */}
              <Route path={ROUTES.CAB_SEARCH} element={<CabSearchResultsPage />} />
              <Route path={ROUTES.CAB_REVIEW} element={<CabReviewPage />} />
            </Route>

            {/* Public Pages */}
            <Route path={ROUTES.HOTEL_SEARCH} element={<HotelSearchPage />} />
            <Route path={ROUTES.HOTEL_DETAILS} element={<HotelDetailPage />} />
            <Route path={ROUTES.HOTEL_REVIEW_BOOKING} element={<HotelReviewBooking />} />
            <Route path={ROUTES.HOTEL_BOOKING_CONFIRMED} element={<HotelBookingConfirmed />} />
            <Route path={ROUTES.CONTACT_US} element={<ContactInfo />} />
            <Route path={ROUTES.ABOUT_US} element={<AboutUS />} />
            <Route path={ROUTES.TERMS_AND_CONDITIONS} element={<TermsAndConditions />} />
            <Route path={ROUTES.KLAR_TERMS} element={<KlarTerms />} />
            <Route path={ROUTES.PRIVACY_POLICY} element={<PrivacyPolicy />} />
            <Route path={ROUTES.KLAR_PRIVACY} element={<KlarPrivacy />} />
            <Route path={ROUTES.COOKIE_POLICY} element={<CookiePolicy />} />
            <Route path={ROUTES.REPORT_SECURITY} element={<ReportSecurity />} />
            <Route path={ROUTES.CUSTOMER_SUPPORT} element={<CustomerSupport />} />
            <Route path={ROUTES.PAYMENT_SECURITY} element={<PaymentSecurity />} />
            <Route path={ROUTES.ESCALATION} element={<Escalation />} />
            <Route path={ROUTES.EXPLORE_OFFERS} element={<ExploreOffersPage />} />

            {/* Insurance Search Route */}
            <Route path="/insurance/search" element={<InsuranceSearchPage />} />
            <Route path="/insurance/dossier" element={<KlarTravellerDossier />} />
            <Route path="/insurance/payment" element={<InsurancePaymentVault />} />
            <Route path="/insurance/confirmation" element={<InsuranceBookingConfirmationDossier />} />

            <Route path="/fare-rules" element={<FareRulesPage />} />

            {/* Error Routes */}
            <Route path={ROUTES.NOT_FOUND} element={<NotFoundPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default AppRouter;
