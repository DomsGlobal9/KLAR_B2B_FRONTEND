import React from 'react';
import { Plane, Clock, Luggage } from 'lucide-react';

interface TravellerInfoCardProps {
  flightDetails?: {
    origin: string;
    destination: string;
    originAirport: string;
    destinationAirport: string;
    departureDate: string;
    departureTime: string;
    arrivalDate: string;
    arrivalTime: string;
    duration: string;
    stops: number;
    airline: string;
    flightNumber: string;
    refundableType?: number;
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

  if (!flightDetails) {
    return null;
  }

  const hasRequiredData = flightDetails.origin && flightDetails.destination &&
    flightDetails.airline && flightDetails.flightNumber;

  if (!hasRequiredData) {
    return null;
  }

  const refundableType = flightDetails.refundableType ?? 0;

  const getBadgeConfig = (type: number) => {
    switch (type) {
      case 1:
        return {
          text: 'REFUNDABLE',
          className: 'bg-green-500 text-white'
        };
      case 2:
        return {
          text: 'PARTIAL REFUND',
          className: 'bg-yellow-500 text-white'
        };
      default:
        return {
          text: 'NON-REFUNDABLE',
          className: 'bg-red-500 text-white'
        };
    }
  };

  const badge = getBadgeConfig(refundableType);

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden max-w-4xl mx-auto border border-gray-200">
      <div className="p-5">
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
                {flightDetails.originAirport || flightDetails.origin}
              </p>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase shrink-0 ml-2 ${badge.className}`}>
              {badge.text}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-800">
              {flightDetails.origin} To {flightDetails.destination}
            </h1>
            <span className="text-sm text-gray-600">
              {flightDetails.departureDate}
            </span>
          </div>
          {flightDetails.airline && (
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-700">{flightDetails.airline}</p>
              <p className="text-xs text-gray-500">Flight {flightDetails.flightNumber}</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 border-t border-gray-200">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-gray-500" />
          <div>
            <p className="text-xs text-gray-500">Departure</p>
            <p className="text-sm font-semibold">{flightDetails.departureTime}</p>
            <p className="text-xs text-gray-500">{flightDetails.departureDate}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-4 h-4 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-gray-400"></div>
          </div>
          <div>
            <p className="text-xs text-gray-500">Stops</p>
            <p className="text-sm font-semibold">
              {flightDetails.stops === 0 ? 'Non-stop' :
                `${flightDetails.stops} Stop${flightDetails.stops > 1 ? 's' : ''}`}
            </p>
            <p className="text-xs text-gray-500">{flightDetails.duration}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-gray-500" />
          <div>
            <p className="text-xs text-gray-500">Arrival</p>
            <p className="text-sm font-semibold">{flightDetails.arrivalTime}</p>
            <p className="text-xs text-gray-500">{flightDetails.arrivalDate}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Luggage className="w-4 h-4 text-gray-500" />
          <div>
            <p className="text-xs text-gray-500">Baggage</p>
            <p className="text-sm font-semibold">Adult</p>
            <p className="text-xs text-gray-500">
              {baggageInfo?.checkIn ? `Check in ${baggageInfo.checkIn}` : 'Check in N/A'}
              {baggageInfo?.cabin ? ` & Cabin ${baggageInfo.cabin}` : ''}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}