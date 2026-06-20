// OnewayFlightcard.tsx
import BottomNav from '../DashboardPage/BottomNav';
import React, { useState } from 'react';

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
  const [isEditing, setIsEditing] = useState(false);
  const [tripDetails, setTripDetails] = useState({
    date: '2026-06-08',
    travellers: [
      { type: 'adult' as const, count: 2 },
      { type: 'child' as const, count: 0 },
      { type: 'infant' as const, count: 0 }
    ],
    class: 'Economy'
  });
  const [tempDetails, setTempDetails] = useState({
    date: '2026-06-08',
    travellers: [
      { type: 'adult' as const, count: 2 },
      { type: 'child' as const, count: 0 },
      { type: 'infant' as const, count: 0 }
    ],
    class: 'Economy'
  });

  // Sample flight data
  const flights: Flight[] = [
    {
      airline: 'IndiGo',
      flightNumber: '6E-6045',
      cabin: 'Economy',
      departure: '14:45',
      origin: 'BOM',
      duration: '25h 20m',
      stops: '1 Stop',
      arrival: '08:45',
      destination: 'IXC',
      baggage: '15 KG / 7 KG',
      price: '₹ 6,299',
      perAdult: 'PER ADULT',
      refundable: true,
    },
    {
      airline: 'IndiGo',
      flightNumber: '6E-6045',
      cabin: 'Economy',
      departure: '14:45',
      origin: 'BOM',
      duration: '25h 20m',
      stops: '1 Stop',
      arrival: '08:45',
      destination: 'IXC',
      baggage: '15 KG / 7 KG',
      price: '₹ 6,299',
      perAdult: 'PER ADULT',
      refundable: false,
    },
  ];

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

  return (
    <div className="min-h-screen bg-gray-100 p-4 pb-24">
      <div className="max-w-3xl mx-auto">
        {/* Header - Route & Trip Details with Edit Button */}
        <div className="p-6 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {/* Back Arrow Button - Left of Route */}
              <button
                className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition-colors shadow-md"
                onClick={() => console.log('Back clicked')}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-gray-600"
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
                className="font-bold tracking-normal"
                style={{
                  fontFamily: 'Playfair Display, serif',
                  fontWeight: 700,
                  fontSize: '32px',
                  lineHeight: '40px',
                  color: '#060E49',
                  verticalAlign: 'middle'
                }}
              >
                DEL
              </span>
              <span
                className="font-bold"
                style={{
                  fontFamily: 'Playfair Display, serif',
                  fontWeight: 700,
                  fontSize: '32px',
                  lineHeight: '40px',
                  color: '#060E49',
                  verticalAlign: 'middle'
                }}
              >
                →
              </span>
              <span
                className="font-bold tracking-normal"
                style={{
                  fontFamily: 'Playfair Display, serif',
                  fontWeight: 700,
                  fontSize: '32px',
                  lineHeight: '40px',
                  color: '#060E49',
                  verticalAlign: 'middle'
                }}
              >
                DXB
              </span>
            </div>

            {/* Edit/Save/Cancel Buttons */}
            {isEditing ? (
              <div className="flex items-center space-x-3">
                <button
                  onClick={handleCancel}
                  className="text-gray-500 hover:text-gray-700 font-medium text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="text-blue-600 hover:text-blue-800 font-medium text-sm transition-colors"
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
                  className="h-6 w-6"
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
          <div className="text-sm text-gray-500 mt-2">
            {isEditing ? (
              <div className="flex flex-col space-y-2">
                <div className="flex items-center space-x-2 flex-wrap">
                  <input
                    type="date"
                    value={tripDetails.date}
                    onChange={handleDateChange}
                    className="text-sm text-gray-500 border border-gray-300 rounded px-2 py-1 w-40 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="flex items-center space-x-3 flex-wrap">
                  {tripDetails.travellers.map((traveller) => (
                    <div key={traveller.type} className="flex items-center space-x-1">
                      <label className="text-xs text-gray-600 capitalize">{traveller.type}s:</label>
                      <select
                        value={traveller.count}
                        onChange={(e) => handleTravellerChange(traveller.type, Number(e.target.value))}
                        className="text-sm text-gray-500 border border-gray-300 rounded px-2 py-1 w-16 focus:outline-none focus:border-blue-500"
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
                    className="text-sm text-gray-500 border border-gray-300 rounded px-2 py-1 w-32 focus:outline-none focus:border-blue-500"
                  >
                    <option value="Economy">Economy</option>
                    <option value="Premium Economy">Premium Economy</option>
                    <option value="Business">Business</option>
                    <option value="First Class">First Class</option>
                  </select>
                </div>
              </div>
            ) : (
              `${formatDate(tripDetails.date)} • ${getTravellerDisplay()} • ${tripDetails.class}`
            )}
          </div>
        </div>

        {/* Flight Cards - Separate Cards */}
        <div className="space-y-4">
          {flights.map((flight, index) => (
            <div key={index} className="bg-white rounded-xl border border-[#0A2662] shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
              <div className="p-5">
                {/* Top Row: Airline Name & Refundable Badge */}
                <div className="flex items-center justify-between mb-3">
                  <span className="font-semibold text-gray-800 text-xl">{flight.airline}</span>
                  {flight.refundable ? (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                      Refundable
                    </span>
                  ) : (
                    <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full font-medium">
                      Non-Refundable
                    </span>
                  )}
                </div>

                {/* Flight Number & Cabin */}
                <div className="flex items-center space-x-2 mb-4">
                  <span className="text-sm text-gray-600">{flight.flightNumber}</span>
                  <span className="text-gray-400">•</span>
                  <span className="text-sm text-gray-600">{flight.cabin}</span>
                </div>

                {/* Route Info - 3 columns */}
                <div className="flex items-start justify-between mb-4">
                  {/* Departure */}
                  <div>
                    <div className="font-bold text-gray-800 text-xl">{flight.departure}</div>
                    <div className="text-xs text-gray-500 font-medium">{flight.origin}</div>
                  </div>

                  {/* Duration & Stops */}
                  <div className="text-center flex-1 px-4">
                    <div className="text-xs text-gray-400">{flight.duration}</div>
                    <div className="relative my-1.5">
                      <div className="border-t border-gray-300"></div>
                      <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      </div>
                    </div>
                    <div className="text-xs text-[#EF4444]">{flight.stops}</div>
                  </div>

                  {/* Arrival */}
                  <div className="text-right">
                    <div className="font-bold text-gray-800 text-xl">{flight.arrival}</div>
                    <div className="text-xs text-gray-500 font-medium">{flight.destination}</div>
                  </div>
                </div>

                {/* Divider */}
                <div className="border-t border-gray-200 my-3"></div>

                {/* Bottom Row: Baggage, Price & Action */}
                <div className="flex items-center justify-between">
                  {/* Baggage & Flight Details */}
                  <div>
                    <div className="text-sm text-gray-600">{flight.baggage}</div>
                    <button className="text-xs text-[#B01616] hover:underline mt-1">
                      Flight Details →
                    </button>
                  </div>

                  {/* Price & Select */}
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <div className="font-bold text-[#EF4444] text-xl">{flight.price}</div>
                      <div className="text-xs text-gray-400">{flight.perAdult}</div>
                    </div>
                    <button className="bg-[#060E49] hover:bg-blue-700 text-white px-6 py-2 rounded-md text-sm font-medium transition-colors">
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