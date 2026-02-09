import { useState, useMemo } from 'react';
import { Plane, Hotel, FileText, Shield, ArrowRight, ArrowLeft, ChevronDown, Compass, Search } from 'lucide-react';
import LocationAutocomplete from '../../search/components/LocationAutocomplete';
import { supabase } from '../../../lib/supabase';
interface Flight {
  id: string;
  airline: string;
  flightNumber: string;
  departure: {
    airport: string;
    time: string;
    date: string;
  };
  arrival: {
    airport: string;
    time: string;
    date: string;
  };
  duration: string;
  price: number;
  class: string;
  refundable: boolean;
  baggage: string;
  stops: string;
}


interface ReturnFlightProps {
  searchParams: {
    from: string;
    to: string;
    departure: string;
    travelers: string;
  };
  onBack: () => void;
  onBookNow?: () => void;
}

interface LocationInfo {
  city: string;
  code: string;
  country: string;
}

const parseLocation = (locationString: string): LocationInfo => {
  const match = locationString.match(/^(.+?)\s*\(([A-Z]+)\),\s*(.+)$/);
  if (match) {
    return {
      city: match[1].trim(),
      code: match[2].trim(),
      country: match[3].trim(),
    };
  }
  return {
    city: locationString || 'Unknown',
    code: 'XXX',
    country: '',
  };
};

const formatDateForDisplay = (dateString: string): string => {
  if (!dateString) return 'Select Date';
  const date = new Date(dateString);
  const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' };
  return date.toLocaleDateString('en-US', options);
};

