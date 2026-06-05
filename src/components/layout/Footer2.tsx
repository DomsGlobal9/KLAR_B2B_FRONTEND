import React from 'react';
import Instagram from '../../../public/images/Instagram.png';
import Twitter from '../../../public/images/prime_twitter.png';
import Linkedin from '../../../public/images/LinkedIn.png';
import FaceBook from '../../../public/images/FaceBook.png';

const Footer: React.FC = () => {
  return (
    <footer className="bg-[#1A1F4D] border-t border-[#EAE4DA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          {/* Left side - Logos */}
          <div className="flex items-center gap-6">
            <img 
              src={Instagram} 
              alt="Instagram" 
              className="h-8 w-auto object-contain brightness-0 invert"
            />
            <img 
              src={Twitter} 
              alt="Twitter" 
              className="h-8 w-auto object-contain brightness-0 invert"
            />
            <img 
              src={Linkedin} 
              alt="LinkedIn" 
              className="h-8 w-auto object-contain brightness-0 invert"
            />
            <img 
              src={FaceBook} 
              alt="Facebook" 
              className="h-8 w-auto object-contain brightness-0 invert"
            />
          </div>

          {/* Right side - Text */}
          <div className="text-center md:text-right">
            <p
              className="text-white text-sm"
              style={{
                fontFamily: "'Outfit', sans-serif",
                fontWeight: 400,
                fontSize: '14px',
                lineHeight: '20px'
              }}
            >
              © 2026 KLAR Travels
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;