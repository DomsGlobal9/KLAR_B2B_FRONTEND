import { Plane, Clock, AlertCircle } from 'lucide-react';
import { Flight } from '../../types/types.returnFlight';
import { useState } from 'react';
import ReturnFareDetailsCard from './ReturnFareDetailsCard';
import { getReturnFareDetails } from '@/api/flightService.api';

interface FlightCardProps {
  flight: Flight;
  isSelected: boolean;
  onSelect: () => void;
  onDeselect: () => void;
  onViewDetails: () => void;
  type: 'departure' | 'return';
  onFareRuleLoaded?: ((fareRuleData: any, flightType: string, fareId: string) => void) | undefined;
  isReturnFlightSearch?: boolean;
}

// Helper functions (same as one-way card)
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

const getStopDisplay = (stopDetails: any) => {
  if (!stopDetails) return 'Non-stop';
  if (stopDetails.count === 0) return 'Non-stop';
  if (stopDetails.count === 1) {
    const stopCity = stopDetails.stopCities?.[0] || '';
    return `1 Stop via ${stopCity}`;
  }
  return `${stopDetails.count} Stops`;
};

const getCabinClassDisplay = (cabinClass: string) => {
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
 * Sub-components (same as one-way card)
 */
interface AirlineInfoProps {
  airline: string;
  airlineCode: string;
  flightNumber: string;
  cabinClass: string;
}

const AirlineInfo = ({ airline, airlineCode, flightNumber, cabinClass }: AirlineInfoProps) => {
  const airlineLogo = airlineCode ? `/airline-logos/${airlineCode}.png` : null;
  const cabinClassDisplay = getCabinClassDisplay(cabinClass);

  return (
    <div className="flex items-center gap-2"> {/* Reduced gap from gap-4 to gap-2 */}
      <div className="w-8 h-8 flex items-center justify-center flex-shrink-0"> {/* Reduced from w-12 h-12 to w-8 h-8 */}
        {airlineLogo ? (
          <img
            src={airlineLogo}
            alt={airline}
            className="w-7 h-7 object-contain"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement!.innerHTML =
                `<span className="text-base font-bold text-blue-600">${airlineCode || airline?.substring(0, 2)}</span>`;
            }}
          />
        ) : (
          <span className="text-base font-bold text-blue-600"> {/* Reduced from text-lg */}
            {airlineCode || airline?.substring(0, 2) || 'NA'}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-0"> {/* Reduced gap from gap-0.5 to gap-0 */}
        <p className="font-semibold text-xs">{airline || 'N/A'}</p> {/* Reduced from text-sm */}
        <p className="text-[10px] text-gray-500">{flightNumber || 'N/A'}</p> {/* Reduced from text-xs */}
        <p className="text-[10px] text-gray-500">{cabinClassDisplay}</p>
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
      <p className="text-base font-bold">{airportCode || 'N/A'}</p> {/* Reduced from text-lg */}
      <p className="text-xs font-medium">{formatTime(time)}</p> {/* Reduced from text-sm */}
      <p className="text-[10px] text-gray-500">{formatDateDisplay(date)}</p> {/* Reduced from text-xs */}
    </div>
  );
};

interface DurationStopsProps {
  duration: string;
  stopDetails: any;
}

const DurationStops = ({ duration, stopDetails }: DurationStopsProps) => {
  const stopDisplay = getStopDisplay(stopDetails);

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full flex items-center justify-center px-2">
        <div className="w-full border-t border-gray-300 border-dashed"></div> {/* Reduced from border-t-2 */}
        <div className="absolute bg-white px-2 flex items-center gap-1 text-[10px] text-gray-600 whitespace-nowrap"> {/* Reduced from text-xs */}
          <Clock className="w-3 h-3" /> {/* Reduced from w-3.5 h-3.5 */}
          <span>{duration || '0h 0m'}</span>
        </div>
      </div>
      <p className="text-[10px] text-gray-500 mt-0.5">{stopDisplay}</p> {/* Reduced from mt-1 and text-xs */}
    </div>
  );
};

