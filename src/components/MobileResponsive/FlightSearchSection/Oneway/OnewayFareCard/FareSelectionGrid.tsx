// components/FareSelectionGrid.tsx
import React from 'react';
import FareCard from './FareCard';

interface FareSelectionGridProps {
  onFareSelect?: (fareType: string) => void;
}

const FareSelectionGrid: React.FC<FareSelectionGridProps> = ({ onFareSelect }) => {
  const fares = [
    {
      type: 'VALUE' as const,
      title: 'VALUE',
      subtitle: 'Economy',
      price: '₹4,110',
      features: [
        '7 Kg Cabin Baggage',
        '15 Kg Check-in Baggage',
        'Standard Seat Selection',
        'No-Date-Change-Flexibility'
      ]
    },
    {
      type: 'FLEXI' as const,
      title: 'FLEXI',
      subtitle: 'Free Changes',
      price: '₹5,410',
      isPopular: true,
      features: [
        '7 Kg Cabin Baggage',
        '15 Kg Check-in Baggage',
        'Free Date Change',
        'Refundable'
      ]
    },
    {
      type: 'PREMIUM' as const,
      title: 'PREMIUM',
      subtitle: 'Maximum Perks',
      price: '₹7,110',
      features: [
        '7 Kg Cabin Baggage',
        '20 Kg Check-in Baggage',
        'Free Seat Selection',
        'Complimentary Meal'
      ]
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {fares.map((fare) => (
        <FareCard
          key={fare.type}
          type={fare.type}
          title={fare.title}
          subtitle={fare.subtitle}
          price={fare.price}
          features={fare.features}
          isPopular={fare.isPopular as boolean}
          onSelect={() => onFareSelect?.(fare.type)}
        />
      ))}
    </div>
  );
};

export default FareSelectionGrid;