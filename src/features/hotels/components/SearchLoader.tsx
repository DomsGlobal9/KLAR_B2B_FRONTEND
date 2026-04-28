import { Building2, MapPin, Search } from 'lucide-react';

interface SearchLoaderProps {
  location: string;
  checkIn?: string;
  checkOut?: string;
}

export default function SearchLoader({ location, checkIn, checkOut }: SearchLoaderProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gradient-to-b from-[#f0f4f8] to-white animate-in fade-in duration-300">
      <div className="max-w-md w-full px-6 text-center">
        {/* Animated Icon Container */}
        <div className="relative w-24 h-24 mx-auto mb-8">
          <div className="absolute inset-0 bg-blue-100 rounded-full animate-ping opacity-20"></div>
          <div className="absolute inset-0 bg-blue-50 rounded-full animate-pulse opacity-40"></div>
          <div className="relative flex items-center justify-center w-full h-full bg-white rounded-full shadow-xl border border-blue-50">
            <Building2 className="w-10 h-10 text-blue-600 animate-bounce" />
          </div>
          
          {/* Floating Accents */}
          <div className="absolute -top-2 -right-2 bg-blue-600 p-1.5 rounded-lg shadow-lg animate-bounce [animation-delay:0.2s]">
            <MapPin className="w-4 h-4 text-white" />
          </div>
          <div className="absolute -bottom-1 -left-2 bg-blue-400 p-1.5 rounded-lg shadow-lg animate-bounce [animation-delay:0.4s]">
            <Search className="w-4 h-4 text-white" />
          </div>
        </div>

        {/* Content */}
        <h3 className="text-2xl font-bold text-gray-900 mb-2">
          Searching for the best deals
        </h3>
        <p className="text-gray-500 mb-8 flex items-center justify-center gap-2">
          <MapPin className="w-4 h-4 text-blue-500" />
          in <span className="font-semibold text-blue-600">{location}</span>
        </p>

        {/* Progress Bar Container */}
        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mb-6">
          <div className="h-full bg-blue-600 animate-progress origin-left"></div>
        </div>

        {/* Fact/Tip */}
        <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-sm text-gray-600 italic">
          "We're checking over 300 properties to find you the most exclusive rates at the best locations."
        </div>
        
        <p className="mt-8 text-xs text-gray-400 font-medium uppercase tracking-widest animate-pulse">
            Please do not refresh the page
        </p>
      </div>
    </div>
  );
}
