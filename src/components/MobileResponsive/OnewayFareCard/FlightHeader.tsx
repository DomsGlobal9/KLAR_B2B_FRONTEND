// components/FlightHeader.tsx
import React from 'react';

interface FlightHeaderProps {
  fromCity?: string;
  toCity?: string;
  date?: string;
  departureTime?: string;
  departureDate?: string;
  arrivalTime?: string;
  arrivalDate?: string;
  baggage?: string;
  checkIn?: string;
  flightNumber?: string;
  airline?: string;
  cabin?: string;
  stops?: string;
  duration?: string;
  isRefundable?: boolean;
}

const FlightHeader: React.FC<FlightHeaderProps> = ({
  fromCity = 'Bengaluru',
  toCity = 'Goa',
  date = '8th May 2026',
  departureTime = '02:45',
  departureDate = 'Fri, 05-12-2025',
  arrivalTime = '04:45',
  arrivalDate = 'Fri, 05-12-2025',
  baggage = 'Adult 20 Kg',
  checkIn = '20 Kg',
  flightNumber = '6E-6045',
  airline = 'Indigo',
  cabin = 'Economy',
  stops = '1 Stop',
  duration = '2Hrs 5Mins',
  isRefundable = true
}) => {
  return (
    <div className="block md:hidden lg:hidden bg-white rounded-lg p-3 sm:p-5 mb-3 sm:mb-4" style={{ border: '1px solid #1D1B16' }}>
      {/* Top Row: Full width gradient background */}
      <div 
        className="flex justify-between items-start p-2 sm:p-3 rounded-t-lg -mx-3 sm:-mx-5 -mt-3 sm:-mt-5 mb-2 sm:mb-3"
        style={{
          background: 'linear-gradient(90deg, rgba(219, 122, 123, 0.5) 0%, rgba(213, 127, 129, 0.5) 100%)',
          borderBottom: '1px solid #1D1B16'
        }}
      >
        <div className="text-xs sm:text-sm text-gray-700 font-medium">
          Flight departs from Kempegowda Int.
        </div>
        {isRefundable ? (
          <span className="text-[10px] sm:text-xs bg-green-100 text-green-700 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full font-medium">
            REFUNDABLE
          </span>
        ) : (
          <span className="text-[10px] sm:text-xs bg-red-100 text-red-700 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full font-medium">
            NON-REFUNDABLE
          </span>
        )}
      </div>

      {/* Route & Flight Info - Side by side */}
      <div className="flex justify-between items-start mb-1 sm:mb-2">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-gray-800">{fromCity} To {toCity}</h2>
        </div>
        <div className="text-right">
          <div className="text-xs sm:text-sm font-semibold text-gray-800">{airline}</div>
          <div className="flex items-center justify-end space-x-1 sm:space-x-2 text-[10px] sm:text-xs text-gray-500 mt-0.5">
            <span>{flightNumber}</span>
            <span className="text-gray-400">•</span>
            <span>{cabin}</span>
          </div>
        </div>
      </div>

      {/* Date */}
      <p className="text-xs sm:text-sm text-gray-500 mt-1 mb-3 sm:mb-4">{date}</p>

      {/* Flight Times */}
      <div className="flex items-center justify-between">
        {/* Departure */}
        <div>
          <div className="flex items-baseline space-x-0.5 sm:space-x-1">
            <span className="text-xl sm:text-2xl font-bold text-gray-800">{departureTime}</span>
            <span className="text-xs sm:text-sm font-bold text-gray-700">PM</span>
          </div>
          <div className="text-[10px] sm:text-xs text-gray-400">{departureDate}</div>
        </div>

        {/* Center - Stops & Duration */}
        <div className="flex flex-col items-center">
          <div className="relative w-20 sm:w-32">
            <div className="border-t border-gray-300 absolute top-1/2 left-0 right-0 -translate-y-1/2"></div>
            <div className="relative flex justify-center">
              <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-red-500 rounded-full"></div>
            </div>
          </div>
          <div className="flex items-center space-x-0.5 sm:space-x-1 text-[10px] sm:text-xs mt-1">
            <span className="text-red-500 font-medium">{stops}</span>
            <span className="text-gray-400">|</span>
            <span className="text-gray-500">{duration}</span>
          </div>
        </div>

        {/* Arrival */}
        <div className="text-right">
          <div className="flex items-baseline justify-end space-x-0.5 sm:space-x-1">
            <span className="text-xl sm:text-2xl font-bold text-gray-800">{arrivalTime}</span>
            <span className="text-xs sm:text-sm font-bold text-gray-700">PM</span>
          </div>
          <div className="text-[10px] sm:text-xs text-gray-400">{arrivalDate}</div>
        </div>
      </div>

      {/* Baggage & Check-in - Left and Right ends */}
      <div className="flex justify-between items-center mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-gray-100">
        <div>
          <div className="text-[10px] sm:text-xs text-gray-400 font-medium">BAGGAGE</div>
          <div className="text-xs sm:text-sm font-semibold text-gray-700">{baggage}</div>
        </div>
        <div className="text-right">
          <div className="text-[10px] sm:text-xs text-gray-400 font-medium">CHECK-IN</div>
          <div className="text-xs sm:text-sm font-semibold text-gray-700">{checkIn}</div>
        </div>
      </div>
    </div>
  );
};

export default FlightHeader;