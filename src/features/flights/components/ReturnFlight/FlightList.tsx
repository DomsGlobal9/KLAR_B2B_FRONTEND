import { ArrowRight, ArrowLeft, Loader2, Plane } from 'lucide-react';
import { Flight, LocationInfo, SearchParams } from '../../types/types.returnFlight';
import { formatDateForDisplay } from '../../utils/utils';
import FlightCard from './FlightCard';

interface FlightListProps {
  departureFlights: Flight[];
  returnFlights: Flight[];
  selectedDepartureFlight: Flight | null;
  selectedReturnFlight: Flight | null;
  setSelectedDepartureFlight: (flight: Flight | null) => void;
  setSelectedReturnFlight: (flight: Flight | null) => void;
  fromLocation: LocationInfo;
  toLocation: LocationInfo;
  activeSearchParams: SearchParams;
  isFetching: boolean;
  fetchError: string;
  setModalFlight: (flight: Flight) => void;
  setShowFareOptionsModal: (show: boolean) => void;
  setFareModalType: (type: 'departure' | 'return') => void;
  onViewFlightDetails: (flight: Flight) => void;
  onSelectFlight?: (flight: Flight, type: 'departure' | 'return') => void;
}

export default function FlightList({
  departureFlights = [],
  returnFlights = [],
  selectedDepartureFlight,
  selectedReturnFlight,
  setSelectedDepartureFlight,
  setSelectedReturnFlight,
  fromLocation,
  toLocation,
  activeSearchParams,
  isFetching,
  fetchError,
  setModalFlight,
  setShowFareOptionsModal,
  setFareModalType,
  onViewFlightDetails,
  onSelectFlight
}: FlightListProps) {
  if (fetchError) {
    return (
      <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center gap-3">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>{fetchError}</span>
      </div>
    );
  }

  if (isFetching) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl shadow-sm border border-gray-100 mb-8">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
        <h3 className="text-xl font-bold text-gray-900 mb-2">Searching for the best fares</h3>
        <p className="text-gray-500">Comparing hundreds of flights to find you the best deals...</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">

      {/* Departure Flights */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <ArrowRight className="w-5 h-5 text-gray-600" />
          <div>
            <p className="text-xs text-gray-500 uppercase">DEPARTURE</p>
            <p className="text-base font-bold text-gray-900">
              {fromLocation.city} → {toLocation.city}
            </p>
          </div>
          <span className="ml-auto bg-gray-900 text-white px-3 py-1 rounded text-sm font-medium">
            {activeSearchParams?.departure &&
              formatDateForDisplay(activeSearchParams.departure)}
          </span>
        </div>

        <div className="space-y-4">
          {departureFlights.map((flight, index) => (
            <FlightCard
              key={`${flight.flightNumber}-${index}`}
              flight={flight}
              isSelected={selectedDepartureFlight?.id === flight.id}
              onSelect={() => {
                // Determine if we need to fetch details
                // The parent handler passed via props should handle this
                setSelectedDepartureFlight(flight);
                // View Details logic is handled by onViewFlightDetails passed as prop
                // We keep it separate from selection logic which triggers the modal
                // But previously I saw it was inside onSelect? No.
                // The lint error was about the check `if (onViewFlightDetails)` inside onSelect.
                // I will remove that block since I moved logic to parent via onSelectFlight.
                // Logic moved to parent
                setFareModalType('departure');
                setModalFlight(flight);
                setShowFareOptionsModal(true);
                // We triggers the fetch in parent
                if (onSelectFlight) onSelectFlight(flight, 'departure');
              }}
              onDeselect={() => setSelectedDepartureFlight(null)}
              onViewDetails={() => onViewFlightDetails(flight)}
              type="departure"
            />
          ))}
        </div>
      </div>

      {/* Return Flights */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
          <div>
            <p className="text-xs text-gray-500 uppercase">RETURN</p>
            <p className="text-base font-bold text-gray-900">
              {toLocation.city} → {fromLocation.city}
            </p>
          </div>
          <span className="ml-auto bg-gray-900 text-white px-3 py-1 rounded text-sm font-medium">
            {activeSearchParams?.departure &&
              formatDateForDisplay(activeSearchParams.departure)}
          </span>
        </div>

        <div className="space-y-4">
          {Array.isArray(returnFlights) && returnFlights.length === 0 && !isFetching && (

            <div className="p-8 text-center bg-white rounded-lg border border-gray-200">
              <Plane className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No return flights found</p>
            </div>
          )}
          {returnFlights.map((flight, index) => (
            <FlightCard
              key={`${flight.flightNumber}-return-${index}`}
              flight={flight}
              isSelected={selectedReturnFlight?.id === flight.id}
              onSelect={() => {
                setModalFlight(flight);
                setFareModalType('return');
                setShowFareOptionsModal(true);
                if (onSelectFlight) onSelectFlight(flight, 'return');
              }}
              onDeselect={() => setSelectedReturnFlight(null)}
              onViewDetails={() => onViewFlightDetails(flight)}
              type="return"
            />
          ))}
        </div>
      </div>
    </div>
  );
}