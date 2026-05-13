import { Clock } from 'lucide-react';
import { FlightData } from '../../types/types.oneWayFlight';
import { getFlightDetailsBySegmentId } from '@/api/flights.api';
import { useState } from 'react';
import FlightDetailsModal from '../FlightDetailsModal';
import FareDetailsCard from "./FareDetailsCard";
import { getOnewayFareDetails } from '@/api/flightService.api';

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
   * Format duration from string like "4h 40m" to display format
   */
  const formatDuration = (duration: string) => {
    if (!duration) return 'N/A';
    return duration;
  };

  /**
   * Format time from time string
   */
  const formatTime = (time: string) => {
    if (!time) return '--:--';
    return time;
  };

  /**
 * Format date from "22-May-26" to "22 May"
 */
const formatDate = (date: string, day: string) => {
  if (!date) return 'N/A';
  
  const parts = date.split('-');
  if (parts.length === 3) {
    const dayNum = parts[0]; 
    const month = parts[1]; 
    const year = parts[2]; 
    
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    let monthName = month;
    
    if (!isNaN(parseInt(month as string))) {
      monthName = monthNames[parseInt(month as string) - 1];
    }
    
    return `${parseInt(dayNum as string)} ${monthName}`;
  }
  
  return date;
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
   * Get airline logo URL
   */
  const getAirlineLogo = (airlineCode: string) => {
    if (!airlineCode) return null;
    // Logo files are named like "6E.png", "AI.png", "IX.png" in public/airline-logos/
    return `/airline-logos/${airlineCode}.png`;
  };

  /**
  * Handle view details click
  */
  const handleViewDetails = async () => {
    try {
      setIsLoading(true);
      const segmentId = flight.flightKey;
      if (!segmentId) {
        console.error("Segment ID not found");
        return;
      }
      const details = await getFlightDetailsBySegmentId(segmentId);
      setFlightDetails(details);
      setShowDetailsModal(true);
    } catch (error) {
      console.error('Error fetching flight details:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /*
* Handle select button click
*/
const handleDisplayFare = async () => {
  try {
    setIsLoading(true);

    // Get the sessionId from session storage
    const sessionId = sessionStorage.getItem("onewayFlightSessionId");
    
    // Get the flightKey - check multiple possible fields
    const flightKey = flight.flightKey || flight.segmentId || flight.id;
    
    console.log('=== Fare Details Request ===');
    console.log('Session ID:', sessionId);
    console.log('Flight Key:', flightKey);
    console.log('Full flight object:', flight);
    
    if (!flightKey) {
      console.error("Missing flightKey - flight object:", flight);
      // Try to show fallback fare data
      setSelectedFare(flight);
      setShowFareCard(true);
      return;
    }
    
    if (!sessionId) {
      console.error("Missing sessionId - please search for flights again");
      // Show error to user
      alert("Session expired. Please search for flights again.");
      return;
    }

    const payload = {
      sessionId: sessionId,
      flightKey: flightKey,
    };

    console.log('Calling fare API with payload:', payload);

    const response = await getOnewayFareDetails(payload);
    
    console.log('Fare API response:', response);

    if (response && response.success === false) {
      console.error('Fare API returned error:', response.message);
      // Fallback to flight data
      setSelectedFare(flight);
      setShowFareCard(true);
    } else {
      setSelectedFare(response);
      setShowFareCard(true);
    }

  } catch (error) {
    console.error('Error fetching fare details:', error);
    // Fallback to flight data instead of showing error
    setSelectedFare(flight);
    setShowFareCard(true);
  } finally {
    setIsLoading(false);
  }
};

  // Get airline code (from API response)
  const airlineCode = flight.airlineCode || '';
  const airlineLogo = getAirlineLogo(airlineCode);

  return (
    <>
      <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
        {/* Main Flight Info */}
        <div className="p-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            {/* Airline logo */}
            <div className="flex flex-col items-center gap-2 mb-4 lg:mb-0 lg:w-1/5 text-center">
              <div className="w-16 h-16 flex items-center justify-center">
                {airlineLogo ? (
                  <img
                    src={airlineLogo}
                    alt={flight.airline}
                    className="w-12 h-12 object-contain"
                    onError={(e) => {
                      // Fallback to text if image fails to load
                      e.currentTarget.style.display = 'none';
                      e.currentTarget.parentElement!.innerHTML = `<span className="text-xl font-bold text-primary">${airlineCode || flight.airline?.substring(0, 2)}</span>`;
                    }}
                  />
                ) : (
                  <span className="text-xl font-bold text-primary">
                    {airlineCode || flight.airline?.substring(0, 2) || 'NA'}
                  </span>
                )}
              </div>
              <div>
                <p className="font-semibold">{flight.airline || 'N/A'}</p>
                <p className="text-sm text-gray-500">
                  {flight.flightNumber || 'N/A'}
                </p>
              </div>
            </div>

            {/* Flight Time and Route */}
            <div className="flex-1 flex items-center justify-between lg:px-8">
              {/* Departure */}
              <div className="text-center">
                <p className="text-2xl font-bold">{formatTime(flight.from?.time)}</p>
                <p className="font-medium">
                  {flight.from?.city || 'N/A'}
                  {flight.from?.airportCode && ` (${flight.from.airportCode})`}
                </p>
                <p className="text-xs text-gray-500">
                  {formatDate(flight.from?.date, flight.from?.day)}
                </p>
                <p className="text-xs text-gray-400">
                  {flight.from?.day || ''}
                </p>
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
                <p className="text-2xl font-bold">{formatTime(flight.to?.time)}</p>
                <p className="font-medium">
                  {flight.to?.city || 'N/A'}
                  {flight.to?.airportCode && ` (${flight.to.airportCode})`}
                </p>
                <p className="text-xs text-gray-500">
                  {formatDate(flight.to?.date, flight.to?.day)}
                </p>
                <p className="text-xs text-gray-400">
                  {flight.to?.day || ''}
                </p>
              </div>
            </div>

            {/* Price and CTA */}
            <div className="lg:w-1/5 text-right mt-4 lg:mt-0">
              <div className="mb-2">
                <p className="text-2xl font-bold text-black">
                  ₹{flight.price?.toFixed(2) || '0.00'}
                </p>
                <p className="text-xs text-gray-700">per adult</p>
              </div>
              <div className="flex flex-col gap-2">
                {/* Select Button */}
                <button
                  onClick={handleDisplayFare}
                  disabled={isLoading}
                  className="bg-primary text-white px-4 py-2 rounded-sm hover:brightness-95 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Processing...' : 'Select'}
                </button>

                {/* View Details Button */}
                {/* <button
                  onClick={handleViewDetails}
                  disabled={isLoading}
                  className={`text-black border border-primary px-4 py-2 rounded-sm hover:bg-gray-50 transition-all text-sm flex items-center justify-center gap-1 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                >
                  {isLoading ? 'Loading...' : 'View Details'}
                  {!isLoading && <ChevronDown className="w-4 h-4" />}
                </button> */}
              </div>
            </div>
          </div>

          {/* Quick Fare Summary - Only show if data available */}
          {/* {(flight.cabinClass || flight.stops !== undefined) && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-4 text-sm text-gray-600">
                {flight.cabinClass && (
                  <span className="text-gray-600">Class: {flight.cabinClass}</span>
                )}
                {flight.stops !== undefined && flight.stops > 0 && (
                  <span className="text-gray-400">{flight.stops} stop(s)</span>
                )}
              </div>
            </div>
          )} */}
        </div>
      </div>

      {/* Fare Details Card - Shows when select button is clicked */}
      {showFareCard && selectedFare && (
        <FareDetailsCard
          fare={selectedFare}
          onClose={() => setShowFareCard(false)}
          onConfirm={() => {
            setShowFareCard(false);
          }}
          flightType="departure"
          flowType="SEARCH"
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