const formatDateForFlight = (dateString: string): string => {
  if (!dateString) return 'TBD';
  const date = new Date(dateString);
  const options: Intl.DateTimeFormatOptions = { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' };
  return date.toLocaleDateString('en-US', options);
};



const generateFlights = (fromCode: string, toCode: string, dateString: string, isReturn: boolean = false): Flight[] => {
  const airlines = [
    { name: 'IndiGo', prefix: '6E' },
    { name: 'Vistara', prefix: 'UK' },
    { name: 'Air India', prefix: 'AI' },
    { name: 'Akasa Air', prefix: 'QP' },
    { name: 'SpiceJet', prefix: 'SG' },
  ];

  const times = ['06:00', '07:00', '09:15', '11:30', '14:00', '16:30', '18:30', '20:15'];
  const durations = ['02h 45m', '02h 50m', '02h 55m', '03h 10m'];
  const basePrices = [4100, 4323, 5200, 6100];

  return airlines.map((airline, index) => {
    const departureTime = times[index % times.length];
    const duration = durations[index % durations.length];
    const basePrice = basePrices[index % basePrices.length];

    const [hours, minutes] = duration.match(/(\d+)h (\d+)m/)?.slice(1).map(Number) || [2, 45];
    const [depHour, depMin] = departureTime.split(':').map(Number);
    const arrivalDate = new Date();
    arrivalDate.setHours(depHour + hours, depMin + minutes);
    const arrivalTime = `${String(arrivalDate.getHours()).padStart(2, '0')}:${String(arrivalDate.getMinutes()).padStart(2, '0')} `;

    return {
      id: `${isReturn ? 'RET' : 'DEP'} -${index + 1} `,
      airline: airline.name,
      flightNumber: `${airline.prefix} -${1000 + index * 100} `,
      departure: {
        airport: isReturn ? toCode : fromCode,
        time: departureTime,
        date: formatDateForFlight(dateString),
      },
      arrival: {
        airport: isReturn ? fromCode : toCode,
        time: arrivalTime,
        date: formatDateForFlight(dateString),
      },
      duration,
      price: basePrice + (index * 200),
      class: 'Economy',
      refundable: true,
      baggage: '15 KG / 7 KG',
      stops: 'Non-stop',
    };
  });
};

export default function ReturnFlight({ searchParams, onBack, onBookNow }: ReturnFlightProps) {
  const [editableFrom, setEditableFrom] = useState(searchParams.from);
  const [editableTo, setEditableTo] = useState(searchParams.to);
  const [editableDeparture, setEditableDeparture] = useState(searchParams.departure);
  const [editableReturnDate, setEditableReturnDate] = useState(() => {
    if (!searchParams.departure) return '';
    const date = new Date(searchParams.departure);
    date.setDate(date.getDate() + 3);
    return date.toISOString().split('T')[0];
  });
  const [editableTravelers, setEditableTravelers] = useState(searchParams.travelers);
  const [tripType, setTripType] = useState('Return');

  const [activeSearchParams, setActiveSearchParams] = useState({
    from: searchParams.from,
    to: searchParams.to,
    departure: searchParams.departure,
    returnDate: editableReturnDate,
    travelers: searchParams.travelers,
  });

  const fromLocation = useMemo(() => parseLocation(activeSearchParams.from), [activeSearchParams.from]);
  const toLocation = useMemo(() => parseLocation(activeSearchParams.to), [activeSearchParams.to]);

  const departureFlights = useMemo(
    () => generateFlights(fromLocation.code, toLocation.code, activeSearchParams.departure, false),
    [fromLocation.code, toLocation.code, activeSearchParams.departure]
  );

  const returnFlights = useMemo(
    () => generateFlights(fromLocation.code, toLocation.code, activeSearchParams.returnDate, true),
    [fromLocation.code, toLocation.code, activeSearchParams.returnDate]
  );

  const [selectedDepartureFlight, setSelectedDepartureFlight] = useState<Flight | null>(null);
  const [selectedReturnFlight, setSelectedReturnFlight] = useState<Flight | null>(null);
  const [showFareOptionsModal, setShowFareOptionsModal] = useState(false);
  const [selectedFareClass, setSelectedFareClass] = useState('economy');
  const [showFlightDetailsModal, setShowFlightDetailsModal] = useState(false);
  const [modalFlight, setModalFlight] = useState<Flight | null>(null);
  const [activeModalTab, setActiveModalTab] = useState('flight-details');
  const [fareModalType, setFareModalType] = useState<'departure' | 'return'>('departure');

  useMemo(() => {
    if (departureFlights.length > 0 && !selectedDepartureFlight) {
      setSelectedDepartureFlight(departureFlights[0]);
    }
  }, [departureFlights, selectedDepartureFlight]);

  const handleSearch = async () => {
    const newReturnDate = editableDeparture ? (() => {
      const date = new Date(editableDeparture);
      date.setDate(date.getDate() + 3);
      return date.toISOString().split('T')[0];
    })() : editableReturnDate;

    setEditableReturnDate(newReturnDate);
    setActiveSearchParams({
      from: editableFrom,
      to: editableTo,
      departure: editableDeparture,
      returnDate: newReturnDate,
      travelers: editableTravelers,
    });
    setSelectedDepartureFlight(null);
    setSelectedReturnFlight(null);

    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase.from('flight_searches').insert({
      user_id: user?.id || null,
      trip_type: tripType,
      from_location: editableFrom,
      to_location: editableTo,
      departure_date: editableDeparture,
      return_date: tripType === 'Return' ? newReturnDate : null,
      travelers: editableTravelers,
    });

    if (error) {
      console.error('Error saving search:', error);
    }
  };

  const totalPrice = (selectedDepartureFlight?.price || 0) + (selectedReturnFlight?.price || 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3 cursor-pointer" onClick={onBack}>
              <div className="bg-blue-600 p-2 rounded-lg">
                <Compass className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-xl font-bold text-gray-900 tracking-wide">Klar</div>
                <div className="text-xs text-gray-500 tracking-widest -mt-1">travel</div>
              </div>
            </div>

            {/* <div className="flex items-center gap-6">
              <button className="flex items-center gap-2 px-4 py-2 text-gray-900 font-medium">
                <Plane className="w-5 h-5" />
                Flights
              </button>
              <button className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900">
                <Hotel className="w-5 h-5" />
                Hotels
              </button>
              <button className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900">
                <FileText className="w-5 h-5" />
                Visa
              </button>
              <button className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900">
                <Shield className="w-5 h-5" />
                Insurance
              </button>
            </div> */}

            {/* <div className="flex items-center gap-4">
              <button className="p-2 hover:bg-gray-100 rounded-lg">
                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-gray-700">U</span>
                </div>
              </button>
            </div> */}
          </div>
        </div>
      </nav>

      <div className="bg-gradient-to-r from-blue-50 to-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="bg-white rounded-xl shadow-md p-4 border border-gray-100">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide">Trip Type</label>
                <select
                  value={tripType}
                  onChange={(e) => setTripType(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm font-medium text-gray-900 bg-white border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all hover:border-gray-300"
                >
                  <option value="Return">Return Trip</option>
                  <option value="One Way">One Way</option>
                  <option value="Multi City">Multi City</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide">From</label>
                <div className="relative">
                  <LocationAutocomplete
                    value={editableFrom}
                    onChange={setEditableFrom}
                    placeholder="City or Airport"
                    className="w-full px-3 py-2.5 text-sm font-medium text-gray-900 bg-white border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all hover:border-gray-300"
                  />
                  <button
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 p-1.5 rounded-full shadow-md transition-all transform hover:scale-110 z-10"
                    onClick={() => {
                      const temp = editableFrom;
                      setEditableFrom(editableTo);
                      setEditableTo(temp);
                    }}
                  >
                    <ArrowRight className="w-3.5 h-3.5 text-white" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide">To</label>
                <LocationAutocomplete
                  value={editableTo}
                  onChange={setEditableTo}
                  placeholder="City or Airport"
                  className="w-full px-3 py-2.5 text-sm font-medium text-gray-900 bg-white border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all hover:border-gray-300"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide">Travellers</label>
                <input
                  type="text"
                  value={editableTravelers}
                  onChange={(e) => setEditableTravelers(e.target.value)}
                  placeholder="1 Traveler, Economy"
                  className="w-full px-3 py-2.5 text-sm font-medium text-gray-900 bg-white border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all hover:border-gray-300"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide">Departure Date</label>
                <input
                  type="date"
                  value={editableDeparture}
                  onChange={(e) => setEditableDeparture(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm font-medium text-gray-900 bg-white border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all hover:border-gray-300"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide">Return Date</label>
                <input
                  type="date"
                  value={editableReturnDate}
                  onChange={(e) => setEditableReturnDate(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm font-medium text-gray-900 bg-white border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all hover:border-gray-300"
                />
              </div>

              <div className="md:col-span-2 flex items-end">
                <button
                  onClick={handleSearch}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-3 rounded-lg font-semibold text-sm shadow-lg transition-all transform hover:scale-[1.02] hover:shadow-xl flex items-center justify-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  Search Flights
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-4 mb-6">
          <button className="bg-gray-900 text-white px-4 py-2 rounded-full text-sm font-medium">
            Non-stop
          </button>
          <button className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-full text-sm font-medium hover:bg-gray-50">
            IndiGo
          </button>
          <button className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-full text-sm font-medium hover:bg-gray-50">
            Morning Departures
          </button>
          <button className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-full text-sm font-medium hover:bg-gray-50">
            Refundable
          </button>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-sm text-gray-600">Sort by:</span>
            <button className="text-sm font-medium text-gray-900 flex items-center gap-1">
              Recommended
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
          <button onClick={onBack} className="hover:text-gray-900 flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" />
            Home
          </button>
          <span>›</span>
          <span className="text-gray-900 font-medium">Flights</span>
        </div>

        <div className="grid grid-cols-2 gap-6 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <ArrowRight className="w-5 h-5 text-gray-600" />
              <div>
                <p className="text-xs text-gray-500 uppercase">DEPARTURE</p>
                <p className="text-base font-bold text-gray-900">
                  {fromLocation.city} → {toLocation.city}
                </p>
              </div>
              <span className="ml-auto bg-gray-900 text-white px-3 py-1 rounded text-sm font-medium">
                {formatDateForDisplay(activeSearchParams.departure)}
              </span>
            </div>

            <div className="space-y-4">
              {departureFlights.map((flight) => (
                <div
                  key={flight.id}
                  className={`bg - white rounded - lg border - 2 p - 6 ${selectedDepartureFlight?.id === flight.id
                    ? 'border-red-500'
                    : 'border-gray-200 hover:border-gray-300'
                    } `}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="flex flex-col items-center">
                        <Plane className="w-8 h-8 text-blue-600 mb-1" />
                        <span className="text-xs font-semibold text-blue-600">{flight.airline}</span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{flight.airline}</p>
                        <p className="text-xs text-gray-500">{flight.flightNumber}</p>
                        <p className="text-xs text-gray-500">{flight.class}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-center">
                        <p className="text-lg font-bold text-gray-900">{flight.departure.airport}</p>
                        <p className="text-sm text-gray-900">{flight.departure.time}</p>
                        <p className="text-xs text-gray-500">{flight.departure.date}</p>
                      </div>

                      <div className="text-center">
                        <p className="text-xs text-gray-500">{flight.duration}</p>
                        <div className="w-16 h-px bg-gray-300 my-1" />
                        <p className="text-xs text-red-500 font-medium">{flight.stops}</p>
                      </div>

                      <div className="text-center">
                        <p className="text-lg font-bold text-gray-900">{flight.arrival.airport}</p>
                        <p className="text-sm text-gray-900">{flight.arrival.time}</p>
                        <p className="text-xs text-gray-500">{flight.arrival.date}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900">₹ {flight.price.toLocaleString()}</p>
                      <p className="text-xs text-gray-400 mb-3">PER ADULT</p>
                      <button
                        onClick={() => {
                          if (selectedDepartureFlight?.id === flight.id) {
                            setSelectedDepartureFlight(null);
                          } else {
                            setModalFlight(flight);
                            setFareModalType('departure');
                            setShowFareOptionsModal(true);
                            setSelectedFareClass('economy');
                          }
                        }}
                        className={`px - 6 py - 2 rounded - lg font - medium ${selectedDepartureFlight?.id === flight.id
                          ? 'bg-gray-900 text-white'
                          : 'bg-red-500 hover:bg-red-600 text-white'
                          } `}
                      >
                        {selectedDepartureFlight?.id === flight.id ? 'Selected' : 'Select'}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div className="flex items-center gap-4 text-xs text-gray-600">
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 bg-green-500 rounded-full" />
                        REFUNDABLE
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="text-gray-400">✈</span>
                        {flight.baggage}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        setModalFlight(flight);
                        setShowFlightDetailsModal(true);
                        setActiveModalTab('flight-details');
                      }}
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                    >
                      Flight Details
                      <ChevronDown className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-3 mb-4">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
              <div>
                <p className="text-xs text-gray-500 uppercase">RETURN</p>
                <p className="text-base font-bold text-gray-900">
                  {toLocation.city} → {fromLocation.city}
                </p>
              </div>
              <span className="ml-auto bg-gray-900 text-white px-3 py-1 rounded text-sm font-medium">
                {formatDateForDisplay(activeSearchParams.returnDate)}
              </span>
            </div>

            <div className="space-y-4">
              {returnFlights.map((flight) => (
                <div
                  key={flight.id}
                  className={`bg - white rounded - lg border - 2 p - 6 ${selectedReturnFlight?.id === flight.id
                    ? 'border-red-500'
                    : 'border-gray-200 hover:border-gray-300'
                    } `}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="flex flex-col items-center">
                        <Plane className="w-8 h-8 text-blue-600 mb-1" />
                        <span className="text-xs font-semibold text-blue-600">{flight.airline}</span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{flight.airline}</p>
                        <p className="text-xs text-gray-500">{flight.flightNumber}</p>
                        <p className="text-xs text-gray-500">{flight.class}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-center">
                        <p className="text-lg font-bold text-gray-900">{flight.departure.airport}</p>
                        <p className="text-sm text-gray-900">{flight.departure.time}</p>
                        <p className="text-xs text-gray-500">{flight.departure.date}</p>
                      </div>

                      <div className="text-center">
                        <p className="text-xs text-gray-500">{flight.duration}</p>
                        <div className="w-16 h-px bg-gray-300 my-1" />
                        <p className="text-xs text-red-500 font-medium">{flight.stops}</p>
                      </div>

                      <div className="text-center">
                        <p className="text-lg font-bold text-gray-900">{flight.arrival.airport}</p>
                        <p className="text-sm text-gray-900">{flight.arrival.time}</p>
                        <p className="text-xs text-gray-500">{flight.arrival.date}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900">₹ {flight.price.toLocaleString()}</p>
                      <p className="text-xs text-gray-400 mb-3">PER ADULT</p>
                      <button
                        onClick={() => {
                          if (selectedReturnFlight?.id === flight.id) {
                            setSelectedReturnFlight(null);
                          } else {
                            setModalFlight(flight);
                            setFareModalType('return');
                            setShowFareOptionsModal(true);
                            setSelectedFareClass('economy');
                          }
                        }}
                        className={`px - 6 py - 2 rounded - lg font - medium ${selectedReturnFlight?.id === flight.id
                          ? 'bg-gray-900 text-white'
                          : 'bg-red-500 hover:bg-red-600 text-white'
                          } `}
                      >
                        {selectedReturnFlight?.id === flight.id ? 'Selected' : 'Select'}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div className="flex items-center gap-4 text-xs text-gray-600">
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 bg-green-500 rounded-full" />
                        REFUNDABLE
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="text-gray-400">✈</span>
                        {flight.baggage}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        setModalFlight(flight);
                        setShowFlightDetailsModal(true);
                        setActiveModalTab('flight-details');
                      }}
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                    >
                      Flight Details
                      <ChevronDown className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {selectedDepartureFlight && selectedReturnFlight && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-8">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Plane className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-xs text-gray-500">DEP</p>
                      <p className="text-sm font-bold text-gray-900">{selectedDepartureFlight.flightNumber}</p>
                      <p className="text-xs text-gray-600">
                        {selectedDepartureFlight.departure.time} - {selectedDepartureFlight.arrival.time}
                      </p>
                    </div>
                  </div>
                  <div className="h-12 w-px bg-gray-300" />
                  <div className="flex items-center gap-2">
                    <Plane className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-xs text-gray-500">RET</p>
                      <p className="text-sm font-bold text-gray-900">{selectedReturnFlight.flightNumber}</p>
                      <p className="text-xs text-gray-600">
                        {selectedReturnFlight.departure.time} - {selectedReturnFlight.arrival.time}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="text-xs text-gray-500">Total for 1 traveller</p>
                  <p className="text-2xl font-bold text-gray-900">₹{totalPrice.toLocaleString()}</p>
                </div>
                <button
                  onClick={() => {
                    // Save selected flights to sessionStorage
                    sessionStorage.setItem('selectedFlight', JSON.stringify({
                      tripType: 'return',
                      departure: selectedDepartureFlight,
                      return: selectedReturnFlight,
                      airline: selectedDepartureFlight?.airline,
                      flightNumber: selectedDepartureFlight?.flightNumber,
                      from: fromLocation.code,
                      to: toLocation.code,
                      departureDate: activeSearchParams.departure,
                      departureTime: selectedDepartureFlight?.departure.time,
                      arrivalDate: activeSearchParams.returnDate,
                      arrivalTime: selectedReturnFlight?.arrival.time,
                      duration: selectedDepartureFlight?.duration,
                      stops: selectedDepartureFlight?.stops,
                      basefare: totalPrice,
                      taxes: 1503,
                      insurance: 0,
                    }));
                    onBookNow?.();
                  }}
                  className="bg-red-600 hover:bg-red-700 text-white px-10 py-3 rounded-lg font-medium text-lg"
                >
                  Book Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fare Options Modal */}
      {showFareOptionsModal && modalFlight && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Flight Details and Fare Options available for you!</h2>
                <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                  <span className="font-medium">{modalFlight.departure.airport} → {modalFlight.arrival.airport}</span>
                  <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded">AI</span>
                  <span>Air India • {modalFlight.departure.date} • Departure at {modalFlight.departure.time} - Arrival at {modalFlight.arrival.time}</span>
                </div>
              </div>
              <button
                onClick={() => setShowFareOptionsModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Fare Class Tabs */}
            <div className="border-b border-gray-200">
              <div className="flex">
                <button
                  onClick={() => setSelectedFareClass('economy')}
                  className={`flex - 1 px - 6 py - 4 text - left transition - colors ${selectedFareClass === 'economy'
                    ? 'border-b-4 border-blue-600 bg-blue-50'
                    : 'border-b-4 border-transparent hover:bg-gray-50'
                    } `}
                >
                  <div className="font-semibold text-gray-900">Economy</div>
                  <div className="text-sm text-gray-600">Starting at ₹ 7,221</div>
                  <div className="text-xs text-gray-500 mt-1">Affordable fares & value for money</div>
                </button>
                <button
                  onClick={() => setSelectedFareClass('premium')}
                  className={`flex - 1 px - 6 py - 4 text - left transition - colors ${selectedFareClass === 'premium'
                    ? 'border-b-4 border-blue-600 bg-blue-50'
                    : 'border-b-4 border-transparent hover:bg-gray-50'
                    } `}
                >
                  <div className="font-semibold text-gray-900">Premium Economy</div>
                  <div className="text-sm text-gray-600">Starting at ₹ 9,787</div>
                  <div className="text-xs text-gray-500 mt-1">Comfortable seating & priority check-in</div>
                </button>
                <button
                  onClick={() => setSelectedFareClass('business')}
                  className={`flex - 1 px - 6 py - 4 text - left transition - colors ${selectedFareClass === 'business'
                    ? 'border-b-4 border-blue-600 bg-blue-50'
                    : 'border-b-4 border-transparent hover:bg-gray-50'
                    } `}
                >
                  <div className="font-semibold text-gray-900">Business Class</div>
                  <div className="text-sm text-gray-600">Starting at ₹ 35,583</div>
                  <div className="text-xs text-gray-500 mt-1">Luxury experience with premium services</div>
                </button>
              </div>
            </div>

            {/* Fare Options Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-240px)]">
              {selectedFareClass === 'economy' && (
                <div className="grid grid-cols-3 gap-4">
                  {/* ECO VALUE */}
                  <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 transition-colors">
                    <div className="mb-4">
                      <div className="text-2xl font-bold text-gray-900">₹ 7,221</div>
                      <div className="text-xs text-gray-500">per adult</div>
                      <div className="text-sm font-semibold text-gray-700 mt-1">ECO VALUE</div>
                    </div>

                    <div className="space-y-3 text-sm mb-6">
                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Baggage</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>7 Kgs Cabin Baggage</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>15 Kgs Check-in Baggage</span>
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Flexibility</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Lower Cancellation fee ₹ 3,000 onwards</span>
                        </div>
                        <div className="flex items-center gap-1 text-yellow-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                          <span>Date Change fee starts at ₹ 3,100 up to 2 hrs before departure</span>
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Seats, Meals & More</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Free Seats</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Complimentary Meals</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t">
                        <div className="flex items-center gap-1 text-yellow-600 text-xs font-medium">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                          <span>FLAT ₹ 150 OFF using MMTSUPER</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button className="flex-1 px-4 py-2 border-2 border-blue-600 text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
                        LOCK PRICE
                      </button>
                      <button
                        onClick={() => {
                          if (fareModalType === 'departure') {
                            setSelectedDepartureFlight(modalFlight);
                          } else {
                            setSelectedReturnFlight(modalFlight);
                          }
                          setShowFareOptionsModal(false);
                        }}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                      >
                        BOOK NOW
                      </button>
                    </div>
                  </div>

                  {/* ECO VALUE PLUS */}
                  <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 transition-colors relative">
                    <div className="absolute top-2 right-2 bg-black text-white text-xs px-2 py-1 rounded">
                      ✨ ECO VALUE PLUS
                    </div>
                    <div className="mb-4">
                      <div className="flex items-baseline gap-2">
                        <span className="text-gray-400 line-through text-sm">₹ 7,620</span>
                        <span className="text-2xl font-bold text-gray-900">₹ 7,340</span>
                      </div>
                      <div className="text-xs text-gray-500">per adult</div>
                      <div className="text-sm font-semibold text-gray-700 mt-1">ECO VALUE PLUS</div>
                    </div>

                    <div className="space-y-3 text-sm mb-6">
                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Baggage</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>7 Kgs Cabin Baggage</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>15 Kgs Check-in Baggage</span>
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Flexibility</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Lower Cancellation fee ₹ 3,000 onwards</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Date Change fee starts at ₹ 3,000</span>
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Seats, Meals & More</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Free Seats</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Complimentary Meals</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t">
                        <div className="flex items-center gap-1 text-yellow-600 text-xs font-medium">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                          <span>FLAT ₹ 150 OFF using MMTSUPER</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button className="flex-1 px-4 py-2 border-2 border-blue-600 text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
                        LOCK PRICE
                      </button>
                      <button
                        onClick={() => {
                          if (fareModalType === 'departure') {
                            setSelectedDepartureFlight(modalFlight);
                          } else {
                            setSelectedReturnFlight(modalFlight);
                          }
                          setShowFareOptionsModal(false);
                        }}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                      >
                        BOOK NOW
                      </button>
                    </div>
                  </div>

                  {/* ECO CLASSIC */}
                  <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 transition-colors">
                    <div className="mb-4">
                      <div className="text-2xl font-bold text-gray-900">₹ 7,749</div>
                      <div className="text-xs text-gray-500">per adult</div>
                      <div className="text-sm font-semibold text-gray-700 mt-1">ECO CLASSIC</div>
                    </div>

                    <div className="space-y-3 text-sm mb-6">
                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Baggage</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>7 Kgs Cabin Baggage</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>15 Kgs Check-in Baggage</span>
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Flexibility</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Lower Cancellation fee ₹ 3,000 onwards</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Lower Date Change fee ₹ 1,000 up to 2 hrs before departure</span>
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Seats, Meals & More</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Free Seats</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Complimentary Meals</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button className="flex-1 px-4 py-2 border-2 border-blue-600 text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
                        LOCK PRICE
                      </button>
                      <button
                        onClick={() => {
                          if (fareModalType === 'departure') {
                            setSelectedDepartureFlight(modalFlight);
                          } else {
                            setSelectedReturnFlight(modalFlight);
                          }
                          setShowFareOptionsModal(false);
                        }}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                      >
                        BOOK NOW
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {selectedFareClass === 'premium' && (
                <div className="grid grid-cols-2 gap-4">
                  {/* Premium options - simplified for brevity */}
                  <div className="border-2 border-gray-200 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold mb-4">₹ 9,787</p>
                    <p className="text-sm mb-4">PREMIUM VALUE</p>
                    <button
                      onClick={() => {
                        if (fareModalType === 'departure') {
                          setSelectedDepartureFlight(modalFlight);
                        } else {
                          setSelectedReturnFlight(modalFlight);
                        }
                        setShowFareOptionsModal(false);
                      }}
                      className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                    >
                      BOOK NOW
                    </button>
                  </div>
                  <div className="border-2 border-gray-200 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold mb-4">₹ 11,557</p>
                    <p className="text-sm mb-4">PREMIUM FLEX</p>
                    <button
                      onClick={() => {
                        if (fareModalType === 'departure') {
                          setSelectedDepartureFlight(modalFlight);
                        } else {
                          setSelectedReturnFlight(modalFlight);
                        }
                        setShowFareOptionsModal(false);
                      }}
                      className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                    >
                      BOOK NOW
                    </button>
                  </div>
                </div>
              )}

              {selectedFareClass === 'business' && (
                <div className="grid grid-cols-2 gap-4">
                  {/* Business options - simplified for brevity */}
                  <div className="border-2 border-gray-200 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold mb-4">₹ 35,583</p>
                    <p className="text-sm mb-4">BUSINESS VALUE</p>
                    <button
                      onClick={() => {
                        if (fareModalType === 'departure') {
                          setSelectedDepartureFlight(modalFlight);
                        } else {
                          setSelectedReturnFlight(modalFlight);
                        }
                        setShowFareOptionsModal(false);
                      }}
                      className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                    >
                      BOOK NOW
                    </button>
                  </div>
                  <div className="border-2 border-gray-200 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold mb-4">₹ 37,353</p>
                    <p className="text-sm mb-4">BUSINESS FLEX</p>
                    <button
                      onClick={() => {
                        if (fareModalType === 'departure') {
                          setSelectedDepartureFlight(modalFlight);
                        } else {
                          setSelectedReturnFlight(modalFlight);
                        }
                        setShowFareOptionsModal(false);
                      }}
                      className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                    >
                      BOOK NOW
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Flight Details Modal */}
      {showFlightDetailsModal && modalFlight && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden">
            {/* Modal Header with Tabs */}
            <div className="border-b border-gray-200">
              <div className="flex">
                <button
                  onClick={() => setActiveModalTab('flight-details')}
                  className={`flex - 1 px - 6 py - 4 text - sm font - semibold transition - colors ${activeModalTab === 'flight-details'
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:bg-gray-50'
                    } `}
                >
                  FLIGHT DETAILS
                </button>
                <button
                  onClick={() => setActiveModalTab('fare-summary')}
                  className={`flex - 1 px - 6 py - 4 text - sm font - semibold transition - colors ${activeModalTab === 'fare-summary'
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:bg-gray-50'
                    } `}
                >
                  FARE SUMMARY
                </button>
                <button
                  onClick={() => setActiveModalTab('cancellation')}
                  className={`flex - 1 px - 6 py - 4 text - sm font - semibold transition - colors ${activeModalTab === 'cancellation'
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:bg-gray-50'
                    } `}
                >
                  CANCELLATION
                </button>
                <button
                  onClick={() => setActiveModalTab('date-change')}
                  className={`flex - 1 px - 6 py - 4 text - sm font - semibold transition - colors ${activeModalTab === 'date-change'
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:bg-gray-50'
                    } `}
                >
                  DATE CHANGE
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              {activeModalTab === 'flight-details' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">
                    {modalFlight.departure.airport} to {modalFlight.arrival.airport}
                  </h3>

                  {/* Airline Info */}
                  <div className="flex items-center gap-4 mb-6 pb-6 border-b">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <Plane className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">{modalFlight.airline}</div>
                      <div className="text-sm text-gray-600">{modalFlight.flightNumber} (Airbus A321)</div>
                    </div>
                  </div>

                  {/* Flight Journey Details */}
                  <div className="mb-6">
                    <div className="flex items-start justify-between mb-8">
                      {/* Departure */}
                      <div className="flex-1">
                        <div className="text-3xl font-bold text-gray-900 mb-1">{modalFlight.departure.time}</div>
                        <div className="text-sm text-gray-600 mb-1">{modalFlight.departure.date}</div>
                        <div className="text-sm font-medium text-gray-700">Terminal 1T</div>
                        <div className="text-sm text-gray-600">{modalFlight.departure.airport}, India</div>
                      </div>

                      {/* Duration */}
                      <div className="flex-1 flex flex-col items-center px-8">
                        <div className="text-sm text-gray-600 mb-2">{modalFlight.duration}</div>
                        <div className="w-full relative">
                          <div className="h-1 bg-green-500 rounded-full"></div>
                          <div className="absolute top-1/2 left-0 w-2 h-2 bg-green-500 rounded-full transform -translate-y-1/2"></div>
                          <div className="absolute top-1/2 right-0 w-2 h-2 bg-green-500 rounded-full transform -translate-y-1/2"></div>
                        </div>
                        <div className="text-xs text-gray-500 mt-2">{modalFlight.stops}</div>
                      </div>

                      {/* Arrival */}
                      <div className="flex-1 text-right">
                        <div className="text-3xl font-bold text-gray-900 mb-1">{modalFlight.arrival.time}</div>
                        <div className="text-sm text-gray-600 mb-1">{modalFlight.arrival.date}</div>
                        <div className="text-sm font-medium text-gray-700">Terminal 1T</div>
                        <div className="text-sm text-gray-600">{modalFlight.arrival.airport}, India</div>
                      </div>
                    </div>

                    {/* Additional Info */}
                    <div className="grid grid-cols-3 gap-4 pt-6 border-t">
                      <div>
                        <div className="text-xs text-gray-500 mb-1">BAGGAGE :</div>
                        <div className="text-sm font-medium text-gray-900">ADULT</div>
                        <div className="text-sm text-gray-600">15 Kgs (1 piece only)</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">CHECK-IN</div>
                        <div className="text-sm text-gray-600">7 Kgs (1 piece only)</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">CABIN</div>
                        <div className="text-sm text-gray-600">{modalFlight.class}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeModalTab === 'fare-summary' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">Fare Breakdown</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between py-3 border-b">
                      <span className="text-gray-700">Base Fare (1 Adult)</span>
                      <span className="font-semibold">₹ {Math.floor(modalFlight.price * 0.75).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between py-3 border-b">
                      <span className="text-gray-700">Taxes & Fees</span>
                      <span className="font-semibold">₹ {Math.floor(modalFlight.price * 0.25).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between py-3 font-bold text-lg">
                      <span>Total Amount</span>
                      <span className="text-blue-600">₹ {modalFlight.price.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              )}

              {activeModalTab === 'cancellation' && (
                <div>
                  <div className="mb-6">
                    <h3 className="text-base font-semibold text-gray-900 mb-2">Cancellation Charges</h3>
                    <p className="text-sm text-gray-600">
                      {modalFlight.refundable
                        ? 'The following charges will be applicable for cancellation:'
                        : 'This fare is non-refundable. Cancellation will result in 100% loss of fare.'}
                    </p>
                  </div>

                  {modalFlight.refundable ? (
                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                      <table className="w-full">
                        <thead>
                          <tr className="bg-gray-50">
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                              Time Frame
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                              Airline Charges + MMT Fee
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          <tr className="hover:bg-gray-50">
                            <td className="px-6 py-4 text-sm text-gray-900">
                              <div className="font-medium">0 hours to 2 hours*</div>
                              <div className="text-xs text-gray-500 mt-1">*From the time of departure</div>
                            </td>
                            <td className="px-6 py-4 text-sm">
                              <div className="font-semibold text-red-600">Non Refundable</div>
                            </td>
                          </tr>
                          <tr className="hover:bg-gray-50">
                            <td className="px-6 py-4 text-sm text-gray-900">
                              <div className="font-medium">2 hours to 3 days*</div>
                              <div className="text-xs text-gray-500 mt-1">*From the time of departure</div>
                            </td>
                            <td className="px-6 py-4 text-sm">
                              <div className="font-semibold text-gray-900">₹ 3,500 + ₹ 300</div>
                              <div className="text-xs text-gray-500 mt-1">per passenger</div>
                            </td>
                          </tr>
                          <tr className="hover:bg-gray-50">
                            <td className="px-6 py-4 text-sm text-gray-900">
                              <div className="font-medium">3 days to 365 days*</div>
                              <div className="text-xs text-gray-500 mt-1">*From the time of departure</div>
                            </td>
                            <td className="px-6 py-4 text-sm">
                              <div className="font-semibold text-gray-900">₹ 3,000 + ₹ 300</div>
                              <div className="text-xs text-gray-500 mt-1">per passenger</div>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                      <div className="flex items-start gap-3">
                        <svg className="w-6 h-6 text-red-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <div>
                          <div className="font-semibold text-red-900 mb-2">Non-Refundable Fare</div>
                          <p className="text-sm text-red-800">
                            This ticket cannot be cancelled or refunded. In case of cancellation, the entire ticket amount will be forfeited.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex gap-2">
                      <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div className="text-sm text-blue-900">
                        <div className="font-semibold mb-1">Important Information</div>
                        <ul className="space-y-1 text-blue-800">
                          <li>• Airline cancellation charges are indicative and may vary</li>
                          <li>• Convenience fee is non-refundable</li>
                          <li>• Refund will be processed within 7-10 business days</li>
                          <li>• All refunds will be credited to the original payment method</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeModalTab === 'date-change' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">Date Change Policy</h3>
                  <div className="space-y-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-sm text-gray-700">Date changes are subject to availability and fare difference. Additional charges may apply.</p>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between py-2">
                        <span className="text-gray-700">0-2 hours before departure</span>
                        <span className="font-semibold text-red-600">Not allowed</span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span className="text-gray-700">2-24 hours before departure</span>
                        <span className="font-semibold">₹ 3,500 + fare difference</span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span className="text-gray-700">More than 24 hours before departure</span>
                        <span className="font-semibold">₹ 2,500 + fare difference</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="border-t border-gray-200 px-6 py-4 flex justify-end">
              <button
                onClick={() => setShowFlightDetailsModal(false)}
                className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
