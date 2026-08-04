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
// import PackageBookingScreen from '@/pages/Packages/PackageBookingScreen';
// import PackagePaymentScreen from '@/pages/Packages/PackagePaymentScreen';
// import PackageBookingConfirmedScreen from '@/pages/Packages/PackageBookingConfirmedScreen';
// import PackageBookingCancellationScreen from '@/pages/Packages/PackageBookingCancellationScreen';
import InsuranceBeforeBookingConfirmation from '@/components/Insurance/InsuranceBeforeBookingConfirmation';
import VisaMobileSearchSection from '@/components/DashboardComponents/DashboardSearchCard/VisaMobileSearchSection';
import ToursContactForm from '@/pages/Packages/ToursContactForm';
import ToursBookingSuccess from '@/pages/Packages/ToursBookingSuccess';
import ToursBookingFailed from '@/pages/Packages/ToursBookingFailed';

// Import specific components
import AuthContainer from '../features/authentication/AuthContainer';
import FlightBookingConfirmation from '@/features/flights/components/OneWayFlights/bookingConfirmation';
import SimpleBookingConfirmation from '../userinfoandseatinfo/BookingConfirmation';
import WalletPage from '@/pages/Wallet';
import AgentDashboard from '@/pages/AgentDashboard/AgentDashboard';
import CookiePolicy from '@/pages/Terms/CookiePolicy';
import ScrollToTop from './ScrollToTop';
import HotelLayout from '../components/layout/HotelLayout';
import MobileHomePage from '../components/MobileResponsive/DashboardPage/HomePage';
import ResponsiveRedirect from '../components/ResponsiveRedirect';
import ErrorBoundary from '../components/ErrorBoundary';
import MobileFlightSearch from '../components/MobileResponsive/FlightSearchSection';
import MobileHotelSearch from '../components/MobileResponsive/HotelSearchSection/HotelSearchPage';
import HotelSearchPage from '../pages/Hotels/HotelSearchPage';
import CountryDestinationsPage from '@/pages/Hotels/CountryDestinationsPage';

import ReturnTripFlightcard from '@/components/MobileResponsive/ReturnTripFlightCard/ReturnTripFlightcard';
import MultiCityFlightcard from '@/components/MobileResponsive/MultiCityFlightCard/MultiCityFlightcard';

import MobilePaymentPage from '@/components/MobileResponsive/MobileReview/MobilePaymentPage';
import MobileTicketConfirmationPage from '@/components/MobileResponsive/MobileTicketConfirmation/MobileTicketConfirmationPage';
import OnewayFlightcard from '@/components/MobileResponsive/FlightSearchSection/Oneway/OnewayFlightCard/OnewayFlightcard';
import FareSelectionPage from '@/components/MobileResponsive/FlightSearchSection/Oneway/OnewayFareCard/FareSelectionPage';
import MobileFareRulesPage from '@/components/MobileResponsive/FlightSearchSection/Oneway/OnewayFareCard/FareRulesPage';
import MobileAncillaryDetailsPage from '@/components/MobileResponsive/FlightDetailsPage/MobileFlightDetailsPage';
import DomesticFareRulesPage from '@/components/MobileResponsive/ReturnTripFlightCard/DomesticFareRulesPage';
import DomesticFareSelectionPage from '@/components/MobileResponsive/ReturnTripFlightCard/DomesticFareSelectionPage';
import CabMobilePage from '@/components/MobileResponsive/DashboardPage/mobile-cab-review';
import MultiCityFareSelectionPage from '@/components/MobileResponsive/MultiCityFlightCard/FareSection/MultiCityFareSelectionPage';
import MultiCityFareRulesPage from '@/components/MobileResponsive/MultiCityFlightCard/FareSection/MultiCityFareRulesPage';
import MobileToursSearchPage from '@/pages/Packages/MobileToursSearchPage';
import MobileInsuranceSearchSection from '@/components/DashboardComponents/DashboardSearchCard/MobileInsuranceSearchSection';
import VisaPlans from '@/features/visa/components/VisaPlans';
import VisaContent from '@/features/visa/components/VisaContent';
import ExploreOffersPage from '@/components/MobileResponsive/ExploreOffersPage';
import MobileCruiseSearchSection from '@/components/DashboardComponents/DashboardSearchCard/MobileCruiseSearchSection';
import MobileChartersSearchSection from '@/components/DashboardComponents/DashboardSearchCard/MobileChartersSearchSection';
import MobilePassportServiceSearchSection from '@/components/DashboardComponents/DashboardSearchCard/MobilePassportServiceSearchSection';
import MobileCruiseSearch from '@/features/cruise/MobileCruiseSearch';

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
const ContactInfo = lazy(() => import('../pages/ContactUS/index'));
const AboutUS = lazy(() => import('../pages/AboutUS/index'));

