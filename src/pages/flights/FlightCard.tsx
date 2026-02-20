import React from 'react';
import { Plane, ChevronDown, Check } from 'lucide-react';
import { type Flight } from '../../data/mockFlights';

interface FlightCardProps {
  flight: Flight;
  variant?: 'standard' | 'compact';
  isSelected?: boolean;
  onSelect?: (flight: Flight) => void;
  onShowDetails?: (flight: Flight) => void;
  hideFooter?: boolean;
}

const FlightCard: React.FC<FlightCardProps> = ({
  flight,
  variant = 'standard',
  isSelected = false,
  onSelect,
  onShowDetails,
  hideFooter = false
}) => {
  const isCompact = variant === 'compact';

  return (
    <div
      className={`bg-white shadow-sm rounded-xl overflow-hidden mb-4 border transition-all duration-300 hover:shadow-md
        ${isSelected ? 'border-red-500 ring-1 ring-red-500 bg-red-50/10' : 'border-gray-100'}
        `}
    >

      {/* Main Flight Row */}
      <div className={`p-5 flex ${isCompact ? 'flex-col gap-3' : 'flex-col md:flex-row items-center justify-between gap-6'}`}>

        {/* Airline Info */}
        <div className="flex items-center gap-4 w-full md:w-[25%]">
          <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center p-1 shadow-sm border border-gray-50">
            {/* Ideally this would be an actual airline logo image */}
            <Plane className="text-indigo-600 w-6 h-6" />
          </div>
          <div>
            <div className="font-bold text-gray-900 text-lg leading-tight">{flight.airline}</div>
            <div className="text-xs text-gray-500 font-medium mt-0.5">{flight.flightNumber} • {flight.classType}</div>
          </div>
        </div>

        {/* Flight Path / Duration */}
        <div className={`flex-1 flex items-center justify-between gap-4 ${isCompact ? 'w-full' : 'w-full md:w-auto'}`}>
          {/* Departure */}
          <div className="text-left w-20">
            {/* <div className="text-xs text-gray-400 font-bold mb-1">{flight.origin.split('(')[1].replace(')', '')}</div> */}
            <div className="text-xl font-bold text-gray-900">{flight.departureTime}</div>
            {!isCompact && <div className="text-[11px] text-gray-500 font-medium">Tue, Dec 23</div>}
          </div>

          {/* Duration Visual */}
          <div className="flex-1 flex flex-col items-center px-4">
            <span className="text-[11px] text-gray-400 mb-1 font-medium">{flight.duration}</span>
            <div className="w-full flex items-center relative">
              <div className="w-1.5 h-1.5 bg-indigo-900 rounded-full"></div>
              <div className="flex-1 h-[1px] bg-gray-300 mx-1 relative">
                {flight.stops > 0 && (
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-1">
                    <span className="text-[9px] text-red-500 whitespace-nowrap font-medium">
                      {flight.stops} Stop{flight.stops > 1 ? 's' : ''} via {flight.stopDetails || 'Conn.'}
                    </span>
                  </div>
                )}
              </div>
              <div className="w-1.5 h-1.5 bg-indigo-900 rounded-full"></div>
            </div>
            {flight.stops === 0 && <span className="text-[10px] text-green-600 mt-1 font-medium">Non-stop</span>}
          </div>

          {/* Arrival */}
          <div className="text-right w-20">
            {/* <div className="text-xs text-gray-400 font-bold mb-1">{flight.destination.split('(')[1].replace(')', '')}</div> */}
            <div className="text-xl font-bold text-gray-900">{flight.arrivalTime}</div>
            {!isCompact && <div className="text-[11px] text-gray-500 font-medium">Tue, Dec 23</div>}
          </div>
        </div>

        {/* Price & Action */}
        <div className={`flex ${isCompact ? 'flex-row items-center justify-between mt-2 pt-2 border-t border-dashed border-gray-200' : 'flex-row md:flex-col items-center md:items-end gap-1 w-full md:w-[20%]'}`}>
          <div className={`flex flex-col ${isCompact ? 'text-left' : 'text-right'}`}>
            <div className="text-2xl font-bold text-gray-900 tracking-tight">{flight.currency} {flight.price.toLocaleString()}</div>
            {!isCompact && <div className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Per Adult</div>}
          </div>

          {onSelect && (
            <button
              onClick={() => onSelect(flight)}
              className={`mt-2 ${isSelected ? 'bg-green-600 hover:bg-green-700' : 'bg-[#FF4D4D] hover:bg-red-600'} text-white font-bold py-2 px-8 rounded-lg text-sm shadow-md transition-all active:scale-95 w-full md:w-auto`}
            >
              {isSelected ? 'Selected' : 'Select'}
            </button>
          )}
        </div>
      </div>

      {/* Footer / Details Trigger (Standard Only) */}
      {!isCompact && !hideFooter && (
        <div className="bg-gray-50/50 px-5 py-2.5 flex justify-between items-center border-t border-gray-100">
          <div className="flex gap-4">
            {flight.refundable ? (
              <div className="flex items-center text-[10px] text-green-600 font-bold uppercase tracking-wide bg-green-50 px-2 py-1 rounded">
                <Check size={10} className="mr-1" strokeWidth={3} /> Refundable
              </div>
            ) : (
              <div className="text-[10px] text-red-500 font-bold uppercase tracking-wide bg-red-50 px-2 py-1 rounded">
                Non-Refundable
              </div>
            )}
            <div className="flex items-center text-[11px] text-gray-500 font-medium">
              <span className="mr-3">Baggage: {flight.baggage.checkIn}</span>
            </div>
          </div>

          {onShowDetails && (
            <button
              className="flex items-center text-[11px] font-bold text-gray-600 hover:text-indigo-600 transition-colors"
              onClick={() => onShowDetails(flight)}
            >
              Flight Details <ChevronDown size={14} className="ml-1" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default FlightCard;
