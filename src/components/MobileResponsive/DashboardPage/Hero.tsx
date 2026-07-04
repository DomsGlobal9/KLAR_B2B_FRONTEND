import React, { useEffect, useState } from 'react';
import LandingBg from '../../../../public/images/MobileBg.png';
import FlightLogo from '../../../../public/logo/BrownFlight.png';
import CabLogo from '../../../../public/logo/BrownCab.png';
import ToursLogo from '../../../../public/logo/BrownTours.png';
import InsuranceLogo from '../../../../public/logo/BrownInsurance.png';
import VisaLogo from '../../../../public/logo/BrownVisa.png';
import DestinationsPage from '../DashboardPage/DestinationsPage';
import LuxurySection from './LuxurySection';
import JoinSection from './JoinSection';
import BottomNav from './BottomNav';
import { useNavigate } from 'react-router-dom';
import { Building2 } from 'lucide-react';

const Hero: React.FC = () => {
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [activeService, setActiveService] = useState<string | null>(null);

  const services = [
    { icon: FlightLogo, label: 'FLIGHTS', path: '/mobile-flight-search' },
    { icon: Building2, label: 'HOTELS', path: '/mobile-hotel-search', isComponent: true },
    { icon: CabLogo, label: 'CABS', path: '/mobile-cab-review' },
    { icon: ToursLogo, label: 'TOURS & PACKAGES', path: '/' },
    { icon: InsuranceLogo, label: 'INSURANCE', path: '/' },
    { icon: VisaLogo, label: 'VISA', path: '/Visa' },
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
            src={service.icon as string}
            alt={service.label}
            className={`w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 object-contain transition-all duration-300 ${
              isActive 
                ? 'brightness-100 invert-0' 
                : 'brightness-0 invert group-hover:brightness-100 group-hover:invert-0'
            }`}
          />
        )}
      </div>
      <span className={`text-[10px] sm:text-xs font-semibold text-center tracking-wider transition-colors duration-300 ${
        isActive ? 'text-[#4E0004]' : 'text-white/90 group-hover:text-[#4E0004]'
      }`}>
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



















// import React, { useEffect } from 'react';
// import LandingBg from '../../../../public/images/MobileBg.png';
// import FlightLogo from '../../../../public/logo/Flight2.png';
// import CabLogo from '../../../../public/logo/Cab.png';
// import ToursLogo from '../../../../public/logo/Tours.png';
// import InsuranceLogo from '../../../../public/logo/Insurance.png';
// import VisaLogo from '../../../../public/logo/Visa.png';
// import DestinationsPage from '../DashboardPage/DestinationsPage';
// import LuxurySection from './LuxurySection';
// import JoinSection from './JoinSection';
// import BottomNav from './BottomNav';
// import { useNavigate } from 'react-router-dom';
// import { Building2 } from 'lucide-react';

// const Hero: React.FC = () => {
//     const navigate = useNavigate();
//     const services = [
//         { icon: FlightLogo, label: 'FLIGHTS', path: '/mobile-flight-search' },
//         { icon: Building2, label: 'HOTELS', path: '/mobile-hotel-search', isComponent: true },
//         { icon: CabLogo, label: 'CABS', path: '/' },
//         { icon: ToursLogo, label: 'TOURS & PACKAGES', path: '/' },
//         { icon: InsuranceLogo, label: 'INSURANCE', path: '/' },
//         { icon: VisaLogo, label: 'VISA', path: '/Visa' }, 
//     ];

//     useEffect(() => {
//         // ✅ CHECK ALL POSSIBLE REDIRECT SOURCES
//         const redirectFromSession = sessionStorage.getItem('redirectAfterLogin');
//         const visaRedirectFromSession = sessionStorage.getItem('visaRedirectAfterLogin');
//         const redirectFromLocal = localStorage.getItem('redirectAfterLogin');
//         const visaRedirectFromLocal = localStorage.getItem('visaRedirectAfterLogin');
//         const redirectFromURL = new URLSearchParams(window.location.search).get('redirect');

//         // ✅ Determine if ANY redirect exists
//         const hasRedirect = 
//             redirectFromSession || 
//             visaRedirectFromSession ||
//             redirectFromLocal || 
//             visaRedirectFromLocal ||
//             redirectFromURL;

//         console.log('🔍 Hero mounted - Checking sessionStorage:', {
//             redirectAfterLogin: sessionStorage.getItem('redirectAfterLogin'),
//             visaRedirectAfterLogin: sessionStorage.getItem('visaRedirectAfterLogin'),
//         });

//         console.log('🔍 Hero mounted - Checking localStorage:', {
//             redirectAfterLogin: localStorage.getItem('redirectAfterLogin'),
//             visaRedirectAfterLogin: localStorage.getItem('visaRedirectAfterLogin'),
//         });

//         console.log('🔍 Redirect URL from query param:', redirectFromURL);
//         console.log('🔍 Has redirect?', hasRedirect);

