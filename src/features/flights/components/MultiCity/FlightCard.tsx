import { Plane, Loader2, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import { FlightOption } from '../../types/types.multiCityFlight';
import { useState } from 'react';
import MultiFlightDetailsModal from './MultiFlightDetailsModalProps';
import MultiFareDetailsCard from './MultiFareDetailsCard';
import { getMultiCityFareDetails } from '@/api/flightService.api';

interface FlightCardProps {
  flight: FlightOption;
  isSelected: boolean;
  onSelect: () => void;
  onViewDetails: (fareRuleData?: any) => void;
  getFlightPrice: (flight: FlightOption) => number;
  legIndex?: number;
}

// Helper functions
const formatTime = (time: string) => {
  if (!time) return '--:--';
  try {
    const [hours = 0, minutes = 0] = time.split(':').map(Number);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const hours12 = hours % 12 || 12;
    return `${hours12}:${minutes.toString().padStart(2, '0')} ${ampm}`;
  } catch {
    return time;
  }
};

const formatDuration = (duration: number) => {
  if (!duration) return 'N/A';
  const hours = Math.floor(duration / 60);
  const minutes = duration % 60;
  return `${hours}h ${minutes}m`;
};

const formatDateDisplay = (dateStr: string) => {
  if (!dateStr) return 'N/A';
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const day = parts[0];
      const month = parts[1];
      const year = parts[2];
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthIndex = monthNames.indexOf(month as string);
      const dateObj = new Date(parseInt('20' + year), monthIndex, parseInt(day as string));
      const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
      return `${dayName}, ${day}-${month}-20${year}`;
    }
    return dateStr;
  } catch {
    return dateStr;
  }
};

const getStopDisplay = (stops: number) => {
  if (stops === 0) return 'Non-stop';
  if (stops === 1) return '1 Stop';
  return `${stops} Stops`;
};

const getCabinClassDisplay = (cabinClass?: string) => {
  if (!cabinClass) return 'Economy';
  const classMap: Record<string, string> = {
    'ECONOMY': 'Economy',
    'PREMIUM_ECONOMY': 'Premium Economy',
    'BUSINESS': 'Business',
    'FIRST': 'First Class'
  };
  return classMap[cabinClass] || cabinClass.charAt(0) + cabinClass.slice(1).toLowerCase();
};

/**
 * Main Component - Redesigned to match OneWay flight card
 */
