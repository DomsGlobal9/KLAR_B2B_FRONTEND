import { useState, useRef, useEffect } from 'react';
import FlightsContent from '../../features/flights/components/FlightsContent';
import HotelsContent from '../../features/hotels/components/HotelsContent';
import VisaContent from '../../features/visa/components/VisaContent';
import CabsContent from '../../features/cabs/components/CabsContent';
import DashboardSearchCard from '../../components/DashboardComponents/DashboardSearchCard/index';
import { useAuth } from '../../features/authentication/hooks/useAuth';
import { User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ProfileDropdown from '@/components/ProfileComponents/ProfileDropdown';
import { ROUTES } from '../../routes/routes.config';
// import LuxuryFeatures from './LuxuryFeatures';
// import ToursAndPackagesContent from '@/features/flights/components/ToursAndPackage/ToursAndPackagesContent';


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

export default function Dashboard({ onLogout, onFlightSearch }: DashboardProps) {
  const [activeTab, setActiveTab] = useState('flights');
  const { user } = useAuth();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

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
          {/* Background Image - Airplane Wing Sunset */}
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: 'url(/images/landingPage.png)',
            }}
          />
          {/* Gradient overlay for better text readability */}
          {/* <div className="absolute inset-0 bg-gradient-to-b from-[#8E8B88]/40 via-[#8E8B88]/28 to-[#8E8B88]/40" /> */}

          <div className="relative z-10">
            {/* --- DESKTOP VIEW (Untouched) --- */}
            <div className="hidden md:block">
              <nav className="bg-transparent backdrop-blur-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="flex justify-between items-center h-20">
                    <div className="flex items-center gap-12"></div>

                    <div className="absolute left-[10%] transform -translate-x-1/2">
                      <img src="/images/KlarLogo.png" alt="Klar Travel" className="h-12 w-auto" />
                    </div>

                    <div className="flex items-center gap-8">
                      <button
                        className="hover:text-gray-600 transition-colors font-semibold"
                        style={{
                          color: '#000000',
                          fontFamily: 'Inter, sans-serif',
                          fontWeight: 600,
                          fontSize: '15px',
                          lineHeight: '20px',
                          letterSpacing: '0px',
                        }}
                        onClick={() => navigate('/contact-us')}
                      >
                        Contact Us
                      </button>
                      <button
                        className="text-white hover:text-gray-200 transition-colors font-medium"
                        style={{
                          color: '#000000',
                          fontFamily: 'Inter, sans-serif',
                          fontWeight: 600,
                          fontSize: '15px',
                          lineHeight: '20px',
                          letterSpacing: '0px',
                        }}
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
                        <div className="flex items-center gap-4">
                          <button
                            onClick={onLogout}
                            className="text-black hover:text-gray-600 transition-colors font-semibold"
                            style={{
                              fontFamily: 'Inter, sans-serif',
                              fontWeight: 600,
                              fontSize: '15px',
                              lineHeight: '20px',
                            }}
                          >
                            Login
                          </button>
                          <button
                            onClick={() => navigate(ROUTES.LOGIN, { state: { defaultTab: 'signup' } })}
                            className="bg-[#A83A3A] hover:bg-[#8B2E2E] text-white px-6 py-2 rounded-md font-semibold transition-colors"
                            style={{
                              fontFamily: 'Inter, sans-serif',
                              fontWeight: 600,
                              fontSize: '15px',
                              lineHeight: '20px',
                            }}
                          >
                            Sign Up
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </nav>

              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-0 pb-20">
                <div className="text-center mb-5">
                  <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/70 backdrop-blur-md shadow-sm border border-white/40 mb-6 -mt-6">
                    <span className="text-[#D89B1D] text-sm">✦</span>
                    <p
                      className="text-[#2B2B2B]"
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontWeight: 500,
                        fontSize: "16px",
                        lineHeight: "24px",
                      }}
                    >
                      Premium Travel Experiences Since 2020
                    </p>
                    <span className="text-[#D89B1D] text-sm">✦</span>
                  </div>
                  <h1
                    className="text-center -mt-4 mb-4 text-[#1F2357]"
                    style={{
                      fontFamily: "'Playfair Display', serif",
                      fontWeight: 700,
                      fontSize: "48px",
                      lineHeight: "65px",
                      letterSpacing: "0px",
                    }}
                  >
                    Extraordinary Journeys ,
                    <br />
                    Unforgettable <span className="text-[#D89B1D]">Luxury.</span>
                  </h1>
                  <p
                    className="text-center -mt-2 text-[#2B2B2B]"
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontWeight: 600,
                      fontSize: "20px",
                      lineHeight: "30px",
                      letterSpacing: "0px",
                    }}
                  >
                    Handpicked luxury travel experiences crafted around you
                  </p>
                  {/* <div className="mt-8 pb-5 pt-5">
                    <LuxuryFeatures />
                  </div> */}
                </div>

                <DashboardSearchCard
                  activeTab={activeTab}
                  onTabChange={setActiveTab}
                  onFlightSearch={onFlightSearch}
                />
              </div>
            </div>

            {/* --- MOBILE VIEW (New) --- */}
            <div className="block md:hidden">
              <nav className="bg-transparent backdrop-blur-sm px-4 py-2">
                <div className="flex justify-between items-center">
                  <img src="/images/KlarLogo.png" alt="Klar Travel" className="h-6 w-auto" />
                  {user ? (
                    <div className="relative" ref={dropdownRef}>
                      <div
                        className="bg-gray-600 p-1 rounded-full cursor-pointer hover:bg-gray-700 transition-colors"
                        onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                      >
                        <User className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => navigate(ROUTES.LOGIN, { state: { defaultTab: 'signup' } })}
                      className="bg-[#A83A3A] hover:bg-[#8B2E2E] text-white px-3 py-1 rounded-md font-semibold transition-colors text-xs"
                    >
                      Sign Up
                    </button>
                  )}
                </div>
              </nav>

              <div className="px-3 pt-2 pb-2">
                <div className="text-center mb-3">
                  <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-white/70 backdrop-blur-md shadow-sm border border-white/40 mb-2">
                    <span className="text-[#D89B1D] text-[10px]">✦</span>
                    <p className="text-[#2B2B2B] text-[10px] font-medium">Premium Travel Since 2020</p>
                    <span className="text-[#D89B1D] text-[10px]">✦</span>
                  </div>
                  <h1 className="text-center text-[#1F2357] text-2xl font-bold mb-1 font-serif leading-tight">
                    Extraordinary Journeys,
                    <br />
                    Unforgettable <span className="text-[#D89B1D]">Luxury.</span>
                  </h1>
                </div>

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
          {activeTab === 'flights' && <FlightsContent />}
          {activeTab === 'hotels' && <HotelsContent />}
          {activeTab === 'visa' && <VisaContent />}
          {activeTab === 'cabs' && <CabsContent />}
          {/* {activeTab === 'tours' && <ToursAndPackagesContent />} */}
        </div>
      </div>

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