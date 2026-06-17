import { useState, useMemo } from 'react';
import { FlightData } from '../../types/types.oneWayFlight';
import OneWayFlightCard from './OnewayFlightcard';

interface OneWayFlightListProps {
  flights?: FlightData[] | any;
  onViewFareRules?: (flight: FlightData, fare: any) => void;
}

export default function OneWayFlightList({
  flights = [],
}: OneWayFlightListProps) {

  const [expandedFlightId, setExpandedFlightId] = useState<string | null>(null);

  const safeFlights = useMemo(() => {
    if (Array.isArray(flights)) {
      return flights;
    }

    if (flights?.flights && Array.isArray(flights.flights)) {
      return flights.flights;
    }

    if (flights?.data?.flights && Array.isArray(flights.data.flights)) {
      return flights.data.flights;
    }

    if (flights?.onwardFlights && Array.isArray(flights.onwardFlights)) {
      return flights.onwardFlights;
    }

    if (flights?.data?.flights?.onward && Array.isArray(flights.data.flights.onward)) {
      return flights.data.flights.onward;
    }

    if (flights?.flights?.onward && Array.isArray(flights.flights.onward)) {
      return flights.flights.onward;
    }

    return [];
  }, [flights]);

  if (safeFlights.length === 0) {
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
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No flights found
          </h3>
          <p className="text-gray-500">
            Try adjusting your search filters or try a different date.
          </p>
        </div>
      </div>
    );
  }

  const toggleExpand = (flightId: string) => {
    setExpandedFlightId(prev =>
      prev === flightId ? null : flightId
    );
  };

  const getUniqueKey = (flight: FlightData, index: number): string => {
    if (flight?.flightKey) {
      return `${flight.flightKey}-${index}`;
    }
    if (flight?.flightNumber) {
      return `${flight.flightNumber}-${index}`;
    }
    return `flight-${index}`;
  };

  return (
    <div className="space-y-4">
      {safeFlights.map((flight: FlightData, index: number) => {
        const flightId = flight?.flightKey || flight?.flightNumber || `flight-${index}`;
        return (
          <OneWayFlightCard
            key={getUniqueKey(flight, index)}
            flight={flight}
            isExpanded={expandedFlightId === flightId}
            onToggleExpand={() => toggleExpand(flightId)}
          />
        );
      })}
    </div>
  );
}