'use client';
import { Star } from 'lucide-react';
import { Deal } from '../types';

interface DealCardProps {
  deal: Deal;
  onClick?: (deal: Deal) => void;
}

export default function DealCard({ deal, onClick }: DealCardProps) {
  const handleClick = () => {
    if (onClick) {
      onClick(deal);
    }
  };

  return (
    <div
      className="relative bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 h-96 w-80 cursor-pointer"
      onClick={handleClick}
    >
      <img
        src={deal.image}
        alt={deal.title}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-black/60 to-black/40"></div>
      <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-1 z-10">
        <Star className="w-3.5 h-3.5 text-[#D4AF37] fill-[#D4AF37]" />
        <span className="text-sm font-semibold text-gray-900">{deal.rating}</span>
      </div>
      <div className="absolute top-3 right-3 bg-[#1A1F4D] text-white text-xs px-2 py-1 rounded-full font-semibold z-10">
        {deal.badge}
      </div>
      <div className="absolute bottom-24 left-0 right-0 z-10 px-6">
        <div className="text-lg font-semibold mb-1 text-left" style={{ color: '#E5B005' }}>UPTO</div>
        <div className="text-white text-4xl font-bold text-left">{deal.discount}% OFF</div>
      </div>
      <div className="absolute bottom-8 left-0 right-0 z-10 px-6">
        <h3 className="font-bold text-white text-lg text-left">{deal.title}</h3>
      </div>
    </div>
  );
}