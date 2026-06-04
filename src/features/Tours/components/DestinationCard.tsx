'use client';
import { MapPin, Star } from 'lucide-react';
import { Destination } from '../types';

interface DestinationCardProps {
  destination: Destination;
  onClick?: (destination: Destination) => void;
}

export default function DestinationCard({ destination, onClick }: DestinationCardProps) {
  const handleClick = () => {
    if (onClick) {
      onClick(destination);
    }
  };

  return (
    <div
      className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer"
      onClick={handleClick}
    >
      <div className="relative h-96 w-full overflow-hidden">
        <img
          src={destination.image}
          alt={destination.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-1 z-10">
          <Star className="w-3.5 h-3.5" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
          <span className="text-sm font-semibold text-gray-900">{destination.rating}</span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
          <div className="flex items-center gap-2 mb-1">
            <MapPin className="w-6 h-6 text-[#CF9E01]" />
            <h3
              className="mb-0"
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 500,
                fontSize: '23px',
                lineHeight: '100%',
                letterSpacing: 'normal',
                color: '#CF9E01'
              }}
            >
              {destination.name}
            </h3>
          </div>
          <p className="text-white/90 text-lg mb-2">{destination.description}</p>
          <div className="w-48 h-0.5" style={{ backgroundColor: '#D4AF37' }}></div>
        </div>
      </div>
    </div>
  );
}