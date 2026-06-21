// MultiCityFlightcard.tsx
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
  routeIndex: number;
}

interface Traveller {
  type: 'adult' | 'child' | 'infant';
  count: number;
}

interface CityPair {
  from: string;
  to: string;
  date: string;
}

const MultiCityFlightcard: React.FC = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<number>(0);
  const [tripDetails, setTripDetails] = useState({
    cities: [
      { from: 'DEL', to: 'DXB', date: '2026-06-08' },
      { from: 'DXB', to: 'LHR', date: '2026-06-12' },
      { from: 'LHR', to: 'JFK', date: '2026-06-18' }
    ],
    travellers: [
      { type: 'adult' as const, count: 2 },
      { type: 'child' as const, count: 0 },
      { type: 'infant' as const, count: 0 }
    ],
    class: 'Economy'
  });
  const [tempDetails, setTempDetails] = useState({
    cities: [
      { from: 'DEL', to: 'DXB', date: '2026-06-08' },
      { from: 'DXB', to: 'LHR', date: '2026-06-12' },
      { from: 'LHR', to: 'JFK', date: '2026-06-18' }
    ],
    travellers: [
      { type: 'adult' as const, count: 2 },
      { type: 'child' as const, count: 0 },
      { type: 'infant' as const, count: 0 }
    ],
    class: 'Economy'
  });

  // Sample flight data for multi-city with routeIndex
  const flights: Flight[] = [
    // Route 1: DEL → DXB
    {
      airline: 'Emirates',
      flightNumber: 'EK-515',
      cabin: 'Economy',
      departure: '14:45',
      origin: 'DEL',
      duration: '25h 20m',
      stops: '1 Stop',
      arrival: '08:45',
      destination: 'DXB',
      baggage: '15 KG / 7 KG',
      price: '₹ 6,299',
      perAdult: 'PER ADULT',
      refundable: true,
      routeIndex: 0,
    },
    {
      airline: 'Emirates',
      flightNumber: 'EK-518',
      cabin: 'Economy',
      departure: '16:30',
      origin: 'DEL',
      duration: '30h 10m',
      stops: '2 Stops',
      arrival: '22:40',
      destination: 'DXB',
      baggage: '20 KG / 10 KG',
      price: '₹ 8,499',
      perAdult: 'PER ADULT',
      refundable: true,
      routeIndex: 0,
    },
    // Route 2: DXB → LHR
    {
      airline: 'Emirates',
      flightNumber: 'EK-516',
      cabin: 'Economy',
      departure: '14:45',
      origin: 'DXB',
      duration: '25h 20m',
      stops: '1 Stop',
      arrival: '08:45',
      destination: 'LHR',
      baggage: '15 KG / 7 KG',
      price: '₹ 6,299',
      perAdult: 'PER ADULT',
      refundable: true,
      routeIndex: 1,
    },
    {
      airline: 'Emirates',
      flightNumber: 'EK-519',
      cabin: 'Economy',
      departure: '18:15',
      origin: 'DXB',
      duration: '22h 50m',
      stops: '1 Stop',
      arrival: '12:00',
      destination: 'LHR',
      baggage: '15 KG / 5 KG',
      price: '₹ 7,199',
      perAdult: 'PER ADULT',
      refundable: false,
      routeIndex: 1,
    },
    // Route 3: LHR → JFK
    {
      airline: 'Emirates',
      flightNumber: 'EK-517',
      cabin: 'Economy',
      departure: '16:30',
      origin: 'LHR',
      duration: '30h 10m',
      stops: '2 Stops',
      arrival: '22:40',
      destination: 'JFK',
      baggage: '20 KG / 10 KG',
      price: '₹ 8,499',
      perAdult: 'PER ADULT',
      refundable: true,
      routeIndex: 2,
    },
    {
      airline: 'Emirates',
      flightNumber: 'EK-520',
      cabin: 'Economy',
      departure: '18:15',
      origin: 'LHR',
      duration: '22h 50m',
      stops: '1 Stop',
      arrival: '12:00',
      destination: 'JFK',
      baggage: '15 KG / 5 KG',
      price: '₹ 7,199',
      perAdult: 'PER ADULT',
      refundable: false,
      routeIndex: 2,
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

  const handleCityChange = (index: number, field: 'from' | 'to', value: string) => {
    setTripDetails(prev => {
      const newCities = [...prev.cities];
      newCities[index] = { ...newCities[index], [field]: value };
      return { ...prev, cities: newCities };
    });
  };

  const handleCityDateChange = (index: number, value: string) => {
    setTripDetails(prev => {
      const newCities = [...prev.cities];
      newCities[index] = { ...newCities[index], date: value };
      return { ...prev, cities: newCities };
    });
  };

  const handleAddCity = () => {
    setTripDetails(prev => ({
      ...prev,
      cities: [...prev.cities, { from: '', to: '', date: '' }]
    }));
  };

  const handleRemoveCity = (index: number) => {
    if (tripDetails.cities.length > 2) {
      setTripDetails(prev => ({
        ...prev,
        cities: prev.cities.filter((_, i) => i !== index)
      }));
    }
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
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  // Get flights for active tab
  const getFilteredFlights = () => {
    return flights.filter(flight => flight.routeIndex === activeTab);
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
                {tripDetails.cities[0]?.from || 'DEL'}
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
                {tripDetails.cities[tripDetails.cities.length - 1]?.to || 'DXB'}
              </span>
              {/* Removed stops display from here */}
            </div>

            {/* Edit/Save/Cancel Buttons */}
            {isEditing ? (
              <div className="flex items-center space-x-3">
                <button
                  onClick={handleCancel}
                  className="text-gray-600 hover:text-gray-800 font-medium text-sm transition-colors px-3 py-1 rounded-md border border-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="bg-[#060E49] hover:bg-blue-800 text-white font-medium text-sm transition-colors px-4 py-1 rounded-md"
                >
                  Save
                </button>
              </div>
            ) : (
              // Moved pencil button to be immediately after the route text, before the right-aligned content
              <button
                onClick={handleEditToggle}
                className="text-gray-700 hover:text-gray-900 transition-colors p-2 rounded-full hover:bg-gray-200 ml-2"
                title="Edit trip details"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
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
              <div className="flex flex-col space-y-3">
                {/* City inputs */}
                <div className="space-y-2">
                  {tripDetails.cities.map((city, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <div className="flex items-center space-x-1">
                        <input
                          type="text"
                          value={city.from}
                          onChange={(e) => handleCityChange(index, 'from', e.target.value.toUpperCase())}
                          placeholder="From"
                          className="text-sm text-gray-500 border border-gray-300 rounded px-2 py-1 w-16 focus:outline-none focus:border-blue-500"
                        />
                        <span className="text-gray-400">→</span>
                        <input
                          type="text"
                          value={city.to}
                          onChange={(e) => handleCityChange(index, 'to', e.target.value.toUpperCase())}
                          placeholder="To"
                          className="text-sm text-gray-500 border border-gray-300 rounded px-2 py-1 w-16 focus:outline-none focus:border-blue-500"
                        />
                        <input
                          type="date"
                          value={city.date}
                          onChange={(e) => handleCityDateChange(index, e.target.value)}
                          className="text-sm text-gray-500 border border-gray-300 rounded px-2 py-1 w-32 focus:outline-none focus:border-blue-500"
                        />
                      </div>
                      {tripDetails.cities.length > 2 && (
                        <button
                          onClick={() => handleRemoveCity(index)}
                          className="text-red-500 hover:text-red-700 text-sm"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button
                  onClick={handleAddCity}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium text-left"
                >
                  + Add City
                </button>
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
              <div className="flex flex-col space-y-1">
                <div className="flex items-center space-x-2 flex-wrap">
                  {tripDetails.cities.map((city, index) => (
                    <React.Fragment key={index}>
                      <span className="font-medium text-gray-700">{city.from}</span>
                      <span className="text-gray-400">→</span>
                      {index === tripDetails.cities.length - 1 && (
                        <span className="font-medium text-gray-700">{city.to}</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
                <div className="text-xs text-gray-400">
                  {tripDetails.cities.map((city, index) => (
                    <span key={index}>
                      {formatDate(city.date)}
                      {index < tripDetails.cities.length - 1 && ' • '}
                    </span>
                  ))}
                </div>
                <div className="text-sm text-gray-500">
                  {getTravellerDisplay()} • {tripDetails.class}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Route Tabs - All in one row, no dates */}
        <div className="flex flex-nowrap gap-2 mb-4 overflow-x-auto pb-1">
          {tripDetails.cities.map((city, index) => (
            <button
              key={index}
              onClick={() => setActiveTab(index)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === index
                  ? 'bg-[#060E49] text-white'
                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
              }`}
            >
              {city.from} → {city.to}
            </button>
          ))}
        </div>

        {/* Flight Cards - Filtered by active tab */}
        <div className="space-y-4">
          {getFilteredFlights().map((flight, index) => (
            <div key={index} className="bg-white rounded-xl border border-[#0A2662] shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
              <div className="p-5">
                {/* Top Row: Airline Name & Refundable Badge */}
                <div className="flex items-center justify-between mb-3">
                  <span className="font-semibold text-gray-800 text-xl">{flight.airline}</span>
                  {flight.refundable ? (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                      REFUNDABLE
                    </span>
                  ) : (
                    <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full font-medium">
                      NON-REFUNDABLE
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
                    <div className="text-xs text-gray-400 mt-1">{flight.baggage}</div>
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

                {/* Bottom Row: Flight Details & Price */}
                <div className="flex items-center justify-between">
                  {/* Flight Details Link */}
                  <button className="text-xs text-[#B01616] hover:underline flex items-center">
                    Flight Details ▼
                  </button>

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
          {getFilteredFlights().length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No flights available for this route
            </div>
          )}
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default MultiCityFlightcard;