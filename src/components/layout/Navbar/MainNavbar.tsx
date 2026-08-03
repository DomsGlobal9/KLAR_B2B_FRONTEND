import klar from '/logo/KLARBlue.png';
import { Link } from 'react-router-dom';
import React, { useState, useRef, useEffect } from 'react';
import ProfileDropdown from '@/components/ProfileComponents/ProfileDropdown';
import { User, Plane, Hotel, FileText, Shield, Calendar, Car } from 'lucide-react';

interface MainNavbarProps {
  activeService?: 'flights' | 'hotels' | 'visa' | 'insurance' | 'holiday' | 'cabs';
  isRelative?: boolean;
}

const MainNavbar: React.FC<MainNavbarProps> = ({ activeService = 'flights', isRelative = false }) => {
  // const location = useLocation();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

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

  const navItems = [
    { id: 'flights', name: 'Flights', path: '/dashboard?tab=flights', icon: Plane },
    { id: 'hotels', name: 'Hotels', path: '/dashboard?tab=hotels', icon: Hotel },
    { id: 'visa', name: 'Visa', path: '/dashboard?tab=visa', icon: FileText },
    { id: 'insurance', name: 'Insurance', path: '/dashboard?tab=insurance', icon: Shield },
    { id: 'holiday', name: 'Holiday', path: '/dashboard?tab=tours', icon: Calendar },
    { id: 'cabs', name: 'Cabs', path: '/dashboard?tab=cabs', icon: Car },
  ];

  return (
    <nav
      className={`${isRelative ? 'relative' : 'fixed'} top-0 left-0 w-full bg-white p-3 z-50 flex justify-center pointer-events-none transition-transform duration-300`}
    >
      <div
        className="flex items-center pointer-events-auto bg-white/90 backdrop-blur-md px-2 sm:px-4 lg:px-6"
        style={{
          width: '100%',
          maxWidth: '1215px',
          height: '58px',
        }}
      >
        {/* Logo */}
        <Link to="/dashboard" className="flex-shrink-0 flex items-center gap-2 group mr-auto">
          <img
            src={klar}
            alt="Klar Travel"
            className="h-7 sm:h-8 lg:h-10 xl:h-12 w-auto transition-transform duration-500 group-hover:scale-110"
          />
        </Link>

        {/* Desktop Navigation - Center Pill */}
        <div className="flex-1 hidden md:flex items-center justify-center">
          <div className="bg-gray-100/50 backdrop-blur-md rounded-full px-2 lg:px-3 py-1 lg:py-1.5 flex items-center gap-1 lg:gap-1.5 shadow-inner ring-1 ring-black/5 overflow-x-auto scrollbar-hide">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeService === item.id;

              return (
                <Link
                  key={item.id}
                  to={item.path}
                  className={`flex items-center gap-1 lg:gap-2 px-3 lg:px-6 py-2 lg:py-3 rounded-full transition-all duration-500 font-semibold group whitespace-nowrap ${active
                    ? 'text-white shadow-lg scale-105'
                    : 'text-gray-500 hover:text-[#1A1F4D] hover:bg-[#1A1F4D]/10'
                    }`}
                  style={{
                    backgroundColor: active ? '#1A1F4D' : 'transparent',
                    fontSize: 'clamp(0.7rem, 1vw, 0.9rem)',
                  }}
                >
                  <Icon
                    size={16}
                    className={`transition-colors duration-500 ${active ? 'text-white' : 'text-gray-500 group-hover:text-[#1A1F4D]'
                      }`}
                  />
                  <span className="tracking-wide hidden sm:inline">{item.name}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right Action - User Icon only */}
        <div className="relative flex items-center justify-end flex-shrink-0" ref={dropdownRef}>
          <div
            className="bg-gray-600 p-2 rounded-full cursor-pointer hover:bg-gray-700 transition-colors"
            onClick={() => setShowProfileDropdown(!showProfileDropdown)}
          >
            <User size={18} className="text-white" />
          </div>

          {showProfileDropdown && (
            <div className="absolute right-0 top-[calc(100%+8px)] z-[10]">
              <ProfileDropdown />
            </div>
          )}
        </div>
      </div>

      {/* Mobile Navigation - Bottom Bar */}
      <div className="md:hidden fixed bottom-4 left-4 right-4 pointer-events-auto z-50">
        <div className="bg-white/90 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl flex justify-around items-center h-12 px-1.5 overflow-x-auto scrollbar-hide">
          {navItems.map((item) => {
            const active = activeService === item.id;
            const Icon = item.icon;

            return (
              <Link
                key={item.id}
                to={item.path}
                className={`flex flex-col items-center justify-center flex-shrink-0 px-2 h-full rounded-2xl transition-all duration-300 ${active ? 'text-white scale-110' : 'text-gray-400 hover:text-[#1A1F4D]'
                  }`}
                style={{
                  backgroundColor: active ? '#1A1F4D' : 'transparent',
                  minWidth: '50px',
                }}
              >
                <div className={`p-1.5 rounded-lg ${active ? 'bg-white/10' : ''}`}>
                  <Icon size={18} />
                </div>
                <span className="text-[8px] font-semibold mt-0.5 uppercase tracking-wider whitespace-nowrap">
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes slideIn {
          from { transform: translateY(-10px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-slide-in {
          animation: slideIn 0.3s ease-out forwards;
        }
        
        /* Hide scrollbar for Chrome, Safari and Opera */
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        
        /* Hide scrollbar for IE, Edge and Firefox */
        .scrollbar-hide {
          -ms-overflow-style: none;  /* IE and Edge */
          scrollbar-width: none;  /* Firefox */
        }
      `}</style>
    </nav>
  );
};

export default MainNavbar;