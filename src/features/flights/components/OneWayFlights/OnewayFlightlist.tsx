import { useState } from 'react';
import { FlightData } from '../../types/types.oneWayFlight';
import OneWayFlightCard from './OnewayFlightcard';

interface OneWayFlightListProps {
  flights: FlightData[];
}

export default function OneWayFlightList({ flights }: OneWayFlightListProps) {
  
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

  const toggleExpand = (flightId: string) => {
    setExpandedFlightId(expandedFlightId === flightId ? null : flightId);
  };

  // Generate unique key for each flight
  const getUniqueKey = (flight: FlightData, index: number): string => {
    // Use flightKey + index + flightNumber to ensure uniqueness
    if (flight.flightKey) {
      // Add flightNumber to make it unique since same flightKey can have different flight numbers
      return `${flight.flightKey}-${flight.flightNumber}-${index}`;
    }
    // Fallback to index if no flightKey exists
    return `flight-${index}`;
  };

  return (
    <div className="space-y-4">
      {flights.map((flight, index) => (
        <OneWayFlightCard
          key={getUniqueKey(flight, index)}
          flight={flight}
          isExpanded={expandedFlightId === (flight.flightKey || `flight-${index}`)}
          onToggleExpand={toggleExpand}
        />
      ))}
    </div>
  );
}