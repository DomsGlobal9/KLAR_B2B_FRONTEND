import { Plane, Loader2, Clock } from 'lucide-react';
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
    return `${hours12}:${minutes.toString().padStart(2, '0')}${ampm}`;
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
      const monthNum = (monthIndex + 1).toString().padStart(2, '0');
      const dateObj = new Date(parseInt('20' + year), monthIndex, parseInt(day as string));
      const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
      return `${dayName}, ${day}-${monthNum}-20${year}`;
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
 * Sub-components
 */
interface AirlineInfoProps {
  airline: string;
  airlineCode: string;
  flightNumber: string;
  cabinClass?: string;
}

const AirlineInfo = ({ airline, airlineCode, flightNumber, cabinClass }: AirlineInfoProps) => {
  const airlineLogo = airlineCode ? `/airline-logos/${airlineCode}.png` : null;
  const cabinClassDisplay = getCabinClassDisplay(cabinClass);

  return (
    <div className="flex items-center gap-4">
      <div className="w-12 h-12 flex items-center justify-center flex-shrink-0">
        {airlineLogo ? (
          <img
            src={airlineLogo}
            alt={airline}
            className="w-10 h-10 object-contain"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement!.innerHTML =
                `<span className="text-lg font-bold text-blue-600">${airlineCode || airline?.substring(0, 2)}</span>`;
            }}
          />
        ) : (
          <span className="text-lg font-bold text-blue-600">
            {airlineCode || airline?.substring(0, 2) || 'NA'}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-0.5">
        <p className="font-semibold text-sm">{airline || 'N/A'}</p>
        <p className="text-xs text-gray-500">{flightNumber || 'N/A'}</p>
        <p className="text-xs text-gray-500">{cabinClassDisplay}</p>
      </div>
    </div>
  );
};

interface FlightPointProps {
  time: string;
  airportCode: string;
  date: string;
}

const FlightPoint = ({ time, airportCode, date }: FlightPointProps) => {
  return (
    <div className="text-center">
      <p className="text-lg font-bold">{airportCode || 'N/A'}</p>
      <p className="text-sm font-medium">{formatTime(time)}</p>
      <p className="text-xs text-gray-500">{formatDateDisplay(date)}</p>
    </div>
  );
};

interface DurationStopsProps {
  duration: number;
  stops: number;
}

const DurationStops = ({ duration, stops }: DurationStopsProps) => {
  const stopDisplay = getStopDisplay(stops);
  const durationDisplay = formatDuration(duration);

  return (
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
  );
};

interface PriceActionProps {
  price: number;
  isLoading: boolean;
  isSelected: boolean;
  onSelect: () => void;
}

const PriceAction = ({ price, isLoading, isSelected, onSelect }: PriceActionProps) => {
  return (
    <div className="flex flex-col items-end gap-2">
      <div className="text-right">
        <p className="text-xl font-bold text-black">₹ {price?.toFixed(0) || '0'}</p>
        <p className="text-[10px] text-gray-500 uppercase tracking-wide">PER ADULT</p>
      </div>
      <div className="flex flex-col items-end gap-1 w-full">
        <button
          onClick={onSelect}
          disabled={isLoading}
          className={`bg-blue-950 text-white px-8 py-1.5 rounded text-sm font-medium hover:bg-blue-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto ${isSelected ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-950 hover:bg-blue-800'
            }`}
        >
          {isLoading ? (
            <div className="flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Loading...</span>
            </div>
          ) : (
            isSelected ? 'Selected ✓' : 'Select'
          )}
        </button>
      </div>
    </div>
  );
};

interface FooterInfoProps {
  onViewDetails?: () => void;
}

const FooterInfo = ({ onViewDetails }: FooterInfoProps) => {
  return (
    <div className="mt-2 pb-2 pt-2 px-4 -mx-4 border-t border-amber-200/60 flex items-center justify-between text-xs bg-gradient-to-r from-rose-50 to-amber-100">
      <div className="flex items-center gap-4">
        <span className="text-green-600 font-medium">REFUNDABLE</span>
        <span className="text-gray-400">|</span>
        <span className="text-gray-600">15 KG / 7 KG</span>
      </div>

      <button
        onClick={onViewDetails}
        className="text-blue-600 hover:text-blue-800 hover:underline font-medium"
      >
        Flight Details
      </button>
    </div>
  );
};

/**
 * Main Component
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

  const handleViewDetails = () => {
    setShowFlightDetailsModal(true);
  };

  return (
    <>
      <div className="bg-white border border-2 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 border border-gray-100 overflow-hidden">
        <div className="p-4 pb-0">
          <div className="flex items-center justify-between gap-4">
            {/* Airline Info */}
            <div className="flex-1">
              <AirlineInfo
                airline={flight.airline?.name || flight.airline || 'Unknown'}
                airlineCode={flight.airline?.code || flight.airlineCode || ''}
                flightNumber={flight.flightNumber || 'N/A'}
                cabinClass={flight.cabinClass || 'Economy'}
              />
            </div>

            {/* Departure */}
            <div className="flex-1">
              <FlightPoint
                time={flight.departure?.time || ''}
                airportCode={flight.departure?.airportCode || 'N/A'}
                date={flight.departure?.date || ''}
              />
            </div>

            {/* Duration & Stops */}
            <div className="flex-[1.5]">
              <DurationStops
                duration={flight.duration || 0}
                stops={flight.stops || 0}
              />
            </div>

            {/* Arrival */}
            <div className="flex-1">
              <FlightPoint
                time={flight.arrival?.time || ''}
                airportCode={flight.arrival?.airportCode || 'N/A'}
                date={flight.arrival?.date || ''}
              />
            </div>

            {/* Price & Action */}
            <div className="flex-1 flex justify-end">
              <PriceAction
                price={getFlightPrice(flight)}
                isLoading={isSelecting}
                isSelected={isSelected}
                onSelect={async () => {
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
              />
            </div>
          </div>

          {/* Footer with Refundable Row */}
          <FooterInfo onViewDetails={handleViewDetails} />
        </div>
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