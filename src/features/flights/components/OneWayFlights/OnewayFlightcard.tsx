import { Clock, BaggageClaim, Briefcase, ChevronDown, ChevronUp } from 'lucide-react';
import { FlightData } from '../../types/types.oneWayFlight';

interface OneWayFlightCardProps {
  flight: FlightData;
  isExpanded: boolean;
  onToggleExpand: (flightId: string) => void;
}

export default function OneWayFlightCard({ flight, isExpanded, onToggleExpand }: OneWayFlightCardProps) {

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

  // Get the cheapest fare option
  const cheapestFare = flight.fareOptions!.reduce(
    (min, fare) => (fare.totalFare < min.totalFare ? fare : min),
  );

  if (!cheapestFare) return null;

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
      {/* Main Flight Info */}
      <div className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          {/* Airline Info */}
          <div className="flex items-center gap-4 mb-4 lg:mb-0 lg:w-1/5">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
              <span className="text-xl font-bold text-blue-600">{flight.airline?.code}</span>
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
              <p className="text-2xl font-bold text-blue-600">
                ₹{cheapestFare.totalFare.toFixed(2)}
              </p>
              <p className="text-xs text-gray-500">per adult</p>
            </div>
            <div className="flex flex-col gap-2">
              <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium">
                Select
              </button>
              <button
                onClick={() => onToggleExpand(flight.flightId)}
                className="text-blue-600 border border-blue-600 px-6 py-2 rounded-lg hover:bg-blue-50 transition-colors text-sm flex items-center justify-center gap-1"
              >
                {isExpanded ? 'Hide Details' : 'View Details'}
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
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

      {/* Expanded Details Section */}
      {isExpanded && (
        <div className="border-t border-gray-200 bg-gray-50 p-6 rounded-b-lg">
          <h4 className="font-medium mb-4">All Fare Options</h4>
          <div className="space-y-3">
            {flight.fareOptions?.map((fare) => (
              <div
                key={fare.id}
                className="bg-white p-4 rounded-lg border border-gray-200 flex items-center justify-between hover:border-blue-300 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-medium capitalize">
                      {fare.fareIdentifier?.toLowerCase().replace('_', ' ') || 'Standard'}
                    </span>
                    <span className="text-sm text-gray-500">Class: {fare.bookingClass}</span>
                    {fare.refundable ? (
                      <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded">
                        Refundable
                      </span>
                    ) : (
                      <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded">
                        Non-refundable
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <BaggageClaim className="w-4 h-4" />
                      {fare.baggage?.checked || 'N/A'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Briefcase className="w-4 h-4" />
                      {fare.baggage?.cabin || 'N/A'}
                    </span>
                    {fare.seatAvailability > 0 && fare.seatAvailability < 5 && (
                      <span className="text-orange-600">
                        Only {fare.seatAvailability} seats left
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right ml-4">
                  <p className="text-xl font-bold text-blue-600">
                    ₹{fare.totalFare.toFixed(2)}
                  </p>
                  <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                    Select
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Additional Flight Details */}
          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="bg-white p-3 rounded-lg border border-gray-200">
              <h5 className="font-medium text-sm mb-2">Flight Information</h5>
              <div className="space-y-1 text-sm">
                <p>
                  <span className="text-gray-500">Flight Number:</span> {flight.airline?.code}{' '}
                  {flight.flightNumber}
                </p>
                <p>
                  <span className="text-gray-500">Aircraft:</span>{' '}
                  {flight.aircraftType || 'N/A'}
                </p>
                <p>
                  <span className="text-gray-500">Duration:</span>{' '}
                  {formatDuration(flight.duration)}
                </p>
                <p>
                  <span className="text-gray-500">Stops:</span> {getStopText(flight.stops)}
                </p>
              </div>
            </div>
            <div className="bg-white p-3 rounded-lg border border-gray-200">
              <h5 className="font-medium text-sm mb-2">Airport Information</h5>
              <div className="space-y-1 text-sm">
                <p>
                  <span className="text-gray-500">From:</span> {flight.departure?.airportName}{' '}
                  ({flight.departure?.airportCode})
                </p>
                {flight.departure?.terminal && (
                  <p>
                    <span className="text-gray-500">Terminal:</span>{' '}
                    {flight.departure.terminal}
                  </p>
                )}
                <p>
                  <span className="text-gray-500">To:</span> {flight.arrival?.airportName} (
                  {flight.arrival?.airportCode})
                </p>
                {flight.arrival?.terminal && (
                  <p>
                    <span className="text-gray-500">Terminal:</span> {flight.arrival.terminal}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// import React from "react";

// interface OneWayFlightCardProps {
//     flight: any;
// }

// export default function OneWayFlightCard({ flight }: OneWayFlightCardProps) {
//     console.log("Flight data in card:", flight);

//     // Don't render if flight is undefined or null
//     if (!flight) {
//         return null;
//     }

//     return (
//         <div className="bg-white rounded-xl border-2 border-gray-200 p-6 mb-4">
//             <div className="text-sm">
//                 <div><strong>Flight ID:</strong> {flight.flightId}</div>
//                 <div><strong>Airline:</strong> {flight.airline?.name} ({flight.airline?.code})</div>
//                 <div><strong>Flight Number:</strong> {flight.flightNumber}</div>
//                 <div><strong>From:</strong> {flight.departure?.city} ({flight.departure?.airportCode})</div>
//                 <div><strong>To:</strong> {flight.arrival?.city} ({flight.arrival?.airportCode})</div>
//                 <div><strong>Duration:</strong> {flight.duration} minutes</div>
//                 <div><strong>Stops:</strong> {flight.stops}</div>
//             </div>
//         </div>
//     );
// }

// import React from "react";
// import { ChevronDown, Clock, MapPin, Plane } from 'lucide-react';
// import { getAirlineIcon } from "../../../../utils/airlineLogo.helper";

// interface FlightData {
//     id: string;
//     airline: string;
//     airlineCode?: string;
//     flightNumber: string;
//     from: string;
//     to: string;
//     departureTime: string;
//     arrivalTime: string;
//     departureDate: string;
//     arrivalDate: string;
//     duration: string;
//     durationMinutes?: number;
//     stops: number;
//     stopsDisplay?: string;
//     viaCity?: string;
//     price: number;
//     class: string;
//     refundable: boolean;
//     baggage: string;
//     displayDate?: string;
//     departureDisplayDate?: string;
//     arrivalDisplayDate?: string;
//     flightId?: string;
//     fareOptionsCount?: number;
//     fareOptions?: {
//         id: string;
//         totalFare: number;
//         [key: string]: any;
//     }[];
//     departure?: {
//         airport: string;
//         time: string;
//         date: string;
//     };
//     arrival?: {
//         airport: string;
//         time: string;
//         date: string;
//     };
// }

// interface OneWayFlightCardProps {
//     flight: FlightData;
//     isSelected: boolean;
//     onSelect: () => void;
//     onDeselect: () => void;
//     onViewDetails: () => void;
// }

// export default function OneWayFlightCard({
//     flight,
//     isSelected,
//     onSelect,
//     onDeselect,
//     onViewDetails,
// }: OneWayFlightCardProps) {

//     // Get full city name from airport code
//     const getCityName = (code: string) => {
//         const cities: Record<string, string> = {
//             'BOM': 'Mumbai',
//             'DEL': 'Delhi',
//             'BLR': 'Bengaluru',
//             'HYD': 'Hyderabad',
//             'MAA': 'Chennai',
//             'CCU': 'Kolkata',
//             'AMD': 'Ahmedabad',
//             'GOI': 'Goa',
//             'GOX': 'Goa (Mopa)',
//             'IXC': 'Chandigarh',
//             'JAI': 'Jaipur',
//             'LKO': 'Lucknow',
//             'IXJ': 'Jammu',
//             'BBI': 'Bhubaneswar',
//             'VGA': 'Vijayawada',
//             'NMI': 'Mumbai',
//             'IXR': 'Ranchi',
//         };
//         return cities[code] || code;
//     };

//     // Get airline logo/icon
//     // const getAirlineIcon = (airline: any) => {

//     //     const airlineCode = typeof airline === 'object' ? airline.code : airline;
//     //     const airlineName = typeof airline === 'object' ? airline.name : airline;

//     //     const airlineLower = (airlineCode || airlineName || '').toLowerCase();

//     //     if (airlineLower.includes('indigo') || airlineLower === '6e') {
//     //         return <IndigoLogo className="w-8 h-8" />;
//     //     } else if (airlineLower.includes('air india') || airlineLower === 'ai') {
//     //         return <AirIndiaLogo className="w-8 h-8" />;
//     //     } else if (airlineLower.includes('vistara') || airlineLower === 'uk') {
//     //         return <VistaraLogo className="w-8 h-8" />;
//     //     } else if (airlineLower.includes('spicejet') || airlineLower === 'sg') {
//     //         return <SpicejetLogo className="w-8 h-8" />;
//     //     } else if (airlineLower.includes('akasa') || airlineLower === 'qp') {
//     //         return <AkasaLogo className="w-8 h-8" />;
//     //     } else if (airlineLower.includes('go first') || airlineLower === 'g8') {
//     //         return <GoFirstLogo className="w-8 h-8" />;
//     //     } else if (airlineLower.includes('air asia') || airlineLower === 'i5') {
//     //         return <AirAsiaLogo className="w-8 h-8" />;
//     //     } else if (airlineLower.includes('alliance air') || airlineLower === '9i') {
//     //         return <AllianceAirLogo className="w-8 h-8" />;
//     //     }

//     //     return <Plane className="w-8 h-8 text-blue-600" />;
//     // };

//     // Get stop color based on number of stops
//     const getStopColor = () => {
//         if (flight.stops === 0) return 'text-green-600';
//         if (flight.stops === 1) return 'text-orange-500';
//         return 'text-red-500';
//     };

//     return (
//         <div
//             className={`bg-white rounded-xl border-2 p-6 transition-all ${isSelected
//                 ? 'border-red-500 shadow-lg ring-2 ring-red-100'
//                 : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
//                 }`}
//         >
//             <div className="flex items-start justify-between">
//                 {/* Left Section - Airline Info */}
//                 <div className="flex items-start gap-4 w-56">
//                     <div className="flex flex-col items-center">
//                         <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-2xl">
//                             {getAirlineIcon(flight.airline)}
//                         </div>
//                         <span className="text-xs font-semibold text-gray-700 mt-1">
//                             {flight.airlineCode}
//                         </span>
//                     </div>
//                     <div>
//                         <p className="text-sm font-bold text-gray-900">{flight.airline}</p>
//                         <p className="text-xs text-gray-500 mt-0.5">{flight.flightNumber}</p>
//                         <p className="text-xs text-gray-500 mt-0.5">{flight.class}</p>
//                     </div>
//                 </div>

//                 {/* Middle Section - Flight Route */}
//                 <div className="flex-1 flex items-center justify-center gap-8">
//                     {/* Departure */}
//                     <div className="text-center min-w-[120px]">
//                         <p className="text-2xl font-bold text-gray-900">{flight.from}</p>
//                         <p className="text-lg font-semibold text-gray-900 mt-1">{flight.departureTime}</p>
//                         <p className="text-xs text-gray-500 mt-1">{flight.departureDisplayDate}</p>
//                         <p className="text-xs font-medium text-gray-600 mt-1">
//                             {getCityName(flight.from)}
//                         </p>
//                     </div>

//                     {/* Duration & Stops */}
//                     <div className="flex flex-col items-center px-4">
//                         <div className="flex items-center gap-1 text-xs text-gray-600 mb-2">
//                             <Clock className="w-3 h-3" />
//                             <span>{flight.duration}</span>
//                         </div>

//                         <div className="relative w-32">
//                             <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-200"></div>
//                             <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
//                                 <div className={`w-3 h-3 bg-white border-2 ${flight.stops === 0 ? 'border-green-500' :
//                                     flight.stops === 1 ? 'border-orange-500' : 'border-red-500'
//                                     } rounded-full`}></div>
//                             </div>
//                         </div>

//                         <p className={`text-xs font-semibold mt-2 ${getStopColor()}`}>
//                             {flight.stopsDisplay || (flight.stops === 0 ? 'Non-stop' : `${flight.stops} Stop${flight.stops > 1 ? 's' : ''}`)}
//                         </p>
//                         {flight.viaCity && flight.stops > 0 && (
//                             <p className="text-xs text-gray-500 mt-0.5">via {flight.viaCity}</p>
//                         )}

//                         <div className="flex items-center gap-1 text-xs text-gray-500 mt-2">
//                             <MapPin className="w-3 h-3" />
//                             <span>{getCityName(flight.to)}</span>
//                         </div>
//                     </div>

//                     {/* Arrival */}
//                     <div className="text-center min-w-[120px]">
//                         <p className="text-2xl font-bold text-gray-900">{flight.to}</p>
//                         <p className="text-lg font-semibold text-gray-900 mt-1">{flight.arrivalTime}</p>
//                         <p className="text-xs text-gray-500 mt-1">{flight.arrivalDisplayDate}</p>
//                         <p className="text-xs font-medium text-gray-600 mt-1">
//                             {getCityName(flight.to)}
//                         </p>
//                     </div>
//                 </div>

//                 {/* Right Section - Price & Actions */}
//                 <div className="flex flex-col items-end gap-3 w-56">
//                     <div className="text-right">
//                         <p className="text-3xl font-bold text-gray-900">
//                             ₹ {flight.price.toLocaleString('en-IN')}
//                         </p>
//                         <p className="text-xs text-gray-500 mt-1">PER ADULT</p>
//                         {flight.fareOptionsCount && flight.fareOptionsCount > 0 && flight.fareOptions && flight.fareOptions.length > 0 && (
//                             <p className="text-xs text-green-600 mt-1">
//                                 {flight.fareOptionsCount} fare options from ₹{Math.min(...flight.fareOptions.map(f => f.totalFare)).toLocaleString('en-IN')}
//                             </p>
//                         )}
//                     </div>

//                     <div>
//                         <button
//                             onClick={isSelected ? onDeselect : onSelect}
//                             className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${isSelected
//                                 ? 'bg-gray-900 text-white hover:bg-gray-800'
//                                 : 'bg-red-500 text-white hover:bg-red-600'
//                                 }`}
//                         >
//                             {isSelected ? 'Selected' : 'Select'}
//                         </button>
//                     </div>
//                 </div>
//             </div>

//             {/* Bottom Section - Additional Info */}
//             <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
//                 <div className="flex items-center gap-6">
//                     {/* Refund Status */}
//                     <div className="flex items-center gap-2">
//                         <span className={`w-2 h-2 rounded-full ${flight.refundable ? 'bg-green-500' : 'bg-yellow-500'}`} />
//                         <span className="text-xs font-medium text-gray-700">
//                             {flight.refundable ? 'REFUNDABLE' : 'NON-REFUNDABLE'}
//                         </span>
//                     </div>

//                     {/* Baggage */}
//                     <div className="flex items-center gap-1.5 text-gray-600">
//                         <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
//                         </svg>
//                         <span className="text-xs">{flight.baggage}</span>
//                     </div>

//                     {/* Cabin Class */}
//                     <div className="flex items-center gap-1.5 text-gray-600">
//                         <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
//                         </svg>
//                         <span className="text-xs">{flight.class}</span>
//                     </div>

//                 </div>

//                 <button
//                     onClick={onViewDetails}
//                     className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1"
//                 >
//                     View Details
//                     <ChevronDown className="w-3.5 h-3.5" />
//                 </button>
//             </div>
//         </div>
//     );
// }
