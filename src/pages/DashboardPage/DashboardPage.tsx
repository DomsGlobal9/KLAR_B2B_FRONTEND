import { useState, useRef, useEffect } from 'react';
import FlightsContent from '../../features/flights/components/FlightsContent';
import HotelsContent from '../../features/hotels/components/HotelsContent';
import VisaContent from '../../features/visa/components/VisaContent';
import DashboardSearchCard from '../../components/DashboardComponents/DashboardSerachCard';
import { useAuth } from '../../features/authentication/hooks/useAuth';
import { Menu, User } from 'lucide-react';
// import ProfileDropdown2 from '../../components/ProfileComponents/profiledropdown2';
import { useNavigate } from 'react-router-dom';
import ProfileDropdown from '../../components/ProfileComponents/ProfileDropdown';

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
  const userIconRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Main Content with Blur Effect */}
      <div className={`transition-all duration-300 `}>
        {/* Header Section with Airplane Wing Background */}
        <div className="relative overflow-hidden">
          {/* Background Image - Airplane Wing Sunset */}
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: 'url(/images/airplane-wing-sky.jpg)',
            }}
          />
          {/* Gradient overlay for better text readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-blue-900/40 via-purple-900/30 to-pink-900/40" />

          <div className="relative z-10">
            <nav className="relative z-50 bg-transparent backdrop-blur-sm">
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
                    <img src="/images/klar-logo.png" alt="Klar Travel" className="h-12 w-auto" />
                  </div>

                  <div className="flex items-center gap-8">
                    <button className="text-white hover:text-gray-200 transition-colors font-medium"
                      onClick={() => navigate('/contact-us')}
                    >
                      Contact Us
                    </button>
                    <button className="text-white hover:text-gray-200 transition-colors font-medium">
                      About Us
                    </button>
                    {user ? (
                      // Add relative positioning to the container
                      <div className="relative" ref={dropdownRef}>
                        <div
                          className="flex items-center gap-2 p-1.5 pr-3 border border-gray-100 rounded-full cursor-pointer hover:bg-white hover:shadow-md transition-all duration-300 group"
                        >
                          <div 
                            className="bg-gray-600 p-2 rounded-full cursor-pointer hover:bg-gray-700 transition-colors"
                            onClick={() => navigate('/settings')}
                          >
                            <User size={18} className="text-white" />
                          </div>
                          <div
                            onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                            className="cursor-pointer"
                          >
                            <Menu className="w-5 h-5 text-gray-400 group-hover:text-gray-900 transition-colors" />
                          </div>
                        </div>

                        {showProfileDropdown && (
                          <div className="absolute right-0 top-full mt-2 w-72 z-50">
                            <ProfileDropdown onLogout={onLogout} />
                          </div>
                        )}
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
                </div>
              </div>
            </nav>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20">
              <div className="text-center mb-12">
                <h1 className="text-5xl font-bold text-white mb-4">Your Journey Begins Here</h1>
                <p className="text-xl text-white/90">
                  Discover amazing destinations and create unforgettable memories
                </p>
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
        </div>
      </div>
    </div>
  );
}





// import { useState, useRef, useEffect } from 'react';
// import FlightsContent from '../../features/flights/components/FlightsContent';
// import HotelsContent from '../../features/hotels/components/HotelsContent';
// import VisaContent from '../../features/visa/components/VisaContent';
// import DashboardSearchCard from '../../components/DashboardComponents/DashboardSerachCard';
// import { useAuth } from '../../features/authentication/hooks/useAuth';
// import { Menu, User } from 'lucide-react';
// import ProfileDropdown2 from '../../components/ProfileComponents/profiledropdown2';
// import { useNavigate } from 'react-router-dom';
// import ProfileDropdown from '@/components/ProfileComponents/ProfileDropdown';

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
//   const [activeTab, setActiveTab] = useState('flights');
//   const { user } = useAuth();
//   const [showProfileDropdown, setShowProfileDropdown] = useState(false);
//   const dropdownRef = useRef<HTMLDivElement>(null);
//   const userIconRef = useRef<HTMLDivElement>(null);
//   const navigate = useNavigate();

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

//   return (
//     <div className="min-h-screen bg-gray-50">
//       {/* Main Content with Blur Effect */}
//       <div className={`transition-all duration-300 `}>
//         {/* Header Section with Airplane Wing Background */}
//         <div className="relative overflow-hidden">
//           {/* Background Image - Airplane Wing Sunset */}
//           <div
//             className="absolute inset-0 bg-cover bg-center bg-no-repeat"
//             style={{
//               backgroundImage: 'url(/images/airplane-wing-sky.jpg)',
//             }}
//           />
//           {/* Gradient overlay for better text readability */}
//           <div className="absolute inset-0 bg-gradient-to-b from-blue-900/40 via-purple-900/30 to-pink-900/40" />

