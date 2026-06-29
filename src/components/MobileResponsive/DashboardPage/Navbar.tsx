import React, { useState } from 'react';
import KlarLogo from '../../../../public/klar-logo.png';
import Profile from '../../../../public/logo/Profile.png';

const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="bg-transparent backdrop-blur-sm shadow-none fixed w-full z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <img src={KlarLogo} alt="Klar Logo" className="h-8 w-auto md:h-10" />
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <a href="#" className="text-white hover:text-indigo-300 transition">
              Home
            </a>
            <a href="#" className="text-white hover:text-indigo-300 transition">
              Destinations
            </a>
            <a href="#" className="text-white hover:text-indigo-300 transition">
              About
            </a>
            <a href="#" className="text-white hover:text-indigo-300 transition">
              Contact
            </a>

            {/* Profile Icon with Rounded Transparent Background */}
            <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center hover:bg-white/20 transition cursor-pointer">
              <img src={Profile} alt="Profile" className="w-5 h-5 object-contain" />
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-4">
            {/* Profile Icon for Mobile */}
            <div className="w-9 h-9 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center hover:bg-white/20 transition cursor-pointer">
              <img src={Profile} alt="Profile" className="w-5 h-5 object-contain" />
            </div>

            {/* Menu Button with Rounded Transparent Background */}
            <div className="w-9 h-9 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center hover:bg-white/20 transition">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-white hover:text-indigo-300 focus:outline-none flex items-center justify-center"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {isMenuOpen ? (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  ) : (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <div className="flex flex-col space-y-3">
              <a href="#" className="text-gray-700 hover:text-indigo-600 transition px-2">
                Home
              </a>
              <a href="#" className="text-gray-700 hover:text-indigo-600 transition px-2">
                Destinations
              </a>
              <a href="#" className="text-gray-700 hover:text-indigo-600 transition px-2">
                About
              </a>
              <a href="#" className="text-gray-700 hover:text-indigo-600 transition px-2">
                Contact
              </a>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
