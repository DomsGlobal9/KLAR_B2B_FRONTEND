import React from 'react';
import LandingBg from '../../../../../public/images/MobileBg.png';

const Hero: React.FC = () => {
  return (
    <section 
      className="pt-24 pb-12 md:pt-32 md:pb-20 relative min-h-screen flex items-start" // Changed from items-center to items-start
      style={{
        backgroundImage: `url(${LandingBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div className="absolute inset-0 bg-black/50"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="text-left max-w-2xl ml-0 md:ml-8 lg:ml-16">
          <div className="inline-block text-white px-4 py-1 rounded-full text-sm font-semibold mb-4">
            W E L C O M E , T R A V E L E R ! 👋
          </div>

          <h1 
            className="text-white mb-4"
            style={{
              fontFamily: 'Playfair Display',
              fontWeight: 700,
              fontStyle: 'bold',
              fontSize: '28px',
              lineHeight: '35px',
              letterSpacing: '0px',
              verticalAlign: 'middle',
            }}
          >
            Extraordinary Journeys,
            <br />
            <span className="text-[#FFDEA5]">Unforgettable Luxury.</span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-white/90 max-w-2xl mx-0 mb-8">
            Handpicked luxury travel experiences crafted around you.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Hero;