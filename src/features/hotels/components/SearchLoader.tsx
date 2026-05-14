import { Loader2, MapPin } from 'lucide-react';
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
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-50/90 backdrop-blur-sm">
      <div className="bg-white p-8 rounded-2xl shadow-xl flex flex-col items-center max-w-sm w-full mx-4 border border-gray-100">
        
        <div className="relative mb-6 flex justify-center items-center">
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center">
            <MapPin className="w-7 h-7 text-blue-600 absolute" />
            <Loader2 className="w-16 h-16 text-blue-200 animate-spin absolute" strokeWidth={1.5} />
          </div>
        </div>
        
        <h2 className="text-xl font-bold text-gray-900 mb-2 text-center">
          Exploring <span className="text-blue-600 capitalize">{location}</span>
        </h2>
        
        <div className="h-5 overflow-hidden flex justify-center w-full">
           <p 
             key={phraseIdx}
             className="text-gray-500 text-sm font-medium animate-in slide-in-from-bottom-2 fade-in duration-300 text-center"
           >
             {PHRASES[phraseIdx]}
           </p>
        </div>
      </div>
    </div>
  );
}
