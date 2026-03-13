import { Plane, ChevronDown } from 'lucide-react';
import { Flight } from '../../types/types.returnFlight';

interface FlightCardProps {
  flight: Flight;
  isSelected: boolean;
  onSelect: () => void;
  onDeselect: () => void;
  onViewDetails: () => void;
  type: 'departure' | 'return';
}

export default function FlightCard({
  flight,
  isSelected,
  onSelect,
  onDeselect,
  onViewDetails
}: FlightCardProps) {
  // Format duration from minutes to hours and minutes
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  // Format stops text
  const getStopsText = (stops: number) => {
    if (stops === 0) return 'Non-stop';
    if (stops === 1) return '1 Stop';
    return `${stops} Stops`;
  };

  return (
    <div
      className={`bg-white rounded-lg border-2 p-6 ${
        isSelected ? 'border-red-500' : 'border-gray-200 hover:border-gray-300'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="flex flex-col items-center">
            <Plane className="w-8 h-8 text-blue-600 mb-1" />
            <span className="text-xs font-semibold text-blue-600">{flight.airlineCode || flight.airline}</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{flight.airline}</p>
            <p className="text-xs text-gray-500">{flight.flightNumber}</p>
            {flight.class && <p className="text-xs text-gray-500">{flight.class}</p>}
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900">{flight.departure.time}</p>
            <p className="text-sm text-gray-900">{flight.departure.airport}</p>
            <p className="text-xs text-gray-500">{flight.departure.date}</p>
            {flight.departure.terminal && (
              <p className="text-xs text-gray-400">Terminal {flight.departure.terminal}</p>
            )}
          </div>

          <div className="text-center">
            <p className="text-xs text-gray-500">{formatDuration(flight.duration)}</p>
            <div className="w-16 h-px bg-gray-300 my-1" />
            <p className="text-xs text-red-500 font-medium">{getStopsText(flight.stops)}</p>
          </div>

          <div className="text-center">
            <p className="text-lg font-bold text-gray-900">{flight.arrival.time}</p>
            <p className="text-sm text-gray-900">{flight.arrival.airport}</p>
            <p className="text-xs text-gray-500">{flight.arrival.date}</p>
            {flight.arrival.terminal && (
              <p className="text-xs text-gray-400">Terminal {flight.arrival.terminal}</p>
            )}
          </div>
        </div>

        <div className="text-right">
          <p className="text-2xl font-bold text-gray-900">
            {flight.currency || '₹'} {flight.price?.toLocaleString() || '0'}
          </p>
          <p className="text-xs text-gray-400 mb-3">PER ADULT</p>
          <button
            onClick={isSelected ? onDeselect : onSelect}
            className={`px-6 py-2 rounded-lg font-medium ${
              isSelected ? 'bg-gray-900 text-white' : 'bg-red-500 hover:bg-red-600 text-white'
            }`}
          >
            {isSelected ? 'Selected' : 'Select'}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <div className="flex items-center gap-4 text-xs text-gray-600">
          <span className="flex items-center gap-1">
            <span className={`w-2 h-2 rounded-full ${flight.isRefundable ? 'bg-green-500' : 'bg-red-500'}`} />
            {flight.isRefundable ? 'REFUNDABLE' : 'NON-REFUNDABLE'}
          </span>
          {flight.baggage?.checkin && (
            <span className="flex items-center gap-1">
              <span className="text-gray-400">✈</span>
              {flight.baggage.checkin}
            </span>
          )}
        </div>
        <button
          onClick={onViewDetails}
          className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
        >
          Flight Details
          <ChevronDown className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}