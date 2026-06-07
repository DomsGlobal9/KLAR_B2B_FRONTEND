import React from 'react';
import { 
  AutoAwesome, 
  East 
} from '@mui/icons-material';
import { Button } from '@mui/material';

const SummerParadiseEscapeSection: React.FC = () => {
  return (
    <section className="w-full max-w-full mx-auto px-6 md:px-12 xl:px-20 py-10 font-sans">
      <div className="relative w-full min-h-[350px] md:min-h-[400px] rounded-[32px] overflow-hidden shadow-xl group">
        
        {/* Background Image Container */}
        <div 
          className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-105"
          style={{ 
            backgroundImage: 'url("/public/images/tours_summer_paradise_escape_section.jpg")' 
          }}
        >
          {/* Dark Overlay for Text Legibility */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0f2a71] via-[#0f2a71]/80 to-transparent" />
        </div>

        {/* Content Container */}
        <div className="relative z-10 h-full flex flex-col justify-center p-8 md:p-16 lg:p-20">
          
          {/* Yellow Badge */}
          <div className="inline-flex items-center gap-1.5 bg-[#facc15] text-[#1e293b] px-3 py-1 rounded-md text-[10px] md:text-xs font-bold uppercase tracking-wider mb-6 w-fit shadow-md">
            <AutoAwesome sx={{ fontSize: 14 }} />
            Limited Time Offer
          </div>

          {/* Headline */}
          <h2 className="text-4xl md:text-6xl lg:text-7xl font-semibold text-white mb-6 leading-[1.1] tracking-tight max-w-2xl">
            Summer<br />Paradise Escape
          </h2>

          {/* Subtext */}
          <div className="space-y-1 mb-8">
            <p className="text-white text-lg md:text-xl font-medium opacity-90">
              Up to 40% off Beach Destinations
            </p>
            <p className="text-white/70 text-sm md:text-base">
              Book your tropical getaway before Jan 31, 2026
            </p>
          </div>

          {/* Action Button */}
          <Button 
            variant="contained"
            endIcon={<East />}
            sx={{ 
              bgcolor: 'white', 
              color: '#1e3a8a',
              borderRadius: '12px',
              textTransform: 'none',
              fontWeight: '700',
              px: 4,
              py: 1.5,
              width: 'fit-content',
              fontSize: '16px',
              boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
              '&:hover': { 
                bgcolor: '#f8fafc',
                transform: 'translateY(-2px)',
                transition: 'all 0.2s'
              }
            }}
          >
            Explore Deals
          </Button>
        </div>

        {/* Top-Right Discount Badge */}
        <div className="absolute top-6 right-6 md:top-10 md:right-10 z-20">
          <div className="bg-white/95 backdrop-blur-sm rounded-[20px] p-4 md:p-6 flex flex-col items-center justify-center shadow-2xl border border-white/20 min-w-[100px] md:min-w-[120px]">
            <span className="text-blue-600 text-2xl md:text-3xl font-black leading-none">
              40%
            </span>
            <span className="text-gray-500 text-[10px] md:text-xs font-bold uppercase tracking-widest mt-1">
              OFF
            </span>
          </div>
        </div>

      </div>
    </section>
  );
};

export default SummerParadiseEscapeSection;