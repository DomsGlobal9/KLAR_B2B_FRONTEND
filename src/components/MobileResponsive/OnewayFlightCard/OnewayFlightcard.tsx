import BottomNav from '../DashboardPage/BottomNav';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface Flight {
  airline: string;
  flightNumber: string;
  cabin: string;
  departure: string;
  origin: string;
  duration: string;
  stops: string;
  arrival: string;
  destination: string;
  baggage: string;
  price: string;
  perAdult: string;
  refundable: boolean;
}

interface Traveller {
  type: 'adult' | 'child' | 'infant';
  count: number;
}

const OnewayFlightcard: React.FC = () => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useState<any>(null);
  
  const [tripDetails, setTripDetails] = useState({
    date: '',
    travellers: [
      { type: 'adult' as const, count: 1 },
      { type: 'child' as const, count: 0 },
      { type: 'infant' as const, count: 0 }
    ],
    class: 'Economy'
  });
  const [tempDetails, setTempDetails] = useState({
    date: '',
    travellers: [
      { type: 'adult' as const, count: 1 },
      { type: 'child' as const, count: 0 },
      { type: 'infant' as const, count: 0 }
    ],
    class: 'Economy'
  });

  // Load flight data from sessionStorage on mount
  useEffect(() => {
    const loadFlights = () => {
      try {
        // Get search params
        const paramsString = sessionStorage.getItem('flightSearchParams');
        if (paramsString) {
          const params = JSON.parse(paramsString);
          setSearchParams(params);
          
          // Update trip details from search params
          if (params.travelerDetails) {
            setTripDetails({
              date: params.departureDate || new Date().toISOString().split('T')[0],
              travellers: [
                { type: 'adult', count: params.travelerDetails.adults || 1 },
                { type: 'child', count: params.travelerDetails.children || 0 },
                { type: 'infant', count: params.travelerDetails.infants || 0 }
              ],
              class: params.class || 'Economy'
            });
          }
        }

        // Get flight results
        const resultsString = sessionStorage.getItem('onewayFlightResults');
        if (resultsString) {
          const flightData = JSON.parse(resultsString);
          console.log('Loaded flights:', flightData);
          
          // Transform API data to match Flight interface
          const transformedFlights = flightData.map((flight: any) => ({
            airline: flight.airline || flight.carrier || flight.airlineName || 'Unknown',
            flightNumber: flight.flightNumber || flight.flightNo || flight.number || 'N/A',
            cabin: flight.cabinClass || flight.cabin || flight.classType || 'Economy',
            departure: flight.departureTime || flight.departure?.time || flight.departureTimeFormatted || 'N/A',
            origin: flight.origin || flight.from?.code || flight.originCode || 'N/A',
            duration: flight.duration || flight.flightDuration || flight.totalDuration || 'N/A',
            stops: flight.stops !== undefined ? `${flight.stops} Stop${flight.stops > 1 ? 's' : ''}` : '0 Stops',
            arrival: flight.arrivalTime || flight.arrival?.time || flight.arrivalTimeFormatted || 'N/A',
            destination: flight.destination || flight.to?.code || flight.destinationCode || 'N/A',
            baggage: flight.baggage || flight.baggageInfo || flight.baggageAllowance || 'N/A',
            price: flight.price ? `₹ ${flight.price.toLocaleString()}` : '₹ N/A',
            perAdult: 'PER ADULT',
            refundable: flight.refundable !== undefined ? flight.refundable : true
          }));
          
          setFlights(transformedFlights);
        }
      } catch (error) {
        console.error('Error loading flight data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadFlights();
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
    // Update sessionStorage with new details
    const paramsString = sessionStorage.getItem('flightSearchParams');
    if (paramsString) {
      const params = JSON.parse(paramsString);
      params.travelerDetails = {
        adults: tripDetails.travellers.find(t => t.type === 'adult')?.count || 0,
        children: tripDetails.travellers.find(t => t.type === 'child')?.count || 0,
        infants: tripDetails.travellers.find(t => t.type === 'infant')?.count || 0
      };
      params.class = tripDetails.class;
      params.departureDate = tripDetails.date;
      sessionStorage.setItem('flightSearchParams', JSON.stringify(params));
    }
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTripDetails(prev => ({
      ...prev,
      date: e.target.value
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

  const getTravellerDisplay = () => {
    const parts: string[] = [];
    tripDetails.travellers.forEach(t => {
      if (t.count > 0) {
        parts.push(`${t.count} ${t.type}${t.count > 1 ? 's' : ''}`);
      }
    });
    return parts.join(' • ');
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleSelectFlight = (flight: Flight) => {
    // Store selected flight
    sessionStorage.setItem('selectedFlight', JSON.stringify(flight));
    // Navigate to flight details or booking
    navigate('/flight-details');
  };

  if (loading) {
    return (
      <div className="block md:hidden min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading flights...</p>
        </div>
      </div>
    );
  }

  if (flights.length === 0) {
    return (
      <div className="block md:hidden min-h-screen bg-gray-100 p-4 pb-24">
        <div className="max-w-3xl mx-auto text-center pt-10">
          <div className="bg-white rounded-xl p-8 shadow-lg">
            <h2 className="text-xl font-bold text-gray-800 mb-2">No Flights Found</h2>
            <p className="text-gray-600 mb-4">Try changing your search criteria</p>
            <button 
              onClick={() => navigate('/')}
              className="bg-[#060E49] text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Go Back to Search
            </button>
          </div>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="block md:hidden lg:hidden min-h-screen bg-gray-100 p-3 sm:p-4 pb-24">
      <div className="max-w-3xl mx-auto">
        {/* Header - Route & Trip Details with Edit Button */}
        <div className="p-4 sm:p-6 mb-3 sm:mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 sm:space-x-3">
              {/* Back Arrow Button */}
              <button
                className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition-colors shadow-md"
                onClick={handleBack}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
              </button>

              <span
                className="font-bold tracking-normal text-xl sm:text-3xl"
                style={{
                  fontFamily: 'Playfair Display, serif',
                  fontWeight: 700,
                  color: '#060E49',
                  verticalAlign: 'middle'
                }}
              >
                {searchParams?.from || 'DEL'}
              </span>
              <span
                className="font-bold text-xl sm:text-3xl"
                style={{
                  fontFamily: 'Playfair Display, serif',
                  fontWeight: 700,
                  color: '#060E49',
                  verticalAlign: 'middle'
                }}
              >
                →
              </span>
              <span
                className="font-bold tracking-normal text-xl sm:text-3xl"
                style={{
                  fontFamily: 'Playfair Display, serif',
                  fontWeight: 700,
                  color: '#060E49',
                  verticalAlign: 'middle'
                }}
              >
                {searchParams?.to || 'DXB'}
              </span>
            </div>

            {/* Edit/Save/Cancel Buttons */}
            {isEditing ? (
              <div className="flex items-center space-x-2 sm:space-x-3">
                <button
                  onClick={handleCancel}
                  className="text-gray-500 hover:text-gray-700 font-medium text-xs sm:text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="text-blue-600 hover:text-blue-800 font-medium text-xs sm:text-sm transition-colors"
                >
                  Save
                </button>
              </div>
            ) : (
              <button
                onClick={handleEditToggle}
                className="text-gray-700 hover:text-gray-900 transition-colors"
                title="Edit trip details"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 sm:h-6 sm:w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                  />
                </svg>
              </button>
            )}
          </div>

          {/* Trip Details Display */}
          <div className="text-xs sm:text-sm text-gray-500 mt-2">
            {isEditing ? (
              <div className="flex flex-col space-y-2">
                <div className="flex items-center space-x-2 flex-wrap">
                  <input
                    type="date"
                    value={tripDetails.date}
                    onChange={handleDateChange}
                    className="text-xs sm:text-sm text-gray-500 border border-gray-300 rounded px-1.5 sm:px-2 py-0.5 sm:py-1 w-32 sm:w-40 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="flex items-center space-x-2 sm:space-x-3 flex-wrap">
                  {tripDetails.travellers.map((traveller) => (
                    <div key={traveller.type} className="flex items-center space-x-1">
                      <label className="text-[10px] sm:text-xs text-gray-600 capitalize">{traveller.type}s:</label>
                      <select
                        value={traveller.count}
                        onChange={(e) => handleTravellerChange(traveller.type, Number(e.target.value))}
                        className="text-xs sm:text-sm text-gray-500 border border-gray-300 rounded px-1 sm:px-2 py-0.5 sm:py-1 w-12 sm:w-16 focus:outline-none focus:border-blue-500"
                      >
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                          <option key={num} value={num}>{num}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                  <span className="text-gray-400">•</span>
                  <select
                    value={tripDetails.class}
                    onChange={handleClassChange}
                    className="text-xs sm:text-sm text-gray-500 border border-gray-300 rounded px-1 sm:px-2 py-0.5 sm:py-1 w-24 sm:w-32 focus:outline-none focus:border-blue-500"
                  >
                    <option value="Economy">Economy</option>
                    <option value="Premium Economy">Premium Economy</option>
                    <option value="Business">Business</option>
                    <option value="First Class">First Class</option>
                  </select>
                </div>
              </div>
            ) : (
              <span className="text-xs sm:text-sm">
                {formatDate(tripDetails.date)} • {getTravellerDisplay()} • {tripDetails.class}
              </span>
            )}
          </div>
        </div>

        {/* Flight Cards */}
        <div className="space-y-3 sm:space-y-4">
          {flights.map((flight, index) => (
            <div key={index} className="bg-white rounded-xl border border-[#0A2662] shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
              <div className="p-3 sm:p-5">
                {/* Top Row: Airline Name & Refundable Badge */}
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <span className="font-semibold text-gray-800 text-lg sm:text-xl">{flight.airline}</span>
                  {flight.refundable ? (
                    <span className="text-[10px] sm:text-xs bg-green-100 text-green-700 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full font-medium">
                      Refundable
                    </span>
                  ) : (
                    <span className="text-[10px] sm:text-xs bg-red-100 text-red-700 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full font-medium">
                      Non-Refundable
                    </span>
                  )}
                </div>

                {/* Flight Number & Cabin */}
                <div className="flex items-center space-x-1 sm:space-x-2 mb-2 sm:mb-4">
                  <span className="text-xs sm:text-sm text-gray-600">{flight.flightNumber}</span>
                  <span className="text-gray-400 text-xs sm:text-sm">•</span>
                  <span className="text-xs sm:text-sm text-gray-600">{flight.cabin}</span>
                </div>

                {/* Route Info - 3 columns */}
                <div className="flex items-start justify-between mb-3 sm:mb-4">
                  {/* Departure */}
                  <div>
                    <div className="font-bold text-gray-800 text-lg sm:text-xl">{flight.departure}</div>
                    <div className="text-[10px] sm:text-xs text-gray-500 font-medium">{flight.origin}</div>
                  </div>

                  {/* Duration & Stops */}
                  <div className="text-center flex-1 px-2 sm:px-4">
                    <div className="text-[10px] sm:text-xs text-gray-400">{flight.duration}</div>
                    <div className="relative my-1 sm:my-1.5">
                      <div className="border-t border-gray-300"></div>
                      <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
                        <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-red-500 rounded-full"></div>
                      </div>
                    </div>
                    <div className="text-[10px] sm:text-xs text-[#EF4444]">{flight.stops}</div>
                  </div>

                  {/* Arrival */}
                  <div className="text-right">
                    <div className="font-bold text-gray-800 text-lg sm:text-xl">{flight.arrival}</div>
                    <div className="text-[10px] sm:text-xs text-gray-500 font-medium">{flight.destination}</div>
                  </div>
                </div>

                {/* Divider */}
                <div className="border-t border-gray-200 my-2 sm:my-3"></div>

                {/* Bottom Row: Baggage, Price & Action */}
                <div className="flex items-center justify-between">
                  {/* Baggage & Flight Details */}
                  <div>
                    <div className="text-xs sm:text-sm text-gray-600">{flight.baggage}</div>
                    <button className="text-[10px] sm:text-xs text-[#B01616] hover:underline mt-0.5 sm:mt-1">
                      Flight Details →
                    </button>
                  </div>

                  {/* Price & Select */}
                  <div className="flex items-center space-x-2 sm:space-x-4">
                    <div className="text-right">
                      <div className="font-bold text-[#EF4444] text-lg sm:text-xl">{flight.price}</div>
                      <div className="text-[10px] sm:text-xs text-gray-400">{flight.perAdult}</div>
                    </div>
                    <button 
                      onClick={() => handleSelectFlight(flight)}
                      className="bg-[#060E49] hover:bg-blue-700 text-white px-4 sm:px-6 py-1.5 sm:py-2 rounded-md text-xs sm:text-sm font-medium transition-colors"
                    >
                      Select
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default OnewayFlightcard;