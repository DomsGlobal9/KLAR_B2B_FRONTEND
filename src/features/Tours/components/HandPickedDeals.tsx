'use client';
import { Star } from 'lucide-react';
import DealCard from './DealCard';
import { Deal } from '../types';

const deals: Deal[] = [
  {
    id: 'luxury-getaways',
    title: 'Luxury Getaways',
    discount: 50,
    badge: 'LIMITED DEAL',
    image: '/images/LuxuryGateWay.png',
    rating: 4.9
  },
  {
    id: 'first-class',
    title: 'First Class Deals',
    discount: 35,
    badge: 'EXCLUSIVE',
    image: '/images/FirstClass.png',
    rating: 4.9
  },
  {
    id: 'peak-season',
    title: 'Peak Season Offers',
    discount: 65,
    badge: 'SUPER DEALS',
    image: '/images/PeakSeason.png',
    rating: 4.9
  }
];

interface HandPickedDealsProps {
  onDealClick?: (deal: Deal) => void;
}

export default function HandPickedDeals({ onDealClick }: HandPickedDealsProps) {
  return (
    <div className="text-center mb-12">
      <h2
        className="text-center mb-3"
        style={{
          fontFamily: "'Playfair Display', serif",
          fontWeight: 700,
          fontSize: '36px',
          lineHeight: '50px',
          letterSpacing: '-0.5px',
          color: '#1A1F4D'
        }}
      >
        Hand Picked Deals Just For You
      </h2>

      <p
        className="text-center mb-10"
        style={{
          fontFamily: "'Inter', sans-serif",
          fontWeight: 400,
          fontSize: '16px',
          lineHeight: '24px',
          color: '#45556C'
        }}
      >
        Exclusive limited offers on premium travel experiences
      </p>

      <div className="flex items-center justify-center gap-4 mb-10">
        <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
        <div className="flex flex-col items-center gap-0">
          <Star className="w-4 h-4" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
          <Star className="w-2.5 h-2.5" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
        </div>
        <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
      </div>

      <div className="flex justify-center gap-8 flex-wrap">
        {deals.map((deal) => (
          <DealCard
            key={deal.id}
            deal={deal}
            onClick={onDealClick}
          />
        ))}
      </div>

      <div className="flex justify-center mt-10">
        <button
          className="inline-flex items-center gap-2 px-6 py-2 rounded-full border border-[#1A1F4D] bg-transparent hover:opacity-80 transition-all duration-300"
          style={{
            background: 'radial-gradient(50% 100% at 50% 50%, rgba(255, 255, 255, 0.217) 0%, rgba(212, 175, 55, 0.175) 100%)',
            fontFamily: "'Inter', sans-serif",
            fontWeight: 600,
            fontSize: '14px',
            color: '#1A1F4D'
          }}
        >
          <span className="tracking-wider">VIEW MORE DEALS</span>
          <span className="text-lg">→</span>
        </button>
      </div>
    </div>
  );
}