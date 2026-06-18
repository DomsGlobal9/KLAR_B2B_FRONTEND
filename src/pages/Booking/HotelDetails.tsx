import React from 'react';
import { MapPin, Phone, Mail } from 'lucide-react';

interface HotelDetailsProps {
  hotel: {
    name: string;
    address: string;
    phone: string;
    email: string;
  };
}

export default function HotelDetails({ hotel }: HotelDetailsProps) {
  return (
    <div className="bg-white shadow-lg p-6 mt-4">
      <h2 className="text-lg font-bold text-gray-800 mb-4">Hotel Details</h2>
      <div className="flex items-start gap-3 mb-2">
        <div>
          <h3 className="text-xl font-bold text-gray-900">{hotel.name}</h3>
          <p className="text-sm font-medium text-gray-700">Indigo</p>
        </div>
      </div>
      <div className="space-y-2 mt-3">
        <div className="flex items-start gap-2 text-gray-600">
          <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span className="text-sm">{hotel.address}</span>
        </div>
        <div className="flex items-center gap-2 text-gray-600">
          <Phone className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm">{hotel.phone}</span>
        </div>
        <div className="flex items-center gap-2 text-gray-600">
          <Mail className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm">{hotel.email}</span>
        </div>
      </div>
    </div>
  );
}