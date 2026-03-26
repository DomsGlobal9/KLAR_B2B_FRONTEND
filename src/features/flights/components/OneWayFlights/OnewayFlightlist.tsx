import { useState } from 'react';
import { FlightData } from '../../types/types.oneWayFlight';
import OneWayFlightCard from './OnewayFlightcard';

interface OneWayFlightListProps {
  flights: FlightData[];
}

export default function OneWayFlightList({ flights }: OneWayFlightListProps) {
  
  console.log(flights)
  const [expandedFlightId, setExpandedFlightId] = useState<string | null>(null);

  if (!flights || flights.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <div className="text-gray-500 mb-4">
          <svg
            className="w-16 h-16 mx-auto mb-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
            />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No flights found</h3>
          <p className="text-gray-500">
            Try adjusting your search filters or try a different date.
          </p>
        </div>
      </div>
    );
  }

  /**
   * Toggle expanded flight
   */
  const toggleExpand = (flightId: string) => {
    setExpandedFlightId(expandedFlightId === flightId ? null : flightId);
  };

  return (
    <div className="space-y-4">
      {/* Header with count and sort */}
      {/* <div className="flex justify-between items-center mb-4">
        <p className="text-sm text-gray-600">
          Showing <span className="font-semibold">{flights.length}</span> flights
        </p>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Sort by:</span>
          <select className="text-sm border rounded-md px-2 py-1">
            <option>Cheapest</option>
            <option>Quickest</option>
            <option>Earliest</option>
          </select>
        </div>
      </div> */}

      {/* Flight Cards */}
      {flights.map((flight, index) => (
        <OneWayFlightCard
          key={flight.flightId ?? index}
          flight={flight}
          isExpanded={expandedFlightId === flight.flightId}
          onToggleExpand={toggleExpand}
        />
      ))}
      
    </div>
  );
}