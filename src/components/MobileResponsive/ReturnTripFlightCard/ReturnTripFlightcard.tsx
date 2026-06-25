// ReturnTripFlightcard.tsx
import React, { useState } from 'react';
import BottomNav from '../DashboardPage/BottomNav';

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

interface FlightPair {
  departure: Flight;
  return: Flight;
}

const ReturnTripFlightcard: React.FC = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [tripDetails, setTripDetails] = useState({
    date: '2026-06-08',
    returnDate: '2026-06-15',
    travellers: [
      { type: 'adult' as const, count: 2 },
      { type: 'child' as const, count: 0 },
      { type: 'infant' as const, count: 0 }
    ],
    class: 'Economy'
  });
  const [tempDetails, setTempDetails] = useState({
    date: '2026-06-08',
    returnDate: '2026-06-15',
    travellers: [
      { type: 'adult' as const, count: 2 },
      { type: 'child' as const, count: 0 },
      { type: 'infant' as const, count: 0 }
    ],
    class: 'Economy'
  });

  // Sample flight data - Departure flights
  const departureFlights: Flight[] = [
    {
      airline: 'IndiGo',
      flightNumber: '6E-6045',
      cabin: 'Economy',
      departure: '14:45',
      origin: 'BOM',
      duration: '25h 20m',
      stops: '1 Stop',
      arrival: '08:45',
      destination: 'DXB',
      baggage: '15 KG / 7 KG',
      price: '₹ 6,299',
      perAdult: 'PER ADULT',
      refundable: true,
    },
    {
      airline: 'IndiGo',
      flightNumber: '6E-6045',
      cabin: 'Economy',
      departure: '16:30',
      origin: 'BOM',
      duration: '30h 10m',
      stops: '2 Stops',
      arrival: '22:40',
      destination: 'DXB',
      baggage: '20 KG / 10 KG',
      price: '₹ 8,499',
      perAdult: 'PER ADULT',
      refundable: true,
    },
    {
      airline: 'IndiGo',
      flightNumber: '6E-6045',
      cabin: 'Economy',
      departure: '18:15',
      origin: 'BOM',
      duration: '22h 50m',
      stops: '1 Stop',
      arrival: '12:00',
      destination: 'DXB',
      baggage: '15 KG / 5 KG',
      price: '₹ 7,199',
      perAdult: 'PER ADULT',
      refundable: true,
    },
  ];

  // Sample flight data - Return flights
  const returnFlights: Flight[] = [
    {
      airline: 'IndiGo',
      flightNumber: '6E-6045',
      cabin: 'Economy',
      departure: '14:45',
      origin: 'DXB',
      duration: '25h 20m',
      stops: '1 Stop',
      arrival: '08:45',
      destination: 'BOM',
      baggage: '15 KG / 7 KG',
      price: '₹ 6,299',
      perAdult: 'PER ADULT',
      refundable: true,
    },
    {
      airline: 'IndiGo',
      flightNumber: '6E-6045',
      cabin: 'Economy',
      departure: '16:30',
      origin: 'DXB',
      duration: '30h 10m',
      stops: '2 Stops',
      arrival: '22:40',
      destination: 'BOM',
      baggage: '20 KG / 10 KG',
      price: '₹ 8,499',
      perAdult: 'PER ADULT',
      refundable: true,
    },
    {
      airline: 'IndiGo',
      flightNumber: '6E-6045',
      cabin: 'Economy',
      departure: '18:15',
      origin: 'DXB',
      duration: '22h 50m',
      stops: '1 Stop',
      arrival: '12:00',
      destination: 'BOM',
      baggage: '15 KG / 5 KG',
      price: '₹ 7,199',
      perAdult: 'PER ADULT',
      refundable: true,
    },
  ];

  const flightPairs: FlightPair[] = departureFlights.map((dep, index) => ({
    departure: dep,
    return: returnFlights[index % returnFlights.length]
  }));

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
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const FlightCard = ({ flight, label }: { flight: Flight; label: string }) => (
    <div className="bg-white rounded-xl border border-[#0A2662] shadow-lg overflow-hidden hover:shadow-xl transition-shadow flex-1">
      <div className="p-2 sm:p-2.5">
        {/* Label - Departure/Return */}
        <div className="text-[8px] sm:text-[10px] font-bold text-[#060E49] mb-0.5 uppercase">{label}</div>
        
        {/* Airline Name & Refundable Badge */}
        <div className="flex items-center justify-between mb-0.5">
          <span className="font-semibold text-gray-800 text-[10px] sm:text-xs">{flight.airline}</span>
          {flight.refundable ? (
            <span className="text-[6px] sm:text-[7px] bg-green-100 text-green-700 px-1 sm:px-1.5 py-0.5 rounded-full font-medium">
              REFUNDABLE
            </span>
          ) : (
            <span className="text-[6px] sm:text-[7px] bg-red-100 text-red-700 px-1 sm:px-1.5 py-0.5 rounded-full font-medium">
              NON-REFUNDABLE
            </span>
          )}
        </div>

        {/* Flight Number & Cabin */}
        <div className="flex items-center space-x-1 mb-1 sm:mb-1.5">
          <span className="text-[8px] sm:text-[9px] text-gray-600">{flight.flightNumber}</span>
          <span className="text-gray-400 text-[8px] sm:text-[9px]">•</span>
          <span className="text-[8px] sm:text-[9px] text-gray-600">{flight.cabin}</span>
        </div>

        {/* Departure */}
        <div className="mb-0.5">
          <div className="font-bold text-gray-800 text-xs sm:text-sm">{flight.departure}</div>
          <div className="text-[8px] sm:text-[9px] text-gray-500 font-medium">{flight.origin}</div>
        </div>

        {/* Duration & Stops - with line */}
        <div className="relative my-0.5 sm:my-1">
          <div className="border-t border-gray-300"></div>
          <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-0.5 sm:px-1">
            <div className="text-center">
              <div className="text-[8px] sm:text-[9px] text-gray-400">{flight.duration}</div>
              <div className="text-[6px] sm:text-[7px] text-[#EF4444]">{flight.stops}</div>
            </div>
          </div>
        </div>

        {/* Arrival */}
        <div className="text-right mb-0.5 sm:mb-1">
          <div className="font-bold text-gray-800 text-xs sm:text-sm">{flight.arrival}</div>
          <div className="text-[8px] sm:text-[9px] text-gray-500 font-medium">{flight.destination}</div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-200 my-0.5 sm:my-1"></div>

        {/* Bottom Row */}
        <div className="flex items-center justify-between">
          <button className="text-[6px] sm:text-[7px] text-[#B01616] hover:underline">
            Flight Details ▼
          </button>
          <div className="text-right">
            <div className="font-bold text-[#EF4444] text-xs sm:text-sm">{flight.price}</div>
            <div className="text-[6px] sm:text-[7px] text-gray-400">{flight.perAdult}</div>
          </div>
        </div>

        {/* Select Button */}
        <button className="w-full mt-0.5 sm:mt-1 bg-[#060E49] hover:bg-blue-700 text-white py-0.5 rounded-md text-[8px] sm:text-[9px] font-medium transition-colors">
          Select
        </button>
      </div>
    </div>
  );

  return (
    <div className="block md:hidden lg:hidden min-h-screen bg-gray-100 p-3 sm:p-4 pb-24">
      <div className="max-w-6xl mx-auto">
        {/* Header - Route & Trip Details with Edit Button */}
        <div className="p-4 sm:p-6 mb-3 sm:mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 sm:space-x-3">
              {/* Back Arrow Button - Left of Route */}
              <button 
                className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition-colors shadow-md"
                onClick={() => console.log('Back clicked')}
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
                DEL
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
                ←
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
                DXB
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
                  <label className="text-[10px] sm:text-xs text-gray-600">Depart:</label>
                  <input
                    type="date"
                    value={tripDetails.date}
                    onChange={handleDateChange}
                    className="text-xs sm:text-sm text-gray-500 border border-gray-300 rounded px-1.5 sm:px-2 py-0.5 sm:py-1 w-28 sm:w-40 focus:outline-none focus:border-blue-500"
                  />
                  <label className="text-[10px] sm:text-xs text-gray-600 ml-1 sm:ml-2">Return:</label>
                  <input
                    type="date"
                    value={tripDetails.returnDate}
                    onChange={handleReturnDateChange}
                    className="text-xs sm:text-sm text-gray-500 border border-gray-300 rounded px-1.5 sm:px-2 py-0.5 sm:py-1 w-28 sm:w-40 focus:outline-none focus:border-blue-500"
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
                {formatDate(tripDetails.date)} → {formatDate(tripDetails.returnDate)} • {getTravellerDisplay()} • {tripDetails.class}
              </span>
            )}
          </div>
        </div>

        {/* Flight Pairs - Departure & Return side by side */}
        <div className="space-y-2 sm:space-y-3">
          {flightPairs.map((pair, index) => (
            <div key={index} className="flex gap-2 sm:gap-3">
              <FlightCard flight={pair.departure} label="Departure" />
              <FlightCard flight={pair.return} label="Return" />
            </div>
          ))}
        </div>
      </div>
      <BottomNav/>
    </div>
  );
};

export default ReturnTripFlightcard;