interface PriceActionProps {
  price: number;
  isLoading: boolean;
  isSelected: boolean;
  onSelect: () => void;
  onDeselect: () => void;
}

const PriceAction = ({ price, isLoading, isSelected, onSelect, onDeselect }: PriceActionProps) => {
  return (
    <div className="flex flex-col items-end gap-1"> {/* Reduced from gap-2 */}
      <div className="text-right">
        <p className="text-base font-bold text-black">₹ {price?.toFixed(0) || '0'}</p> {/* Reduced from text-xl */}
        <p className="text-[8px] text-gray-500 uppercase tracking-wide">PER ADULT</p> {/* Reduced from text-[10px] */}
      </div>
      <div className="flex flex-col items-end gap-1 w-full">
        <button
          onClick={isSelected ? onDeselect : onSelect}
          disabled={isLoading}
          className={`px-4 py-1 rounded text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto ${ // Reduced padding and text size
            isSelected
              ? 'bg-gray-900 text-white hover:bg-gray-800'
              : 'bg-blue-950 text-white hover:bg-blue-800'
            }`}
        >
          {isLoading ? 'Loading...' : isSelected ? 'Selected' : 'Select'}
        </button>
      </div>
    </div>
  );
};

interface FooterInfoProps {
  onViewDetails?: () => void;
  flightType: 'departure' | 'return';
}

