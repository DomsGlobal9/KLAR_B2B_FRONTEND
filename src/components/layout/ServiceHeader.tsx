import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Plane, Building2, FileText, Shield, CalendarDays, User } from 'lucide-react';
import ProfileDropdown from '../ProfileComponents/ProfileDropdown';
import { ROUTES } from '../../routes/routes.config';

const tabs = [
  { id: 'flights', label: 'Flights', icon: Plane, path: '/dashboard?tab=flights' },
  { id: 'hotels', label: 'Hotels', icon: Building2, path: '/dashboard?tab=hotels' },
  { id: 'visa', label: 'Visa', icon: FileText, path: '/dashboard?tab=visa' },
  { id: 'insurance', label: 'Insurance', icon: Shield, path: '/dashboard?tab=insurance' },
  { id: 'holiday', label: 'Holiday', icon: CalendarDays, path: '/dashboard?tab=tours' },
];

const ServiceHeader = () => {
  const navigate = useNavigate();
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

  // Determine active tab based on current path
  const getActiveTab = () => {
    const path = location.pathname;
    const searchParams = new URLSearchParams(location.search);
    const tabParam = searchParams.get('tab');

    if ((path.includes('/dashboard') || path === '/') && tabParam) {
      if (tabParam === 'tours') return 'holiday';
      return tabParam;
    }

    if (path.includes('/hotel')) return 'hotels';
    if (path.includes('/flight')) return 'flights';
    if (path.includes('/visa')) return 'visa';
    if (path.includes('/insurance')) return 'insurance';
    if (path.includes('/package') || path.includes('/tour') || path.includes('/holiday')) return 'holiday';
    return 'hotels'; // fallback
  };

  const activeTab = getActiveTab();

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="w-full max-w-[1600px] mx-auto px-4 md:px-8 xl:px-12 py-3 flex justify-between items-center">
        {/* Left: Logo */}
        <div className="flex items-center cursor-pointer" onClick={() => navigate('/dashboard')}>
          <img src="/logo/klarLogo.png" alt="Klar Travels" className="h-8 w-auto object-contain" onError={(e) => (e.currentTarget.src = '/images/logo.png')} />
        </div>

        {/* Center: Navigation Pills */}
        <div className="hidden md:flex bg-gray-50 border border-gray-100 rounded-full p-1 items-center gap-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => navigate(tab.path)}
                className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold transition-all ${
                  isActive 
                    ? 'bg-white shadow-sm text-gray-900 border border-gray-100' 
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100/50 border border-transparent'
                }`}
              >
                <tab.icon className={`w-4 h-4 ${isActive ? 'text-gray-800' : 'text-gray-500'}`} strokeWidth={isActive ? 2.5 : 2} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right: Profile */}
        <div className="flex items-center gap-3 relative" ref={dropdownRef}>
          <div className="p-1 border border-gray-200 rounded-full flex items-center justify-center bg-white cursor-pointer hover:bg-gray-50 transition-colors"
               onClick={() => setShowProfileDropdown(!showProfileDropdown)}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#42526D]">
              <User className="w-4 h-4 text-white" strokeWidth={2.5} />
            </div>
          </div>
          {showProfileDropdown && <ProfileDropdown />}
        </div>
      </div>
      
      {/* Mobile Navigation (Scrollable) */}
      <div className="md:hidden bg-gray-50 border-t border-gray-100 overflow-x-auto px-4 py-2 flex gap-2 hide-scrollbar">
         {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => navigate(tab.path)}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                  isActive 
                    ? 'bg-white shadow-sm text-gray-900 border border-gray-100' 
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100/50 border border-transparent'
                }`}
              >
                <tab.icon className={`w-4 h-4 ${isActive ? 'text-gray-800' : 'text-gray-500'}`} strokeWidth={isActive ? 2.5 : 2} />
                <span>{tab.label}</span>
              </button>
            );
          })}
      </div>
    </header>
  );
};

export default ServiceHeader;
