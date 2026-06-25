import React, { useState, useEffect, useRef } from 'react';
import { 
  Plane, 
  Building2, 
  Briefcase, 
  Car, 
  Smartphone, 
  FileText, 
  Menu, 
  User,
  X
} from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export default function ToursAndPackagesNavbar() {
  const [activeItem, setActiveItem] = useState('tours');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Refs to handle outside clicks
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const handleTabClick = (id: string) => {
    setActiveItem(id);
    setIsMobileMenuOpen(false);
    // Redirect to home page
    window.location.href = '/';
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isMobileMenuOpen &&
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        toggleRef.current &&
        !toggleRef.current.contains(event.target as Node)
      ) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMobileMenuOpen]);

  const navItems: NavItem[] = [
    { id: 'flights', label: 'Flights', icon: <Plane className="w-5 h-5" /> },
    { id: 'hotels', label: 'Hotels', icon: <Building2 className="w-5 h-5" /> },
    { id: 'tours', label: 'Tours & Packages', icon: <Briefcase className="w-5 h-5" /> },
    { id: 'cabs', label: 'Cabs', icon: <Car className="w-5 h-5" /> },
    { id: 'insurance', label: 'Insurance', icon: <Smartphone className="w-5 h-5" /> },
    { id: 'visas', label: 'Visas', icon: <FileText className="w-5 h-5" /> },
  ];

  return (
    <nav className="w-full bg-white shadow-sm border-b border-gray-100 py-3 px-4 md:px-8 font-sans relative z-50">
      <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-4">
        
        {/* --- Logo Area --- */}
        <div className="shrink-0 cursor-pointer flex items-center">
          {/* Responsive Logo Placeholder */}
          <div className="flex items-center">
            {/* Replace this <img> tag with your desired logo */}
            <img 
              src='/public/images/logo.png' 
              alt="Logo" 
              className="h-10 sm:h-12 md:h-16 w-auto object-contain" 
            />
          </div>
        </div>

        {/* --- Navigation Menu (Desktop Only) --- */}
        <div className="hidden lg:flex flex-1 items-center justify-center">
          {/* The rounded pill container for the menu items */}
          <div className="relative flex items-center bg-gray-50 rounded-full px-2 py-1.5 border border-gray-200 shadow-sm overflow-hidden">
            {navItems.map((item) => {
              const isActive = activeItem === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`
                    relative flex items-center gap-2.5 px-4 py-2.5 rounded-full transition-all duration-200 ease-in-out text-sm font-medium whitespace-nowrap
                    ${isActive 
                      ? 'text-white bg-[#143E6B] shadow-md' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/80'
                    }
                  `}
                >
                  <span className={isActive ? 'text-white' : 'text-gray-500'}>
                    {item.icon}
                  </span>
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* --- Right Actions (Profile + Hamburger) --- */}
        <div className="flex items-center gap-3 shrink-0">
          
          {/* Profile Button - Changed to hidden lg:flex so it only shows on Large screens. Hides on Tablets and Mobiles to prevent duplicate menus */}
          <button 
            className="hidden lg:flex items-center gap-2.5 px-3 py-2 border border-gray-200 rounded-full bg-white hover:bg-gray-50 transition-colors shadow-sm"
            aria-label="User Profile"
          >
            <Menu className="w-5 h-5 text-gray-600" />
            <div className="w-8 h-8 rounded-full bg-[#0D2A54] flex items-center justify-center text-white">
              <User className="w-4 h-4" />
            </div>
          </button>

          {/* Mobile/Tablet Menu Toggle (Visible on lg and below, only 1 remains) */}
          <button 
            ref={toggleRef}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden flex items-center justify-center w-10 h-10 rounded-full border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 transition-colors"
            aria-label="Toggle Menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* --- Mobile/Tablet Dropdown Menu --- */}
      {/* Only renders when menu is open */}
      <div 
        ref={menuRef}
        className={`
          fixed top-[80px] left-4 right-4 bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 z-50 transition-all duration-300 ease-in-out transform origin-top
          lg:hidden
          ${isMobileMenuOpen ? 'opacity-100 scale-100 translate-y-0 visible' : 'opacity-0 scale-95 -translate-y-4 invisible pointer-events-none'}
        `}
      >
        <div className="flex flex-col gap-2">
          {navItems.map((item) => {
            const isActive = activeItem === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.id)}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl w-full text-left transition-colors
                  ${isActive 
                    ? 'bg-[#143E6B] text-white shadow-md' 
                    : 'bg-transparent text-gray-700 hover:bg-gray-50'
                  }
                `}
              >
                <span className={isActive ? 'text-white' : 'text-gray-500'}>
                  {item.icon}
                </span>
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
          
          {/* Mobile Profile Link (since the top right profile is hidden on very small screens) */}
          <div className="mt-2 pt-4 border-t border-gray-100 flex items-center gap-3 px-4 py-3 text-gray-700">
            <div className="w-8 h-8 rounded-full bg-[#0D2A54] flex items-center justify-center text-white">
              <User className="w-4 h-4" />
            </div>
            <span className="font-medium">My Account</span>
          </div>
        </div>
      </div>
    </nav>
  );
}