const FooterInfo = ({ onViewDetails }: FooterInfoProps) => {
  return (
    <div
      className="mt-1 pb-1.5 pt-1.5 px-3 -mx-3 border-t border-amber-200/60 flex items-center justify-between text-[10px] bg-gradient-to-r from-rose-50 to-amber-100" // Reduced padding and text size
    >
      <div className="flex items-center gap-3"> {/* Reduced from gap-4 */}
        <span className="text-green-600 font-medium">REFUNDABLE</span>
        <span className="text-gray-400">|</span>
        <span className="text-gray-600">15 KG / 7 KG</span>
      </div>

      <button
        onClick={onViewDetails}
        className="text-blue-600 hover:text-blue-800 hover:underline font-medium text-[10px]"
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
  onDeselect,
  onViewDetails,
  type,
  onFareRuleLoaded,
  isReturnFlightSearch = false
}: FlightCardProps) {

  const [showFareDetailsPopup, setShowFareDetailsPopup] = useState(false);
  const [flightDetailsData, setFlightDetailsData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [fareSelectionError, setFareSelectionError] = useState<string | null>(null);


  const departureAirportCode = flight.departure?.airportCode || 'N/A';
  const departureTime = flight.departure?.time || '--:--';
  const departureDate = flight.departure?.date || '';

  const arrivalAirportCode = flight.arrival?.airportCode || 'N/A';
  const arrivalTime = flight.arrival?.time || '--:--';
  const arrivalDate = flight.arrival?.date || '';

  const duration = typeof flight.duration === 'number'
    ? `${Math.floor(flight.duration / 60)}h ${flight.duration % 60}m`
    : flight.duration || '0h 0m';

  const getCheapestFare = () => {
    if (flight.fareOptions && flight.fareOptions.length > 0) {
      const cheapest = Math.min(...flight.fareOptions.map(f => f.totalFare));
      return cheapest;
    }
    return flight.price || 0;
  };

  const getCabinClass = () => {
    if (flight.fareOptions && flight.fareOptions.length > 0) {
      return flight.fareOptions[0]?.cabinClass;
    }
    return flight.class || '';
  };

  const cheapestFare = getCheapestFare();
  const cabinClass = getCabinClass();

  const handleSelectClick = async () => {
    if (isSelected) {
      onDeselect();
      setShowFareDetailsPopup(false);
      setFlightDetailsData(null);
      setFareSelectionError(null);
    } else {
      setIsLoading(true);
      setFareSelectionError(null);

      try {
        const sessionId = sessionStorage.getItem('returnFlightSessionId');
        const flightKey = flight.segmentId || flight.flightId || flight.flightKey;

        if (!sessionId || !flightKey) {
          setFareSelectionError('Flight information missing');
          onDeselect();
          return;
        }

        const segment = type === 'return' ? 'RETURN' : 'ONWARD';

        const fareDetailsResponse = await getReturnFareDetails({
          sessionId,
          flightKey,
          segment
        });

        if (fareDetailsResponse?.success !== false && fareDetailsResponse?.data) {
          setFlightDetailsData({
            data: fareDetailsResponse.data
          });
          setShowFareDetailsPopup(true);
          onSelect();
        } else {
          setFareSelectionError(
            fareDetailsResponse?.message || 'Unable to load fare details. Please try again.'
          );
          onDeselect();
        }
      } catch {
        setFareSelectionError('Flight not found, search another.');
        onDeselect();
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleClosePopup = () => {
    setShowFareDetailsPopup(false);
    setFlightDetailsData(null);
    setFareSelectionError(null);
  };

  const handleConfirmFare = (selectedFareId: string, selectedFareDetails: any) => {
    if (onFareRuleLoaded) {
      onFareRuleLoaded(selectedFareDetails, type, selectedFareId);
    }

    if (type === 'departure') {
      sessionStorage.setItem('selectedDepartureFareId', selectedFareId);
      sessionStorage.setItem('selectedDepartureFareData', JSON.stringify({
        fareId: selectedFareId,
        fareDetails: selectedFareDetails,
        flightType: 'departure',
        flightId: flight.flightId,
        timestamp: new Date().toISOString()
      }));
    } else if (type === 'return') {
      sessionStorage.setItem('selectedReturnFareId', selectedFareId);
      sessionStorage.setItem('selectedReturnFareData', JSON.stringify({
        fareId: selectedFareId,
        fareDetails: selectedFareDetails,
        flightType: 'return',
        flightId: flight.flightId,
        timestamp: new Date().toISOString()
      }));
    }

    setShowFareDetailsPopup(false);
    setFlightDetailsData(null);
  };

  return (
    <>
      <div className={`bg-white border rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 border-gray-100 overflow-hidden ${isSelected ? 'border-blue-500 shadow-md ring-2 ring-blue-200' : 'border-gray-100'
        }`}>
        <div className="p-3">
          <div className="flex items-center justify-between gap-2">
            {/* Airline Info */}
            <div className="flex-1">
              <AirlineInfo
                airline={typeof flight.airline === 'string' ? flight.airline : flight.airline?.name || 'N/A'}
                airlineCode={flight.airlineCode || ''}
                flightNumber={flight.flightNumber || ''}
                cabinClass={cabinClass || 'Economy'}
              />
            </div>

            {/* Departure */}
            <div className="flex-1">
              <FlightPoint
                time={departureTime}
                airportCode={departureAirportCode}
                date={departureDate}
              />
            </div>

            {/* Duration & Stops */}
            <div className="flex-[1.2]">
              <DurationStops
                duration={duration}
                stopDetails={flight.stopDetails || { count: flight.stops || 0 }}
              />
            </div>

            {/* Arrival */}
            <div className="flex-1">
              <FlightPoint
                time={arrivalTime}
                airportCode={arrivalAirportCode}
                date={arrivalDate}
              />
            </div>

            {/* Price & Action */}
            <div className="flex-1 flex justify-end">
              <PriceAction
                price={cheapestFare}
                isLoading={isLoading}
                isSelected={isSelected}
                onSelect={handleSelectClick}
                onDeselect={handleSelectClick}
              />
            </div>
          </div>

          {/* Footer - Only one footer */}
          <FooterInfo
            onViewDetails={onViewDetails}
            flightType={type}
          />
        </div>
      </div>

      {/* Fare Details Popup */}
      {showFareDetailsPopup && flightDetailsData && isReturnFlightSearch && (
        <ReturnFareDetailsCard
          fare={flightDetailsData}
          onClose={handleClosePopup}
          onConfirm={handleConfirmFare}
          flightType={type}
        />
      )}
    </>
  );
}