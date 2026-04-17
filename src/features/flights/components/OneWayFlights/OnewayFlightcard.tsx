import { Clock, BaggageClaim, Briefcase, ChevronDown } from 'lucide-react';
import { FlightData } from '../../types/types.oneWayFlight';
import { getFlightDetailsBySegmentId } from '@/api/flights.api';
import { useState } from 'react';
import FlightDetailsModal from '../FlightDetailsModal';
import FareDetailsCard from "./FareDetailsCard";

interface OneWayFlightCardProps {
  flight: FlightData;
  isExpanded: boolean;
  onToggleExpand: (flightId: string) => void;
}

export default function OneWayFlightCard({ flight, isExpanded: _isExpanded, onToggleExpand: _onToggleExpand }: OneWayFlightCardProps) {

  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [flightDetails, setFlightDetails] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFare, setSelectedFare] = useState<any>(null);
  const [showFareCard, setShowFareCard] = useState(false);

  /**
   * Format duration from minutes to hours and minutes
   */
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  /**
   * Format time from ISO string
   */
  const formatTime = (datetime: string) => {
    return new Date(datetime).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

  /**
   * Format date
   */
  const formatDate = (datetime: string) => {
    return new Date(datetime).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      weekday: 'short',
    });
  };

  /**
   * Get stop text
   */
  const getStopText = (stops: number) => {
    if (stops === 0) return 'Non-stop';
    if (stops === 1) return '1 Stop';
    return `${stops} Stops`;
  };

  /**
  * Handle view details click
  */
  const handleViewDetails = async () => {
    // if (isExpanded) {
    //   onToggleExpand(flight.flightId);
    //   return;
    // }

    try {
      setIsLoading(true);

      const segmentId = flight.segmentId?.split(',')[0] ?? '';
      console.log("!*!*!*!*!!*!*!", segmentId);
      if (!segmentId) {
        console.error("Segment ID not found");
        return;
      }
      const details = await getFlightDetailsBySegmentId(segmentId);

      console.log("details", details)
      setFlightDetails(details);
      setShowDetailsModal(true);
      // onToggleExpand(flight.flightId);
    } catch (error) {
      console.error('Error fetching flight details:', error);
      // onToggleExpand(flight.flightId);
    } finally {
      setIsLoading(false);
    }
  };

  /*
  * Handle select button click
  */
  const handleSelectFare = async () => {
    try {
      setIsLoading(true);
      console.log('Fetching details for selected fare, Segment ID:', flight.segmentId);

      const segmentId = flight.segmentId?.split(',')[0] ?? '';
      console.log("!*!*!*!*!!*!*!", segmentId);
      if (!segmentId) {
        console.error("Segment ID not found");
        return;
      }
      // Call the same API as view details
      const details = await getFlightDetailsBySegmentId(segmentId);
      console.log("#$#$#$#$##$#$#$#", details);

      // Pass all data without any filtering
      setSelectedFare(details);
      setShowFareCard(true);
    } catch (error) {
      console.error('Error fetching fare details:', error);
      // Fallback to existing flight data
      setSelectedFare(flight);
      setShowFareCard(true);
    } finally {
      setIsLoading(false);
    }
  };


  if (!flight.fareOptions || flight.fareOptions.length === 0) return null;

  const cheapestFare = flight.fareOptions.reduce(
    (min, fare) => (fare.totalFare < min.totalFare ? fare : min),
  );

  return (
    <>
      <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
        {/* Main Flight Info */}
        <div className="p-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            {/* Airline logo */}
            <div className="flex items-center gap-2 mb-4 lg:mb-0 lg:w-1/5">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                <span className="text-xl font-bold text-primary">{flight.airline?.code}</span>
              </div>
              <div>
                <p className="font-semibold">{flight.airline?.name}</p>
                <p className="text-sm text-gray-500">
                  {flight.airline?.code} {flight.flightNumber}
                </p>
                {flight.isInternational && (
                  <span className="inline-block mt-1 text-xs bg-purple-100 text-purple-800 px-2 py-0.5 rounded">
                    International
                  </span>
                )}
              </div>
            </div>

            {/* Flight Time and Route */}
            <div className="flex-1 flex items-center justify-between lg:px-8">
              {/* Departure */}
              <div className="text-center">
                <p className="text-2xl font-bold">{formatTime(flight.departure?.datetime || '')}</p>
                <p className="font-medium">{flight.departure?.airportCode}</p>
                <p className="text-xs text-gray-500">{formatDate(flight.departure?.datetime || '')}</p>
                {flight.departure?.terminal && (
                  <p className="text-xs text-gray-400">Terminal {flight.departure.terminal}</p>
                )}
              </div>

              {/* Flight Duration */}
              <div className="flex-1 mx-4">
                <div className="relative flex items-center justify-center">
                  <div className="w-full border-t-2 border-gray-300 border-dashed"></div>
                  <div className="absolute bg-white px-2 flex items-center gap-1 text-sm text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span>{formatDuration(flight.duration)}</span>
                  </div>
                </div>
                <p className="text-center text-sm text-gray-500 mt-2">
                  {getStopText(flight.stops)}
                </p>
              </div>

              {/* Arrival */}
              <div className="text-center">
                <p className="text-2xl font-bold">{formatTime(flight.arrival?.datetime || '')}</p>
                <p className="font-medium">{flight.arrival?.airportCode}</p>
                <p className="text-xs text-gray-500">{formatDate(flight.arrival?.datetime || '')}</p>
                {flight.arrival?.terminal && (
                  <p className="text-xs text-gray-400">Terminal {flight.arrival.terminal}</p>
                )}
              </div>
            </div>

            {/* Price and CTA */}
            <div className="lg:w-1/5 text-right mt-4 lg:mt-0">
              <div className="mb-2">
                <p className="text-2xl font-bold text-black">
                  ₹{cheapestFare.totalFare.toFixed(2)}
                </p>
                <p className="text-xs text-gray-700">per adult</p>
              </div>
              <div className="flex flex-col gap-2">
                {/* Select Button */}
                <button
                  onClick={() => handleSelectFare()}
                  disabled={isLoading}
                  className="bg-primary text-white px-4 py-2 rounded-sm hover:brightness-95 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Processing...' : 'Select'}
                </button>

                {/* View Details Button */}
                <button
                  onClick={handleViewDetails}
                  disabled={isLoading}
                  className={`text-black border border-primary px-4 py-2 rounded-sm hover:bg-gray-50 transition-all text-sm flex items-center justify-center gap-1 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                >
                  {/* {isLoading ? 'Loading...' : (isExpanded ? 'Hide Details' : 'View Details')} */}
                  {isLoading ? 'Loading...' : 'View Details'}
                  {/* {!isLoading && (isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />)} */}
                  {!isLoading && <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Quick Fare Summary */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <BaggageClaim className="w-4 h-4" />
                <span>{cheapestFare.baggage?.checked || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-1">
                <Briefcase className="w-4 h-4" />
                <span>{cheapestFare.baggage?.cabin || 'N/A'}</span>
              </div>
              {cheapestFare.refundable ? (
                <span className="text-green-600">Refundable</span>
              ) : (
                <span className="text-red-600">Non-refundable</span>
              )}
              {flight.aircraftType && (
                <span className="text-gray-400">Aircraft: {flight.aircraftType}</span>
              )}
            </div>
          </div>
        </div>


      </div>

      {/* Fare Details Card - Shows when select button is clicked */}
      {showFareCard && selectedFare && (
        <FareDetailsCard
          fare={selectedFare}
          onClose={() => setShowFareCard(false)}
          onConfirm={() => {
            // Handle final booking confirmation
            // console.log('Booking confirmed for:', selectedFare);
            setShowFareCard(false);
          }}
        />
      )}

      {/* Flight Details Modal */}
      <FlightDetailsModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        flightDetails={flightDetails}
      />
    </>
  );
}