// Lazy load pages for code splitting
const HomePage = lazy(() => import('../pages/Home'));
const SearchResultsPage = lazy(() => import('../pages/Search'));
const BeforeBooking = lazy(() => import('../userinfoandseatinfo/BeforeBookingConfirmation'));
const BookingPage = lazy(() => import('../pages/Booking'));
const PaymentPage = lazy(() => import('../pages/Payment'));
const ProfilePage = lazy(() => import('../pages/Profile'));
const SettingsPage = lazy(() => import('../pages/Profile/SettingsPage'));
const MyBookingsPage = lazy(() => import('../pages/MyBookings'));
const InsuranceBookingsPage = lazy(() => import('../pages/Insurance/InsuranceBookingsPage'));
const NotFoundPage = lazy(() => import('../pages/Error'));
const TermsAndConditions = lazy(() => import('../pages/Terms/TermsAndConditions'));
const PrivacyPolicy = lazy(() => import('../pages/Terms/PrivacyPolicy'));
const FareRulesPage = lazy(
  () => import('../features/flights/components/OneWayFlights/FareRuleDetails'),
);
const CustomerSupport = lazy(() => import('../pages/Terms/CustomerSupport'));
const PaymentSecurity = lazy(() => import('../pages/Terms/PaymentSecurity'));
const EscalationPage = lazy(() => import('../pages/Terms/Escalation'));
const ReportSecurityIssue = lazy(() => import('../pages/Terms/Report&SecurityIssue'));

// Visa Pages

const VisaSelection = lazy(() => import('../pages/Visa/VisaSelection'));
const VisaApplicationForm = lazy(() => import('../pages/Visa/VisaApplicationForm'));
//const VisaPlans = lazy(() => import('../pages/Visa/VisaPlans'));//

const HotelDetailPage = lazy(() => import('../pages/Hotels/HotelDetailPage'));
const HotelReviewBooking = lazy(() => import('../pages/Hotels/HotelReviewBooking'));
const HotelBookingConfirmed = lazy(() => import('../pages/Hotels/HotelBookingConfirmed'));
const BlogDetailPage = lazy(() => import('../pages/BlogDetailPage'));

