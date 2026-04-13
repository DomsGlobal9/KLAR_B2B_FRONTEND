import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Plane, Hotel, FileText, Shield, Calendar, Menu, User, Home } from 'lucide-react';
import ProfileDropdown from '../ProfileComponents/ProfileDropdown';
import klar from '/logo/klarLogo.png';

interface PackagesHeaderProps {
  activeService?: 'flights' | 'hotels' | 'visa' | 'insurance' | 'holiday';
  showHomeOnly?: boolean;
}

const PackagesHeader = ({ activeService = 'visa', showHomeOnly = false }: PackagesHeaderProps) => {
  const navigate = useNavigate();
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

  interface NavigationItem {
    id: 'flights' | 'hotels' | 'visa' | 'insurance' | 'holiday';
    label: string;
    icon: React.ComponentType<any>;
    path: string;
  }

  const navigationItems: NavigationItem[] = [
    { id: 'flights', label: 'Flights', icon: Plane, path: '/dashboard' },
    { id: 'hotels', label: 'Hotels', icon: Hotel, path: '/hotels/search' },
    { id: 'visa', label: 'Visa', icon: FileText, path: '/visa' },
    { id: 'insurance', label: 'Insurance', icon: Shield, path: '/insurance' },
    { id: 'holiday', label: 'Holiday', icon: Calendar, path: '/holiday' },
  ];

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 flex justify-center bg-white p-3 pointer-events-none transition-transform duration-300"
    >
      <div
        className="relative flex items-center justify-between w-full max-w-[1215px] pointer-events-auto px-4"
        style={{
          height: '58px',
        }}
      >
        <div
          className="flex items-center cursor-pointer select-none"
          onClick={() => navigate('/dashboard')}
        >
          <img src={klar} alt="KLAR" className="h-9 w-auto" />
        </div>

        {/* Main Navigation Pill - Perfectly Centered */}
        <div className="absolute left-1/2 -translate-x-1/2 pointer-events-auto">
          {!showHomeOnly && (
            <nav className="bg-gray-400/80 backdrop-blur-md rounded-full px-2 py-1.5 flex items-center gap-1 shadow-inner w-auto max-w-[700px]">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeService === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => navigate(item.path)}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-full transition-all duration-300 font-bold ${
                      isActive
                        ? 'bg-white text-gray-900 shadow-lg scale-105'
                        : 'text-gray-200 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'text-gray-900' : 'text-gray-200'}`} />
                    <span className="text-[14px]">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>

        {/* Right Action Pill */}
        <div
          ref={dropdownRef}
          className="relative flex items-center gap-2 p-1.5 pr-3 bg-gray-50 border border-gray-200 rounded-full hover:bg-white hover:shadow-md transition-all duration-300 ml-auto h-[52px]"
        >
          {/* Home Icon (Only shown on specific pages) */}
          {showHomeOnly && (
            <div 
              className="p-2.5 hover:bg-gray-100 rounded-full cursor-pointer transition-all duration-300 group"
              onClick={() => navigate('/dashboard')}
              title="Go to Dashboard"
            >
              <Home className="w-5 h-5 text-gray-500 group-hover:text-gray-900 group-hover:scale-110 transition-all" />
            </div>
          )}

          {/* Profile Icon -> Goes to Settings */}
          <div className="bg-gray-600 p-2 rounded-full cursor-pointer hover:bg-gray-700 transition-colors">
            <Link to="/settings">
              <User className="w-5 h-5 text-white" />
            </Link>
          </div>

          {/* Hamburger Menu -> Toggles Dropdown */}
          <div 
            className="p-1.5 hover:bg-gray-100 rounded-full cursor-pointer transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              setShowProfileDropdown(!showProfileDropdown);
            }}
          >
            <Menu className="w-5 h-5 text-gray-400 hover:text-gray-900 transition-colors" />
          </div>

          {showProfileDropdown && (
            <div 
              onClick={(e) => e.stopPropagation()} 
              className="absolute right-0 top-full mt-4 w-64 animate-in fade-in slide-in-from-top-2 duration-300 cursor-default z-[60]"
            >
              <ProfileDropdown />
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default PackagesHeader;
