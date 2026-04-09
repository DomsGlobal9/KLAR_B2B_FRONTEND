import { Button } from '@mui/material';

const CompleteTravelSection = () => {
  return (
    <div className="w-full bg-[#641212] py-20 px-6 relative overflow-hidden flex flex-col items-center justify-center text-center">
      
      {/* Animated Glowing Stars - Now with balanced placement */}
      <div className="absolute inset-0 pointer-events-none">
        {/* --- Top Left Cluster --- */}
        <div className="absolute top-10 left-[10%] animate-pulse-glow">
          <StarIcon size="w-3 h-3" />
        </div>
        <div className="absolute top-32 left-[4%] animate-pulse-glow delay-700">
          <StarIcon size="w-2 h-2" opacity="opacity-70" />
        </div>
        
        {/* --- Top Middle Left --- (Added to fill gap) */}
        <div className="absolute top-16 left-[25%] animate-pulse-glow delay-1200">
          <StarIcon size="w-3 h-3" opacity="opacity-80" />
        </div>

        {/* --- Top Right Cluster --- */}
        <div className="absolute top-12 right-[8%] animate-pulse-glow delay-300">
          <StarIcon size="w-4 h-4" />
        </div>
        {/* (Added small echo star) */}
        <div className="absolute top-28 right-[4%] animate-pulse-glow delay-1500">
          <StarIcon size="w-2 h-2" />
        </div>

        {/* --- Middle Left --- (Added) */}
        <div className="absolute top-[50%] left-[2%] -translate-y-[50%] animate-pulse-glow delay-900">
          <StarIcon size="w-3 h-3" opacity="opacity-90" />
        </div>

        {/* --- Middle Right --- (Added) */}
        <div className="absolute top-[45%] right-[10%] -translate-y-[50%] animate-pulse-glow delay-1100">
          <StarIcon size="w-2.5 h-2.5" />
        </div>

        {/* --- Bottom Left Cluster --- (Added to balance top-right) */}
        <div className="absolute bottom-16 left-[15%] animate-pulse-glow delay-600">
          <StarIcon size="w-4 h-4" />
        </div>
        <div className="absolute bottom-12 left-[8%] animate-pulse-glow delay-1000">
          <StarIcon size="w-2 h-2" />
        </div>

        {/* --- Bottom Right Cluster --- */}
        <div className="absolute bottom-20 right-[12%] animate-pulse-glow delay-1300">
          <StarIcon size="w-3 h-3" />
        </div>
        {/* Faint geometric shape in bottom right (unchanged) */}
        <div className="absolute bottom-10 right-[20%] w-12 h-12 bg-[#520e0e] rotate-12 rounded-lg opacity-40 blur-sm" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-5xl mx-auto">
        <h1 className="text-white text-4xl md:text-5xl lg:text-7xl font-serif font-bold mb-6 tracking-tight leading-tight">
          Your complete travel booking partner
        </h1>
        
        <p className="text-white/90 text-xl md:text-2xl font-light mb-12 max-w-3xl mx-auto">
          Simple, secure bookings for flights, stays, visas, and insurance.
        </p>

        <Button
          variant="contained"
          sx={{
            backgroundColor: 'white',
            color: '#1a237e',
            textTransform: 'none',
            fontSize: '1.2rem',
            fontWeight: 800,
            padding: '12px 50px',
            borderRadius: '10px',
            '&:hover': {
              backgroundColor: '#f5f5f5',
              boxShadow: '0 0 25px rgba(255,255,255,0.4)'
            },
          }}
        >
          Book Now
        </Button>
      </div>

      {/* Custom Styles for Glow Animation - Updated for variety */}
      <style>{`
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.3; transform: scale(1); filter: drop-shadow(0 0 2px white); }
          50% { opacity: 1; transform: scale(1.35); filter: drop-shadow(0 0 10px white); }
        }
        .animate-pulse-glow {
          animation: pulse-glow 3.5s infinite ease-in-out;
        }
        /* Increased delay variety for a organic feel */
        .delay-300 { animation-delay: 0.3s; }
        .delay-600 { animation-delay: 0.6s; }
        .delay-700 { animation-delay: 0.7s; }
        .delay-900 { animation-delay: 0.9s; }
        .delay-1000 { animation-delay: 1.0s; }
        .delay-1100 { animation-delay: 1.1s; }
        .delay-1200 { animation-delay: 1.2s; }
        .delay-1300 { animation-delay: 1.3s; }
        .delay-1500 { animation-delay: 1.5s; }
      `}</style>
    </div>
  );
};

// Simple Star SVG Component (unchanged)
const StarIcon = ({ size = "w-4 h-4", opacity = "opacity-100" }) => (
  <svg 
    className={`${size} ${opacity} text-white fill-current`} 
    viewBox="0 0 24 24"
  >
    <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
  </svg>
);

export default CompleteTravelSection;