//           <div className="relative z-10">
//             <nav className="bg-transparent backdrop-blur-sm">
//               <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//                 <div className="flex justify-between items-center h-20">
//                   <div className="flex items-center gap-12">
//                     {/* <button className="text-white hover:text-gray-200 transition-colors font-medium">
//                       Destinations
//                     </button>
//                     <button className="text-white hover:text-gray-200 transition-colors font-medium">
//                       Experiences
//                     </button> */}
//                   </div>

//                   <div className="absolute left-1/2 transform -translate-x-1/2">
//                     <img src="/images/klar-logo.png" alt="Klar Travel" className="h-12 w-auto" />
//                   </div>

//                   <div className="flex items-center gap-8">
//                     <button className="text-white hover:text-gray-200 transition-colors font-medium"
//                       onClick={() => navigate('/contact-us')}
//                     >
//                       Contact Us
//                     </button>
//                     <button className="text-white hover:text-gray-200 transition-colors font-medium">
//                       About Us
//                     </button>
//                     {user ? (

//                       <div>
//                         <div
//                           className="flex items-center gap-2 p-1.5 pr-3 border border-gray-100 rounded-full cursor-pointer hover:bg-white hover:shadow-md transition-all duration-300 group"

//                         >
//                           <div className="bg-gray-600 p-2 rounded-full cursor-pointer hover:bg-gray-700 transition-colors"
//                             onClick={() => console.log("clicked")}>
//                             <User size={18} className="text-white" />
//                           </div>
//                           <div
//                             onClick={() => setShowProfileDropdown(!showProfileDropdown)}
//                           >
//                             <Menu className="w-5 h-5 text-gray-400 group-hover:text-gray-900 transition-colors" />
//                           </div>

//                         </div>

//                         {showProfileDropdown && (
//                           <div className="absolute right-0 top-full mt-4 w-64 animate-in fade-in slide-in-from-top-2 duration-300">
//                             <ProfileDropdown />
//                           </div>
//                         )}
//                       </div>



//                       // <div className="relative" ref={dropdownRef}>
//                       //   <div
//                       //     className="bg-gray-600 p-2 rounded-full cursor-pointer hover:bg-gray-700 transition-colors"
//                       //     onClick={() => setShowProfileDropdown(!showProfileDropdown)}
//                       //   >
//                       //     <User className="w-5 h-5 text-white" />
//                       //   </div>
//                       //   {showProfileDropdown && (
//                       //     <div className="absolute right-0 top-full mt-4 w-64 animate-in fade-in slide-in-from-top-2 duration-300 z-50">
//                       //       <ProfileDropdown onLogout={onLogout} />
//                       //     </div>
//                       //   )}
//                       // </div>

//                     ) : (
//                       <button
//                         onClick={onLogout}
//                         className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-md font-medium transition-colors"
//                       >
//                         Login | Create Account
//                       </button>
//                     )}
//                   </div>
//                 </div>
//               </div>
//             </nav>

//             <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20">
//               <div className="text-center mb-12">
//                 <h1 className="text-5xl font-bold text-white mb-4">Your Journey Begins Here</h1>
//                 <p className="text-xl text-white/90">
//                   Discover amazing destinations and create unforgettable memories
//                 </p>
//               </div>

//               <DashboardSearchCard
//                 activeTab={activeTab}
//                 onTabChange={setActiveTab}
//                 onFlightSearch={onFlightSearch}
//               />
//             </div>
//           </div>
//         </div>

//         {/* Body Section - Results/Content */}
//         <div className="bg-gray-50">
//           {activeTab === 'flights' && <FlightsContent />}
//           {activeTab === 'hotels' && <HotelsContent />}
//           {activeTab === 'visa' && <VisaContent />}
//         </div>
//       </div >

//       {/* User Icon and Dropdown - Positioned above the blur */}
//       {/* {user && (
//         <div
//           ref={dropdownRef}
//           className="fixed top-[72px] right-8 z-50"
//           style={{
//             position: 'fixed',
//             top: 25,
//             right: 120
//           }}
//         >
//           <div
//             className="bg-gray-600 p-2 rounded-full cursor-pointer hover:bg-gray-700 transition-colors "
//             onClick={() => setShowProfileDropdown(!showProfileDropdown)}
//           >
//             <User className="w-5 h-5 text-white" />
//           </div>
//           {showProfileDropdown && (
//             <div className="absolute right-0 mt-2">
//               <ProfileDropdown2 />
//             </div>
//           )}
//         </div>
//       )} */}
//     </div >
//   );
// }