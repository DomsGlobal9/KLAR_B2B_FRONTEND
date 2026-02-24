import { useState } from 'react';
import { FlightData } from '../../types/types.oneWayFlight';
import OneWayFlightCard from './OnewayFlightcard';

interface OneWayFlightListProps {
  flights: FlightData[];
}

export default function OneWayFlightList({ flights }: OneWayFlightListProps) {
  
  
  const [expandedFlightId, setExpandedFlightId] = useState<string | null>(null);

  if (!flights || flights.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <div className="text-gray-500 mb-4">
          <svg
            className="w-16 h-16 mx-auto mb-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
            />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No flights found</h3>
          <p className="text-gray-500">
            Try adjusting your search filters or try a different date.
          </p>
        </div>
      </div>
    );
  }

  /**
   * Toggle expanded flight
   */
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
      {flights.map((flight) => (
        <OneWayFlightCard
          key={flight.flightId}
          flight={flight}
          isExpanded={expandedFlightId === flight.flightId}
          onToggleExpand={toggleExpand}
        />
      ))}
      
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
