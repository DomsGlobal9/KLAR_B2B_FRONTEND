// components/FlightDetails.tsx
import React from 'react';
import { Plane, Calendar, Clock, Briefcase, Users } from 'lucide-react';

interface FlightDetailsProps {
  flight: {
    from: string;
    to: string;
    airline: string;
    flightNo: string;
    class: string;
    date: string;
    departure: string;
    departureDate: string;
    arrival: string;
    arrivalDate: string;
    baggage: string;
    adult: string;
  };
}

export default function FlightDetails({ flight }: FlightDetailsProps) {
  return (
    <div className="border-b border-gray-200 pb-6">
      <h2 className="text-lg font-semibold text-gray-700 mb-3">Booking Confirmed</h2>
      <div className="bg-purple-50 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Plane className="w-5 h-5 text-purple-600" />
          <h3 className="font-bold text-gray-800">
            {flight.from} To {flight.to}
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
          <span className="bg-white px-3 py-1 rounded-full">{flight.airline}</span>
          <span className="bg-white px-3 py-1 rounded-full">{flight.flightNo}</span>
          <span className="bg-white px-3 py-1 rounded-full">{flight.class}</span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <span className="font-medium text-gray-800">{flight.date}</span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
          <div className="bg-white p-3 rounded-lg">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium text-gray-700">Departure</span>
            </div>
            <p className="text-lg font-bold text-gray-800">{flight.departure}</p>
            <p className="text-sm text-gray-500">{flight.departureDate}</p>
          </div>
          <div className="bg-white p-3 rounded-lg">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-green-500" />
              <span className="text-sm font-medium text-gray-700">Arrival</span>
            </div>
            <p className="text-lg font-bold text-gray-800">{flight.arrival}</p>
            <p className="text-sm text-gray-500">{flight.arrivalDate}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-4 mt-3 text-sm">
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">Baggage: {flight.baggage}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">{flight.adult}</span>
          </div>
        </div>
      </div>
    </div>
  );
}