import { useState, useRef, useEffect } from 'react';
import FlightsContent from '../../features/flights/components/FlightsContent';
import HotelsContent from '../../features/hotels/components/HotelsContent';
import VisaContent from '../../features/visa/components/VisaContent';
import CabsContent from '../../features/cabs/components/CabsContent';
import DashboardSearchCard from '../../components/DashboardComponents/DashboardSearchCard/index';
import MobileLandingContent from '../../components/DashboardComponents/MobileLandingContent';
import BottomNav from '../../components/layout/BottomNav';
import { useAuth } from '../../features/authentication/hooks/useAuth';
import { User, Menu, X, Plane, Building2, Umbrella, ShieldCheck, ShieldAlert, Car } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ProfileDropdown from '@/components/ProfileComponents/ProfileDropdown';
import { ROUTES } from '../../routes/routes.config';
interface DashboardProps {
  onLogout: () => void;
  onFlightSearch?: (params: {
    tripType: string;
    from?: string;
    to?: string;
    departureDate?: string;
    returnDate?: string;
    travelers: string;
    class: string;
    fareType: string;
    travelerDetails?: any;
    segments?: any[];
  }) => void;
}

const heroContent: Record<string, { main: React.ReactNode; tagline: string }> = {
  landing: {
    main: <>Luxury Experiences,<br /><span className="text-[#E5B869]">Timeless Memories.</span></>,
    tagline: "From first booking to final arrival, travel without compromise."
  },
  flights: {
    main: <>Every Great Story Begins<br /><span className="text-[#E5B869]">with a Departure.</span></>,
    tagline: "Where every booking becomes the start of something extraordinary."
  },
  hotels: {
    main: <>Travel Designed for a<br /><span className="text-[#E5B869]">Life Well Lived.</span></>,
    tagline: "The most beautiful stories begin far from home."
  },
  tours: {
    main: <>Extraordinary Places.<br /><span className="text-[#E5B869]">Unforgettable Stories.</span></>,
    tagline: "Seamless journeys for those who value experiences over itineraries."
  },
  cabs: {
    main: <>The Road Ahead<br /><span className="text-[#E5B869]">Is Yours.</span></>,
    tagline: "Every road leads to a different version of yourself."
  },
  visa: {
    main: <>Luxury Experiences,<br /><span className="text-[#E5B869]">Timeless Memories.</span></>,
    tagline: "From first booking to final arrival, travel without compromise."
  },
  insurance: {
    main: <>Luxury Experiences,<br /><span className="text-[#E5B869]">Timeless Memories.</span></>,
    tagline: "From first booking to final arrival, travel without compromise."
  }
};

