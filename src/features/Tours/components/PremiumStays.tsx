'use client';
// import React from 'react';
// import { MapPin, Star } from 'lucide-react';
// import PremiumStayCard from './PremiumStayCard';
import { PremiumStay } from '../types';
import PremiumStayCard from './PremiumStayCard';

const premiumStays: PremiumStay[] = [
  {
    id: 'maldives-villa',
    title: 'Private Overwater Villa',
    location: 'Maldives',
    image: '/images/Maldives2.jpg',
    rating: 4.9,
    price: 850,
    type: 'Entire villa',
    reviews: 342
  },
  {
    id: 'bali-resort',
    title: 'Infinity Edge Resort',
    location: 'Bali, Indonesia',
    image: '/images/Bali2.jpg',
    rating: 4.8,
    price: 420,
    type: 'Luxury Suite',
    reviews: 289
  },
  {
    id: 'phuket-villa',
    title: 'Sunset Paradise Villa',
    location: 'Phuket, Thailand',
    image: '/images/Phuket.png',
    rating: 4.9,
    price: 580,
    type: 'Entire villa',
    reviews: 428
  },
  {
    id: 'santorini-escape',
    title: 'Aegean Cliffside Escape',
    location: 'Santorini, Greece',
    image: '/images/Greece2.png',
    rating: 5.0,
    price: 720,
    type: 'Cave suite',
    reviews: 512
  }
];

interface PremiumStaysProps {
  onStayClick?: (stay: PremiumStay) => void;
}

export default function PremiumStays({ onStayClick }: PremiumStaysProps) {
  return (
    <div className="mb-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {premiumStays.map((stay) => (
          <PremiumStayCard
            key={stay.id}
            stay={stay}
            onClick={onStayClick}
          />
        ))}
      </div>
    </div>
  );
}