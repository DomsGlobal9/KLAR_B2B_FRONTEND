'use client';
import { Star } from 'lucide-react';
import FeatureCard from './FeatureCard';

const features = [
  {
    id: 'hand-picked',
    title: 'Hand Picked Luxury',
    description: 'Every stay and experience is personally selected by our travel experts.',
    icon: '/images/Diamond.png'
  },
  {
    id: 'concierge',
    title: 'Concierge Support',
    description: '24/7 dedicated support for a seamless and stress-free journey.',
    icon: '/images/Headset.png'
  },
  {
    id: 'verified',
    title: 'Verified Experience',
    description: 'We partner only with top-rated, trusted luxury providers...',
    icon: '/images/Star.png'
  },
  {
    id: 'seamless',
    title: 'Seamless Booking',
    description: 'Effortless, secure and flexible bookings designed around your needs.',
    icon: '/images/Calender.png'
  }
];

export default function WhyChooseKlar() {
  return (
    <div className="mb-20">
      <div className="flex justify-center mb-4">
        <div className="inline-flex items-center gap-3">
          <span
            className="text-center"
            style={{
              fontFamily: "'Playfair Display', serif",
              fontWeight: 700,
              fontSize: '48px',
              lineHeight: '60px',
              letterSpacing: '-1px',
              color: '#1A1F4D'
            }}
          >
            Why Choose Klar
          </span>
        </div>
      </div>

      <p
        className="text-center mb-12"
        style={{
          fontFamily: "'Inter', sans-serif",
          fontWeight: 400,
          fontSize: '18px',
          lineHeight: '28px',
          color: '#45556C'
        }}
      >
        Thoughtfully curated experience unmatched luxury complete peace of mind
      </p>

      <div className="flex items-center justify-center gap-4 mb-10">
        <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
        <div className="flex flex-col items-center gap-0">
          <Star className="w-4 h-4" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
          <Star className="w-2.5 h-2.5" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
        </div>
        <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {features.map((feature) => (
          <FeatureCard key={feature.id} feature={feature} />
        ))}
      </div>

      <div className="text-center mt-12 mb-8">
        <p
          className="text-center"
          style={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 700,
            fontSize: '42px',
            lineHeight: '36px',
            color: '#1A1F4D'
          }}
        >
          Its More Than Just a Booking
        </p>
      </div>

      <div className="text-center mb-12">
        <p
          className="text-center"
          style={{
            fontFamily: "'Inter', sans-serif",
            fontWeight: 400,
            fontSize: '20px',
            lineHeight: '30px',
            letterSpacing: '0px',
            color: '#45556C'
          }}
        >
          Hand Picked Deals Just For You<br />
          Exclusive limited offers on premium travel experiences
        </p>
      </div>

      <div className="flex items-center justify-center gap-4 mb-10">
        <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
        <div className="flex flex-col items-center gap-0">
          <Star className="w-4 h-4" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
          <Star className="w-2.5 h-2.5" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
        </div>
        <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
      </div>
    </div>
  );
}