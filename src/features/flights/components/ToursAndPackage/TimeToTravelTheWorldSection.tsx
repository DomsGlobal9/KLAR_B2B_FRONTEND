import React from 'react';
import { Button } from '@mui/material';
import { AutoAwesome } from '@mui/icons-material';

const TimeToTravelTheWorldSection: React.FC = () => {
  return (
    <section className="w-full max-w-full mx-auto px-6 md:px-12 xl:px-20 py-16 bg-white font-sans">
      <div className="relative bg-white rounded-[40px] shadow-[0_10px_50px_rgba(0,0,0,0.08)] overflow-hidden p-6 md:p-12 lg:p-16 border border-gray-50">
        
        {/* Glowing Stars (Top Right) */}
        <div className="absolute top-8 right-8 md:top-12 md:right-12 flex items-start gap-1">
          <div className="animate-pulse">
            <AutoAwesome 
              sx={{ 
                fontSize: { xs: 40, md: 60 }, 
                color: '#ff0000',
                filter: 'drop-shadow(0 0 8px rgba(255, 0, 0, 0.6))' 
              }} 
            />
          </div>
          <div className="animate-pulse [animation-delay:0.5s] mt-4">
            <AutoAwesome 
              sx={{ 
                fontSize: { xs: 20, md: 30 }, 
                color: '#ff0000',
                filter: 'drop-shadow(0 0 5px rgba(255, 0, 0, 0.4))' 
              }} 
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Side: Main Image */}
          <div className="relative w-full aspect-[4/3] rounded-[32px] overflow-hidden border-4 border-[#5a8a91]">
            <img 
              src="/public/images/tours_time_to_travel_img.jpeg" 
              alt="The World" 
              className="w-full h-full object-cover"
            />
          </div>

          {/* Right Side: Content */}
          <div className="flex flex-col space-y-6">
            <div className="space-y-2">
              <p className="italic font-serif text-[#2a9d8f] text-lg md:text-xl">
                Time to Travel
              </p>
              <h2 className="text-5xl md:text-7xl font-semibold text-[#1a1a1a] tracking-tight uppercase">
                THE WORLD
              </h2>
            </div>

            <p className="text-gray-500 text-base md:text-lg leading-relaxed max-w-md">
              Discover breathtaking destinations, create unforgettable memories, and 
              explore the beauty of our planet. Your next adventure awaits with 
              curated experiences designed just for you.
            </p>

            <Button 
              variant="contained"
              sx={{ 
                bgcolor: '#ff0000', 
                '&:hover': { bgcolor: '#d60000' },
                borderRadius: '12px',
                textTransform: 'none',
                fontWeight: '700',
                px: 6,
                py: 1.5,
                width: 'fit-content',
                fontSize: '16px',
                boxShadow: 'none'
              }}
            >
              Book Now
            </Button>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes pulse-glow {
          0%, 100% { opacity: 1; filter: drop-shadow(0 0 8px rgba(255, 0, 0, 0.6)); }
          50% { opacity: 0.7; filter: drop-shadow(0 0 15px rgba(255, 0, 0, 0.9)); }
        }
        .animate-pulse {
          animation: pulse-glow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}} />
    </section>
  );
};

export default TimeToTravelTheWorldSection;