// components/MobileMealItem.tsx
import React from 'react';

interface MealItemProps {
  name: string;
  price: string;
  onAdd?: () => void;
}

const MobileMealItem: React.FC<MealItemProps> = ({ name, price, onAdd }) => {
  return (
    <div className="bg-gray-50 rounded-lg p-3 mb-2">
      <div className="flex items-center justify-between">
        <span className="text-base font-semibold text-gray-800">{name}</span>
        <div className="flex items-center space-x-4">
          <span className="text-sm font-bold text-gray-800">INR {price}</span>
          <button 
            onClick={onAdd}
            className="text-[#001B85] font-medium text-sm hover:text-blue-700 transition-colors"
          >
            + ADD
          </button>
        </div>
      </div>
    </div>
  );
};

export default MobileMealItem;