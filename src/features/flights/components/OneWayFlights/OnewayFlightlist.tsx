import React, { useState } from 'react';
import { Clock, BaggageClaim, Briefcase, ChevronDown, ChevronUp } from 'lucide-react';
import { FlightData } from '../../types/types.oneWayFlight';

interface OneWayFlightListProps {
  flights: FlightData[];
}

export default function OneWayFlightList({ flights }: OneWayFlightListProps) {
  const [expandedFlightId, setExpandedFlightId] = useState<string | null>(null);
  console.log("^^^^^^^^^^^^^^^^^^^ Flight data we get in Flight LIST", flights);

  if (!flights || flights.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <div className="text-gray-500 mb-4">
          <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No flights found</h3>
          <p className="text-gray-500">Try adjusting your search filters or try a different date.</p>
        </div>
      </div>
    );
  }

  // Format duration from minutes to hours and minutes
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  // Format time from ISO string
  const formatTime = (datetime: string) => {
    return new Date(datetime).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  // Format date
  const formatDate = (datetime: string) => {
    return new Date(datetime).toLocaleDateString('en-US', { 
      day: 'numeric', 
      month: 'short',
      weekday: 'short'
    });
  };

  // Get stop text
  const getStopText = (stops: number) => {
    if (stops === 0) return 'Non-stop';
    if (stops === 1) return '1 Stop';
    return `${stops} Stops`;
  };

  // Toggle expanded flight
  const toggleExpand = (flightId: string) => {
    setExpandedFlightId(expandedFlightId === flightId ? null : flightId);
  };

  return (
    <div className="space-y-4">
      {/* Header with count and sort */}
      <div className="flex justify-between items-center mb-4">
        <p className="text-sm text-gray-600">
          Showing <span className="font-semibold">{flights.length}</span> flights
        </p>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Sort by:</span>
          <select className="text-sm border rounded-md px-2 py-1">
            <option>Cheapest</option>
            <option>Quickest</option>
            <option>Earliest</option>
          </select>
        </div>
      </div>
      
      {/* Flight Cards */}
      {flights.map((flight) => {
        // Get the cheapest fare option
        const cheapestFare = flight.fareOptions.reduce((min, fare) => 
          fare.totalFare < min.totalFare ? fare : min
        , flight.fareOptions[0]);

        const isExpanded = expandedFlightId === flight.flightId;

        return (
          <div key={flight.flightId} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
            {/* Main Flight Info */}
            <div className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                {/* Airline Info */}
                <div className="flex items-center gap-4 mb-4 lg:mb-0 lg:w-1/5">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                    <span className="text-xl font-bold text-blue-600">{flight.airline.code}</span>
                  </div>
                  <div>
                    <p className="font-semibold">{flight.airline.name}</p>
                    <p className="text-sm text-gray-500">{flight.airline.code} {flight.flightNumber}</p>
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
                    <p className="text-2xl font-bold">{formatTime(flight.departure.datetime)}</p>
                    <p className="font-medium">{flight.departure.airportCode}</p>
                    <p className="text-xs text-gray-500">{formatDate(flight.departure.datetime)}</p>
                    {flight.departure.terminal && (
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
                    <p className="text-center text-sm text-gray-500 mt-2">{getStopText(flight.stops)}</p>
                  </div>

                  {/* Arrival */}
                  <div className="text-center">
                    <p className="text-2xl font-bold">{formatTime(flight.arrival.datetime)}</p>
                    <p className="font-medium">{flight.arrival.airportCode}</p>
                    <p className="text-xs text-gray-500">{formatDate(flight.arrival.datetime)}</p>
                    {flight.arrival.terminal && (
                      <p className="text-xs text-gray-400">Terminal {flight.arrival.terminal}</p>
                    )}
                  </div>
                </div>

                {/* Price and CTA */}
                <div className="lg:w-1/5 text-right mt-4 lg:mt-0">
                  <div className="mb-2">
                    <p className="text-2xl font-bold text-blue-600">₹{cheapestFare.totalFare.toFixed(2)}</p>
                    <p className="text-xs text-gray-500">per adult</p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium">
                      Select
                    </button>
                    <button 
                      onClick={() => toggleExpand(flight.flightId)}
                      className="text-blue-600 border border-blue-600 px-6 py-2 rounded-lg hover:bg-blue-50 transition-colors text-sm flex items-center justify-center gap-1"
                    >
                      {isExpanded ? 'Hide Details' : 'View Details'}
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Quick Fare Summary */}
              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <BaggageClaim className="w-4 h-4" />
                    <span>{cheapestFare.baggage.checked}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Briefcase className="w-4 h-4" />
                    <span>{cheapestFare.baggage.cabin}</span>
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
                  {flight.fareOptions.map((fare) => (
                    <div key={fare.id} className="bg-white p-4 rounded-lg border border-gray-200 flex items-center justify-between hover:border-blue-300 transition-colors">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-medium capitalize">{fare.fareIdentifier.toLowerCase().replace('_', ' ')}</span>
                          <span className="text-sm text-gray-500">Class: {fare.bookingClass}</span>
                          {fare.refundable ? (
                            <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded">Refundable</span>
                          ) : (
                            <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded">Non-refundable</span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <BaggageClaim className="w-4 h-4" />
                            {fare.baggage.checked}
                          </span>
                          <span className="flex items-center gap-1">
                            <Briefcase className="w-4 h-4" />
                            {fare.baggage.cabin}
                          </span>
                          {fare.seatAvailability > 0 && fare.seatAvailability < 5 && (
                            <span className="text-orange-600">Only {fare.seatAvailability} seats left</span>
                          )}
                        </div>
                      </div>
                      <div className="text-right ml-4">
                        <p className="text-xl font-bold text-blue-600">₹{fare.totalFare.toFixed(2)}</p>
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
                      <p><span className="text-gray-500">Flight Number:</span> {flight.airline.code} {flight.flightNumber}</p>
                      <p><span className="text-gray-500">Aircraft:</span> {flight.aircraftType || 'N/A'}</p>
                      <p><span className="text-gray-500">Duration:</span> {formatDuration(flight.duration)}</p>
                      <p><span className="text-gray-500">Stops:</span> {getStopText(flight.stops)}</p>
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-gray-200">
                    <h5 className="font-medium text-sm mb-2">Airport Information</h5>
                    <div className="space-y-1 text-sm">
                      <p><span className="text-gray-500">From:</span> {flight.departure.airportName} ({flight.departure.airportCode})</p>
                      {flight.departure.terminal && <p><span className="text-gray-500">Terminal:</span> {flight.departure.terminal}</p>}
                      <p><span className="text-gray-500">To:</span> {flight.arrival.airportName} ({flight.arrival.airportCode})</p>
                      {flight.arrival.terminal && <p><span className="text-gray-500">Terminal:</span> {flight.arrival.terminal}</p>}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}





// import { ArrowRight, Plane } from 'lucide-react';
// import OneWayFlightCard from './OnewayFlightcard';
// import { FlightData } from '../../types/types.oneWayFlight';

// interface OneWayFlightListProps {
//     flights?: FlightData[];
// }

// export default function OneWayFlightList({ flights = [] }: OneWayFlightListProps) {
    
//     console.log('=== ONE WAY FLIGHT LIST ===');
//     console.log('Flights received as props:', flights);
//     console.log('Flights length:', flights.length);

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

//     // Format date
//     const formatDate = (dateStr: string) => {
//         if (!dateStr) return '';
//         const date = new Date(dateStr);
//         return date.toLocaleDateString('en-US', { 
//             weekday: 'short', 
//             day: 'numeric', 
//             month: 'short', 
//             year: 'numeric' 
//         });
//     };

//     // Get from and to locations from the first flight if available
//     const fromLocation = flights.length > 0 ? flights[0].departure?.airportCode || '' : '';
//     const toLocation = flights.length > 0 ? flights[0].arrival?.airportCode || '' : '';
//     const departureDate = flights.length > 0 ? flights[0].departure?.time?.split('T')[0] || '' : '';
//     const formattedDate = formatDate(departureDate);

//     if (flights.length === 0) {
//         return (
//             <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl shadow-sm border border-gray-100 mb-8">
//                 <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
//                     <Plane className="w-10 h-10 text-gray-400" />
//                 </div>
//                 <h3 className="text-xl font-bold text-gray-900 mb-2">No flights found</h3>
//                 <p className="text-gray-500 text-center max-w-md mb-6">
//                     We couldn't find any flights from {getCityName(fromLocation)} to {getCityName(toLocation)}.
//                 </p>
//                 <div className="flex gap-4">
//                     <button className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">
//                         Modify Search
//                     </button>
//                     <button className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors">
//                         View Nearby Dates
//                     </button>
//                 </div>
//             </div>
//         );
//     }

//     return (
//         <div className="mb-8">
//             {/* Header */}
//             <div className="flex items-center justify-between mb-6">
//                 <div className="flex items-center gap-4">
//                     <div className="flex items-center gap-3">
//                         <div className="flex items-center gap-2">
//                             <span className="text-sm font-medium text-gray-500">From</span>
//                             <span className="text-lg font-bold text-gray-900">{getCityName(fromLocation)}</span>
//                             <span className="text-sm text-gray-600">({fromLocation})</span>
//                         </div>
//                         <ArrowRight className="w-5 h-5 text-gray-400" />
//                         <div className="flex items-center gap-2">
//                             <span className="text-sm font-medium text-gray-500">To</span>
//                             <span className="text-lg font-bold text-gray-900">{getCityName(toLocation)}</span>
//                             <span className="text-sm text-gray-600">({toLocation})</span>
//                         </div>
//                     </div>
//                 </div>
//                 <div className="bg-gray-900 text-white px-4 py-2 rounded-lg">
//                     <span className="text-sm font-semibold">{formattedDate}</span>
//                 </div>
//             </div>

//             {/* Results Summary */}
//             <div className="flex items-center justify-between mb-4">
//                 <p className="text-sm text-gray-600">
//                     <span className="font-semibold text-gray-900">{flights.length}</span> flights found
//                 </p>
//                 <p className="text-sm text-gray-600">
//                     Prices start from <span className="font-semibold text-gray-900">₹ {Math.min(...flights.map(f => f.price || 0)).toLocaleString('en-IN')}</span>
//                 </p>
//             </div>

//             {/* Flight Cards */}
//             <div className="space-y-4">
//                 {flights.map((flight) => (
//                     <OneWayFlightCard
//                         key={flight.flightId || flight.id}
//                         flight={flight}
//                     />
//                 ))}
//             </div>
//         </div>
//     );
// }











// import { FlightData } from '../../types/types.oneWayFlight';

// interface OneWayFlightListProps {
//     flights?: FlightData[];
// }

// export default function OneWayFlightList({ flights = [] }: OneWayFlightListProps) {
//     console.log('=== ONE WAY FLIGHT LIST ===');
//     console.log('Flights received as props:', flights);
//     console.log('Flights length:', flights.length);
    
//     return (
//         <div>
//             <p>Check console for flight data</p>

//         </div>
//     );
// }