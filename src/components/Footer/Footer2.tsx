import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-[#FFFFFF] border-t border-[#EAE4DA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          {/* Left side - Text */}
          <div className="text-center md:text-left">
            <p
              className="text-[#1A1F4D] text-sm"
              style={{
                fontFamily: "'Outfit', sans-serif",
                fontWeight: 400,
                fontSize: '14px',
                lineHeight: '20px'
              }}
            >
              © 2026 KLAR Travels. All rights reserved.
            </p>
          </div>

          {/* Right side - Links and Logos */}
          <div className="flex items-center gap-6">
            {/* Privacy Policy & Terms of Service */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => window.location.href = '/privacy-policy'}
                className="text-[#1A1F4D] text-sm hover:text-[#D4AF37] transition-colors duration-200"
                style={{
                  fontFamily: "'Outfit', sans-serif",
                  fontWeight: 400,
                  fontSize: '14px',
                  lineHeight: '20px'
                }}
              >
                Privacy Policy
              </button>
              
              <button
                onClick={() => window.location.href = '/terms-and-conditions'}
                className="text-[#1A1F4D] text-sm hover:text-[#D4AF37] transition-colors duration-200"
                style={{
                  fontFamily: "'Outfit', sans-serif",
                  fontWeight: 400,
                  fontSize: '14px',
                  lineHeight: '20px'
                }}
              >
                Terms of Service
              </button>
            </div>

            {/* Logos */}
            <div className="flex items-center gap-6">
              <img 
                src="/public/logo/facebook_icon.png" 
                alt="facebook" 
                className="h-8 w-auto object-contain hover:opacity-70 transition-opacity duration-200 cursor-pointer"
              />
              <img 
                src="/public/logo/instagam_icon.png" 
                alt="Instagram" 
                className="h-8 w-auto object-contain hover:opacity-70 transition-opacity duration-200 cursor-pointer"
              />
              <img 
                src="/public/logo/linkedIn_icon.png" 
                alt="LinkedIn" 
                className="h-8 w-auto object-contain hover:opacity-70 transition-opacity duration-200 cursor-pointer"
              />
              <img 
                src="/public/logo/twitter_icon.png" 
                alt="Twitter" 
                className="h-8 w-auto object-contain hover:opacity-70 transition-opacity duration-200 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;