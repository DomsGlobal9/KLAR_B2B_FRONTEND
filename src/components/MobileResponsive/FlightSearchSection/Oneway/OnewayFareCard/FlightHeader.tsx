import React from 'react';

interface FlightHeaderProps {
  fromCity?: string;
  fromCode?: string;
  toCity?: string;
  toCode?: string;
  date?: string;
  departureTime?: string;
  departureDate?: string;
  arrivalTime?: string;
  arrivalDate?: string;
  baggage?: string;
  checkIn?: string;
  flightNumber?: string;
  airline?: string;
  airlineCode?: string;
  cabin?: string;
  stops?: string;
  stopCities?: string[];
  stopAirports?: string[];
  duration?: string;
  isRefundable?: boolean;
  departureTerminal?: string;
  arrivalTerminal?: string;
  segments?: any[];
  departureAirportName?: string;
  isMultiCity?: boolean;
  legCount?: number;
  // New props for round-trip support
  returnDate?: string;
  returnDepartureTime?: string;
  returnArrivalTime?: string;
  returnFlightNumber?: string;
  returnAirline?: string;
  returnDuration?: string;
  returnStops?: string;
  returnStopAirports?: string[];
  returnDepartureTerminal?: string;
  returnArrivalTerminal?: string;
  returnSegments?: any[];
  // New props for multi-city support
  totalJourneyDuration?: string;
  layoverDurations?: string[];
  segmentAirlines?: string[];
  segmentFlightNumbers?: string[];
  segmentCabins?: string[];
  segmentStops?: string[];
  isRoundTrip?: boolean;
}

