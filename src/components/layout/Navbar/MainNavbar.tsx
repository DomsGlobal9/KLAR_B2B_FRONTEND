import klar from '/logo/KLARBlue.png';
import { Link } from 'react-router-dom';
import React, { useState, useRef, useEffect } from 'react';
import ProfileDropdown from '@/components/ProfileComponents/ProfileDropdown';
import { Menu, User, Plane, Hotel, FileText, Shield, Calendar, Car } from 'lucide-react';

interface MainNavbarProps {
  activeService?: 'flights' | 'hotels' | 'visa' | 'insurance' | 'holiday' | 'cabs';
}

const MainNavbar: React.FC<MainNavbarProps> = ({ activeService = 'flights' }) => {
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
    { id: 'flights', name: 'Flights', path: '/dashboard', icon: Plane },
    { id: 'hotels', name: 'Hotels', path: '/dashboard', icon: Hotel },
    { id: 'visa', name: 'Visa', path: '/dashboard', icon: FileText },
    { id: 'insurance', name: 'Insurance', path: '/dashboard', icon: Shield },
    { id: 'holiday', name: 'Holiday', path: '/dashboard', icon: Calendar },
    { id: 'cabs', name: 'Cabs', path: '/dashboard', icon: Car },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 w-full bg-white p-3 z-50 flex justify-center pointer-events-none transition-transform duration-300 `}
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
        <Link to="/" className="flex-shrink-0 flex items-center gap-2 group mr-auto">
          <img
            src={klar}
            alt="Klar Travel"
            className="h-8 sm:h-10 lg:h-12 w-auto transition-transform duration-500 group-hover:scale-110"
          />
        </Link>

        {/* Desktop Navigation - Center Pill */}
        <div className="flex-1 hidden md:flex items-center justify-center">
          <div className="bg-gray-100/50 backdrop-blur-md rounded-full px-2 lg:px-3 py-1 lg:py-1.5 flex items-center gap-1 lg:gap-1.5 shadow-inner ring-1 ring-black/5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeService === item.id;

              return (
                <Link
                  key={item.id}
                  to={item.path}
                  className={`flex items-center gap-1.5 px-2 lg:px-4 py-1 lg:py-1.5 rounded-full transition-all duration-500 font-semibold group text-sm ${
                    active
                      ? 'text-white shadow-lg scale-105'
                      : 'text-gray-500 hover:text-white hover:bg-white/10'
                  }`}
                  style={{
                    backgroundColor: active ? '#1A1F4D' : 'transparent',
                  }}
                >
                  <Icon
                    size={14}
                    className={`transition-colors duration-500 sm:size-[16px] lg:size-[18px] ${
                      active ? 'text-white' : 'text-gray-500'
                    }`}
                  />
                  <span className="tracking-wide">{item.name}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right Action Pill & Dropdown */}
        <div className="relative flex items-center justify-end flex-shrink-0" ref={dropdownRef}>
          <div
            className="flex items-center gap-2 p-1.5 pr-3 bg-gray-50 border border-gray-200 rounded-full cursor-pointer hover:bg-white hover:shadow-md transition-all duration-300 group"
            onClick={() => setShowProfileDropdown(!showProfileDropdown)}
          >
            <div className="bg-gray-600 p-2 rounded-full cursor-pointer hover:bg-gray-700 transition-colors">
              <User size={18} className="text-white" />
            </div>
            <Menu className="w-5 h-5 text-gray-400 group-hover:text-gray-900 transition-colors" />
          </div>

          {showProfileDropdown && (
            <div className="absolute left-50    top-[0] z-[10]">
              <ProfileDropdown />
            </div>
          )}
        </div>
      </div>

      {/* Mobile Navigation - Bottom Bar */}
      <div className="md:hidden fixed bottom-4 left-4 right-4 pointer-events-auto z-50">
        <div className="bg-white/90 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl flex justify-around items-center h-12 px-1.5">
          {navItems.map((item) => {
            const active = activeService === item.id;
            const Icon = item.icon;

            return (
              <Link
                key={item.id}
                to={item.path}
                className={`flex flex-col items-center justify-center flex-1 h-full rounded-xl transition-all duration-300 ${
                  active ? 'text-white scale-105' : 'text-gray-400 hover:text-gray-900'
                }`}
                style={{
                  backgroundColor: active ? '#1A1F4D' : 'transparent',
                }}
              >
                <div className={`p-1.5 rounded-lg ${active ? 'bg-white/10' : ''}`}>
                  <Icon size={18} />
                </div>
                <span className="text-[8px] font-semibold mt-0.5 uppercase tracking-wider">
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
      `}</style>
    </nav>
  );
};

export default MainNavbar;
