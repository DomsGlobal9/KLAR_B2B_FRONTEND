import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../features/authentication/hooks/useAuth';
import { User } from 'lucide-react';
import ProfileDropdown from '@/components/ProfileComponents/ProfileDropdown';
import { createPortal } from "react-dom";



interface LandingNavbarProps {
  onLogout?: () => void;
}

const LandingNavbar: React.FC<LandingNavbarProps> = ({ onLogout }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const userIconRef = useRef<HTMLDivElement>(null);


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



  return (
    <nav className="bg-transparent backdrop-blur-sm">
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
              <div className="relative" ref={dropdownRef}>
                <div
                  className="bg-gray-600 p-2 rounded-full cursor-pointer hover:bg-gray-700 transition-colors"
                  onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                >
                  <User className="w-5 h-5 text-white" />
                </div>
                {showProfileDropdown &&
                  createPortal(
                    <div className="fixed right-4 top-16 z-[9999] w-72">
                      <ProfileDropdown onLogout={onLogout} />
                    </div>,
                    document.body
                  )
                  }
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
  );
};

export default LandingNavbar;
