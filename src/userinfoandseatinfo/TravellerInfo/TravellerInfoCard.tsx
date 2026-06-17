import React, { useState } from 'react';
import { Plane, Clock, Luggage } from 'lucide-react';

interface TravellerInfoCardProps {
  flightDetails?: {
    origin: string;
    destination: string;
    departureDate: string;
    departureTime: string;
    arrivalDate: string;
    arrivalTime: string;
    stops: number;
    duration: string;
    airline: string;
    flightNumber: string;
    originAirport: string;
    destinationAirport: string;
    isRefundable?: boolean;
  };
  baggageInfo?: {
    checkIn: string;
    cabin: string;
  };
  onContinue?: (travellerData: any) => void;
}

export default function TravellerInfoCard({ 
  flightDetails,
  baggageInfo,
  onContinue 
}: TravellerInfoCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden max-w-4xl mx-auto border border-gray-200">
      {/* Flight Info */}
      <div className="p-5">
        {/* Your Flight departs from - with background color */}
        <div
          className="p-3 text-black -mx-5 -mt-5 mb-4"
          style={{
            background: 'linear-gradient(90deg, rgba(250, 197, 93, 0.25) 11.01%, rgba(203, 139, 12, 0.25) 59.57%)'
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <Plane className="w-4 h-4 shrink-0" />
              <h2 className="text-xs font-medium opacity-90 whitespace-nowrap">Your Flight departs from</h2>
              <p className="text-sm font-medium truncate">
                {flightDetails?.originAirport || 'Kempegowda International Airport, Bengaluru, India'}
              </p>
            </div>
            {/* Refundable Badge - Top Right */}
            <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase shrink-0 ml-2 ${
              flightDetails?.isRefundable ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
            }`}>
              {flightDetails?.isRefundable ? 'REFUNDABLE' : 'NON-REFUNDABLE'}
            </div>
          </div>
        </div>

        {/* Flight Route - without background */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-800">
              {flightDetails?.origin || 'Bengaluru'} To {flightDetails?.destination || 'Goa'}
            </h1>
            {/* Date below the route */}
            <span className="text-sm text-gray-600">
              {flightDetails?.departureDate || '8th May 2026'}
            </span>
          </div>
        </div>
      </div>

      {/* Flight Details Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 border-t border-gray-200">
        {/* Departure */}
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-gray-500" />
          <div>
            <p className="text-xs text-gray-500">Departure</p>
            <p className="text-sm font-semibold">{flightDetails?.departureTime || '02:45 PM'}</p>
            <p className="text-xs text-gray-500">{flightDetails?.departureDate || 'Fri, 05-12-2025'}</p>
          </div>
        </div>

        {/* Stops */}
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-gray-400"></div>
          </div>
          <div>
            <p className="text-xs text-gray-500">Stops</p>
            <p className="text-sm font-semibold">{flightDetails?.stops || 1} Stop</p>
            <p className="text-xs text-gray-500">{flightDetails?.duration || '2 Hrs 5 Mins'}</p>
          </div>
        </div>

        {/* Arrival */}
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-gray-500" />
          <div>
            <p className="text-xs text-gray-500">Arrival</p>
            <p className="text-sm font-semibold">{flightDetails?.arrivalTime || '02:45 PM'}</p>
            <p className="text-xs text-gray-500">{flightDetails?.arrivalDate || 'Fri, 05-12-2025'}</p>
          </div>
        </div>

        {/* Baggage */}
        <div className="flex items-center gap-2">
          <Luggage className="w-4 h-4 text-gray-500" />
          <div>
            <p className="text-xs text-gray-500">Baggage</p>
            <p className="text-sm font-semibold">Adult</p>
            <p className="text-xs text-gray-500">
              Check in & Cabin {baggageInfo?.checkIn || '20 Kg'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}