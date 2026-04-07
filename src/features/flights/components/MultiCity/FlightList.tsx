import { Virtuoso } from 'react-virtuoso';
import { Plane } from 'lucide-react';
import { FlightOption } from '../../types/types.multiCityFlight';
import FlightCard from './FlightCard';
import FlightLoader from '../Common/FlightLoader';

interface FlightListProps {
  currentSegment: number;
  flights: FlightOption[];
  isLoading: boolean;
  selectedFlightId?: string;
  onSelectFlight: (flight: FlightOption) => void;
  onViewDetails: (flight: FlightOption) => void;
  getFlightPrice: (flight: FlightOption) => number;
  onLoadMore: () => void;
  hasMore: boolean;
}

export default function FlightList({
  currentSegment,
  flights,
  isLoading,
  selectedFlightId,
  onSelectFlight,
  onViewDetails,
  getFlightPrice,
  onLoadMore,
  hasMore,
}: FlightListProps) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">
          Choose Segment {currentSegment + 1} Flight
        </h2>
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg shadow-sm border border-gray-100">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          <span className="text-xs font-bold text-gray-600 truncate">
            {flights.length} Flights Available
          </span>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden" style={{ height: '800px' }}>
        {flights.length === 0 && !isLoading ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plane className="w-8 h-8 text-gray-300" />
            </div>
            <p className="text-gray-900 font-bold mb-1">No flights found</p>
            <p className="text-gray-500 text-sm">
              Try adjusting your search or search for a different date.
            </p>
          </div>
        ) : (
          <Virtuoso
            style={{ height: '100%' }}
            data={flights}
            endReached={onLoadMore}
            increaseViewportBy={300}
            itemContent={(_index, flight) => (
              <div className="px-4 py-2">
                <FlightCard
                  key={flight.flightId}
                  flight={flight}
                  isSelected={selectedFlightId === flight.flightId}
                  onSelect={() => onSelectFlight(flight)}
                  onViewDetails={() => onViewDetails(flight)}
                  getFlightPrice={getFlightPrice}
                />
              </div>
            )}
            components={{
              Header: () => (
                <div className="p-4">
                  {isLoading && flights.length === 0 && <FlightLoader />}
                </div>
              ),
              Footer: () => (
                <div className="py-6 flex flex-col items-center">
                  {isLoading && hasMore && (
                    <div className="flex flex-col items-center gap-2">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-75"></div>
                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-150"></div>
                      </div>
                      <p className="text-xs text-gray-400 font-medium">Loading more flights...</p>
                    </div>
                  )}
                  {!hasMore && flights.length > 0 && (
                    <p className="text-xs text-gray-400">All available flights loaded</p>
                  )}
                </div>
              )
            }}
          />
        )}
      </div>
    </div>
  );
}
