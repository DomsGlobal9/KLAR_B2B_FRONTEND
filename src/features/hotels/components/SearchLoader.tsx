import { Loader2, Hotel } from 'lucide-react';
import { useEffect, useState } from 'react';

interface SearchLoaderProps {
  location: string;
  checkIn?: string;
  checkOut?: string;
}

const PHRASES = [
  "Connecting to partners...",
  "Finding the best rates...",
  "Checking availability...",
  "Preparing your results...",
];

export default function SearchLoader({ location }: SearchLoaderProps) {
  const [phraseIdx, setPhraseIdx] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPhraseIdx((prev) => (prev + 1) % PHRASES.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-md transition-all duration-300">
      <div className="bg-white/95 backdrop-blur-md p-8 rounded-3xl shadow-[0_20px_50px_rgba(8,112,184,0.15)] flex flex-col items-center max-w-sm w-full mx-4 border border-white/40 relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Soft background glow */}
        <div className="absolute top-[-50px] left-[-50px] w-32 h-32 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-[-50px] right-[-50px] w-32 h-32 bg-indigo-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative mb-6 flex justify-center items-center">
          {/* Outer pulsing ring */}
          <div className="absolute w-24 h-24 bg-blue-50/50 rounded-full animate-pulse border border-blue-100/50" />
          
          {/* Inner loader circle */}
          <div className="w-16 h-16 bg-blue-50/80 rounded-full flex items-center justify-center relative shadow-inner">
            <Hotel className="w-7 h-7 text-blue-600 absolute animate-pulse" />
            <Loader2 className="w-16 h-16 text-blue-500 animate-spin absolute" strokeWidth={2} />
          </div>
        </div>
        
        <h2 className="text-xl font-bold text-gray-900 mb-3 text-center tracking-tight leading-snug">
          Exploring Hotels in <br />
          <span className="text-blue-600 font-extrabold capitalize text-2xl drop-shadow-sm">{location}</span>
        </h2>
        
        <div className="h-6 overflow-hidden flex justify-center w-full mt-2">
           <p 
             key={phraseIdx}
             className="text-gray-500 text-sm font-semibold animate-in slide-in-from-bottom-2 fade-in duration-300 text-center tracking-wide"
           >
             {PHRASES[phraseIdx]}
           </p>
        </div>
      </div>
    </div>
  );
}

