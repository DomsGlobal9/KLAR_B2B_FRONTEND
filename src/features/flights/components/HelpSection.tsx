import { ArrowRight } from 'lucide-react';

interface LimitedTimeOfferProps {
  className?: string;
  onBookNow?: () => void;
}

export default function LimitedTimeOffer({ className = '', onBookNow }: LimitedTimeOfferProps) {
  return (
    <div className={`w-full ${className}`}>
      <div
        className="relative rounded-2xl overflow-hidden p-4 md:p-6 lg:p-8 min-h-[200px] flex items-center"
        style={{
          backgroundImage: 'url("/images/Fly3.png")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-[#D4AF37]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-[#D4AF37]/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

        {/* Content */}
        <div className="relative z-10 flex flex-col items-start text-left max-w-2xl">
          {/* Limited Time Offer Badge */}
          <div className="inline-flex items-center gap-2 bg-[#D4AF37]/20 backdrop-blur-sm rounded-full px-3 py-1 mb-2 border border-[#D4AF37]/30">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D4AF37] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#D4AF37]"></span>
            </span>
            <span 
              className="text-[10px] font-semibold text-[#D4AF37] uppercase tracking-wider"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Limited Time Offer
            </span>
          </div>

          {/* Heading */}
          <h2
            className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-1.5"
            style={{ 
              fontFamily: "'Playfair Display', serif",
              fontWeight: 700,
              letterSpacing: '-0.5px',
            }}
          >
            Fly to <span className="text-[#D4AF37]">Australia</span>
          </h2>

          {/* Description */}
          <p
            className="text-gray-300 text-xs md:text-sm max-w-xl mb-4"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            Enjoy exclusive flight deals that combine the best prices with a seamless, premium booking experience.
          </p>
          <button
            onClick={() => {
              if (onBookNow) {
                onBookNow();
              }
              window.location.href = '/';
            }}
            className="inline-flex items-center gap-2 px-6 py-2 rounded-full font-semibold text-white bg-[#D4AF37] hover:bg-[#C49A2A] transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl text-xs md:text-sm"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            Book Now
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}