export default function FlightCard({
  flight,
  isSelected,
  onSelect,
  onViewDetails,
  getFlightPrice,
  legIndex,
}: FlightCardProps) {

  const [showFlightDetailsModal, setShowFlightDetailsModal] = useState(false);
  const [selectedFlightDetails, setSelectedFlightDetails] = useState<any>(null);
  const [showFareDetailsModal, setShowFareDetailsModal] = useState(false);
  const [selectedFareDetails, setSelectedFareDetails] = useState<any>(null);
  const [selectedSegmentId, setSelectedSegmentId] = useState<string>('');
  const [isSelecting, setIsSelecting] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleViewDetails = () => {
    setShowFlightDetailsModal(true);
  };

  const airlineLogo = flight.airline?.code ? `/airline-logos/${flight.airline.code}.png` : null;
  const cabinClassDisplay = getCabinClassDisplay(flight.cabinClass);
  const stopDisplay = getStopDisplay(flight.stops || 0);
  const durationDisplay = formatDuration(flight.duration || 0);
  const price = getFlightPrice(flight);

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
        {/* Main Row */}
        <div className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Airline Logo & Name */}
            <div className="flex items-center gap-3 min-w-[120px]">
              <div className="w-12 h-12 flex items-center justify-center flex-shrink-0">
                {airlineLogo ? (
                  <img
                    src={airlineLogo}
                    alt={flight.airline?.name || 'Airline'}
                    className="w-10 h-10 object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      e.currentTarget.parentElement!.innerHTML =
                        `<span className="text-lg font-bold text-blue-600">${flight.airline?.code || flight.airline?.name?.substring(0, 2) || 'NA'}</span>`;
                    }}
                  />
                ) : (
                  <span className="text-lg font-bold text-blue-600">
                    {flight.airline?.code || flight.airline?.name?.substring(0, 2) || 'NA'}
                  </span>
                )}
              </div>
              <div className="flex flex-col">
                <p className="font-semibold text-sm text-gray-900">{flight.airline?.name || 'Unknown'}</p>
                <p className="text-xs text-gray-500">{flight.flightNumber || 'N/A'}</p>
              </div>
            </div>

            {/* Departure */}
            <div className="flex-1 min-w-[100px]">
              <div className="text-center">
                <p className="text-lg font-bold text-gray-900">{flight.departure?.airportCode || 'N/A'}</p>
                <p className="text-sm font-medium text-gray-700">{formatTime(flight.departure?.time || '')}</p>
                <p className="text-xs text-gray-500">{formatDateDisplay(flight.departure?.date || '')}</p>
              </div>
            </div>

            {/* Duration & Stops - Center */}
            <div className="flex-1 min-w-[120px]">
              <div className="flex flex-col items-center">
                <div className="relative w-full flex items-center justify-center px-2">
                  <div className="w-full border-t-2 border-gray-300 border-dashed"></div>
                  <div className="absolute bg-white px-2 flex items-center gap-1 text-xs text-gray-600 whitespace-nowrap">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{durationDisplay}</span>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-1">{stopDisplay}</p>
              </div>
            </div>

            {/* Arrival */}
            <div className="flex-1 min-w-[100px]">
              <div className="text-center">
                <p className="text-lg font-bold text-gray-900">{flight.arrival?.airportCode || 'N/A'}</p>
                <p className="text-sm font-medium text-gray-700">{formatTime(flight.arrival?.time || '')}</p>
                <p className="text-xs text-gray-500">{formatDateDisplay(flight.arrival?.date || '')}</p>
              </div>
            </div>

            {/* Price & Action */}
            <div className="flex flex-col items-end gap-2 min-w-[140px]">
              <div className="text-right">
                <p className="text-xl font-bold text-gray-900">₹ {price?.toFixed(0) || '0'}</p>
                <p className="text-[10px] text-gray-500 uppercase tracking-wide">per adult</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={async () => {
                    const segmentId = flight.segmentId;
                    if (!segmentId) {
                      console.error("No segment ID available for this flight");
                      return;
                    }

                    try {
                      setIsSelecting(true);
                      setSelectedSegmentId(segmentId);

                      const sessionId = sessionStorage.getItem("multiCitySessionId");
                      if (!sessionId) {
                        console.error("No session ID found in sessionStorage");
                        return;
                      }

                      const filterSegmentId = flight.segmentId?.split(',')[0] ?? '';
                      if (!filterSegmentId) {
                        console.error("Segment ID not found");
                        return;
                      }

                      const fareDetails = await getMultiCityFareDetails({
                        sessionId: String(sessionId),
                        legIndex: [legIndex ?? flight.legIndex ?? 0],
                        flightKey: filterSegmentId
                      });

                      console.log("Multi-city fare details:", JSON.stringify(fareDetails, null, 2));
                      setSelectedFareDetails(fareDetails);
                      setShowFareDetailsModal(true);
                      onSelect();
                    } catch (error) {
                      console.error('Failed to fetch fare details:', error);
                    } finally {
                      setIsSelecting(false);
                    }
                  }}
                  disabled={isSelecting}
                  className={`px-6 py-1.5 rounded text-sm font-medium transition-colors ${
                    isSelected 
                      ? 'bg-green-600 hover:bg-green-700 text-white' 
                      : 'bg-[#1A1F4D] hover:bg-[#2A2F6D] text-white'
                  } ${isSelecting ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isSelecting ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Loading...</span>
                    </div>
                  ) : (
                    isSelected ? 'Selected ✓' : 'Select'
                  )}
                </button>
                
                {/* Expand/Collapse button */}
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
                >
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-500" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Expanded Details Section - Similar to OneWay */}
        {isExpanded && (
          <div className="border-t border-gray-100 bg-gray-50 p-4">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {/* Flight Details */}
              <div>
                <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">Flight Details</p>
                <div className="space-y-1 text-sm">
                  <p className="text-gray-700">
                    <span className="font-medium">Flight:</span> {flight.flightNumber || 'N/A'}
                  </p>
                  <p className="text-gray-700">
                    <span className="font-medium">Aircraft:</span> {flight.aircraft || 'N/A'}
                  </p>
                  <p className="text-gray-700">
                    <span className="font-medium">Cabin:</span> {cabinClassDisplay}
                  </p>
                </div>
              </div>

              {/* Baggage Info */}
              <div>
                <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">Baggage</p>
                <div className="space-y-1 text-sm">
                  <p className="text-gray-700">
                    <span className="font-medium">Cabin:</span> 7 KG
                  </p>
                  <p className="text-gray-700">
                    <span className="font-medium">Check-in:</span> 15 KG
                  </p>
                </div>
              </div>

              {/* Stops Info */}
              <div>
                <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">Route Info</p>
                <div className="space-y-1 text-sm">
                  <p className="text-gray-700">
                    <span className="font-medium">Stops:</span> {stopDisplay}
                  </p>
                  <p className="text-gray-700">
                    <span className="font-medium">Duration:</span> {durationDisplay}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div>
                <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">Actions</p>
                <div className="flex flex-col gap-2">
                  <button
                    onClick={handleViewDetails}
                    className="text-sm text-blue-600 hover:text-blue-800 font-medium text-left transition-colors"
                  >
                    View Full Details →
                  </button>
                  <button
                    onClick={() => {
                      // Handle fare rules
                      onViewDetails && onViewDetails();
                    }}
                    className="text-sm text-blue-600 hover:text-blue-800 font-medium text-left transition-colors"
                  >
                    View Fare Rules →
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {showFlightDetailsModal && selectedFlightDetails && (
        <MultiFlightDetailsModal
          isOpen={showFlightDetailsModal}
          onClose={() => setShowFlightDetailsModal(false)}
          flightDetails={selectedFlightDetails}
        />
      )}

      {showFareDetailsModal && selectedFareDetails && (
        <MultiFareDetailsCard
          isOpen={showFareDetailsModal}
          onClose={() => {
            setShowFareDetailsModal(false);
            setSelectedFareDetails(null);
          }}
          flightDetails={selectedFareDetails}
          segmentId={selectedSegmentId}
          fromLocation={{
            code: flight.departure?.airportCode || '',
            city: flight.departure?.city || flight.departure?.airportCode || ''
          }}
          toLocation={{
            code: flight.arrival?.airportCode || '',
            city: flight.arrival?.city || flight.arrival?.airportCode || ''
          }}
          travelDate={flight.departure?.date}
        />
      )}
    </>
  );
}