const FlightHeader: React.FC<FlightHeaderProps> = ({
  fromCity = '',
  fromCode = '',
  toCity = '',
  toCode = '',
  date = '',
  departureTime = '',
  departureDate = '',
  arrivalTime = '',
  arrivalDate = '',
  baggage = '',
  checkIn = '',
  flightNumber = '',
  airline = '',
  cabin = '',
  stops = '',
  stopAirports = [],
  duration = '',
  isRefundable = false,
  departureTerminal = '',
  arrivalTerminal = '',
  segments = [],
  departureAirportName = '',
  // New props for round-trip
  returnDate = '',
  returnDepartureTime = '',
  returnArrivalTime = '',
  returnFlightNumber = '',
  returnAirline = '',
  returnDuration = '',
  returnStops = '',
  returnStopAirports = [],
  returnDepartureTerminal = '',
  returnArrivalTerminal = '',
  returnSegments = [],
  // New props for multi-city
  totalJourneyDuration = '',
  layoverDurations = [],
  segmentAirlines = [],
  segmentFlightNumbers = [],
  segmentCabins = [],
  segmentStops = [],
  isRoundTrip = false,
}) => {
  const formatTime = (time: string) => {
    if (!time) return { time: '', period: '' };
    try {
      const date = new Date(time);
      if (isNaN(date.getTime())) return { time: '', period: '' };
      const hours = date.getHours();
      const minutes = date.getMinutes().toString().padStart(2, '0');
      const period = hours >= 12 ? 'PM' : 'AM';
      const displayHours = hours % 12 || 12;
      return { time: `${displayHours}:${minutes}`, period };
    } catch {
      return { time: '', period: '' };
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return '';
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: '2-digit',
        day: '2-digit',
        year: 'numeric',
      });
    } catch {
      return '';
    }
  };

  const formatDateDisplay = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return '';
      const day = date.getDate();
      const month = date.toLocaleString('en-US', { month: 'short' });
      const year = date.getFullYear();
      const suffix = getDaySuffix(day);
      return `${day}${suffix} ${month} ${year}`;
    } catch {
      return '';
    }
  };

  const getDaySuffix = (day: number) => {
    if (day > 3 && day < 21) return 'th';
    switch (day % 10) {
      case 1:
        return 'st';
      case 2:
        return 'nd';
      case 3:
        return 'rd';
      default:
        return 'th';
    }
  };

  const formatDuration = (durationStr: string) => {
    if (!durationStr) return '';
    const minutes = parseInt(durationStr);
    if (isNaN(minutes)) return '';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const departureFormatted = formatTime(departureTime);
  const arrivalFormatted = formatTime(arrivalTime);
  const formattedDepartureDate = formatDate(departureDate);
  const formattedArrivalDate = formatDate(arrivalDate);
  const displayDate = formatDateDisplay(date);
  const formattedDuration = formatDuration(duration);

  // Round trip formatting
  const returnDepartureFormatted = formatTime(returnDepartureTime);
  const returnArrivalFormatted = formatTime(returnArrivalTime);
  const formattedReturnDepartureDate = formatDate(returnDate);
  const formattedReturnArrivalDate = formatDate(returnDate);
  const returnDisplayDate = formatDateDisplay(returnDate);
  const formattedReturnDuration = formatDuration(returnDuration);

  const getCabinDisplay = (cabin: string) => {
    const cabinMap: Record<string, string> = {
      ECONOMY: 'Economy',
      PREMIUM_ECONOMY: 'Premium Economy',
      BUSINESS: 'Business',
      FIRST: 'First Class',
    };
    return cabinMap[cabin] || cabin || 'Economy';
  };

  const getStopsDisplay = (stops: string, stopAirportsList: string[] = []) => {
    if (!stops || stops === '0') return 'Non-stop';
    const count = parseInt(stops);
    if (count === 1) {
      const stopInfo = stopAirportsList && stopAirportsList.length > 0 ? ` (${stopAirportsList[0]})` : '';
      return `1 Stop${stopInfo}`;
    }
    const stopInfo = stopAirportsList && stopAirportsList.length > 0 ? ` (${stopAirportsList.join(', ')})` : '';
    return `${count} Stops${stopInfo}`;
  };

  // Helper function to get full route for multi-city
  const getFullRoute = () => {
    if (segments && segments.length > 1) {
      const route: string[] = [];
      segments.forEach((seg: any, index: number) => {
        if (index === 0) {
          // Add departure city of first segment
          const depCity = seg.DepartureAirport?.city || seg.DepartureAirport?.City || '';
          if (depCity) route.push(depCity);
        }
        // Add arrival city of each segment
        const arrCity = seg.ArrivalAirport?.city || seg.ArrivalAirport?.City || '';
        if (arrCity) route.push(arrCity);
      });
      return route.filter(Boolean).join(' → ');
    }
    return `${fromCity} → ${toCity}`;
  };

  const getFullRouteCodes = () => {
    if (segments && segments.length > 1) {
      const route: string[] = [];
      segments.forEach((seg: any, index: number) => {
        if (index === 0) {
          const depCode = seg.DepartureAirport?.code || seg.DepartureAirport?.Code || '';
          if (depCode) route.push(depCode);
        }
        const arrCode = seg.ArrivalAirport?.code || seg.ArrivalAirport?.Code || '';
        if (arrCode) route.push(arrCode);
      });
      return route.filter(Boolean).join(' to ');
    }
    return `${fromCode} to ${toCode}`;
  };

  // Check if it's a multi-city trip
  const isMultiCityTrip = segments && segments.length > 1;

  // Get trip type label
  const getTripTypeLabel = () => {
    if (isRoundTrip) return 'Round Trip';
    if (isMultiCityTrip) return 'Multi-City';
    return 'One Way';
  };

  // Get trip type color
  const getTripTypeColor = () => {
    if (isRoundTrip) return 'bg-blue-100 text-blue-700';
    if (isMultiCityTrip) return 'bg-purple-100 text-purple-700';
    return 'bg-gray-100 text-gray-700';
  };

  return (
    <div
      className="block md:hidden lg:hidden bg-white rounded-lg p-3 sm:p-5 mb-3 sm:mb-4"
      style={{ border: '1px solid #1D1B16' }}
    >
      <div
        className="flex justify-between items-start p-2 sm:p-3 rounded-t-lg -mx-3 sm:-mx-5 -mt-3 sm:-mt-5 mb-2 sm:mb-3"
        style={{
          background:
            'linear-gradient(90deg, rgba(219, 122, 123, 0.5) 0%, rgba(213, 127, 129, 0.5) 100%)',
          borderBottom: '1px solid #1D1B16',
        }}
      >
        <div className="flex items-center gap-2">
          <div className="text-xs sm:text-sm font-semibold text-gray-800">
            Flights depart from {departureAirportName}{' '}
            {departureTerminal ? `(${departureTerminal})` : ''}
          </div>
          {/* <span className={`text-[10px] sm:text-xs font-bold px-2 sm:px-3 py-0.5 sm:py-1 rounded-full ${getTripTypeColor()}`}>
            {getTripTypeLabel()}
          </span> */}
        </div>
        {/* {isRefundable ? (
          <span className="text-[10px] sm:text-xs font-bold bg-green-100 text-green-700 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full">
            REFUNDABLE
          </span>
        ) : (
          <span className="text-[10px] sm:text-xs font-bold bg-red-100 text-red-700 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full">
            NON-REFUNDABLE
          </span>
        )} */}
      </div>

      {/* Outbound Flight Section */}
      <div className="mb-3 sm:mb-4">
        <div className="flex justify-between items-start mb-1 sm:mb-2">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-800">
              {getFullRoute()}
            </h2>
            <p className="text-xs font-medium text-gray-600 mt-0.5">
              {getFullRouteCodes()}
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs sm:text-sm font-bold text-gray-800">{airline}</div>
            <div className="flex items-center justify-end space-x-1 sm:space-x-2 text-[10px] sm:text-xs font-medium text-gray-600 mt-0.5">
              <span>{flightNumber}</span>
              <span className="text-gray-400">•</span>
              <span>{getCabinDisplay(cabin)}</span>
            </div>
          </div>
        </div>

        <p className="text-xs sm:text-sm font-medium text-gray-600 mt-1 mb-3 sm:mb-4">
          {isMultiCityTrip ? 'Departure: ' : ''}{displayDate}
        </p>

        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-baseline space-x-0.5 sm:space-x-1">
              <span className="text-xl sm:text-2xl font-bold text-gray-800">
                {departureFormatted.time}
              </span>
              <span className="text-xs sm:text-sm font-bold text-gray-700">
                {departureFormatted.period}
              </span>
            </div>
            <div className="text-[10px] sm:text-xs font-medium text-gray-500">
              {formattedDepartureDate}
            </div>
            <div className="text-[10px] sm:text-xs font-bold text-gray-600">{fromCode}</div>
          </div>

          <div className="flex flex-col items-center">
            <div className="text-[10px] sm:text-xs font-bold text-gray-700 mb-1">
              {isMultiCityTrip ? totalJourneyDuration || formattedDuration : formattedDuration}
            </div>
            <div className="relative w-20 sm:w-32">
              <div className="border-t border-gray-300 absolute top-1/2 left-0 right-0 -translate-y-1/2"></div>
              <div className="relative flex justify-center">
                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-red-500 rounded-full"></div>
              </div>
            </div>
            <div className="text-[10px] sm:text-xs font-bold text-red-600 mt-1">
              {getStopsDisplay(stops, stopAirports)}
            </div>
          </div>

          <div className="text-right">
            <div className="flex items-baseline justify-end space-x-0.5 sm:space-x-1">
              <span className="text-xl sm:text-2xl font-bold text-gray-800">
                {arrivalFormatted.time}
              </span>
              <span className="text-xs sm:text-sm font-bold text-gray-700">
                {arrivalFormatted.period}
              </span>
            </div>
            <div className="text-[10px] sm:text-xs font-medium text-gray-500">
              {formattedArrivalDate}
            </div>
            <div className="text-[10px] sm:text-xs font-bold text-gray-600">{toCode}</div>
          </div>
        </div>
      </div>

      {/* Multi-city Segment Details */}
      {isMultiCityTrip && segments && segments.length > 1 && (
        <div className="mt-2 pt-2 border-t border-gray-100">
          <div className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">
            Flight Segments
          </div>
          {segments.map((seg: any, index: number) => {
            const segDepartureTime = formatTime(seg.DepartureTime);
            const segArrivalTime = formatTime(seg.ArrivalTime);
            const segDuration = formatDuration(String(seg.Duration));
            const segStops = seg.Stops || '0';
            
            return (
              <div key={index} className="mb-2 pb-2 border-b border-gray-50 last:border-0">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1 text-xs font-medium text-gray-700">
                    <span className="font-bold">{seg.DepartureAirport?.city || seg.DepartureAirport?.City || seg.DepartureAirport?.code || seg.DepartureAirport?.Code}</span>
                    <span className="text-gray-400">→</span>
                    <span className="font-bold">{seg.ArrivalAirport?.city || seg.ArrivalAirport?.City || seg.ArrivalAirport?.code || seg.ArrivalAirport?.Code}</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    <span className="font-medium">{seg.Airline || segmentAirlines?.[index]}</span>
                    {seg.FlightNumber && <span className="ml-1">{seg.FlightNumber}</span>}
                  </div>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <div className="flex items-center gap-2 text-[10px] text-gray-600">
                    <span>
                      {segDepartureTime.time}{segDepartureTime.period} 
                      <span className="text-gray-400 ml-1">({seg.DepartureAirport?.code || seg.DepartureAirport?.Code})</span>
                    </span>
                    <span className="text-gray-300">→</span>
                    <span>
                      {segArrivalTime.time}{segArrivalTime.period}
                      <span className="text-gray-400 ml-1">({seg.ArrivalAirport?.code || seg.ArrivalAirport?.Code})</span>
                    </span>
                  </div>
                  <div className="text-[10px] text-gray-500">
                    <span className="font-medium">{segDuration}</span>
                    {segStops !== '0' && (
                      <span className="ml-1 text-red-500">
                        • {getStopsDisplay(segStops, seg.StopAirports || [])}
                      </span>
                    )}
                  </div>
                </div>
                {layoverDurations && layoverDurations[index] && index < segments.length - 1 && (
                  <div className="mt-1 text-[10px] text-blue-600 font-medium">
                    Layover: {formatDuration(layoverDurations[index])}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Return Flight Section (Round Trip) */}
      {isRoundTrip && returnDate && (
        <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-gray-200">
          <div className="text-xs sm:text-sm font-bold text-gray-700 mb-2 flex items-center">
            <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px] sm:text-xs mr-2">RETURN</span>
            Return Flight
          </div>
          
          <div className="flex justify-between items-start mb-1">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-gray-800">
                {toCity} → {fromCity}
              </h3>
              <p className="text-[10px] sm:text-xs font-medium text-gray-600 mt-0.5">
                {toCode} to {fromCode}
              </p>
            </div>
            <div className="text-right">
              <div className="text-xs sm:text-sm font-bold text-gray-800">{returnAirline}</div>
              <div className="flex items-center justify-end space-x-1 sm:space-x-2 text-[10px] sm:text-xs font-medium text-gray-600 mt-0.5">
                <span>{returnFlightNumber}</span>
                <span className="text-gray-400">•</span>
                <span>{getCabinDisplay(cabin)}</span>
              </div>
            </div>
          </div>

          <p className="text-[10px] sm:text-xs font-medium text-gray-600 mt-1 mb-2">
            {returnDisplayDate}
          </p>

          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-baseline space-x-0.5 sm:space-x-1">
                <span className="text-base sm:text-lg font-bold text-gray-800">
                  {returnDepartureFormatted.time}
                </span>
                <span className="text-[10px] sm:text-xs font-bold text-gray-700">
                  {returnDepartureFormatted.period}
                </span>
              </div>
              <div className="text-[10px] sm:text-xs font-medium text-gray-500">
                {formattedReturnDepartureDate}
              </div>
              <div className="text-[10px] sm:text-xs font-bold text-gray-600">{toCode}</div>
            </div>

            <div className="flex flex-col items-center">
              <div className="text-[10px] sm:text-xs font-bold text-gray-700 mb-1">
                {formattedReturnDuration}
              </div>
              <div className="relative w-16 sm:w-24">
                <div className="border-t border-gray-300 absolute top-1/2 left-0 right-0 -translate-y-1/2"></div>
                <div className="relative flex justify-center">
                  <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-500 rounded-full"></div>
                </div>
              </div>
              <div className="text-[10px] sm:text-xs font-bold text-blue-600 mt-1">
                {getStopsDisplay(returnStops, returnStopAirports)}
              </div>
            </div>

            <div className="text-right">
              <div className="flex items-baseline justify-end space-x-0.5 sm:space-x-1">
                <span className="text-base sm:text-lg font-bold text-gray-800">
                  {returnArrivalFormatted.time}
                </span>
                <span className="text-[10px] sm:text-xs font-bold text-gray-700">
                  {returnArrivalFormatted.period}
                </span>
              </div>
              <div className="text-[10px] sm:text-xs font-medium text-gray-500">
                {formattedReturnArrivalDate}
              </div>
              <div className="text-[10px] sm:text-xs font-bold text-gray-600">{fromCode}</div>
            </div>
          </div>

          {/* Return Segments for multi-leg round trip */}
          {returnSegments && returnSegments.length > 1 && (
            <div className="mt-2 pt-2 border-t border-gray-100">
              <div className="text-[10px] sm:text-xs font-medium text-gray-600">
                {returnSegments.map((seg: any, index: number) => (
                  <div key={index} className="flex justify-between items-center py-1">
                    <span className="font-medium text-gray-700">
                      {seg.DepartureAirport?.city} → {seg.ArrivalAirport?.city}
                    </span>
                    <span className="font-medium text-gray-500">
                      {formatDuration(String(seg.Duration))}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Return terminals */}
          {returnArrivalTerminal && (
            <div className="mt-2 pt-2 border-t border-gray-100 text-[10px] sm:text-xs font-medium text-gray-600">
              Return Arrival Terminal: {returnArrivalTerminal}
            </div>
          )}
        </div>
      )}

      {/* Baggage & Check-in */}
      <div className="flex justify-between items-center mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-gray-100">
        <div>
          <div className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wide">
            BAGGAGE
          </div>
          <div className="text-xs sm:text-sm font-bold text-gray-700">{baggage || '7 Kg'}</div>
        </div>
        <div className="text-right">
          <div className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wide">
            CHECK-IN
          </div>
          <div className="text-xs sm:text-sm font-bold text-gray-700">
            {checkIn || '15 Kg (01 Piece only)'}
          </div>
        </div>
      </div>

      {arrivalTerminal && (
        <div className="mt-2 pt-2 border-t border-gray-100 text-[10px] sm:text-xs font-medium text-gray-600">
          Arrival Terminal: {arrivalTerminal}
        </div>
      )}
    </div>
  );
};

export default FlightHeader;