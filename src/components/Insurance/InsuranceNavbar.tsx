import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  User,
  Plane,
  Building2,
  Palmtree,
  Car,
  ShieldCheck,
  FileText,
} from 'lucide-react';
import ProfileDropdown from '@/components/ProfileComponents/ProfileDropdown';

interface InsuranceNavbarProps {
  currentTab?: string;
}

interface TabItem {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
}

const InsuranceNavbar: React.FC<InsuranceNavbarProps> = ({ currentTab = 'Insurance' }) => {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  const navContainerRef = useRef<HTMLDivElement>(null);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  const tabs: TabItem[] = [
    { name: 'Flights', icon: Plane },
    { name: 'Hotels', icon: Building2 },
    { name: 'Tours & Packages', icon: Palmtree },
    { name: 'Cabs', icon: Car },
    { name: 'Insurance', icon: ShieldCheck },
    { name: 'Visas', icon: FileText },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isMobileMenuOpen &&
        navContainerRef.current &&
        !navContainerRef.current.contains(event.target as Node)
      ) {
        setIsMobileMenuOpen(false);
      }
      if (
        showProfileDropdown &&
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target as Node)
      ) {
        setShowProfileDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMobileMenuOpen, showProfileDropdown]);

  return (
    <header
      ref={navContainerRef}
      className="w-full bg-white border-b border-gray-100 px-4 sm:px-6 py-3 md:py-3 sticky top-0 z-50 shadow-sm transition-all font-sans"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo Section */}
        <div className="flex items-center cursor-pointer select-none" onClick={() => navigate('/')}>
          <img
            src="/images/logo.png"
            alt="KlarTravels"
            className="h-10 w-auto sm:h-12 object-contain"
          />
        </div>

        {/* Desktop Centered Navigation pill container */}
        <div className="bg-[#F8F9FA] p-1.5 rounded-full hidden md:flex items-center gap-1 border border-gray-100">
          {tabs.map((tab) => {
            const IconComponent = tab.icon;
            const isSelected =
              currentTab.toLowerCase() === tab.name.toLowerCase() ||
              (currentTab === 'Insurance' && tab.name === 'Insurance');

            return (
              <button
                key={tab.name}
                onClick={() => {
                  if (tab.name === 'Flights') navigate('/');
                  else if (tab.name === 'Insurance') navigate('/');
                  else navigate('/');
                }}
                className={`px-5 py-2 rounded-full text-[13px] font-bold transition-all duration-200 flex items-center gap-2 ${
                  isSelected
                    ? 'bg-[#0B153D] text-white shadow-md'
                    : 'text-[#3E4957] hover:text-[#0B153D] hover:bg-gray-100/60'
                }`}
              >
                <IconComponent
                  className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-[#3E4957]'}`}
                />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>

        {/* Account Status Pill bar */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center" ref={profileDropdownRef}>
            <button
              type="button"
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full border border-gray-200 bg-white shadow-sm hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <Menu size={16} className="text-gray-500" />
              <div className="h-6 w-6 rounded-full bg-[#0B153D] flex items-center justify-center">
                <User size={13} className="text-white" />
              </div>
            </button>

            {showProfileDropdown && <ProfileDropdown />}
          </div>

          {/* Mobile Hamburger Trigger */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-gray-700 hover:bg-gray-50 rounded-xl md:hidden transition-all duration-150 focus:outline-none"
            aria-label="Toggle Navigation Menu"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation overlay */}
      {isMobileMenuOpen && (
        <div className="absolute top-[100%] left-0 right-0 bg-white border-b border-gray-200 shadow-xl animate-in slide-in-from-top-4 duration-200 md:hidden z-40">
          <nav className="flex flex-col p-4 space-y-1">
            {tabs.map((tab) => {
              const IconComponent = tab.icon;
              const isSelected =
                currentTab.toLowerCase() === tab.name.toLowerCase() ||
                (currentTab === 'Insurance' && tab.name === 'Insurance');

              return (
                <button
                  key={tab.name}
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    if (tab.name === 'Flights') navigate('/');
                    else if (tab.name === 'Insurance') navigate('/');
                    else navigate('/');
                  }}
                  className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition-all flex items-center justify-between ${
                    isSelected ? 'bg-blue-50 text-[#0B153D]' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <IconComponent className="w-4 h-4" />
                    <span>{tab.name}</span>
                  </div>
                  {isSelected && <div className="w-1.5 h-1.5 bg-[#0B153D] rounded-full" />}
                </button>
              );
            })}

            <div className="border-t border-gray-100 pt-3 mt-2 flex items-center justify-between px-4 py-2">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                Account Profile
              </span>
              <div className="h-8 w-8 rounded-full bg-[#0B153D] flex items-center justify-center">
                <User size={14} className="text-white" />
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default InsuranceNavbar;