//         // ✅ If we have a redirect, PRESERVE it and navigate
//         if (hasRedirect) {
//             console.log('⚠️ Redirect in progress - PRESERVING sessionStorage');
            
//             // Determine which redirect URL to use (priority: session > local > URL param)
//             const redirectUrl = 
//                 visaRedirectFromSession || 
//                 redirectFromSession || 
//                 visaRedirectFromLocal || 
//                 redirectFromLocal || 
//                 redirectFromURL;

//             console.log('📌 Redirect URL found:', redirectUrl);

//             // ✅ If we're not already on the target page, navigate
//             if (redirectUrl && redirectUrl !== window.location.pathname) {
//                 console.log('🔄 Redirecting to:', redirectUrl);
//                 // Use navigate instead of window.location.href for SPA navigation
//                 navigate(redirectUrl);
//             }
            
//             // ✅ IMPORTANT: Don't clear sessionStorage when redirect is pending
//             return;
//         }

//         // ✅ ONLY CLEAR if NO redirect is pending
//         console.log('🧹 No redirect pending - Clearing session storage');
        
//         // Keep only essential keys (you can add more if needed)
//         const keysToKeep: string[] = [
//             // Add any keys you want to preserve here
//             'user', // Example: if you store user data
//             'token', // Example: if you store auth token
//         ];

//         const allKeys = Object.keys(sessionStorage);

//         allKeys.forEach(key => {
//             if (!keysToKeep.includes(key)) {
//                 sessionStorage.removeItem(key);
//             }
//         });

//         console.log('📦 Remaining keys after cleanup:', Object.keys(sessionStorage));

//     }, [navigate]); // ✅ Added navigate to dependency array

//     const handleServiceClick = (path: string) => {
//         navigate(path);
//     };

//     return (
//         <>
//             {/* Hero Section */}
//             <section
//                 className="pt-24 pb-12 md:pt-32 md:pb-20 relative min-h-screen flex items-start"
//                 style={{
//                     backgroundImage: `url(${LandingBg})`,
//                     backgroundSize: 'cover',
//                     backgroundPosition: 'center',
//                     backgroundRepeat: 'no-repeat',
//                 }}
//             >
//                 <div className="absolute inset-0 bg-black/50"></div>

//                 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
//                     <div className="text-left max-w-2xl ml-0 md:ml-8 lg:ml-16">
//                         <div className="inline-block text-white px-4 py-1 rounded-full text-sm font-semibold mb-4">
//                             W E L C O M E , T R A V E L E R ! 👋 
//                         </div>

//                         <h1
//                             className="text-white mb-4"
//                             style={{
//                                 fontFamily: 'Playfair Display',
//                                 fontWeight: 700,
//                                 fontStyle: 'bold',
//                                 fontSize: '28px',
//                                 lineHeight: '35px',
//                                 letterSpacing: '0px',
//                                 verticalAlign: 'middle',
//                             }}
//                         >
//                             Extraordinary Journeys,
//                             <br />
//                             <span className="text-[#FFDEA5]">Unforgettable Luxury.</span>
//                         </h1>

//                         <p className="text-base sm:text-lg md:text-xl text-white/90 max-w-2xl mx-0 mb-8">
//                             Handpicked luxury travel experiences crafted around you.
//                         </p>
//                     </div>

//                     <div className="mt-8 md:mt-12 ml-0 md:ml-8 lg:ml-16">
//                         <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-6 gap-6 sm:gap-8 max-w-3xl">
//                             {services.map((service, index) => {
//                                 const IconComponent = service.isComponent ? (service.icon as React.ElementType) : null;
//                                 return (
//                                 <div
//                                     key={index}
//                                     onClick={() => handleServiceClick(service.path)}
//                                     className="flex flex-col items-center gap-2 cursor-pointer group"
//                                 >
//                                     <div className="flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-transparent rounded-full hover:bg-white transition border-2 border-white hover:border-[#4E0004] group-hover:scale-110 transition-transform duration-300">
//                                         {service.isComponent && IconComponent ? (
//                                             <IconComponent className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-white group-hover:text-[#4E0004] transition-colors duration-300" />
//                                         ) : (
//                                             <img
//                                                 src={service.icon as string}
//                                                 alt={service.label}
//                                                 className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 object-contain brightness-0 invert group-hover:brightness-100 group-hover:invert-0"
//                                             />
//                                         )}
//                                     </div>
//                                     <span className="text-[10px] sm:text-xs font-semibold text-white/90 text-center tracking-wider group-hover:text-[#4E0004]">
//                                         {service.label}
//                                     </span>
//                                 </div>
//                                 );
//                             })}
//                         </div>
//                     </div>
//                 </div>
//             </section>

//             {/* Destinations Section - Added below Hero */}
//             <DestinationsPage />
//             <LuxurySection />
//             <JoinSection />
//             <BottomNav />
//         </>
//     );
// };

// export default Hero;