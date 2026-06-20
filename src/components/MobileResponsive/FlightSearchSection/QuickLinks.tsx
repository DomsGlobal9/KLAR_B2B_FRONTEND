// components/QuickLinks.tsx
import React from 'react';
import { Clock, TrendingUp, DollarSign, Star } from 'lucide-react';

const QuickLinks: React.FC = () => {
  const quickOptions = [
    { icon: Clock, label: 'Best Deals', color: 'text-green-600' },
    { icon: TrendingUp, label: 'Trending', color: 'text-purple-600' },
    { icon: DollarSign, label: 'Cheapest', color: 'text-orange-600' },
    { icon: Star, label: 'Top Rated', color: 'text-yellow-600' },
  ];

  return (
    <div className="mb-6">
      <h2 className="text-sm font-semibold text-gray-600 mb-3">Quick Options</h2>
      <div className="grid grid-cols-4 gap-2">
        {quickOptions.map((option, index) => (
          <button
            key={index}
            className="flex flex-col items-center gap-2 py-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors duration-200"
          >
            <option.icon size={22} className={option.color} />
            <span className="text-xs text-gray-700">{option.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickLinks;