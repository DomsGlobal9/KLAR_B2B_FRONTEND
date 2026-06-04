'use client';
import { TrendingUp, MapPin, Star } from 'lucide-react';
import DestinationCard from './DestinationCard';
import { Destination } from '../types';

const trendingDestinations: Destination[] = [
  {
    id: 'maldives',
    name: 'MALDIVES',
    location: 'Maldives',
    image: '/images/Maldives.png',
    rating: 4.9,
    description: 'Overwater Villas'
  },
  {
    id: 'bali',
    name: 'BALI',
    location: 'Bali, Indonesia',
    image: '/images/Bali.png',
    rating: 4.8,
    description: 'Infinity Pool Resorts'
  },
  {
    id: 'hong-kong',
    name: 'HONG KONG',
    location: 'Hong Kong',
    image: '/images/HongKong.png',
    rating: 4.7,
    description: 'Skyline Penthouse'
  },
  {
    id: 'greece',
    name: 'GREECE',
    location: 'Greece',
    image: '/images/Greece.png',
    rating: 4.9,
    description: 'Cliff Side Retreats'
  },
  {
    id: 'dubai',
    name: 'DUBAI, UAE',
    location: 'Dubai, UAE',
    image: '/images/Dubai.png',
    rating: 4.8,
    description: 'Star Luxury Hotels'
  },
  {
    id: 'paris',
    name: 'PARIS, FRANCE',
    location: 'Paris, France',
    image: '/images/Paris.png',
    rating: 4.9,
    description: 'Boutique Experience'
  }
];

interface TrendingDestinationsProps {
  onDestinationClick?: (destination: Destination) => void;
}

export default function TrendingDestinations({ onDestinationClick }: TrendingDestinationsProps) {
  const firstRow = trendingDestinations.slice(0, 3);
  const secondRow = trendingDestinations.slice(3, 6);

  return (
    <div className="mb-12">
      <div className="flex justify-center mb-3">
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#1A1F4D] bg-transparent"
          style={{
            background: 'radial-gradient(50% 100% at 50% 50%, rgba(255, 255, 255, 0.217) 0%, rgba(212, 175, 55, 0.175) 100%)'
          }}
        >
          <TrendingUp className="w-3.5 h-3.5 text-[#9A790B]" />
          <span className="text-[#1A1F4D] text-xs font-semibold tracking-wider">MOST POPULAR</span>
        </div>
      </div>

      <h2
        className="text-center mb-3"
        style={{
          fontFamily: "'Playfair Display', serif",
          fontWeight: 600,
          fontSize: '40px',
          lineHeight: '60px',
          letterSpacing: '-1px',
          color: '#1A1F4D'
        }}
      >
        Trending Destinations
      </h2>

      <p
        className="text-center mb-4"
        style={{
          fontFamily: "'Inter', sans-serif",
          fontWeight: 500,
          fontSize: '20px',
          lineHeight: '30px',
          letterSpacing: '0px',
          color: '#45556C'
        }}
      >
        Explore the world's most sought-after luxury getaways
      </p>

      <div className="flex items-center justify-center gap-4 mb-10">
        <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
        <div className="flex flex-col items-center gap-0">
          <Star className="w-4 h-4" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
          <Star className="w-2.5 h-2.5" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
        </div>
        <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {firstRow.map((destination) => (
          <DestinationCard
            key={destination.id}
            destination={destination}
            onClick={onDestinationClick}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {secondRow.map((destination) => (
          <DestinationCard
            key={destination.id}
            destination={destination}
            onClick={onDestinationClick}
          />
        ))}
      </div>
    </div>
  );
}