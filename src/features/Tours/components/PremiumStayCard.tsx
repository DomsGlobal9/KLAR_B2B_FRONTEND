'use client';
import { MapPin, Star } from 'lucide-react';
import { PremiumStay } from '../types';

interface PremiumStayCardProps {
  stay: PremiumStay;
  onClick?: (stay: PremiumStay) => void;
}

export default function PremiumStayCard({ stay, onClick }: PremiumStayCardProps) {
  const handleClick = () => {
    if (onClick) {
      onClick(stay);
    }
  };

  return (
    <div
      className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer bg-white"
      onClick={handleClick}
    >
      <div className="relative h-56 overflow-hidden">
        <img
          src={stay.image}
          alt={stay.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div
          className="absolute top-3 left-3 text-xs px-2 py-1 rounded-full font-semibold text-white"
          style={{
            background: 'linear-gradient(90deg, #1A1F4D 0%, #1B2052 10%, #1D2256 20%, #1E235B 30%, #1F255F 40%, #202664 50%, #222869 60%, #23296E 70%, #242B72 80%, #262C77 90%, #272E7C 100%)'
          }}
        >
          SUPERHOST
        </div>
        <div className="absolute top-3 right-3 bg-white text-gray-900 text-xs px-2 py-1 rounded-full flex items-center gap-1 shadow-sm">
          <Star className="w-3 h-3 text-[#D4AF37] fill-[#D4AF37]" />
          <span className="font-semibold">{stay.rating}</span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-bold text-gray-900 mb-1 truncate text-lg">{stay.title}</h3>
        <div className="flex items-center gap-1 mb-2">
          <MapPin className="w-3.5 h-3.5 text-[#1B4079]" />
          <p className="text-sm text-[#1B4079]">{stay.location}</p>
        </div>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-sm text-[#1B4079]">{stay.type}</span>
          <span className="text-xs text-gray-400">•</span>
          <span className="text-xs text-gray-500">{stay.reviews} reviews</span>
        </div>
        <div className="flex justify-between items-center">
          <div>
            <span className="text-lg font-bold text-gray-900">${stay.price}</span>
            <span className="text-xs text-gray-500">/night</span>
          </div>
        </div>
      </div>
    </div>
  );
}