import React from 'react';

const FlightLoader = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[450px] w-full bg-[#f4f5f7] rounded-3xl overflow-hidden relative my-6 p-8">
      
      {/* Animated SVG Container */}
      <div className="relative flex items-center justify-center w-full max-w-sm mb-8 animate-float">
        <svg width="280" height="120" viewBox="0 0 280 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Dashed trail lines */}
          <g stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round">
            <line x1="30" y1="50" x2="70" y2="50" strokeDasharray="14 8" />
            <line x1="10" y1="65" x2="60" y2="65" strokeDasharray="10 8 6 8" />
            <line x1="50" y1="80" x2="100" y2="80" strokeDasharray="12 8 8 8" />
            <line x1="25" y1="80" x2="35" y2="80" />
          </g>

          {/* Plane Group */}
          <g transform="translate(60, 20)">
            {/* Horizontal Tail Stabilizer */}
            <path d="M 5 55 L -15 55 C -18 55 -18 51 -15 51 L 10 51 Z" fill="#E2E8F0" stroke="#374151" strokeWidth="2" strokeLinejoin="round" />
            
            {/* Tail Fin */}
            <path d="M 22 50 L 10 15 C 8 8 15 5 22 15 L 40 45 Z" fill="#E2E8F0" stroke="#374151" strokeWidth="2" strokeLinejoin="round" />
            
            {/* Fuselage (Outline and Fill) */}
            <path d="M 15 50 Q 5 65 25 68 L 135 68 C 165 68 175 60 175 50 C 175 40 165 37 135 37 L 40 37 Q 22 37 15 50 Z" fill="#F8FAFC" stroke="#374151" strokeWidth="2" strokeLinejoin="round" />
            
            {/* Lower Fuselage Shadow (adds depth) */}
            <path d="M 25 68 L 135 68 C 165 68 175 60 175 50 C 175 56 165 62 135 62 L 25 62 Q 13 62 15 50 Q 8 65 25 68 Z" fill="#E2E8F0" />
            
            {/* Cockpit Window */}
            <path d="M 142 39 Q 155 38 165 44 C 169 47 165 47 165 47 L 142 47 Z" fill="#1F2937" />
            
            {/* Windows */}
            <circle cx="55" cy="50" r="2.5" fill="#4B5563" />
            <circle cx="68" cy="50" r="2.5" fill="#4B5563" />
            <circle cx="81" cy="50" r="2.5" fill="#4B5563" />
            <circle cx="94" cy="50" r="2.5" fill="#4B5563" />
            <circle cx="107" cy="50" r="2.5" fill="#4B5563" />
            <circle cx="120" cy="50" r="2.5" fill="#4B5563" />
            <circle cx="133" cy="50" r="2.5" fill="#4B5563" />
            
            {/* Back Wing */}
            <path d="M 95 60 L 115 70 L 120 65 L 105 50" fill="#94A3B8" stroke="#374151" strokeWidth="2" strokeLinejoin="round" />

            {/* Front Wing */}
            <path d="M 90 60 L 68 88 Q 63 94 75 92 L 115 75 L 115 65 Z" fill="#F8FAFC" stroke="#374151" strokeWidth="2" strokeLinejoin="round" />
            <path d="M 88 64 L 68 88 Q 63 94 75 92 L 105 80" fill="#E2E8F0" />
            <path d="M 90 60 L 68 88 Q 63 94 75 92 L 115 75 L 115 65 Z" fill="none" stroke="#374151" strokeWidth="2" strokeLinejoin="round" />
            
            {/* Engine Pod */}
            <rect x="88" y="74" width="22" height="11" rx="5.5" fill="#F8FAFC" stroke="#374151" strokeWidth="2" />
            <path d="M 94 75 L 94 84" stroke="#374151" strokeWidth="2" />
          </g>
        </svg>
      </div>
      
      {/* Loading Text */}
      <h2 className="text-xl md:text-[22px] font-[800] text-gray-[900] tracking-tight text-center mt-4">
        Hold on, we're fetching flights for you
      </h2>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-4px) rotate(0.5deg); }
        }
        .animate-float {
          animation: float 2.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default FlightLoader;