export default function Dashboard({ onLogout, onFlightSearch }: DashboardProps) {
  const [activeTab, setActiveTab] = useState('flights');
  const [isSearchMode, setIsSearchMode] = useState(false);
  const { user } = useAuth();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const currentContent = isSearchMode ? (heroContent[activeTab] || heroContent.landing) : heroContent.landing;

  // Handle login button click - navigate to /b2b
  const handleLoginClick = () => {
    navigate(ROUTES.LOGIN); // This will navigate to '/b2b'
  };

  useEffect(() => {
    if (user) {
      const pendingSearch = sessionStorage.getItem('pendingFlightSearch');
      if (pendingSearch) {
        try {
          const { params } = JSON.parse(pendingSearch);
          onFlightSearch?.(params);
          sessionStorage.removeItem('pendingFlightSearch');
        } catch (error) {
          console.error('Error recovering pending search:', error);
          sessionStorage.removeItem('pendingFlightSearch');
        }
      }
    }
  }, [user, onFlightSearch]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowProfileDropdown(false);
      }
    };

    if (showProfileDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showProfileDropdown]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Main Content */}
      <div>
        {/* Header Section with Airplane Wing Background */}
        <div className="relative">
          {/* Background Image - Luxury Sunset Pool */}
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: 'url(/images/Background.png)',
            }}
          />
          {/* Gradient overlay for better text readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-blue-900/40 via-purple-900/30 to-pink-900/40" />

          <div className="relative z-10">
            <nav className="bg-transparent backdrop-blur-sm">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">
                  <div className="flex items-center gap-12">
                    {/* <button className="text-white hover:text-gray-200 transition-colors font-medium">
                    Destinations
                  </button>
                  <button className="text-white hover:text-gray-200 transition-colors font-medium">
                    Experiences
                  </button> */}
                  </div>

                  <div className="absolute left-1/2 transform -translate-x-1/2">
                    <img src="/images/klar-logo.png" alt="Klar Travel" className="h-10 md:h-12 w-auto" />
                  </div>

                  {/* Desktop Nav */}
                  <div className="hidden md:flex items-center gap-8">
                    <button className="text-white hover:text-gray-200 transition-colors font-medium"
                      onClick={() => navigate('/contact-us')}
                    >
                      Contact Us
                    </button>
                    <button className="text-white hover:text-gray-200 transition-colors font-medium"
                      onClick={() => navigate('/about-us')}
                    >
                      About Us
                    </button>
                    {user ? (
                      <div className="relative" ref={dropdownRef}>
                        <div
                          className="bg-gray-600 p-2 rounded-full cursor-pointer hover:bg-gray-700 transition-colors"
                          onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                        >
                          <User className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={onLogout}
                        className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-md font-medium transition-colors"
                      >
                        Login | Create Account
                      </button>
                    )}
                  </div>

                  {/* Mobile Nav */}
                  <div className="flex md:hidden items-center gap-2 sm:gap-4">
                    {user && (
                      <div className="relative" ref={dropdownRef}>
                        <div
                          className="bg-gray-600 p-2 rounded-full cursor-pointer hover:bg-gray-700 transition-colors"
                          onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                        >
                          <User className="w-4 h-4 text-white" />
                        </div>
                      </div>
                    )}
                    <button
                      onClick={() => setShowMobileMenu(!showMobileMenu)}
                      className="text-white p-1 ml-1 hover:bg-white/10 rounded-md transition-colors"
                    >
                      {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                  </div>
                </div>

                {/* Mobile Menu Dropdown */}
                {showMobileMenu && (
                  <div className="md:hidden absolute top-full left-0 right-0 bg-white shadow-xl rounded-b-xl border-t border-gray-100 py-2 z-50">
                    <button
                      className="block w-full text-left px-6 py-3 text-gray-800 hover:bg-gray-50 font-medium"
                      onClick={() => { navigate('/contact-us'); setShowMobileMenu(false); }}
                    >
                      Contact Us
                    </button>
                    <button
                      className="block w-full text-left px-6 py-3 text-gray-800 hover:bg-gray-50 font-medium"
                      onClick={() => { navigate('/about-us'); setShowMobileMenu(false); }}
                    >
                      About Us
                    </button>
                    {!user && (
                      <div className="px-6 py-3 border-t border-gray-100">
                        <button
                          className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md font-medium transition-colors text-sm mb-2"
                          onClick={() => { onLogout(); setShowMobileMenu(false); }}
                        >
                          Login
                        </button>
                        <button
                          className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-md font-medium transition-colors text-sm"
                          onClick={() => { onLogout(); setShowMobileMenu(false); }}
                        >
                          Create Account
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </nav>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20">
              {/* Desktop Hero Text */}
              <div className="text-center mb-12 hidden md:block transition-all duration-300">
                <h1 className="text-5xl font-bold text-white mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
                  {currentContent.main}
                </h1>
                <p className="text-xl text-white/90">
                  {currentContent.tagline}
                </p>
              </div>

              {/* Mobile Hero Text (Luxury Redesign) */}
              <div className="mb-10 mt-6 md:hidden transition-all duration-300">
                <p className="text-xs font-bold text-[#F1E0B3] tracking-[0.15em] mb-4 uppercase flex items-center gap-2">
                  WELCOME , TRAVELER! <span>👋</span>
                </p>
                <h1 className="text-[28px] leading-[35px] font-bold text-white mb-6" style={{ fontFamily: "'Playfair Display', serif" }}>
                  {currentContent.main}
                </h1>
                <p className="text-sm text-gray-200 max-w-xs">
                  {currentContent.tagline}
                </p>
              </div>

              {/* Mobile Service Icons Grid */}
              <div 
                className={`grid grid-cols-3 gap-y-[40px] gap-x-4 mb-10 md:hidden justify-items-center mx-auto transition-opacity duration-300 ${isSearchMode ? 'hidden opacity-0' : 'opacity-100'}`}
                style={{ width: '100%', maxWidth: '350px', height: '216px' }}
              >
                {[
                  { key: 'flights', label: 'Flights', icon: Plane },
                  { key: 'hotels', label: 'Hotels', icon: Building2 },
                  { key: 'visa', label: 'Visa', icon: ShieldCheck },
                  { key: 'tours', label: 'Tours & Packages', icon: Umbrella },
                  { key: 'insurance', label: 'Insurance', icon: ShieldAlert },
                  { key: 'cabs', label: 'Cabs', icon: Car },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => {
                      setActiveTab(tab.key);
                      setIsSearchMode(true);
                    }}
                    className="flex flex-col items-center gap-3"
                  >
                    <div
                      className={`w-[64px] h-[64px] rounded-full flex items-center justify-center border transition-all ${activeTab === tab.key && !isSearchMode
                          ? 'bg-white/20 border-white text-white shadow-[0_0_15px_rgba(255,255,255,0.3)]'
                          : 'bg-[#1a1a1a]/60 border-white/20 text-white backdrop-blur-md hover:bg-black/50'
                        }`}
                    >
                      <tab.icon className="w-6 h-6" />
                    </div>
                    <span className={`text-xs font-semibold tracking-wide ${activeTab === tab.key && !isSearchMode ? 'text-white' : 'text-gray-200'}`}>
                      {tab.label}
                    </span>
                  </button>
                ))}
              </div>

              {/* Search Card Container */}
              <div className={`relative ${!isSearchMode ? 'hidden md:block' : 'mt-4 animate-fade-in'}`}>
                {/* Mobile Back/Close Button (Shows Active Icon) */}
                {isSearchMode && (
                  <button 
                    onClick={() => setIsSearchMode(false)}
                    className="md:hidden absolute -top-5 right-2 z-50 bg-white rounded-full p-2 shadow-xl hover:bg-gray-50 transition-colors"
                  >
                    {activeTab === 'flights' && <Plane className="w-6 h-6 text-[#5b191a]" />}
                    {activeTab === 'hotels' && <Building2 className="w-6 h-6 text-[#5b191a]" />}
                    {activeTab === 'visa' && <ShieldCheck className="w-6 h-6 text-[#5b191a]" />}
                    {activeTab === 'tours' && <Umbrella className="w-6 h-6 text-[#5b191a]" />}
                    {activeTab === 'insurance' && <ShieldAlert className="w-6 h-6 text-[#5b191a]" />}
                    {activeTab === 'cabs' && <Car className="w-6 h-6 text-[#5b191a]" />}
                  </button>
                )}
                <DashboardSearchCard
                  activeTab={activeTab}
                  onTabChange={setActiveTab}
                  onFlightSearch={onFlightSearch}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Body Section - Results/Content */}
        <div className="bg-gray-50">
          {/* Desktop & Search Mode Mobile Content */}
          <div className={`${!isSearchMode ? 'hidden md:block' : 'block'}`}>
            {activeTab === 'flights' && <FlightsContent />}
            {activeTab === 'hotels' && <HotelsContent />}
            {activeTab === 'visa' && <VisaContent />}
            {activeTab === 'cabs' && <CabsContent />}
          </div>

          {/* Mobile Landing Content (Only shows when not searching on mobile) */}
          {!isSearchMode && (
            <MobileLandingContent />
          )}
        </div>
      </div>

      {user && <BottomNav />}

      {/* Dropdown - Rendered at root level with higher z-index */}
      {showProfileDropdown && user && (
        <div
          className="fixed top-8 right-8 z-50"
          ref={dropdownRef}
        >
          <ProfileDropdown onLogout={onLogout} />
        </div>
      )}
    </div>
  );
}