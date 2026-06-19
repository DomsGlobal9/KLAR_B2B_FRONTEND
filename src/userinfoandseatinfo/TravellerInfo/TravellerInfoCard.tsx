import React from 'react';
import { Plane, Clock, Luggage } from 'lucide-react';

interface TravellerInfoCardProps {
  flightSegments?: Array<{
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
    baggage: {
      checkIn: string;
      cabin: string;
    };
    segmentType?: 'outbound' | 'return' | 'multicity';
    tripNumber?: number;
    segmentNumber?: number;
    totalSegmentsInTrip?: number;
    priceDetails?: any;
  }>;
  tripType?: string;
  passengerCount?: {
    adult: number;
    child: number;
    infant: number;
  };
  onContinue?: (travellerData: any) => void;
}

export default function TravellerInfoCard({ 
  flightSegments, 
  tripType = 'oneway',
  passengerCount,
  onContinue 
}: TravellerInfoCardProps) {

  if (!flightSegments || flightSegments.length === 0) {
    return null;
  }

  // Group segments by trip
  const groupedSegments = flightSegments.reduce((acc, segment) => {
    const tripKey = segment.tripNumber || 1;
    if (!acc[tripKey]) {
      acc[tripKey] = [];
    }
    acc[tripKey].push(segment);
    return acc;
  }, {} as Record<number, typeof flightSegments>);

  const getTripLabel = (tripIndex: number) => {
    switch(tripType) {
      case 'roundtrip':
        return tripIndex === 0 ? '✈️ Outbound' : '🔄 Return';
      case 'multicity':
        return `Trip ${tripIndex + 1}`;
      default:
        return 'Flight';
    }
  };

  const getTripLabelShort = () => {
    switch(tripType) {
      case 'oneway': return 'One Way';
      case 'roundtrip': return 'Round Trip';
      case 'multicity': return 'Multi City';
      default: return 'Flight';
    }
  };

  const getBadgeConfig = (refundableType: number = 0) => {
    switch (refundableType) {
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

  const getSegmentLabel = (segment: any, index: number, total: number) => {
    if (total > 1) {
      return `Segment ${index + 1} of ${total}`;
    }
    return '';
  };

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-gray-200 w-full">
      <div className="p-5">
        {/* Header Section */}
        <div
          className="p-3 text-black -mx-5 -mt-5 mb-4"
          style={{
            background: 'linear-gradient(90deg, rgba(250, 197, 93, 0.25) 11.01%, rgba(203, 139, 12, 0.25) 59.57%)'
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <Plane className="w-4 h-4 shrink-0" />
              <h2 className="text-xs font-medium opacity-90 whitespace-nowrap">
                {getTripLabelShort()} {flightSegments.length > 1 ? 'Trip' : 'Flight'}
              </h2>
              <p className="text-sm font-medium truncate">
                {flightSegments.length} {flightSegments.length === 1 ? 'Segment' : 'Segments'}
              </p>
            </div>
            <div className="flex gap-2">
              {passengerCount && (
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-bold">
                  {passengerCount.adult + passengerCount.child + passengerCount.infant} Pax
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Render each trip */}
        {Object.entries(groupedSegments).map(([tripKey, segments]) => {
          const tripIndex = parseInt(tripKey) - 1;
          const isFirstTrip = tripIndex === 0;
          
          return (
            <div key={tripKey} className="mb-6 last:mb-0">
              {/* Trip Header */}
              {Object.keys(groupedSegments).length > 1 && (
                <div className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-bold">
                    {getTripLabel(tripIndex)}
                  </span>
                  <span className="text-xs text-gray-500">
                    {segments.length} {segments.length === 1 ? 'Segment' : 'Segments'}
                  </span>
                </div>
              )}

              {/* Render each segment within the trip */}
              {segments.map((flight, index) => {
                const badge = getBadgeConfig(flight.refundableType);
                const segmentLabel = getSegmentLabel(flight, index, segments.length);
                
                return (
                  <div key={`${tripKey}-${index}`} className="mb-4 last:mb-0">
                    {/* Segment Label for multiple segments in same trip */}
                    {segments.length > 1 && segmentLabel && (
                      <div className="text-xs text-gray-500 mb-2">
                        {segmentLabel}
                      </div>
                    )}
                    
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h1 className="text-xl font-bold text-gray-800">
                          {flight.origin} → {flight.destination}
                        </h1>
                        <span className="text-sm text-gray-600">
                          {flight.departureDate}
                        </span>
                      </div>
                      {flight.airline && (
                        <div className="text-right">
                          <p className="text-sm font-semibold text-gray-700">{flight.airline}</p>
                          <p className="text-xs text-gray-500">Flight {flight.flightNumber}</p>
                        </div>
                      )}
                    </div>

                    {/* Flight Details Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-500" />
                        <div>
                          <p className="text-xs text-gray-500">Departure</p>
                          <p className="text-sm font-semibold">{flight.departureTime}</p>
                          <p className="text-xs text-gray-500">{flight.departureDate}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 flex items-center justify-center">
                          <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Stops</p>
                          <p className="text-sm font-semibold">
                            {flight.stops === 0 ? 'Non-stop' :
                              `${flight.stops} Stop${flight.stops > 1 ? 's' : ''}`}
                          </p>
                          <p className="text-xs text-gray-500">{flight.duration}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-500" />
                        <div>
                          <p className="text-xs text-gray-500">Arrival</p>
                          <p className="text-sm font-semibold">{flight.arrivalTime}</p>
                          <p className="text-xs text-gray-500">{flight.arrivalDate}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Luggage className="w-4 h-4 text-gray-500" />
                        <div>
                          <p className="text-xs text-gray-500">Baggage</p>
                          <p className="text-sm font-semibold">Adult</p>
                          <p className="text-xs text-gray-500">
                            {flight.baggage?.checkIn ? `Check in ${flight.baggage.checkIn}` : 'Check in N/A'}
                            {flight.baggage?.cabin ? ` & Cabin ${flight.baggage.cabin}` : ''}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Refundable Badge */}
                    <div className="mt-2 flex justify-end">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${badge.className}`}>
                        {badge.text}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}