import { useState, useRef, useEffect } from 'react';
import FlightsContent from '../../features/flights/components/FlightsContent';
import HotelsContent from '../../features/hotels/components/HotelsContent';
import VisaContent from '../../features/visa/components/VisaContent';
import CabsContent from '../../features/cabs/components/CabsContent';
import DashboardSearchCard from '../../components/DashboardComponents/DashboardSearchCard/index';
import BottomNav from '../../components/layout/BottomNav';
import { useAuth } from '../../features/authentication/hooks/useAuth';
import { User, Plane, Building2, Umbrella, ShieldCheck, ShieldAlert, Car } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ProfileDropdown from '@/components/ProfileComponents/ProfileDropdown';
import { ROUTES } from '../../routes/routes.config';
import BackGroundImage from '../../../public/images/LandingPage.png';
import LuxuryFeatures from '@/features/flights/components/LuxuryFeatures';
import HomePage from '../../components/MobileResponsive/DashboardPage/HomePage';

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
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  
  const [activeTab, setActiveTab] = useState(tabParam || 'flights');
  const [isSearchMode, setIsSearchMode] = useState(!!tabParam);
  const { user } = useAuth();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab) {
      setActiveTab(tab);
      setIsSearchMode(true);
    }
  }, [searchParams]);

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

  /**
   * Desktop Content Component
   * @returns 
   */
  const DesktopContent = () => (
    <div className="hidden md:block">
      {activeTab === 'flights' && <FlightsContent />}
      {activeTab === 'hotels' && <HotelsContent />}
      {activeTab === 'visa' && <VisaContent />}
      {activeTab === 'cabs' && <CabsContent />}
    </div>
  );

  /**
   * Header Component
   * @returns 
   */
  const Header = () => (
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
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 700,
                      fontSize: '14px',
                      lineHeight: '20px'
                    }}
                  >
                    Login
                  </button>
                  <button
                    onClick={() => navigate(ROUTES.SIGNUP)}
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
        {/* Premium Travel Experiences Badge */}
        <div className="text-center mb-6 flex justify-center">
          <div className="inline-block text-[#D38F0C] font-medium tracking-wider px-6 py-2 rounded-full bg-white shadow-sm">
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

        {/* Search Card Container */}
        <div className="relative mt-4 hidden md:block">
          <DashboardSearchCard
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onFlightSearch={onFlightSearch}
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile View - Show HomePage */}
      <div className="md:hidden">
        <HomePage />
      </div>

      {/* Desktop View */}
      <div className="hidden md:block">
        {/* Header Section with Airplane Wing Background */}
        <div className="relative">
          {/* Background Image - Airplane Wing Sunset */}
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url(${BackGroundImage})`,
            }}
          />
          
          <Header />
        </div>

        {/* Body Section - Results/Content */}
        <div className="bg-gray-50">
          {/* Desktop Content */}
          <DesktopContent />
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















// import { useState, useRef, useEffect } from 'react';
// import FlightsContent from '../../features/flights/components/FlightsContent';
// import HotelsContent from '../../features/hotels/components/HotelsContent';
// import VisaContent from '../../features/visa/components/VisaContent';
// import CabsContent from '../../features/cabs/components/CabsContent';
// import DashboardSearchCard from '../../components/DashboardComponents/DashboardSearchCard/index';
// import BottomNav from '../../components/layout/BottomNav';
// import { useAuth } from '../../features/authentication/hooks/useAuth';
// import { User, Plane, Building2, Umbrella, ShieldCheck, ShieldAlert, Car } from 'lucide-react';
// import { useNavigate, useSearchParams } from 'react-router-dom';
// import ProfileDropdown from '@/components/ProfileComponents/ProfileDropdown';
// import { ROUTES } from '../../routes/routes.config';
// import BackGroundImage from '../../../public/images/LandingPage.png';
// import LuxuryFeatures from '@/features/flights/components/LuxuryFeatures';

// interface DashboardProps {
//   onLogout: () => void;
//   onFlightSearch?: (params: {
//     tripType: string;
//     from?: string;
//     to?: string;
//     departureDate?: string;
//     returnDate?: string;
//     travelers: string;
//     class: string;
//     fareType: string;
//     travelerDetails?: any;
//     segments?: any[];
//   }) => void;
// }

// export default function Dashboard({ onLogout, onFlightSearch }: DashboardProps) {
//   const [searchParams] = useSearchParams();
//   const tabParam = searchParams.get('tab');
  
//   const [activeTab, setActiveTab] = useState(tabParam || 'flights');
//   const [isSearchMode, setIsSearchMode] = useState(!!tabParam);
//   const { user } = useAuth();
//   const [showProfileDropdown, setShowProfileDropdown] = useState(false);
//   const dropdownRef = useRef<HTMLDivElement>(null);
//   const navigate = useNavigate();

//   useEffect(() => {
//     const tab = searchParams.get('tab');
//     if (tab) {
//       setActiveTab(tab);
//       setIsSearchMode(true);
//     }
//   }, [searchParams]);

//   useEffect(() => {
//     if (user) {
//       const pendingSearch = sessionStorage.getItem('pendingFlightSearch');
//       if (pendingSearch) {
//         try {
//           const { params } = JSON.parse(pendingSearch);
//           onFlightSearch?.(params);
//           sessionStorage.removeItem('pendingFlightSearch');
//         } catch (error) {
//           console.error('Error recovering pending search:', error);
//           sessionStorage.removeItem('pendingFlightSearch');
//         }
//       }
//     }
//   }, [user, onFlightSearch]);

//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
//         setShowProfileDropdown(false);
//       }
//     };

//     if (showProfileDropdown) {
//       document.addEventListener('mousedown', handleClickOutside);
//     }

//     return () => {
//       document.removeEventListener('mousedown', handleClickOutside);
//     };
//   }, [showProfileDropdown]);

//   // Mobile Service Icons Configuration
//   const serviceIcons = [
//     { key: 'flights', label: 'Flights', icon: Plane },
//     { key: 'hotels', label: 'Hotels', icon: Building2 },
//     { key: 'visa', label: 'Visa', icon: ShieldCheck },
//     { key: 'tours', label: 'Tours & Packages', icon: Umbrella },
//     { key: 'insurance', label: 'Insurance', icon: ShieldAlert },
//     { key: 'cabs', label: 'Cabs', icon: Car },
//   ];

//   /**
//    * Mobile Service Icons Component
//    * @returns 
//    */
//   const MobileServiceIcons = () => (
//     <div 
//       className={`grid grid-cols-3 gap-y-[40px] gap-x-4 mb-10 md:hidden justify-items-center mx-auto transition-opacity duration-300 ${isSearchMode ? 'hidden opacity-0' : 'opacity-100'}`}
//       style={{ width: '100%', maxWidth: '350px', height: '216px' }}
//     >
//       {serviceIcons.map((tab) => (
//         <button
//           key={tab.key}
//           onClick={() => {
//             setActiveTab(tab.key);
//             setIsSearchMode(true);
//           }}
//           className="flex flex-col items-center gap-3"
//         >
//           <div
//             className={`w-[64px] h-[64px] rounded-full flex items-center justify-center border transition-all ${
//               activeTab === tab.key && !isSearchMode
//                 ? 'bg-white/20 border-white text-white shadow-[0_0_15px_rgba(255,255,255,0.3)]'
//                 : 'bg-[#1a1a1a]/60 border-white/20 text-white backdrop-blur-md hover:bg-black/50'
//             }`}
//           >
//             <tab.icon className="w-6 h-6" />
//           </div>
//           <span className={`text-xs font-semibold tracking-wide ${activeTab === tab.key && !isSearchMode ? 'text-white' : 'text-gray-200'}`}>
//             {tab.label}
//           </span>
//         </button>
//       ))}
//     </div>
//   );

//   /**
//    * Mobile Back/Close Button Component
//    * @returns 
//    */
//   const MobileBackButton = () => {
//     const getActiveIcon = () => {
//       const activeService = serviceIcons.find(tab => tab.key === activeTab);
//       return activeService ? <activeService.icon className="w-6 h-6 text-[#5b191a]" /> : <Plane className="w-6 h-6 text-[#5b191a]" />;
//     };

//     return (
//       <button 
//         onClick={() => setIsSearchMode(false)}
//         className="md:hidden absolute -top-5 right-2 z-50 bg-white rounded-full p-2 shadow-xl hover:bg-gray-50 transition-colors"
//       >
//         {getActiveIcon()}
//       </button>
//     );
//   };

//   /**
//    * Mobile Content Component
//    * @returns 
//    */
//   // const MobileContent = () => {
//   //   if (isSearchMode) {
//   //     return (
//   //       <div className="block">
//   //         {activeTab === 'flights' && <FlightsContent />}
//   //         {activeTab === 'hotels' && <HotelsContent />}
//   //         {activeTab === 'visa' && <VisaContent />}
//   //         {activeTab === 'cabs' && <CabsContent />}
//   //       </div>
//   //     );
//   //   }
    
//   //   // Mobile landing content when not in search mode
//   //   return (
//   //     <div className="md:hidden">
//   //       {/* Mobile landing content - removed MobileLandingContent */}
//   //       <div className="p-4 text-center">
//   //         <p className="text-gray-600">Select a service above to get started</p>
//   //       </div>
//   //     </div>
//   //   );
//   // };

//   /**
//    * Desktop Content Component
//    * @returns 
//    */
//   const DesktopContent = () => (
//     <div className="hidden md:block">
//       {activeTab === 'flights' && <FlightsContent />}
//       {activeTab === 'hotels' && <HotelsContent />}
//       {activeTab === 'visa' && <VisaContent />}
//       {activeTab === 'cabs' && <CabsContent />}
//     </div>
//   );

//   /**
//    * Header Component
//    * @returns 
//    */
//   const Header = () => (
//     <div className="relative z-10">
//       <nav className="bg-transparent backdrop-blur-sm">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex justify-between items-center h-20">
//             <div className="flex items-center gap-12">
//             </div>

//             <div className="absolute left-14 top-1/2 transform -translate-y-1/2">
//               <img src="/logo/klarLogo.png" alt="Klar Travel" className="h-12 w-auto" />
//             </div>

//             <div className="flex items-center gap-8">
//               <button
//                 className="hover:text-gray-600 transition-colors font-medium"
//                 onClick={() => navigate('/contact-us')}
//                 style={{
//                   fontFamily: 'Inter, sans-serif',
//                   fontWeight: 700,
//                   fontStyle: 'normal',
//                   fontSize: '15px',
//                   lineHeight: '20px',
//                   letterSpacing: '0px',
//                   color: '#000000'
//                 }}
//               >
//                 Contact Us
//               </button>
//               <button
//                 className="hover:text-gray-600 transition-colors font-medium"
//                 onClick={() => navigate('/about-us')}
//                 style={{
//                   fontFamily: 'Inter, sans-serif',
//                   fontWeight: 700,
//                   fontStyle: 'normal',
//                   fontSize: '15px',
//                   lineHeight: '20px',
//                   letterSpacing: '0px',
//                   color: '#000000'
//                 }}
//               >
//                 About Us
//               </button>
//               {user ? (
//                 <div className="relative" ref={dropdownRef}>
//                   <div
//                     className="bg-gray-600 p-2 rounded-full cursor-pointer hover:bg-gray-700 transition-colors"
//                     onClick={() => setShowProfileDropdown(!showProfileDropdown)}
//                   >
//                     <User className="w-5 h-5 text-white" />
//                   </div>
//                 </div>
//               ) : (
//                 <div className="flex items-center gap-3">
//                   <button
//                     onClick={() => navigate(ROUTES.LOGIN)}
//                     className="px-6 py-2 rounded-md font-medium transition-colors"
//                     style={{
//                       backgroundColor: 'transparent',
//                       color: '#1A1F4D',
//                       fontFamily: 'Inter, sans-serif',
//                       fontWeight: 700,
//                       fontSize: '14px',
//                       lineHeight: '20px'
//                     }}
//                   >
//                     Login
//                   </button>
//                   <button
//                     onClick={() => navigate(ROUTES.SIGNUP)}
//                     className="px-6 py-2 rounded-md font-medium transition-colors"
//                     style={{
//                       backgroundColor: '#600505',
//                       color: '#FFFFFF',
//                       fontFamily: 'Inter, sans-serif',
//                       fontWeight: 600,
//                       fontSize: '14px',
//                       lineHeight: '20px'
//                     }}
//                   >
//                     Sign Up
//                   </button>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </nav>

//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -pt-4 pb-20">
//         {/* Premium Travel Experiences Badge */}
//         <div className="text-center mb-6 flex justify-center">
//           <div className="inline-block text-[#D38F0C] font-medium tracking-wider px-6 py-2 rounded-full bg-white shadow-sm">
//             <span style={{ color: '#D4AF37', fontSize: '16px' }}>✦</span>
//             <span
//               className="inline-block font-medium"
//               style={{
//                 fontFamily: 'Inter, sans-serif',
//                 fontWeight: 500,
//                 fontStyle: 'normal',
//                 fontSize: '16px',
//                 lineHeight: '20px',
//                 letterSpacing: '0px',
//                 textAlign: 'center',
//                 color: '#1A1F4D',
//                 backgroundColor: '#FFFFFF'
//               }}
//             >
//               Premium Travel Experiences Since 2020
//             </span>
//             <span style={{ color: '#D4AF37', fontSize: '16px' }}>✦</span>
//           </div>
//         </div>

//         <div className="text-center mb-12">
//           <h1
//             className="font-['Playfair_Display'] font-bold text-center mb-4"
//             style={{
//               fontSize: '55px',
//               lineHeight: '75px',
//               letterSpacing: '0px',
//               fontWeight: 700,
//               fontStyle: 'normal'
//             }}
//           >
//             <span style={{ color: '#1A1F4DF2' }}>Extraordinary Journeys,<br />Unforgettable </span>
//             <span style={{ color: '#D38F0C' }}>Luxury.</span>
//           </h1>
//           <p
//             className="text-center"
//             style={{
//               fontFamily: 'Inter, sans-serif',
//               fontWeight: 500,
//               fontStyle: 'normal',
//               fontSize: '24px',
//               lineHeight: '35px',
//               letterSpacing: '0px',
//               color: '#000000'
//             }}
//           >
//             Handpicked luxury travel experiences crafted around you
//           </p>
//         </div>

//         <div className="mt-8 pb-5 pt-5 mb-8">
//           <LuxuryFeatures />
//         </div>

//         {/* Mobile Service Icons */}
//         {/* <MobileServiceIcons /> */}

//         {/* Search Card Container */}
//         {/* <div className={`relative ${!isSearchMode ? 'hidden md:block' : 'mt-4 animate-fade-in'}`}> */}
//         <div className="relative mt-4">
//           {isSearchMode && <MobileBackButton />}
//           <DashboardSearchCard
//             activeTab={activeTab}
//             onTabChange={setActiveTab}
//             onFlightSearch={onFlightSearch}
//           />
//         </div>
//       </div>
//     </div>
//   );

//   return (
//     <div className="min-h-screen bg-gray-50">
//       {/* Main Content */}
//       <div>
//         {/* Header Section with Airplane Wing Background */}
//         <div className="relative">
//           {/* Background Image - Airplane Wing Sunset */}
//           <div
//             className="absolute inset-0 bg-cover bg-center bg-no-repeat"
//             style={{
//               backgroundImage: `url(${BackGroundImage})`,
//             }}
//           />
          
//           <Header />
//         </div>

//         {/* Body Section - Results/Content */}
//         <div className="bg-gray-50">
//           {/* Mobile Content */}
//           {/* <MobileContent /> */}
          
//           {/* Desktop Content */}
//           <DesktopContent />
//         </div>
//       </div>

//       {user && <BottomNav />}

//       {/* Dropdown - Rendered at root level with higher z-index */}
//       {showProfileDropdown && user && (
//         <div
//           className="fixed top-8 right-8 z-50"
//           ref={dropdownRef}
//         >
//           <ProfileDropdown onLogout={onLogout} />
//         </div>
//       )}
//     </div>
//   );
// }