// Tour & Package Pages
// const PackagesPage = lazy(() => import('../pages/Packages/PackagesPage'));
// const ToursPage = lazy(() => import('../pages/Tours/ToursPage'));
// const PackageDetailPage = lazy(() => import('../pages/Packages/PackageDetailPage'));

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
        <ScrollToTop />
        {/* <ErrorBoundary> */}
        <Suspense fallback={<PageLoader />}>
          <ResponsiveRedirect>
            <Routes>
              {/* Root redirect or Home */}
              <Route path="/" element={<HomePage />} />

              {/* Public Routes - Auth Container handles both login and signup flows */}
              {/* <Route element={<PublicRoute />}> */}
              <Route path={ROUTES.LOGIN} element={<AuthContainer />} />
              <Route path={ROUTES.SIGNUP} element={<AuthContainer />} />
              {/* </Route>
              
              */}
              {/* <Route path="/packages/search" element={<PackagesPage />} /> */}
              {/* <Route path="/tours/search" element={<ToursPage />} /> */}
              {/* <Route path="/packages/:id" element={<PackageDetailPage />} /> */}
              {/* <Route path="/package/booking" element={<PackageBookingScreen />} /> */}
              {/* <Route path="/mobile-tours-search" element={<MobileToursSearchPage />} /> */}

              {/* Dashboard */}
              <Route path={ROUTES.DASHBOARD} element={<HomePage />} />

              {/* Flight Search Routes */}
              <Route path={ROUTES.FLIGHT_SEARCH} element={<SearchResultsPage />} />
              <Route path={ROUTES.FLIGHT_ONEWAY} element={<SearchResultsPage />} />
              <Route path={ROUTES.FLIGHT_RETURN} element={<SearchResultsPage />} />
              <Route path={ROUTES.FLIGHT_MULTICITY} element={<SearchResultsPage />} />

              <Route path={ROUTES.TRAVELLER_INFO} element={<BookingPage />} />

              {/* Public Routes - Auth Container handles both login and signup flows */}
              <Route element={<PublicRoute />}>
                {/* <Route path={ROUTES.LOGIN} element={<AuthContainer />} /> */}
                <Route path={ROUTES.SIGNUP} element={<AuthContainer />} />
              </Route>

              {/* ✅ VISA ROUTES - PUBLIC (NO LOGIN REQUIRED) */}
              <Route path="/visa-mobile-search" element={<VisaMobileSearchSection />} />
              <Route path={ROUTES.VISA_SELECTION} element={<VisaPlans />} />
              <Route path={ROUTES.VISA_FORM} element={<VisaApplicationForm />} />
              <Route path="/visa-mobile-search" element={<VisaContent />} />

              {/* Protected Routes - Require authentication */}
              <Route element={<ProtectedRoute />}>
                {/* Booking Routes */}
                <Route path={ROUTES.SEAT_SELECTION} element={<BookingPage />} />
                <Route path={ROUTES.BEFORE_BOOKING} element={<BeforeBooking />} />
                <Route path={ROUTES.PAYMENT} element={<PaymentPage />} />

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
                <Route path="/tours-contact-form" element={<ToursContactForm />} />
                <Route path="/mobile/tours-search" element={<MobileToursSearchPage />} />
                <Route path="/tours-booking-success" element={<ToursBookingSuccess />} />
                <Route path="/tours-booking-failed" element={<ToursBookingFailed />} />
                {/* <Route path="/package/payment" element={<PackagePaymentScreen />} /> */}
                {/* <Route
                  path="/package/booking_confirmed"
                  element={<PackageBookingConfirmedScreen />}
                /> */}
                {/* <Route
                  path="/package/booking_cancellation"
                  element={<PackageBookingCancellationScreen />}
                /> */}

                {/* Cab Routes */}
                <Route path={ROUTES.CAB_SEARCH} element={<CabSearchResultsPage />} />
                <Route path={ROUTES.CAB_REVIEW} element={<CabReviewPage />} />
              </Route>

              {/* Hotel Pages — require authentication */}
              <Route element={<ProtectedRoute />}>
                <Route element={<HotelLayout />}>
                  <Route path={ROUTES.HOTEL_SEARCH} element={<HotelSearchPage />} />
                  <Route path={ROUTES.HOTEL_DETAILS} element={<HotelDetailPage />} />
                  <Route path={ROUTES.HOTEL_REVIEW_BOOKING} element={<HotelReviewBooking />} />
                  <Route
                    path={ROUTES.HOTEL_BOOKING_CONFIRMED}
                    element={<HotelBookingConfirmed />}
                  />
                  <Route path="/destinations/:country" element={<CountryDestinationsPage />} />
                </Route>
              </Route>
              <Route path={ROUTES.CONTACT_US} element={<ContactInfo />} />
              <Route path="/blog/:slug" element={<BlogDetailPage />} />
              <Route path={ROUTES.ABOUT_US} element={<AboutUS />} />
              <Route path={ROUTES.TERMS_AND_CONDITIONS} element={<TermsAndConditions />} />
              <Route path={ROUTES.PRIVACY_POLICY} element={<PrivacyPolicy />} />

              {/* Insurance Search Route */}
              <Route path="/mobile-insurance-search" element={<MobileInsuranceSearchSection />} />
              <Route path="/insurance/search" element={<InsuranceSearchPage />} />
              <Route path="/insurance/dossier" element={<KlarTravellerDossier />} />
              <Route
                path="/insurance/before-booking-confirmation"
                element={<InsuranceBeforeBookingConfirmation />}
              />
              <Route path="/insurance/payment" element={<InsurancePaymentVault />} />
              <Route
                path="/insurance/confirmation"
                element={<InsuranceBookingConfirmationDossier />}
              />

              <Route path="/fare-rules" element={<FareRulesPage />} />

              <Route path={ROUTES.CUSTOMER_SUPPORT} element={<CustomerSupport />} />
              <Route path={ROUTES.PAYMENT_SECURITY} element={<PaymentSecurity />} />
              <Route path={ROUTES.COOKIE_POLICY} element={<CookiePolicy />} />
              <Route path={ROUTES.ESCALATION} element={<EscalationPage />} />
              <Route path={ROUTES.REPORT_SECURITY} element={<ReportSecurityIssue />} />
              <Route path={ROUTES.OFFER_PAGE} element={<ExploreOffersPage />} />

              {/*Mobile Responsive routes*/}
              <Route path={ROUTES.MOBILE_HOME} element={<MobileHomePage />} />
              <Route path={ROUTES.MOBILE_FLIGHT_SEARCH} element={<MobileFlightSearch />} />
              <Route path={ROUTES.MOBILE_HOTEL_SEARCH} element={<MobileHotelSearch />} />
              <Route path={ROUTES.ONEWAY_FLIGHT_CARD} element={<OnewayFlightcard />} />
              <Route path={ROUTES.RETURN_FLIGHT_CARD} element={<ReturnTripFlightcard />} />
              <Route path={ROUTES.MULTICITY_FLIGHT_CARD} element={<MultiCityFlightcard />} />
              <Route path={ROUTES.ONEWAY_FARE_CARD} element={<FareSelectionPage />} />
              <Route path={ROUTES.ONEWAY_FARE_RULE} element={<MobileFareRulesPage />} />
              <Route
                path={ROUTES.MOBILE_ANCILLARY_FLIGHT_DETAILS}
                element={<MobileAncillaryDetailsPage />}
              />
              <Route path={ROUTES.MOBILE_REVIEW} element={<MobilePaymentPage />} />
              <Route path={ROUTES.MOBILE_CONFIRMATION} element={<MobileTicketConfirmationPage />} />
              <Route
                path={ROUTES.RETURN_FLIGHT_FARE_CARD}
                element={<DomesticFareSelectionPage />}
              />
              <Route
                path={ROUTES.RETURN_FLIGHT_FARE_RULE_CARD}
                element={<DomesticFareRulesPage />}
              />
              <Route path={ROUTES.MULTICITY_FARE_CARD} element={<MultiCityFareSelectionPage />} />
              <Route path={ROUTES.MULTICITY_FARE_RULES} element={<MultiCityFareRulesPage />} />
              <Route path={ROUTES.MOBILE_CAB_REVIEW} element={<CabMobilePage />} />

              {/* Charters Routes  */}
              <Route path="/mobile-charters-search" element={<MobileChartersSearchSection />} />

              {/* Cruise Routes  */}
              <Route path="/mobile-cruise-search" element={<MobileCruiseSearch/>} />

              {/* Passport Service Routes  */}
              <Route
                path="/mobile-passport-search"
                element={<MobilePassportServiceSearchSection />}
              />

              {/* Error Routes */}
              <Route path={ROUTES.NOT_FOUND} element={<NotFoundPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </ResponsiveRedirect>
        </Suspense>
        {/* </ErrorBoundary> */}
      </AuthProvider>
    </BrowserRouter>
  );
};

export default AppRouter;
