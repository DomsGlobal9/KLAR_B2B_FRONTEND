import React from 'react';
import LandingBg from '../../../../public/images/MobileBg.png';
import FlightLogo from '../../../../public/logo/Flight2.png';
import HotelLogo from '../../../../public/logo/Hotel.png';
import CabLogo from '../../../../public/logo/Cab.png';
import ToursLogo from '../../../../public/logo/Tours.png';
import InsuranceLogo from '../../../../public/logo/Insurance.png';
import VisaLogo from '../../../../public/logo/Visa.png';

const Hero: React.FC = () => {
  const services = [
    { icon: FlightLogo, label: 'FLIGHTS' },
    { icon: HotelLogo, label: 'HOTELS' },
    { icon: CabLogo, label: 'CABS' },
    { icon: ToursLogo, label: 'TOURS & PACKAGES' },
    { icon: InsuranceLogo, label: 'INSURANCE' },
    { icon: VisaLogo, label: 'VISA' },
  ];

  return (
    <section 
      className="pt-24 pb-12 md:pt-32 md:pb-20 relative min-h-screen flex items-start"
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

        <div className="mt-8 md:mt-12 ml-0 md:ml-8 lg:ml-16">
          <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-6 gap-6 sm:gap-8 max-w-3xl">
            {services.map((service, index) => (
              <div
                key={index}
                className="flex flex-col items-center gap-2 cursor-pointer group"
              >
                {/* Circular icon container */}
                <div className="flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-white/10 backdrop-blur-sm rounded-full hover:bg-white/20 transition border border-white/10 hover:border-white/20 group-hover:scale-110 transition-transform duration-300">
                  <img 
                    src={service.icon} 
                    alt={service.label}
                    className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 object-contain"
                  />
                </div>
                {/* Label below the circle */}
                <span className="text-[10px] sm:text-xs font-semibold text-white/90 text-center tracking-wider">
                  {service.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;