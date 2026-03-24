import React from 'react';

interface TripTypeSelectorProps {
  tripType: string;
  onTripTypeChange: (value: string) => void;
}

export default function TripTypeSelector({ tripType, onTripTypeChange }: TripTypeSelectorProps) {
  const types = [
    { id: 'return', label: 'Return' },
    { id: 'one-way', label: 'One Way' },
    { id: 'multi-city', label: 'Multi City' },
  ];

  return (
    <div className="flex gap-4 mb-6">
      {types.map((type) => (
        <button
          key={type.id}
          onClick={() => onTripTypeChange(type.id)}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            tripType === type.id
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {type.label}
        </button>
      ))}
    </div>
  );
}
