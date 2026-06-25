import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../DashboardPage/BottomNav';
import FlightCard from './FlightCard';
import TripHeader from './TripHeader';
import { FlightPair, FlightType, InternationalFlightPair, TripDetails } from '@/types/returnMobileFlight.type';
import InternationalFlightCard from './InternationalFlightCard';

const ReturnTripFlightcard: React.FC = () => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [flightPairs, setFlightPairs] = useState<FlightPair[]>([]);
  const [internationalPairs, setInternationalPairs] = useState<InternationalFlightPair[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [flightType, setFlightType] = useState<FlightType>('domestic');

  // Refs for scroll containers
  const headerRef = useRef<HTMLDivElement>(null);
  const [headerHeight, setHeaderHeight] = useState(0);

  const [tripDetails, setTripDetails] = useState<TripDetails>({
    date: '',
    returnDate: '',
    travellers: [
      { type: 'adult' as const, count: 2 },
      { type: 'child' as const, count: 0 },
      { type: 'infant' as const, count: 0 }
    ],
    class: 'Economy'
  });
  const [tempDetails, setTempDetails] = useState<TripDetails>({
    date: '',
    returnDate: '',
    travellers: [
      { type: 'adult' as const, count: 2 },
      { type: 'child' as const, count: 0 },
      { type: 'infant' as const, count: 0 }
    ],
    class: 'Economy'
  });

  // Measure header height after render
  useEffect(() => {
    if (headerRef.current) {
      setHeaderHeight(headerRef.current.offsetHeight);
    }
  }, [isEditing, flightPairs, internationalPairs]);

  useEffect(() => {
    const loadFlightData = () => {
      try {
        const storedData = sessionStorage.getItem('roundFlightResults');

        if (storedData) {
          const parsedData = JSON.parse(storedData);

          let flightsData = null;
          let isInternational = false;

          // Check for domestic flight pattern (onward and return arrays)
          if (parsedData.onward && parsedData.return) {
            flightsData = parsedData;
            setFlightType('domestic');
          }
          else if (parsedData.flights && parsedData.flights.onward && parsedData.flights.return) {
            flightsData = parsedData.flights;
            setFlightType('domestic');
          }
          else if (parsedData.data && parsedData.data.flights &&
            parsedData.data.flights.onward && parsedData.data.flights.return) {
            flightsData = parsedData.data.flights;
            setFlightType('domestic');
          }
          else if (parsedData.success && parsedData.data &&
            parsedData.data.flights && parsedData.data.flights.onward && parsedData.data.flights.return) {
            flightsData = parsedData.data.flights;
            setFlightType('domestic');
          }
          // Check for international flight pattern (roundTrips array)
          else if (parsedData.roundTrips) {
            flightsData = parsedData;
            setFlightType('international');
            isInternational = true;
          }
          else if (parsedData.flights && parsedData.flights.roundTrips) {
            flightsData = parsedData.flights;
            setFlightType('international');
            isInternational = true;
          }
          else if (parsedData.data && parsedData.data.flights && parsedData.data.flights.roundTrips) {
            flightsData = parsedData.data.flights;
            setFlightType('international');
            isInternational = true;
          }
          else if (parsedData.success && parsedData.data &&
            parsedData.data.flights && parsedData.data.flights.roundTrips) {
            flightsData = parsedData.data.flights;
            setFlightType('international');
            isInternational = true;
          }

          if (flightsData) {
            if (isInternational) {
              // International flights
              const roundTrips = flightsData.roundTrips || flightsData;
              setInternationalPairs(roundTrips);
            } else {
              // Domestic flights
              const onwardFlights = flightsData.onward || flightsData;
              const returnFlights = flightsData.return || [];
              const pairs: FlightPair[] = [];

              const maxLength = Math.max(onwardFlights.length, returnFlights.length);

              for (let i = 0; i < maxLength; i++) {
                const onwardIndex = i < onwardFlights.length ? i : i % onwardFlights.length;
                const returnIndex = i < returnFlights.length ? i : i % returnFlights.length;

                pairs.push({
                  departure: onwardFlights[onwardIndex],
                  return: returnFlights[returnIndex]
                });
              }

              setFlightPairs(pairs);
            }
          }
        }

        const searchParams = sessionStorage.getItem('flightSearchParams');
        if (searchParams) {
          const params = JSON.parse(searchParams);
          setTripDetails(prev => ({
            ...prev,
            date: params.departureDate || '',
            returnDate: params.returnDate || '',
            travellers: params.travelerDetails ? [
              { type: 'adult' as const, count: params.travelerDetails.adults || 2 },
              { type: 'child' as const, count: params.travelerDetails.children || 0 },
              { type: 'infant' as const, count: params.travelerDetails.infants || 0 }
            ] : prev.travellers,
            class: params.class || 'Economy'
          }));
          setTempDetails(prev => ({
            ...prev,
            date: params.departureDate || '',
            returnDate: params.returnDate || '',
            travellers: params.travelerDetails ? [
              { type: 'adult' as const, count: params.travelerDetails.adults || 2 },
              { type: 'child' as const, count: params.travelerDetails.children || 0 },
              { type: 'infant' as const, count: params.travelerDetails.infants || 0 }
            ] : prev.travellers,
            class: params.class || 'Economy'
          }));
        }
      } catch (error) {
        console.error('Error loading flight data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadFlightData();
  }, []);

  const handleEditToggle = () => {
    if (!isEditing) {
      setTempDetails({ ...tripDetails });
    }
    setIsEditing(!isEditing);
  };

  const handleCancel = () => {
    setTripDetails({ ...tempDetails });
    setIsEditing(false);
  };

  const handleSave = () => {
    setIsEditing(false);
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTripDetails(prev => ({
      ...prev,
      date: e.target.value
    }));
  };

  const handleReturnDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTripDetails(prev => ({
      ...prev,
      returnDate: e.target.value
    }));
  };

  const handleTravellerChange = (type: 'adult' | 'child' | 'infant', value: number) => {
    setTripDetails(prev => ({
      ...prev,
      travellers: prev.travellers.map(t =>
        t.type === type ? { ...t, count: value } : t
      )
    }));
  };

  const handleClassChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setTripDetails(prev => ({
      ...prev,
      class: e.target.value
    }));
  };

  if (isLoading) {
    return (
      <div className="block md:hidden lg:hidden min-h-screen bg-gray-100 p-3 sm:p-4 pb-24 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#7F0909]"></div>
          <p className="mt-2 text-gray-600">Loading flights...</p>
        </div>
      </div>
    );
  }

  // Check if there are no flights
  if (flightType === 'domestic' && flightPairs.length === 0) {
    return (
      <div className="block md:hidden lg:hidden min-h-screen bg-gray-100 p-3 sm:p-4 pb-24">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-xl p-8 text-center">
            <p className="text-gray-600">No domestic flights found. Please try searching again.</p>
            <button
              onClick={() => navigate(-1)}
              className="mt-4 bg-[#7F0909] text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Go Back
            </button>
          </div>
        </div>
        <BottomNav />
      </div>
    );
  }

  if (flightType === 'international' && internationalPairs.length === 0) {
    return (
      <div className="block md:hidden lg:hidden min-h-screen bg-gray-100 p-3 sm:p-4 pb-24">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-xl p-8 text-center">
            <p className="text-gray-600">No international flights found. Please try searching again.</p>
            <button
              onClick={() => navigate(-1)}
              className="mt-4 bg-[#7F0909] text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Go Back
            </button>
          </div>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="block md:hidden lg:hidden min-h-screen bg-gray-100 pb-24">
      <div className="max-w-6xl mx-auto">
        {/* Sticky Header */}
        <div
          ref={headerRef}
          className="sticky top-0 z-50 bg-gray-100"
          style={{ top: 0 }}
        >
          <TripHeader
            flightPairs={flightPairs}
            internationalPairs={internationalPairs}
            flightType={flightType}
            isEditing={isEditing}
            tripDetails={tripDetails}
            onEditToggle={handleEditToggle}
            onCancel={handleCancel}
            onSave={handleSave}
            onDateChange={handleDateChange}
            onReturnDateChange={handleReturnDateChange}
            onTravellerChange={handleTravellerChange}
            onClassChange={handleClassChange}
            onBack={() => navigate(-1)}
          />
        </div>

        {/* Scrollable Cards Container */}
        <div
          className="px-3 sm:px-4 pb-4 pt-4 sm:pt-5"
          style={{ height: `calc(100vh - ${headerHeight + 60}px)` }}
        >
          {flightType === 'domestic' ? (
            // Domestic Flight Layout - Two columns
            <div className="flex gap-2 sm:gap-3 h-full">
              {/* Left Column - Departure Flights - Independent Scroll */}
              <div
                className="flex-1 overflow-y-auto scrollbar-hide"
                style={{
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none'
                }}
              >
                <div className="space-y-2 sm:space-y-3 pr-1">
                  {flightPairs.map((pair, index) => (
                    <div key={`departure-${index}`}>
                      <FlightCard flight={pair.departure} label="Departure" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column - Return Flights - Independent Scroll */}
              <div
                className="flex-1 overflow-y-auto scrollbar-hide"
                style={{
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none'
                }}
              >
                <div className="space-y-2 sm:space-y-3 pl-1">
                  {flightPairs.map((pair, index) => (
                    <div key={`return-${index}`}>
                      <FlightCard flight={pair.return} label="Return" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            // International Flight Layout - Single column with combined cards
            <div className="h-full overflow-y-auto scrollbar-hide"
              style={{
                scrollbarWidth: 'none',
                msOverflowStyle: 'none'
              }}
            >
              <div className="space-y-3 sm:space-y-4">
                {internationalPairs.map((pair, index) => (
                  <div key={`international-${index}`}>
                    <InternationalFlightCard 
                      onward={pair.onward} 
                      return={pair.return} 
                      totalPrice={pair.totalPrice}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default ReturnTripFlightcard;














// import React, { useState, useEffect, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { PlaneTakeoff, PlaneLanding } from 'lucide-react';
// import BottomNav from '../DashboardPage/BottomNav';

// interface Flight {
//   flightKey: string;
//   isReturn: boolean;
//   airline: string;
//   airlineCode: string;
//   flightNumber: string;
//   cabinClass: string;
//   from: {
//     city: string;
//     airportCode: string;
//     time: string;
//     date: string;
//     day: string;
//   };
//   to: {
//     city: string;
//     airportCode: string;
//     time: string;
//     date: string;
//     day: string;
//   };
//   duration: string;
//   stops: number;
//   stopDetails: {
//     count: number;
//     stopNames: string[];
//     stopCodes: string[];
//     stopCities: string[];
//     stopoverDurations?: string[];
//     details?: any[];
//     displayString: string;
//   };
//   price: number;
// }

// interface FlightData {
//   sessionId: string;
//   flights: {
//     onward: Flight[];
//     return: Flight[];
//   };
//   airlineStats: Array<{
//     airline: string;
//     airlineCode: string;
//     flights: number;
//   }>;
// }

// interface FlightPair {
//   departure: Flight;
//   return: Flight;
// }

// const ReturnTripFlightcard: React.FC = () => {
//   const navigate = useNavigate();
//   const [isEditing, setIsEditing] = useState(false);
//   const [flightPairs, setFlightPairs] = useState<FlightPair[]>([]);
//   const [isLoading, setIsLoading] = useState(true);

//   // Refs for scroll containers
//   const headerRef = useRef<HTMLDivElement>(null);
//   const [headerHeight, setHeaderHeight] = useState(0);

//   const [tripDetails, setTripDetails] = useState({
//     date: '',
//     returnDate: '',
//     travellers: [
//       { type: 'adult' as const, count: 2 },
//       { type: 'child' as const, count: 0 },
//       { type: 'infant' as const, count: 0 }
//     ],
//     class: 'Economy'
//   });
//   const [tempDetails, setTempDetails] = useState({
//     date: '',
//     returnDate: '',
//     travellers: [
//       { type: 'adult' as const, count: 2 },
//       { type: 'child' as const, count: 0 },
//       { type: 'infant' as const, count: 0 }
//     ],
//     class: 'Economy'
//   });

//   // Measure header height after render
//   useEffect(() => {
//     if (headerRef.current) {
//       setHeaderHeight(headerRef.current.offsetHeight);
//     }
//   }, [isEditing, flightPairs]);

//   useEffect(() => {
//     const loadFlightData = () => {
//       try {
//         const storedData = sessionStorage.getItem('roundFlightResults');

//         if (storedData) {
//           const parsedData = JSON.parse(storedData);

//           let flightsData = null;

//           if (parsedData.onward && parsedData.return) {
//             flightsData = parsedData;
//           }
//           else if (parsedData.flights && parsedData.flights.onward && parsedData.flights.return) {
//             flightsData = parsedData.flights;
//           }
//           else if (parsedData.data && parsedData.data.flights &&
//             parsedData.data.flights.onward && parsedData.data.flights.return) {
//             flightsData = parsedData.data.flights;
//           }
//           else if (parsedData.success && parsedData.data &&
//             parsedData.data.flights && parsedData.data.flights.onward && parsedData.data.flights.return) {
//             flightsData = parsedData.data.flights;
//           }

//           if (flightsData) {
//             const onwardFlights = flightsData.onward;
//             const returnFlights = flightsData.return;
//             const pairs: FlightPair[] = [];

//             const maxLength = Math.max(onwardFlights.length, returnFlights.length);

//             for (let i = 0; i < maxLength; i++) {
//               const onwardIndex = i < onwardFlights.length ? i : i % onwardFlights.length;
//               const returnIndex = i < returnFlights.length ? i : i % returnFlights.length;

//               pairs.push({
//                 departure: onwardFlights[onwardIndex],
//                 return: returnFlights[returnIndex]
//               });
//             }

//             setFlightPairs(pairs);
//           }
//         }

//         const searchParams = sessionStorage.getItem('flightSearchParams');
//         if (searchParams) {
//           const params = JSON.parse(searchParams);
//           setTripDetails(prev => ({
//             ...prev,
//             date: params.departureDate || '',
//             returnDate: params.returnDate || '',
//             travellers: params.travelerDetails ? [
//               { type: 'adult' as const, count: params.travelerDetails.adults || 2 },
//               { type: 'child' as const, count: params.travelerDetails.children || 0 },
//               { type: 'infant' as const, count: params.travelerDetails.infants || 0 }
//             ] : prev.travellers,
//             class: params.class || 'Economy'
//           }));
//           setTempDetails(prev => ({
//             ...prev,
//             date: params.departureDate || '',
//             returnDate: params.returnDate || '',
//             travellers: params.travelerDetails ? [
//               { type: 'adult' as const, count: params.travelerDetails.adults || 2 },
//               { type: 'child' as const, count: params.travelerDetails.children || 0 },
//               { type: 'infant' as const, count: params.travelerDetails.infants || 0 }
//             ] : prev.travellers,
//             class: params.class || 'Economy'
//           }));
//         }
//       } catch (error) {
//         console.error('Error loading flight data:', error);
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     loadFlightData();
//   }, []);

//   const handleEditToggle = () => {
//     if (!isEditing) {
//       setTempDetails({ ...tripDetails });
//     }
//     setIsEditing(!isEditing);
//   };

//   const handleCancel = () => {
//     setTripDetails({ ...tempDetails });
//     setIsEditing(false);
//   };

//   const handleSave = () => {
//     setIsEditing(false);
//   };

//   const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setTripDetails(prev => ({
//       ...prev,
//       date: e.target.value
//     }));
//   };

//   const handleReturnDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setTripDetails(prev => ({
//       ...prev,
//       returnDate: e.target.value
//     }));
//   };

//   const handleTravellerChange = (type: 'adult' | 'child' | 'infant', value: number) => {
//     setTripDetails(prev => ({
//       ...prev,
//       travellers: prev.travellers.map(t =>
//         t.type === type ? { ...t, count: value } : t
//       )
//     }));
//   };

//   const handleClassChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//     setTripDetails(prev => ({
//       ...prev,
//       class: e.target.value
//     }));
//   };

//   const getTravellerDisplay = () => {
//     const parts: string[] = [];
//     tripDetails.travellers.forEach(t => {
//       if (t.count > 0) {
//         parts.push(`${t.count} ${t.type}${t.count > 1 ? 's' : ''}`);
//       }
//     });
//     return parts.join(' • ') || 'No travellers';
//   };

//   const formatDate = (dateStr: string) => {
//     if (!dateStr) return 'N/A';
//     try {
//       const date = new Date(dateStr);
//       return date.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });
//     } catch {
//       return dateStr;
//     }
//   };

//   const getStopDisplay = (flight: Flight) => {
//     if (flight.stops === 0) return 'Non-stop';
//     if (flight.stopDetails?.displayString) return flight.stopDetails.displayString;
//     return `${flight.stops} Stop${flight.stops > 1 ? 's' : ''}`;
//   };

//   const formatPrice = (price: number) => {
//     return `₹ ${price.toLocaleString('en-IN')}`;
//   };

//   const getCabinDisplay = (cabinClass: string) => {
//     const cabinMap: Record<string, string> = {
//       'ECONOMY': 'Economy',
//       'PREMIUM_ECONOMY': 'Premium Economy',
//       'BUSINESS': 'Business',
//       'FIRST': 'First Class'
//     };
//     return cabinMap[cabinClass] || cabinClass;
//   };

//   const FlightCard = ({ flight, label }: { flight: Flight; label: string }) => (
//     <div className="bg-white rounded-xl border border-[#0A2662] shadow-lg overflow-hidden hover:shadow-xl transition-shadow flex-1">
//       <div className="p-2 sm:p-2.5">
//         <div className="text-[8px] sm:text-[10px] font-bold text-[#060E49] mb-0.5 uppercase">{label}</div>

//         <div className="flex items-center justify-between mb-0.5">
//           <div>
//             <span className="font-semibold text-gray-800 text-[10px] sm:text-xs">{flight.airline}</span>
//             <span className="text-[8px] sm:text-[9px] text-gray-500 ml-1">({flight.airlineCode})</span>
//           </div>
//           <span className="text-[6px] sm:text-[7px] bg-blue-100 text-blue-700 px-1 sm:px-1.5 py-0.5 rounded-full font-medium">
//             {getCabinDisplay(flight.cabinClass)}
//           </span>
//         </div>

//         <div className="flex items-center space-x-1 mb-1 sm:mb-1.5">
//           <span className="text-[8px] sm:text-[9px] text-gray-600">{flight.flightNumber}</span>
//           <span className="text-gray-400 text-[8px] sm:text-[9px]">•</span>
//           <span className="text-[8px] sm:text-[9px] text-gray-600">{flight.flightKey}</span>
//         </div>

//         {/* Departure with Takeoff Icon */}
//         <div className="mb-0.5">
//           <div className="flex items-center gap-1">
//             <PlaneTakeoff size={12} className="text-[#060E49]" />
//             <div className="font-bold text-gray-800 text-xs sm:text-sm">{flight.from.time}</div>
//           </div>
//           <div className="text-[8px] sm:text-[9px] text-gray-500 font-medium pl-5">
//             {flight.from.airportCode} • {flight.from.city}
//           </div>
//           <div className="text-[6px] sm:text-[7px] text-gray-400 pl-5">{flight.from.day}, {flight.from.date}</div>
//         </div>

//         {/* Duration & Stops - with line */}
//         <div className="relative my-0.5 sm:my-1">
//           <div className="border-t border-gray-300"></div>
//           <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-0.5 sm:px-1">
//             <div className="text-center">
//               <div className="text-[8px] sm:text-[9px] text-gray-400">{flight.duration}</div>
//               <div className="text-[6px] sm:text-[7px] text-[#EF4444]">{getStopDisplay(flight)}</div>
//             </div>
//           </div>
//         </div>

//         {/* Arrival with Landing Icon */}
//         <div className="text-right mb-0.5 sm:mb-1">
//           <div className="flex items-center justify-end gap-1">
//             <div className="font-bold text-gray-800 text-xs sm:text-sm">{flight.to.time}</div>
//             <PlaneLanding size={12} className="text-[#060E49]" />
//           </div>
//           <div className="text-[8px] sm:text-[9px] text-gray-500 font-medium pr-5">
//             {flight.to.airportCode} • {flight.to.city}
//           </div>
//           <div className="text-[6px] sm:text-[7px] text-gray-400 pr-5">{flight.to.day}, {flight.to.date}</div>
//         </div>

//         <div className="border-t border-gray-200 my-0.5 sm:my-1"></div>

//         {/* Bottom Row - Removed Flight Details button */}
//         <div className="flex items-center justify-end">
//           <div className="text-right">
//             <div className="font-bold text-[#EF4444] text-xs sm:text-sm">{formatPrice(flight.price)}</div>
//             <div className="text-[6px] sm:text-[7px] text-gray-400">PER ADULT</div>
//           </div>
//         </div>

//         {/* Select Button */}
//         <button className="w-full mt-0.5 sm:mt-1 bg-[#060E49] hover:bg-blue-700 text-white py-0.5 rounded-md text-[8px] sm:text-[9px] font-medium transition-colors">
//           Select
//         </button>
//       </div>
//     </div>
//   );

//   if (isLoading) {
//     return (
//       <div className="block md:hidden lg:hidden min-h-screen bg-gray-100 p-3 sm:p-4 pb-24 flex items-center justify-center">
//         <div className="text-center">
//           <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#7F0909]"></div>
//           <p className="mt-2 text-gray-600">Loading flights...</p>
//         </div>
//       </div>
//     );
//   }

//   if (flightPairs.length === 0) {
//     return (
//       <div className="block md:hidden lg:hidden min-h-screen bg-gray-100 p-3 sm:p-4 pb-24">
//         <div className="max-w-6xl mx-auto">
//           <div className="bg-white rounded-xl p-8 text-center">
//             <p className="text-gray-600">No flights found. Please try searching again.</p>
//             <button
//               onClick={() => navigate(-1)}
//               className="mt-4 bg-[#7F0909] text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
//             >
//               Go Back
//             </button>
//           </div>
//         </div>
//         <BottomNav />
//       </div>
//     );
//   }

//   return (
//     <div className="block md:hidden lg:hidden min-h-screen bg-gray-100 pb-24">
//       <div className="max-w-6xl mx-auto">
//         {/* Sticky Header */}
//         <div
//           ref={headerRef}
//           className="sticky top-0 z-50 bg-gray-100"
//           style={{ top: 0 }}
//         >
//           <div className="p-4 sm:p-6 pb-2">
//             <div className="flex items-center justify-between">
//               <div className="flex items-center space-x-2 sm:space-x-3">
//                 <button
//                   className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition-colors shadow-md"
//                   onClick={() => navigate(-1)}
//                 >
//                   <svg
//                     xmlns="http://www.w3.org/2000/svg"
//                     className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600"
//                     fill="none"
//                     viewBox="0 0 24 24"
//                     stroke="currentColor"
//                     strokeWidth={2.5}
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       d="M10 19l-7-7m0 0l7-7m-7 7h18"
//                     />
//                   </svg>
//                 </button>

//                 {flightPairs.length > 0 && (
//                   <>
//                     <span
//                       className="font-bold tracking-normal text-xl sm:text-3xl"
//                       style={{
//                         fontFamily: 'Playfair Display, serif',
//                         fontWeight: 700,
//                         color: '#060E49',
//                         verticalAlign: 'middle'
//                       }}
//                     >
//                       {flightPairs[0]?.departure.from.airportCode}
//                     </span>
//                     <span
//                       className="font-bold text-xl sm:text-3xl"
//                       style={{
//                         fontFamily: 'Playfair Display, serif',
//                         fontWeight: 700,
//                         color: '#060E49',
//                         verticalAlign: 'middle'
//                       }}
//                     >
//                       ←
//                     </span>
//                     <span
//                       className="font-bold tracking-normal text-xl sm:text-3xl"
//                       style={{
//                         fontFamily: 'Playfair Display, serif',
//                         fontWeight: 700,
//                         color: '#060E49',
//                         verticalAlign: 'middle'
//                       }}
//                     >
//                       {flightPairs[0]?.departure.to.airportCode}
//                     </span>
//                   </>
//                 )}
//               </div>

//               {isEditing ? (
//                 <div className="flex items-center space-x-2 sm:space-x-3">
//                   <button
//                     onClick={handleCancel}
//                     className="text-gray-500 hover:text-gray-700 font-medium text-xs sm:text-sm transition-colors"
//                   >
//                     Cancel
//                   </button>
//                   <button
//                     onClick={handleSave}
//                     className="text-blue-600 hover:text-blue-800 font-medium text-xs sm:text-sm transition-colors"
//                   >
//                     Save
//                   </button>
//                 </div>
//               ) : (
//                 <button
//                   onClick={handleEditToggle}
//                   className="text-gray-700 hover:text-gray-900 transition-colors"
//                   title="Edit trip details"
//                 >
//                   <svg
//                     xmlns="http://www.w3.org/2000/svg"
//                     className="h-5 w-5 sm:h-6 sm:w-6"
//                     fill="none"
//                     viewBox="0 0 24 24"
//                     stroke="currentColor"
//                     strokeWidth={2}
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
//                     />
//                   </svg>
//                 </button>
//               )}
//             </div>

//             <div className="text-xs sm:text-sm text-gray-500 mt-2">
//               {isEditing ? (
//                 <div className="flex flex-col space-y-2">
//                   <div className="flex items-center space-x-2 flex-wrap">
//                     <label className="text-[10px] sm:text-xs text-gray-600">Depart:</label>
//                     <input
//                       type="date"
//                       value={tripDetails.date}
//                       onChange={handleDateChange}
//                       className="text-xs sm:text-sm text-gray-500 border border-gray-300 rounded px-1.5 sm:px-2 py-0.5 sm:py-1 w-28 sm:w-40 focus:outline-none focus:border-blue-500"
//                     />
//                     <label className="text-[10px] sm:text-xs text-gray-600 ml-1 sm:ml-2">Return:</label>
//                     <input
//                       type="date"
//                       value={tripDetails.returnDate}
//                       onChange={handleReturnDateChange}
//                       className="text-xs sm:text-sm text-gray-500 border border-gray-300 rounded px-1.5 sm:px-2 py-0.5 sm:py-1 w-28 sm:w-40 focus:outline-none focus:border-blue-500"
//                     />
//                   </div>
//                   <div className="flex items-center space-x-2 sm:space-x-3 flex-wrap">
//                     {tripDetails.travellers.map((traveller) => (
//                       <div key={traveller.type} className="flex items-center space-x-1">
//                         <label className="text-[10px] sm:text-xs text-gray-600 capitalize">{traveller.type}s:</label>
//                         <select
//                           value={traveller.count}
//                           onChange={(e) => handleTravellerChange(traveller.type, Number(e.target.value))}
//                           className="text-xs sm:text-sm text-gray-500 border border-gray-300 rounded px-1 sm:px-2 py-0.5 sm:py-1 w-12 sm:w-16 focus:outline-none focus:border-blue-500"
//                         >
//                           {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
//                             <option key={num} value={num}>{num}</option>
//                           ))}
//                         </select>
//                       </div>
//                     ))}
//                     <span className="text-gray-400">•</span>
//                     <select
//                       value={tripDetails.class}
//                       onChange={handleClassChange}
//                       className="text-xs sm:text-sm text-gray-500 border border-gray-300 rounded px-1 sm:px-2 py-0.5 sm:py-1 w-24 sm:w-32 focus:outline-none focus:border-blue-500"
//                     >
//                       <option value="Economy">Economy</option>
//                       <option value="Premium Economy">Premium Economy</option>
//                       <option value="Business">Business</option>
//                       <option value="First Class">First Class</option>
//                     </select>
//                   </div>
//                 </div>
//               ) : (
//                 <span className="text-xs sm:text-sm">
//                   {formatDate(tripDetails.date)} → {formatDate(tripDetails.returnDate)} • {getTravellerDisplay()} • {tripDetails.class}
//                 </span>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* Scrollable Cards Container */}
//         <div
//           className="px-3 sm:px-4 pb-4 pt-4 sm:pt-5"
//           style={{ height: `calc(100vh - ${headerHeight + 60}px)` }}
//         >
//           <div className="flex gap-2 sm:gap-3 h-full">
//             {/* Left Column - Departure Flights - Independent Scroll */}
//             <div
//               className="flex-1 overflow-y-auto scrollbar-hide"
//               style={{
//                 scrollbarWidth: 'none',
//                 msOverflowStyle: 'none'
//               }}
//             >
//               <div className="space-y-2 sm:space-y-3 pr-1">
//                 {flightPairs.map((pair, index) => (
//                   <div key={`departure-${index}`}>
//                     <FlightCard flight={pair.departure} label="Departure" />
//                   </div>
//                 ))}
//               </div>
//             </div>

//             {/* Right Column - Return Flights - Independent Scroll */}
//             <div
//               className="flex-1 overflow-y-auto scrollbar-hide"
//               style={{
//                 scrollbarWidth: 'none',
//                 msOverflowStyle: 'none'
//               }}
//             >
//               <div className="space-y-2 sm:space-y-3 pl-1">
//                 {flightPairs.map((pair, index) => (
//                   <div key={`return-${index}`}>
//                     <FlightCard flight={pair.return} label="Return" />
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//       <BottomNav />
//     </div>
//   );
// };

// export default ReturnTripFlightcard;