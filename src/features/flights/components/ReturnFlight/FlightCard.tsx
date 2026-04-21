import { Plane, ChevronDown, Luggage, AlertCircle } from 'lucide-react';
import { Flight } from '../../types/types.returnFlight';
// import { getFlightDetailsBySegmentId } from '@/api/flights.api';
import { useState } from 'react';
import ReturnFareDetailsCard from './ReturnFareDetailsCard';
import { getFareDetails } from '@/api/flightService.api';

interface FlightCardProps {
  flight: Flight;
  isSelected: boolean;
  onSelect: () => void;
  onDeselect: () => void;
  onViewDetails: () => void;
  type: 'departure' | 'return';
  onFareRuleLoaded?: (fareRuleData: any, flightType: string, fareId: string) => void;
  isReturnFlightSearch?: boolean; // ✅ Identifier from parent - true for return flight search
}
export default function FlightCard({
  flight,
  isSelected,
  onSelect,
  onDeselect,
  onViewDetails,
  type,
  onFareRuleLoaded,
  isReturnFlightSearch = false // ✅ Default to false
}: FlightCardProps) {

  const [showFareDetailsPopup, setShowFareDetailsPopup] = useState(false);
  const [flightDetailsData, setFlightDetailsData] = useState<any>(null);
  const [isLoadingFareOptions, setIsLoadingFareOptions] = useState(false);
  const [fareSelectionError, setFareSelectionError] = useState<string | null>(null);

  const departureCity = flight.departure?.airport || 'N/A';
  const departureAirportCode = flight.departure?.airportCode || 'N/A';
  const departureTime = flight.departure?.time || '--:--';
  const departureDate = flight.departure?.date || '';
  const departureDay = flight.departure?.day || '';

  const arrivalCity = flight.arrival?.airport || 'N/A';
  const arrivalAirportCode = flight.arrival?.airportCode || 'N/A';
  const arrivalTime = flight.arrival?.time || '--:--';
  const arrivalDate = flight.arrival?.date || '';
  const arrivalDay = flight.arrival?.day || '';


  const stops = flight.stops || 0;
  const duration = typeof flight.duration === 'number'
    ? `${Math.floor(flight.duration / 60)}h ${flight.duration % 60}m`
    : flight.duration || '0h 0m';

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };


  // ADD THIS HELPER FUNCTION RIGHT AFTER THE ABOVE VARIABLES
  const getFormattedDateWithDay = (dateStr: string) => {
    if (!dateStr) return { formattedDate: 'N/A', day: 'N/A' };

    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const day = parseInt(parts[0]);
        const month = parts[1];
        const year = parseInt(parts[2]);

        const fullYear = 2000 + year;
        const months: { [key: string]: number } = {
          'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'May': 4, 'Jun': 5,
          'Jul': 6, 'Aug': 7, 'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
        };
        const monthNumber = months[month] || 0;
        const date = new Date(fullYear, monthNumber, day);

        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const dayName = dayNames[date.getDay()];

        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const monthName = monthNames[monthNumber];

        return {
          formattedDate: `${day} ${monthName}`,
          day: dayName
        };
      }
    } catch (error) {
      console.error('Error parsing date:', error);
    }

    return { formattedDate: dateStr, day: '' };
  };

  const formatDateDisplay = (dateStr: string, dayStr: string) => {
    if (!dateStr) return 'N/A';

    if (dayStr) {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const dayNum = parts[0];
        const month = parts[1];
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const monthIndex = monthNames.findIndex(m => m === month);
        return `${parseInt(dayNum)} ${monthNames[monthIndex]}`;
      }
      return dateStr;
    }

    const { formattedDate } = getFormattedDateWithDay(dateStr);
    return formattedDate;
  };

  const getStopsText = (stops: number) => {
    if (stops === 0) return 'Non-stop';
    if (stops === 1) return '1 Stop';
    return `${stops} Stops`;
  };

  const formatDate = (date: string, day: string) => {
    if (!date) return 'N/A';
    const parts = date.split('-');
    if (parts.length === 3) {
      const dayNum = parts[2];
      const month = parts[1];
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${parseInt(dayNum)} ${monthNames[parseInt(month) - 1]}`;
    }
    return date;
  };

  const getAirlineLogo = (airlineCode: string) => {
    if (!airlineCode) return null;
    // Logo files are named like "6E.png", "AI.png", "IX.png" in public/airline-logos/
    return `/airline-logos/${airlineCode}.png`;
  };

  const airlineCode = flight.airlineCode || flight.airline?.code || '';
  const airlineLogo = getAirlineLogo(airlineCode);


  const getCheapestFare = () => {
    if (flight.fareOptions && flight.fareOptions.length > 0) {
      const cheapest = Math.min(...flight.fareOptions.map(f => f.totalFare));
      return cheapest;
    }
    return flight.price || 0;
  };

  const getBaggageInfo = () => {
    if (flight.fareOptions && flight.fareOptions.length > 0) {
      return flight.fareOptions[0]?.baggage;
    }
    return flight.baggage;
  };

  const getRefundableStatus = () => {
    if (flight.fareOptions && flight.fareOptions.length > 0) {
      return flight.fareOptions[0]?.refundable;
    }
    return flight.isRefundable || false;
  };

  const getCabinClass = () => {
    if (flight.fareOptions && flight.fareOptions.length > 0) {
      return flight.fareOptions[0]?.cabinClass;
    }
    return flight.class || '';
  };

  // const getSegmentId = () => {
  //   if (flight.segmentId) {
  //     return flight.segmentId.split(',')[0];
  //   }
  //   return null;
  // };

  const handleSelectClick = async () => {
    if (isSelected) {
      onDeselect();
      setShowFareDetailsPopup(false);
      setFlightDetailsData(null);
      setFareSelectionError(null);
    } else {
      setIsLoadingFareOptions(true);
      setFareSelectionError(null);

      try {
        const sessionId = sessionStorage.getItem('returnFlightSessionId');
        const flightKey = flight.segmentId || flight.flightId;

        if (!sessionId || !flightKey) {
          setFareSelectionError('Flight information missing');
          onDeselect();
          return;
        }

        const fareDetailsResponse = await getFareDetails({
          sessionId,
          flightKey
        });

        console.log('Fare Details Response:', fareDetailsResponse); // Debug log

        if (fareDetailsResponse?.success !== false && fareDetailsResponse?.data) {
          // Store the fare details in the expected format for ReturnFareDetailsCard
          setFlightDetailsData({
            data: fareDetailsResponse.data // Wrap in data property as expected by ReturnFareDetailsCard
          });
          setShowFareDetailsPopup(true);
          onSelect();
        } else {
          setFareSelectionError(
            fareDetailsResponse?.message || 'Unable to load fare details. Please try again.'
          );
          onDeselect();
        }
      } catch (error) {
        console.error('Failed to fetch fare details:', error);
        setFareSelectionError('Flight not found, search another.');
        onDeselect();
      } finally {
        setIsLoadingFareOptions(false);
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

    // Store fare ID based on flight type - THIS IS THE KEY FIX
    if (type === 'departure') {
      // This is an onward/departure flight
      sessionStorage.setItem('selectedDepartureFareId', selectedFareId);
      sessionStorage.setItem('selectedDepartureFareData', JSON.stringify({
        fareId: selectedFareId,
        fareDetails: selectedFareDetails,
        flightType: 'departure',
        flightId: flight.flightId,
        timestamp: new Date().toISOString()
      }));
      console.log('✅ DEPARTURE/ONWARD fare ID stored:', selectedFareId);
    } else if (type === 'return') {
      // This is a return flight
      sessionStorage.setItem('selectedReturnFareId', selectedFareId);
      sessionStorage.setItem('selectedReturnFareData', JSON.stringify({
        fareId: selectedFareId,
        fareDetails: selectedFareDetails,
        flightType: 'return',
        flightId: flight.flightId,
        timestamp: new Date().toISOString()
      }));
      console.log('✅ RETURN fare ID stored:', selectedFareId);
    }

    setShowFareDetailsPopup(false);
    setFlightDetailsData(null);
  };

  // const departure = formatDateTime(flight.departure?.datetime || flight.departure?.time);
  // const arrival = formatDateTime(flight.arrival?.datetime || flight.arrival?.time);
  const cheapestFare = getCheapestFare();
  const baggage = getBaggageInfo();
  const isRefundable = getRefundableStatus();
  const cabinClass = getCabinClass();

  return (
    <>
      <div
        className={`bg-white rounded-lg border transition-all duration-200 hover:shadow-md ${isSelected ? 'border-blue-500 shadow-md' : 'border-gray-200 hover:border-gray-300'
          }`}
      >
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center">
                  {airlineLogo ? (
                    <img
                      src={airlineLogo}
                      alt={flight.airline?.name || flight.airline || 'Airline'}
                      className="w-6 h-6 object-contain"
                      onError={(e) => {
                        // Fallback to Plane icon if image fails to load
                        e.currentTarget.style.display = 'none';
                        e.currentTarget.parentElement!.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 text-blue-600"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>';
                      }}
                    />
                  ) : (
                    <Plane className="w-4 h-4 text-blue-600" />
                  )}
                </div>
                <span className="text-xs font-semibold text-blue-600 mt-0.5">
                  {airlineCode || flight.airline?.code || 'N/A'}
                </span>
              </div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">
                  {flight.airline?.name || flight.airline || 'Unknown Airline'}
                </p>
                <p className="text-xs text-gray-500">
                  {flight.flightNumber || 'N/A'} • {cabinClass}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-gray-900">
                ₹ {cheapestFare.toLocaleString()}
              </p>
              <p className="text-xs text-gray-400">PER ADULT</p>
            </div>
          </div>

          <div className="flex items-center justify-between mb-3">
            <div className="flex-1">
              <p className="text-lg font-bold text-gray-900">{departureTime}</p>
              <p className="text-sm font-medium text-gray-900">
                {departureCity} ({departureAirportCode})
              </p>
              <p className="text-xs text-gray-500">
                {formatDateDisplay(departureDate, departureDay)}
                {departureDay && ` • ${departureDay}`}
              </p>
            </div>
            <div className="flex flex-col items-center px-3">
              <p className="text-xs text-gray-500">{duration}</p>
              <div className="relative w-16 my-1">
                <div className="w-full h-px bg-gray-300" />
                <div className="absolute -top-1.5 left-1/2 transform -translate-x-1/2">
                  <Plane className="w-2.5 h-2.5 text-gray-400 transform rotate-90" />
                </div>
              </div>
              <p className="text-xs text-blue-600 font-medium">{getStopsText(stops)}</p>
            </div>
            <div className="flex-1 text-right">
              <p className="text-lg font-bold text-gray-900">{arrivalTime}</p>
              <p className="text-sm font-medium text-gray-900">
                {arrivalCity} ({arrivalAirportCode})
              </p>
              <p className="text-xs text-gray-500">
                {formatDateDisplay(arrivalDate, arrivalDay)}
                {arrivalDay && ` • ${arrivalDay}`}
              </p>
            </div>
          </div>

          {/* <div className="flex items-center justify-between pt-2 border-t border-gray-100">
            <div className="flex items-center gap-3 text-xs">
              <span
                className={`flex items-center gap-1 px-2 py-0.5 rounded-full ${isRefundable ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                  }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${isRefundable ? 'bg-green-500' : 'bg-red-500'
                    }`}
                />
                {isRefundable ? 'REFUNDABLE' : 'NON-REFUNDABLE'}
              </span>
              {baggage?.checked && (
                <span className="flex items-center gap-1 text-gray-600">
                  <Luggage className="w-3 h-3" />
                  {baggage.checked}
                </span>
              )}
              {baggage?.cabin && (
                <span className="flex items-center gap-1 text-gray-600">
                  <span className="text-gray-400">✈</span>
                  {baggage.cabin}
                </span>
              )}
            </div>
            <button
              onClick={onViewDetails}
              className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
            >
              Flight Details
              <ChevronDown className="w-3 h-3" />
            </button>
          </div> */}
        </div>

        {fareSelectionError && (
          <div className="px-4 pb-2">
            <div className="bg-red-50 text-red-600 text-xs p-2 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-3 h-3" />
              <span>{fareSelectionError}</span>
            </div>
          </div>
        )}

        <div className="px-4 pb-4">
          <button
            onClick={handleSelectClick}
            disabled={isLoadingFareOptions}
            className={`w-full py-2 rounded-lg font-medium text-sm transition-all ${isSelected
              ? 'bg-gray-900 text-white hover:bg-gray-800'
              : 'bg-blue-600 text-white hover:bg-blue-700'
              } ${isLoadingFareOptions ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isLoadingFareOptions ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Loading Fare Options...</span>
              </div>
            ) : (
              isSelected ? 'Selected' : 'Select Flight'
            )}
          </button>
        </div>
      </div>

      {/* Only show ReturnFareDetailsCard if this is a return flight search AND we have data */}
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