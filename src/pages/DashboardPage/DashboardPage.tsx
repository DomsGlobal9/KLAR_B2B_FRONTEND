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
import BackGroundImage from '../../../public/images/LandingPage.png';
import LuxuryFeatures from '@/features/flights/components/LuxuryFeatures';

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
              backgroundImage: `url(${BackGroundImage})`,
            }}
          />
          {/* Gradient overlay for better text readability */}
          {/* <div className="absolute inset-0 bg-gradient-to-b from-blue-900/40 via-purple-900/30 to-pink-900/40" /> */}

          <div className="relative z-10">
            <nav className="bg-transparent backdrop-blur-sm">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">
                  <div className="flex items-center gap-12">
                  </div>

                  <div className="absolute left-14 top-1/2 transform -translate-y-1/2">
                    <img src="/logo/klarLogo.png" alt="Klar Travel" className="h-12 w-auto" />
                  </div>

                  <div className="flex items-center gap-8">
                    <button
                      className="hover:text-gray-600 transition-colors font-medium"
                      onClick={() => navigate('/contact-us')}
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 700,
                        fontStyle: 'normal',
                        fontSize: '15px',
                        lineHeight: '20px',
                        letterSpacing: '0px',
                        color: '#000000'
                      }}
                    >
                      Contact Us
                    </button>
                    <button
                      className="hover:text-gray-600 transition-colors font-medium"
                      onClick={() => navigate('/about-us')}
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 700,
                        fontStyle: 'normal',
                        fontSize: '15px',
                        lineHeight: '20px',
                        letterSpacing: '0px',
                        color: '#000000'
                      }}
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
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => navigate(ROUTES.LOGIN)}
                          className="px-6 py-2 rounded-md font-medium transition-colors"
                          style={{
                            backgroundColor: 'transparent',
                            color: '#1A1F4D',
                            // border: '1px solid #1A1F4D',
                            fontFamily: 'Inter, sans-serif',
                            fontWeight: 700,
                            fontSize: '14px',
                            lineHeight: '20px'
                          }}
                        >
                          Login
                        </button>
                        <button
                          onClick={() => navigate(ROUTES.SIGNUP)} // Make sure ROUTES.SIGNUP is defined
                          className="px-6 py-2 rounded-md font-medium transition-colors"
                          style={{
                            backgroundColor: '#600505',
                            color: '#FFFFFF',
                            fontFamily: 'Inter, sans-serif',
                            fontWeight: 600,
                            fontSize: '14px',
                            lineHeight: '20px'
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

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -pt-4 pb-20">
              {/* Premium Travel Experiences Since 2020 - Top Badge */}
              <div className="text-center mb-6 flex justify-center">
                <div className="inline-block text-[#D38F0C] font-medium tracking-wider px-6 py-2 rounded-full bg-white shadow-sm">
                  {/* Left Sparkling Star */}
                  <span style={{ color: '#D4AF37', fontSize: '16px' }}>✦</span>

                  <span
                    className="inline-block font-medium"
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 500,
                      fontStyle: 'normal',
                      fontSize: '16px',
                      lineHeight: '20px',
                      letterSpacing: '0px',
                      textAlign: 'center',
                      color: '#1A1F4D',
                      backgroundColor: '#FFFFFF'
                    }}
                  >
                    Premium Travel Experiences Since 2020
                  </span>

                  {/* Right Sparkling Star */}
                  <span style={{ color: '#D4AF37', fontSize: '16px' }}>✦</span>
                </div>
              </div>
              <div className="text-center mb-12">
                <h1
                  className="font-['Playfair_Display'] font-bold text-center mb-4"
                  style={{
                    fontSize: '55px',
                    lineHeight: '75px',
                    letterSpacing: '0px',
                    fontWeight: 700,
                    fontStyle: 'normal'
                  }}
                >
                  <span style={{ color: '#1A1F4DF2' }}>Extraordinary Journeys,<br />Unforgettable </span>
                  <span style={{ color: '#D38F0C' }}>Luxury.</span>
                </h1>
                <p
                  className="text-center"
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 500,
                    fontStyle: 'normal',
                    fontSize: '24px',
                    lineHeight: '35px',
                    letterSpacing: '0px',
                    color: '#000000'
                  }}
                >
                  Handpicked luxury travel experiences crafted around you
                </p>
              </div>
              <div className="mt-8 pb-5 pt-5 mb-8">
                <LuxuryFeatures />
              </div>

              <DashboardSearchCard
                activeTab={activeTab}
                onTabChange={setActiveTab}
                onFlightSearch={onFlightSearch}
              />
            </div>
          </div>
        </div>

        {/* Body Section - Results/Content */}
        <div className="bg-gray-50">
          {activeTab === 'flights' && <FlightsContent />}
          {activeTab === 'hotels' && <HotelsContent />}
          {activeTab === 'visa' && <VisaContent />}
          {activeTab === 'cabs' && <CabsContent />}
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