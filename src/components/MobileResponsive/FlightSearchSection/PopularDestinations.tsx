// components/PopularDestinations.tsx
import React from 'react';
import { Plane } from 'lucide-react';

interface Destination {
  city: string;
  country: string;
  price: string;
  image: string;
}

const PopularDestinations: React.FC = () => {
  const destinations: Destination[] = [
    { city: 'Paris', country: 'France', price: '$450', image: '🇫🇷' },
    { city: 'Tokyo', country: 'Japan', price: '$680', image: '🇯🇵' },
    { city: 'New York', country: 'USA', price: '$520', image: '🇺🇸' },
    { city: 'Dubai', country: 'UAE', price: '$380', image: '🇦🇪' },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-sm font-semibold text-gray-600">Popular Destinations</h2>
        <button className="text-xs text-blue-600 font-medium">See All</button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {destinations.map((dest, index) => (
          <div
            key={index}
            className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
          >
            <div className="text-3xl mb-2">{dest.image}</div>
            <h3 className="font-semibold text-gray-800 text-sm">{dest.city}</h3>
            <p className="text-xs text-gray-500">{dest.country}</p>
            <div className="flex items-center justify-between mt-2">
              <span className="text-sm font-bold text-blue-600">{dest.price}</span>
              <Plane size={14} className="text-gray-400" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PopularDestinations;