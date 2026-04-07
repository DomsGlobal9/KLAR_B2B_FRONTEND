import { useState } from 'react';
import { Virtuoso } from 'react-virtuoso';
import { FlightData } from '../../types/types.oneWayFlight';
import OneWayFlightCard from './OnewayFlightcard';

interface OneWayFlightListProps {
  flights: FlightData[];
  onLoadMore: () => void;
  hasMore: boolean;
  isFetching: boolean;
  sortBy: string;
  setSortBy: (sort: string) => void;
  earliestSort: string;
  setEarliestSort: (sort: string) => void;
}

export default function OneWayFlightList({ 
  flights, 
  onLoadMore, 
  hasMore, 
  isFetching,
  sortBy,
  setSortBy,
  earliestSort,
  setEarliestSort
}: OneWayFlightListProps) {
  
  const [expandedFlightId, setExpandedFlightId] = useState<string | null>(null);

  if (!flights || (flights.length === 0 && !isFetching)) {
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

  return (
    <div className="h-full flex flex-col">
      <Virtuoso
        useWindowScroll
        data={flights}
        endReached={onLoadMore}
        itemContent={(index, flight) => (
          <div className="pb-4">
            <OneWayFlightCard
              key={flight.flightId ?? index}
              flight={flight}
              isExpanded={expandedFlightId === flight.flightId}
              onToggleExpand={toggleExpand}
            />
          </div>
        )}
        components={{
          Footer: () => {
            if (!hasMore) return <div className="py-8 text-center text-gray-400 text-sm">No more flights to show</div>;
            return (
              <div className="py-6 flex flex-col items-center justify-center">
                <div className="flex gap-1 mb-2">
                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-150"></div>
                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-300"></div>
                </div>
                <p className="text-sm font-medium text-gray-500">Fetching more flights...</p>
              </div>
            );
          }
        }}
      />
    </div>
  );
}