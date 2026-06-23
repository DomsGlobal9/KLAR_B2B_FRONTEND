import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, X, User } from 'lucide-react';

interface InsuranceNavbarProps {
  currentTab?: string;
}

const InsuranceNavbar: React.FC<InsuranceNavbarProps> = ({ currentTab = 'Insurance' }) => {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const tabs = ['Flights', 'Hotels', 'Visa', 'Insurance'];

  return (
    <header className="w-full bg-white border-b border-gray-100 px-4 sm:px-6 py-3 md:py-4 sticky top-0 z-50 shadow-sm transition-all font-sans">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Logo - Fixed Sizing Framework to Prevent Layout Distortion */}
        <div className="flex items-center cursor-pointer select-none" onClick={() => navigate('/')}>
          <img 
            src="/public/images/logo.png" 
            alt="Klar Travels" 
            className="h-10 w-auto sm:h-12 md:h-14 object-contain"
          />
        </div>

        {/* Central Segment Switcher - Visible from Medium Devices (Laptop / Desktop View) */}
        <div className="bg-[#F3F5F7] p-1 rounded-full hidden md:flex items-center gap-1 border border-gray-200/40">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => {
                // Removed the guard condition so ALL tabs now redirect to home page
                navigate(`/`);
              }}
              className={`px-6 py-2 rounded-full text-xs font-bold transition-all duration-150 ${
                currentTab === tab
                  ? 'bg-white text-gray-900 shadow-sm border border-gray-100'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Action Controls Side Area */}
        <div className="flex items-center gap-3">
          {/* Profile Context Bubble - Matches Figma Spec Exactly */}
          <div className="h-9 w-9 rounded-full bg-gray-50 border border-gray-200 flex items-center justify-center cursor-pointer transition-colors hover:bg-gray-100 hidden md:flex">
            <User size={16} className="text-gray-600" />
          </div>

          {/* Mobile Hamburger Trigger - Visible only on Small Views (< 768px Grid Framework) */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-gray-700 hover:bg-gray-50 rounded-xl md:hidden transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            aria-label="Toggle Navigation Menu"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* --- MOBILE ACCESSIBLE DRAWER PANEL CONTEXT --- */}
      {isMobileMenuOpen && (
        <div className="absolute top-[100%] left-0 right-0 bg-white border-b border-gray-200 shadow-xl animate-in slide-in-from-top-4 duration-200 md:hidden z-40">
          <nav className="flex flex-col p-4 space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  // Removed the guard condition here as well so mobile taps redirect to home page too
                  navigate(`/`);
                }}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition-all flex items-center justify-between ${
                  currentTab === tab
                    ? 'bg-blue-50/70 text-[#272E7C]'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <span>{tab}</span>
                {currentTab === tab && <div className="w-1.5 h-1.5 bg-[#272E7C] rounded-full" />}
              </button>
            ))}
            
            {/* Mobile Bottom Profile Action Row */}
            <div className="border-t border-gray-100 pt-3 mt-2 flex items-center justify-between px-4 py-2">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Account Profile</span>
              <div className="h-8 w-8 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center">
                <User size={14} className="text-gray-600" />
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default InsuranceNavbar;