// components/MobileExtraBaggage.tsx
import React, { useState } from 'react';
import BaggageLogo from '../../../../public/logo/Baggage.png';

interface ExtraBaggageProps {
  onAdd?: (weight: string, price: string) => void;
}

interface BaggageOption {
  id: string;
  weight: string;
  label: string;
  price: string;
}

const MobileExtraBaggage: React.FC<ExtraBaggageProps> = ({ 
  onAdd 
}) => {
  const [selectedBaggage, setSelectedBaggage] = useState<string | null>(null);

  const baggageOptions: BaggageOption[] = [
    { id: '5kg', weight: '5KG Extra', label: '5KG Extra', price: '2730' },
    { id: '10kg', weight: '10KG Extra', label: '10KG Extra', price: '4850' },
    { id: '15kg', weight: '15KG Extra', label: '15KG Extra', price: '6200' },
    { id: '25kg', weight: '25KG Mega', label: '25KG Mega', price: '9800' }
  ];

  const handleAdd = (option: BaggageOption) => {
    if (selectedBaggage === option.id) {
      setSelectedBaggage(null);
    } else {
      setSelectedBaggage(option.id);
      onAdd?.(option.weight, option.price);
    }
  };

  return (
    <div>
      <h3 className="text-lg font-bold text-gray-800 mb-2">Extra Baggage</h3>
      <p className="text-sm text-gray-600 mb-4">
        Pre-book extra weight and save up to 20% compared to airport rates.
      </p>

      {/* Baggage Options List */}
      <div className="space-y-3">
        {baggageOptions.map((option) => (
          <div
            key={option.id}
            className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-200 ${
              selectedBaggage === option.id
                ? 'border-[#001B85] bg-blue-50'
                : 'border-[#E7E2D9] bg-white hover:border-[#001B85]'
            }`}
          >
            {/* Left side with colored background and logo */}
            <div 
              className="flex items-center justify-center w-14 h-14 rounded-lg flex-shrink-0"
              style={{ background: '#ECBDBD' }}
            >
              <img 
                src={BaggageLogo} 
                alt="Baggage" 
                className="w-7 h-7 object-contain"
              />
            </div>

            {/* Weight Label */}
            <div className="flex-1 px-4">
              <span className="text-base font-semibold text-gray-800">
                {option.weight}
              </span>
            </div>

            {/* Price and Add Button */}
            <div className="flex items-center space-x-4">
              <span className="text-sm font-bold text-gray-800">
                INR {option.price}
              </span>
              <button
                onClick={() => handleAdd(option)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors border ${
                  selectedBaggage === option.id
                    ? 'border-[#ECBDBD] text-[#7F0909] bg-white'
                    : 'border-[#ECBDBD] text-[#7F0909] bg-white hover:bg-[#ECBDBD] hover:text-white'
                }`}
              >
                {selectedBaggage === option.id ? 'ADDED ✓' : '+ ADD'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Selected Info */}
      {selectedBaggage && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-700">
            ✓ Selected: {baggageOptions.find(b => b.id === selectedBaggage)?.weight} - INR {baggageOptions.find(b => b.id === selectedBaggage)?.price}
          </p>
        </div>
      )}
    </div>
  );
};

export default MobileExtraBaggage;