// components/FlightDetails.tsx
import React from 'react';

interface FlightDetailsProps {
  bookingId?: string;
  fromCity?: string;
  toCity?: string;
  cabinClass?: string;
  outboundDepartureTime?: string;
  outboundDepartureDate?: string;
  outboundDepartureCode?: string;
  outboundDepartureCity?: string;
  outboundArrivalTime?: string;
  outboundArrivalDate?: string;
  outboundArrivalCode?: string;
  outboundArrivalCity?: string;
  outboundAirline?: string;
  outboundFlightNumber?: string;
  outboundDuration?: string;
  returnDepartureTime?: string;
  returnDepartureDate?: string;
  returnDepartureCode?: string;
  returnDepartureCity?: string;
  returnArrivalTime?: string;
  returnArrivalDate?: string;
  returnArrivalCode?: string;
  returnArrivalCity?: string;
  returnAirline?: string;
  returnFlightNumber?: string;
  returnDuration?: string;
}

const FlightDetails: React.FC<FlightDetailsProps> = ({
  bookingId = 'FL928547',
  fromCity = 'SFO',
  toCity = 'SFO',
  cabinClass = 'Business Class',
  outboundDepartureTime = '06:00 PM',
  outboundDepartureDate = 'Feb 10, 2026',
  outboundDepartureCode = 'SFO',
  outboundDepartureCity = 'San Francisco',
  outboundArrivalTime = '09:45 PM',
  outboundArrivalDate = 'Feb 11, 2026',
  outboundArrivalCode = 'NRT',
  outboundArrivalCity = 'Tokyo',
  outboundAirline = 'Japan Airlines',
  outboundFlightNumber = 'JL 002',
  outboundDuration = '11h 45m',
  returnDepartureTime = '05:30 PM',
  returnDepartureDate = 'Feb 24, 2026',
  returnDepartureCode = 'NRT',
  returnDepartureCity = 'Tokyo',
  returnArrivalTime = '10:15 AM',
  returnArrivalDate = 'Feb 24, 2026',
  returnArrivalCode = 'SFO',
  returnArrivalCity = 'San Francisco',
  returnAirline = 'Japan Airlines',
  returnFlightNumber = 'JL 001',
  returnDuration = '11h 45m',
}) => {
  return (
    <div className="block md:hidden lg:hidden bg-white rounded-xl border border-[#E7E2D9] p-5 mb-4">
      {/* Round Trip Title with Blue Background - Left Aligned */}
      <div className="rounded-lg py-1.5 px-4 mb-4 inline-block" style={{ background: '#2563EB' }}>
        <h2 className="text-sm font-bold text-white">Round Trip</h2>
      </div>

      {/* Route Header with Booking ID on the right */}
      <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-100">
        <div>
          <span className="text-base font-bold text-gray-800">
            {fromCity} → {toCity}
          </span>
          <span className="text-xs text-gray-500 ml-2">{cabinClass}</span>
        </div>
        <div
          className="rounded-lg px-3 py-1.5 flex items-center gap-2"
          style={{ background: '#DBEAFE', border: '1px solid #93C5FD' }}
        >
          <span className="text-[10px] font-medium text-gray-500">BOOKING ID</span>
          <span className="text-xs font-bold text-gray-800">{bookingId}</span>
        </div>
      </div>

      {/* OUTBOUND FLIGHT */}
      <div className="mb-4">
        <h3 className="text-sm font-bold text-gray-700 mb-3">OUTBOUND FLIGHT</h3>

        {/* Departure & Arrival Cards in one row */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          {/* Departure Card */}
          <div className="rounded-lg p-3 border border-blue-100" style={{ background: '#DBEAFE' }}>
            <div className="text-xs text-gray-500 mb-1">Departure</div>
            <div className="text-base font-bold text-gray-800">{outboundDepartureTime}</div>
            <div className="text-xs text-gray-500">{outboundDepartureDate}</div>
            <div className="text-xs text-gray-500 truncate">
              {outboundDepartureCode} - {outboundDepartureCity}
            </div>
          </div>

          {/* Arrival Card */}
          <div className="rounded-lg p-3 border border-blue-100" style={{ background: '#DBEAFE' }}>
            <div className="text-xs text-gray-500 mb-1">Arrival</div>
            <div className="text-base font-bold text-gray-800">{outboundArrivalTime}</div>
            <div className="text-xs text-gray-500">{outboundArrivalDate}</div>
            <div className="text-xs text-gray-500 truncate">
              {outboundArrivalCode} - {outboundArrivalCity}
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center pt-2 border-t border-gray-100">
          <span className="text-sm font-medium text-gray-700">{outboundAirline}</span>
          <span className="text-sm font-medium text-gray-700">{outboundFlightNumber}</span>
          <span className="text-sm font-medium text-gray-700">{outboundDuration}</span>
        </div>
      </div>

      {/* RETURN FLIGHT */}
      <div>
        <h3 className="text-sm font-bold text-gray-700 mb-3">RETURN FLIGHT</h3>

        {/* Departure & Arrival Cards in one row */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          {/* Departure Card */}
          <div className="rounded-lg p-3 border border-blue-100" style={{ background: '#DBEAFE' }}>
            <div className="text-xs text-gray-500 mb-1">Departure</div>
            <div className="text-base font-bold text-gray-800">{returnDepartureTime}</div>
            <div className="text-xs text-gray-500">{returnDepartureDate}</div>
            <div className="text-xs text-gray-500 truncate">
              {returnDepartureCode} - {returnDepartureCity}
            </div>
          </div>

          {/* Arrival Card */}
          <div className="rounded-lg p-3 border border-blue-100" style={{ background: '#DBEAFE' }}>
            <div className="text-xs text-gray-500 mb-1">Arrival</div>
            <div className="text-base font-bold text-gray-800">{returnArrivalTime}</div>
            <div className="text-xs text-gray-500">{returnArrivalDate}</div>
            <div className="text-xs text-gray-500 truncate">
              {returnArrivalCode} - {returnArrivalCity}
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center pt-2 border-t border-gray-100">
          <span className="text-sm font-medium text-gray-700">{returnAirline}</span>
          <span className="text-sm font-medium text-gray-700">{returnFlightNumber}</span>
          <span className="text-sm font-medium text-gray-700">{returnDuration}</span>
        </div>
      </div>
    </div>
  );
};

export default FlightDetails;
