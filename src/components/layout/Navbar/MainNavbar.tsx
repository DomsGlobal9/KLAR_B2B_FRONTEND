import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import klar from '/logo/klarLogo.png';
import ProfileDropdown from '@/components/ProfileComponents/ProfileDropdown';
import { Menu, User, Plane, Hotel, FileText, Shield, Calendar, Home } from 'lucide-react';

interface MainNavbarProps {
  activeService?: 'flights' | 'hotels' | 'visa' | 'insurance' | 'holiday';
  showHomeOnly?: boolean;
  bgColor?: string;
  textColor?: string;
}

const MainNavbar: React.FC<MainNavbarProps> = ({ 
  activeService = 'flights', 
  showHomeOnly = false,
  bgColor,
  textColor
}) => {
  const location = useLocation();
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
  ];
  const navigate = useNavigate();

  return (
    <nav 
      className={`fixed top-0 left-0 w-full ${bgColor || 'bg-white'} p-3 z-50 flex justify-center pointer-events-none transition-transform duration-300 `}
    >
      <div
        className={`flex items-center pointer-events-auto ${bgColor || 'bg-white/90'} backdrop-blur-md px-4 `}
        style={{
          width: '1215px',
          height: '58px',
        }}
      >
        {/* Logo */}
        <Link to="/" className="flex-shrink-0 flex items-center gap-2 group mr-auto">
          <img
            src={klar}
            alt="Klar Travel"
            className="h-9 w-auto transition-transform duration-500 group-hover:scale-110"
          />
        </Link>

        {/* Desktop Navigation - Center Pill */}
        <div className="flex-1 hidden md:flex items-center justify-center">
          {!showHomeOnly && (
            <div className="bg-gray-100/50 backdrop-blur-md rounded-full px-3 py-2 flex items-center gap-1 shadow-inner ring-1 ring-black/5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeService === item.id;

                return (
                  <Link
                    key={item.id}
                    to={item.path}
                    className={`flex items-center gap-2 px-6 py-3 rounded-full transition-all duration-500 font-semibold group ${active
                      ? 'bg-white text-gray-900 shadow-lg scale-105'
                      : 'text-gray-500 hover:text-white hover:bg-white/10'
                      }`}
                  >
                    <Icon
                      size={18}
                      className={`transition-colors duration-500 ${active ? 'text-gray-900' : 'text-gray-500'}`}
                    />
                    <span className="text-sm tracking-wide">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Action Pill */}
        <div
          ref={dropdownRef}
          className="relative flex items-center gap-2 p-1.5 pr-3 bg-gray-50 border border-gray-200 rounded-full hover:bg-white hover:shadow-md transition-all duration-300 group"
        >
          {/* Home Icon (Only shown on specific pages) */}
          {showHomeOnly && (
            <div 
              className="p-2.5 hover:bg-gray-200/50 rounded-full cursor-pointer transition-all duration-300 group/home"
              onClick={(e) => {
                e.stopPropagation();
                navigate('/dashboard');
              }}
              title="Go to Dashboard"
            >
              <Home size={18} className="text-gray-500 group-hover/home:text-gray-900 group-hover/home:scale-110 transition-all" />
            </div>
          )}

          {/* Profile Icon -> Goes to Settings */}
          <div className="bg-gray-600 p-2 rounded-full cursor-pointer hover:bg-gray-700 transition-colors">
            <Link to="/settings" onClick={(e) => e.stopPropagation()}>
              <User size={18} className="text-white" />
            </Link>
          </div>

          {/* Hamburger Menu -> Toggles Dropdown */}
          <div 
            onClick={(e) => {
              e.stopPropagation();
              setShowProfileDropdown(!showProfileDropdown);
            }}
            className="cursor-pointer"
          >
            <Menu className="w-5 h-5 text-gray-400 hover:text-gray-900 transition-colors" />
          </div>

          {showProfileDropdown && (
            <div 
              onClick={(e) => e.stopPropagation()} 
              className="absolute right-0 top-full mt-4 w-64 animate-in fade-in slide-in-from-top-2 duration-300 cursor-default"
            >
              <ProfileDropdown />
            </div>
          )}
        </div>
      </div>


      {/* Mobile Navigation - Bottom Bar */}
      <div className="md:hidden fixed bottom-6 left-6 right-6 pointer-events-auto z-50">
        <div className="bg-white/90 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl flex justify-around items-center h-20 px-2">
          {navItems.map((item) => {
            const active = activeService === item.id;
            const Icon = item.icon;

            return (
              <Link
                key={item.id}
                to={item.path}
                className={`flex flex-col items-center justify-center flex-1 h-full rounded-2xl transition-all duration-300 ${active ? 'text-blue-600 bg-blue-50/50 scale-110' : 'text-gray-400 hover:text-gray-900'
                  }`}
              >
                <div className={`p-2 rounded-xl ${active ? 'bg-blue-100/50' : ''}`}>
                  <Icon size={22} />
                </div>
                <span className="text-[10px] font-bold mt-1 uppercase tracking-tighter">{item.name}</span>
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