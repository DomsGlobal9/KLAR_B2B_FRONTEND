import HeroSection from '../Landing/landingComponents/HeroSection';
import TravelFeatureCards from '../Landing/landingComponents/Horizontal';
import RecentSearches from '../Landing/landingComponents/Vertical';
import TrendingFlights from '../Landing/landingComponents/tickets';
import BookingPartnerBanner from '../Landing/landingComponents/BookingPartnerBanner';
import TravelStyles from '../Landing/landingComponents/TravelStyles';
import PropertyTypeGrid from '../Landing/landingComponents/PropertyTypeGrid';
import FlyToAustraliaBanner from '../Landing/landingComponents/FlyToAustraliaBanner';
import FAQSection from '../Landing/landingComponents/FAQSection';


const LandingPage = () => {
    return (
        <div className="min-h-screen bg-white font-sans overflow-x-hidden">
            {/* Hero Section includes its own Navbar */}
            <HeroSection />

            {/* Travel Feature Cards (Horizontal) */}
            <TravelFeatureCards />

            {/* Recent Searches (Vertical) */}
            <RecentSearches />

            {/* Trending Flights Section */}
            <TrendingFlights />

            {/* Booking Partner Banner */}
            <BookingPartnerBanner />

            {/* Explore Travel Styles */}
            <TravelStyles />

            {/* Property Type Grid */}
            <PropertyTypeGrid />

            {/* Promotional Banner */}
            <FlyToAustraliaBanner />

            {/* FAQ Section */}
            <FAQSection />

           
        </div>
    );
};

export default LandingPage;
