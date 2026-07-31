import React, { useState, useEffect } from 'react';
import LandingBg from '/images/MobileBg.png';
import FlightLogo from '/logo/FlightLogo2.png';
import CabLogo from '/logo/CabLogo2.png';
import ToursLogo from '/logo/TourLogo2.png';
import InsuranceLogo from '/logo/InsuranceLogo2.png';
import VisaLogo from '/logo/VisaLogo2.png';
import FlightLogo3 from '/logo/FlightLogo3.png';
import CabLogo3 from '/logo/CabLogo3.png';
import ToursLogo3 from '/logo/TourLogo3.png';
import InsuranceLogo3 from '/logo/InsuranceLogo3.png';
import VisaLogo3 from '/logo/VisaLogo3.png';
import DestinationsPage from '../DashboardPage/DestinationsPage';
import LuxurySection from './LuxurySection';
import JoinSection from './JoinSection';
import BottomNav from './BottomNav';
import { useNavigate } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import ChartersIcon from "/logo/charters_icon.png"
import CharterWhiteIcon from "/logo/charters_white_icon.png"
import CruiseIcon from "/logo/cruise_img.png"
import CruiseWhiteIcon from "/logo/cruise_white_icon.png"
import PassportIcon from "/logo/passport_icon.png"
import PassportWhiteIcon from "/logo/passport_white_icon.png"

const Hero: React.FC = () => {
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [activeService, setActiveService] = useState<string | null>(null);

  const services = [
    { 
      icon: FlightLogo, 
      iconHover: FlightLogo3,
      label: 'FLIGHTS', 
      path: '/mobile-flight-search' 
    },
    { 
      icon: Building2, 
      label: 'HOTELS', 
      path: '/mobile-hotel-search', 
      isComponent: true 
    },
    { 
      icon: CabLogo, 
      iconHover: CabLogo3,
      label: 'CABS', 
      path: '/mobile-cab-review' 
    },
    { 
      icon: ToursLogo, 
      iconHover: ToursLogo3,
      label: 'TOURS & PACKAGES', 
      path: '/mobile/tours-search' 
    },
    { 
      icon: InsuranceLogo, 
      iconHover: InsuranceLogo3,
      label: 'INSURANCE', 
      path: '/mobile-insurance-search' 
    },
    { 
      icon: VisaLogo, 
      iconHover: VisaLogo3,
      label: 'VISA', 
      path: '/visa-mobile-search' 
    },
    {
      label: 'CHARTESRS',
      path: '/mobile-charters-search',
      icon: CharterWhiteIcon,
      iconHover: ChartersIcon,
    },
    {
      label: 'CRUISE',
      path: '/mobile-cruise-search',
      icon: CruiseWhiteIcon,
      iconHover: CruiseIcon,
    },
    {
      label: 'PASSPORT',
      path: '/mobile-passport-search',
      icon: PassportWhiteIcon,
      iconHover: PassportIcon,
    },
  ];

  // Handle window resize to detect mobile screen
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleServiceClick = (path: string, label: string) => {
    setActiveService(label);
    navigate(path);
  };

  return (
    <>
      {/* Hero Section */}
      <section
        className="pt-24 pb-12 md:pt-32 md:pb-20 relative min-h-screen flex items-start"
        style={{
          backgroundImage: `url(${LandingBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <div className="absolute inset-0 bg-black/50"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="text-left max-w-2xl ml-0 md:ml-8 lg:ml-16">
            <div className="inline-block text-white px-4 py-1 rounded-full text-sm font-semibold mb-4">
              W E L C O M E , T R A V E L E R ! 👋
            </div>

            <h1
              className="text-white mb-4"
              style={{
                fontFamily: 'Playfair Display',
                fontWeight: 700,
                fontStyle: 'bold',
                fontSize: '28px',
                lineHeight: '35px',
                letterSpacing: '0px',
                verticalAlign: 'middle',
              }}
            >
              Extraordinary Journeys,
              <br />
              <span className="text-[#FFDEA5]">Unforgettable Luxury.</span>
            </h1>

            <p className="text-base sm:text-lg md:text-xl text-white/90 max-w-2xl mx-0 mb-8">
              Handpicked luxury travel experiences crafted around you.
            </p>
          </div>

          <div className="mt-8 md:mt-12 ml-0 md:ml-8 lg:ml-16">
            <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-6 gap-6 sm:gap-8 max-w-3xl">
              {services.map((service, index) => {
                const IconComponent = service.isComponent ? (service.icon as React.ElementType) : null;
                const isActive = activeService === service.label;
                // Determine which icon to show
                const iconToShow = isActive && service.iconHover ? service.iconHover : service.icon;

                return (
                  <div
                    key={index}
                    onClick={() => handleServiceClick(service.path, service.label)}
                    onMouseEnter={() => setActiveService(service.label)}
                    onMouseLeave={() => setActiveService(null)}
                    className="flex flex-col items-center gap-2 cursor-pointer group"
                  >
                    <div
                      className={`flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full transition-all duration-300 border-2 ${
                        isActive
                          ? 'bg-white border-[#4E0004]'
                          : 'bg-transparent border-white hover:bg-white hover:border-[#4E0004]'
                      } group-hover:scale-110 transition-transform duration-300`}
                    >
                      {service.isComponent && IconComponent ? (
                        <IconComponent
                          className={`w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 transition-colors duration-300 ${
                            isActive ? 'text-[#4E0004]' : 'text-white group-hover:text-[#4E0004]'
                          }`}
                        />
                      ) : (
                        <img
                          src={iconToShow as string}
                          alt={service.label}
                          className={`w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 object-contain transition-all duration-300 ${
                            isActive 
                              ? '' // Logo3 is already brown, no filters needed
                              : 'brightness-0 invert group-hover:brightness-100 group-hover:invert-0' // Logo2 is white with filters
                          }`}
                        />
                      )}
                    </div>
                    <span
                      className={`text-[10px] sm:text-xs font-semibold text-center tracking-wider transition-colors duration-300 ${
                        isActive ? 'text-[#4E0004]' : 'text-white/90 group-hover:text-[#4E0004]'
                      }`}
                    >
                      {service.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Destinations Section - Added below Hero */}
      <DestinationsPage />
      <LuxurySection />
      <JoinSection />
      <BottomNav />
    </>
  );
};

export default Hero;