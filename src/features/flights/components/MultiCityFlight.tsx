import { useState, useEffect } from 'react';
import { Plane, Hotel, FileText, Shield, User, ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react';
import { searchOneWayFlights, FlightSearchParams } from '../../../services/flightSearch';

interface MultiCityFlightProps {
  onBack: () => void;
  onBookNow?: () => void;
}

interface FlightSegment {
  from: string;
  to: string;
  date: string;
}

interface Flight {
  id: string;
  airline: string;
  flightNumber: string;
  departureAirport: string;
  departureTime: string;
  arrivalAirport: string;
  arrivalTime: string;
  duration: string;
  stops: string;
  price: number;
  segment: number;
}

export default function MultiCityFlight({ onBack, onBookNow }: MultiCityFlightProps) {
  const [activeTab, setActiveTab] = useState('flights');
  const [segments, setSegments] = useState<FlightSegment[]>([]);
  const [currentSegment, setCurrentSegment] = useState(0);
  const [selectedFlights, setSelectedFlights] = useState<Map<number, Flight>>(new Map());
  const [flights, setFlights] = useState<Flight[]>([]);
  const [sortBy, setSortBy] = useState('cheapest');
  const [earliestSort, setEarliestSort] = useState('departure');

  const [filters, setFilters] = useState({
    refundable: false,
    nonRefundable: false,
    holdAvailable: false,
    nonStop: false,
    oneStop: false,
    twoPlus: false,
    priceMin: 1433,
    priceMax: 10000,
    arrivalBefore6: false,
    arrival6to12: false,
    arrivalAfter6: true,
    arrival12to6: false,
    airIndia: false,
    indigo: false,
    indigoAlt: false,
  });
  const [isLoading, setIsLoading] = useState(false);

  const [showStopsFilter, setShowStopsFilter] = useState(true);
  const [showStopsCountFilter, setShowStopsCountFilter] = useState(true);
  const [showPriceFilter, setShowPriceFilter] = useState(true);
  const [showArrivalTimeFilter, setShowArrivalTimeFilter] = useState(true);
  const [showAirlinesFilter, setShowAirlinesFilter] = useState(true);

  useEffect(() => {
    const params = sessionStorage.getItem('multiCitySearchParams');
    if (params) {
      const parsedParams = JSON.parse(params);
      setSegments(parsedParams.segments || []);
      loadFlights(parsedParams.segments || [], 0);
    }
  }, []);

  // Reload flights when filters or sort changes
  useEffect(() => {
    if (segments.length > 0) {
      const timer = setTimeout(() => {
        loadFlights(segments, currentSegment);
      }, 300); // Debounce by 300ms

      return () => clearTimeout(timer);
    }
  }, [filters, sortBy, earliestSort]);

  const loadFlights = async (segs: FlightSegment[], segmentIndex: number) => {
    if (!segs[segmentIndex]) return;

    setIsLoading(true);

    try {
      // Extract airport codes from formatted strings like "Mumbai (BOM), India"
      const fromCode = segs[segmentIndex].from.match(/\(([A-Z]{3})\)/)?.[1] || 'BOM';
      const toCode = segs[segmentIndex].to.match(/\(([A-Z]{3})\)/)?.[1] || 'DEL';

      // Build filter params from component state
      const stops: number[] = [];
      if (filters.nonStop) stops.push(0);
      if (filters.oneStop) stops.push(1);
      if (filters.twoPlus) stops.push(2);

      const airlines: string[] = [];
      if (filters.airIndia) airlines.push('Air India');
      if (filters.indigo || filters.indigoAlt) airlines.push('IndiGo');

      const searchParams: FlightSearchParams = {
        from: fromCode,
        to: toCode,
        departureDate: segs[segmentIndex].date,
        passengers: 1,
        class: 'economy',
        sortBy: sortBy === 'cheapest' ? 'price' :
          sortBy === 'fastest' ? 'duration' :
            earliestSort === 'departure' ? 'departure' : 'arrival',
        filters: {
          minPrice: filters.priceMin,
          maxPrice: filters.priceMax,
          stops: stops.length > 0 ? stops : undefined,
          airlines: airlines.length > 0 ? airlines : undefined,
          departureTime: {
            before6: filters.arrivalBefore6,
            morning: filters.arrival6to12,
            afternoon: filters.arrival12to6,
            evening: filters.arrivalAfter6,
          },
          refundable: filters.refundable,
          nonRefundable: filters.nonRefundable,
        },
      };

      // Call the flight search API
      const serviceFlights = await searchOneWayFlights(searchParams);

      // Transform API flights to component Flight interface
      const transformedFlights: Flight[] = serviceFlights.map((flight) => ({
        id: flight.id,
        airline: flight.airline.name,
        flightNumber: flight.flightNumber,
        departureAirport: segs[segmentIndex].from,
        departureTime: flight.departure.time,
        arrivalAirport: segs[segmentIndex].to,
        arrivalTime: flight.arrival.time,
        duration: flight.duration,
        stops: flight.stops === 0 ? 'Non-Stop' : `${flight.stops} Stop${flight.stops > 1 ? 's' : ''} `,
        price: flight.price,
        segment: segmentIndex,
      }));

      setFlights(transformedFlights);
    } catch (error) {
      console.error('Error loading flights:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectFlight = (flight: Flight) => {
    const newSelected = new Map(selectedFlights);
    newSelected.set(flight.segment, flight);
    setSelectedFlights(newSelected);
  };

  const handleNextFlight = () => {
    if (currentSegment < segments.length - 1) {
      const nextSegment = currentSegment + 1;
      setCurrentSegment(nextSegment);
      loadFlights(segments, nextSegment);
    }
  };

  const handleResetFilters = () => {
    setFilters({
      refundable: false,
      nonRefundable: false,
      holdAvailable: false,
      nonStop: false,
      oneStop: false,
      twoPlus: false,
      priceMin: 1433,
      priceMax: 10000,
      arrivalBefore6: false,
      arrival6to12: false,
      arrivalAfter6: true,
      arrival12to6: false,
      airIndia: false,
      indigo: false,
      indigoAlt: false,
    });
    setSortBy('cheapest');
    setEarliestSort('departure');
    // Flights will reload automatically via useEffect
  };

  const getSegmentDate = (dateStr: string): string => {
    const date = new Date(dateStr);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${days[date.getDay()]}, ${date.getDate().toString().padStart(2, '0')} ${months[date.getMonth()]} ${date.getFullYear()} `;
  };

  const totalPrice = Array.from(selectedFlights.values()).reduce((sum, flight) => sum + flight.price, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <h1 className="text-2xl font-bold text-gray-900">Klar Travel</h1>
              <nav className="flex gap-6">
                <button
                  onClick={() => setActiveTab('flights')}
                  className={`flex items - center gap - 2 px - 3 py - 2 rounded - lg transition - colors ${activeTab === 'flights' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'
                    } `}
                >
                  <Plane className="w-4 h-4" />
                  <span className="text-sm font-medium">Flights</span>
                </button>
                <button
                  onClick={() => setActiveTab('hotels')}
                  className={`flex items - center gap - 2 px - 3 py - 2 rounded - lg transition - colors ${activeTab === 'hotels' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'
                    } `}
                >
                  <Hotel className="w-4 h-4" />
                  <span className="text-sm font-medium">Hotels</span>
                </button>
                <button
                  onClick={() => setActiveTab('visa')}
                  className={`flex items - center gap - 2 px - 3 py - 2 rounded - lg transition - colors ${activeTab === 'visa' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'
                    } `}
                >
                  <FileText className="w-4 h-4" />
                  <span className="text-sm font-medium">Visa</span>
                </button>
                <button
                  onClick={() => setActiveTab('insurance')}
                  className={`flex items - center gap - 2 px - 3 py - 2 rounded - lg transition - colors ${activeTab === 'insurance' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'
                    } `}
                >
                  <Shield className="w-4 h-4" />
                  <span className="text-sm font-medium">Insurance</span>
                </button>
              </nav>
            </div>
            <button className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </header>

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-3">
          <div className="flex items-center gap-2 text-sm">
            <button onClick={onBack} className="text-blue-600 hover:text-blue-700 flex items-center gap-1">
              <ArrowLeft className="w-4 h-4" />
              Home
            </button>
            <span className="text-gray-400">›</span>
            <span className="text-gray-600">Flights</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Segment Tabs */}
        <div className="bg-white rounded-lg shadow-sm mb-6 p-4">
          <div className="flex gap-4">
            {segments.map((segment, index) => (
              <button
                key={index}
                onClick={() => {
                  setCurrentSegment(index);
                  loadFlights(segments, index);
                }}
                className={`flex - 1 px - 4 py - 3 rounded - lg border - 2 transition - all ${currentSegment === index
                  ? 'border-blue-600 bg-blue-50'
                  : selectedFlights.has(index)
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 hover:border-gray-300'
                  } `}
              >
                <div className="text-sm font-semibold text-gray-900">
                  {segment.from} to {segment.to}
                </div>
                <div className="text-xs text-gray-500 mt-1">{getSegmentDate(segment.date)}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-6">
          {/* Left Sidebar - Filters */}
          <div className="w-64 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-sm p-4 sticky top-24">
              {/* Fetching Best Price */}
              <div className="mb-6 flex items-center gap-2 text-sm text-gray-600">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-300 border-t-blue-600"></div>
                <span>Fetching Best price</span>
              </div>

              {/* Sort By */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Sort By</h3>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sortBy === 'cheapest'}
                      onChange={() => setSortBy('cheapest')}
                      className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Cheapest</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sortBy === 'quickest'}
                      onChange={() => setSortBy('quickest')}
                      className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Quickest</span>
                  </label>
                </div>

                <div className="mt-3">
                  <div className="font-medium text-sm text-gray-700 mb-2">Earliest</div>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={earliestSort === 'departure'}
                        onChange={() => setEarliestSort('departure')}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">By Departure</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={earliestSort === 'arrival'}
                        onChange={() => setEarliestSort('arrival')}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">By Arrival</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Filters Header */}
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                  </svg>
                  Filters
                </h3>
                <button
                  onClick={handleResetFilters}
                  className="text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors"
                >
                  RESET
                </button>
              </div>

              {/* Stops Filter */}
              <div className="mb-4 border-b border-gray-200 pb-4">
                <button
                  onClick={() => setShowStopsFilter(!showStopsFilter)}
                  className="flex items-center justify-between w-full mb-3"
                >
                  <span className="font-semibold text-sm text-gray-900">Stops</span>
                  {showStopsFilter ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {showStopsFilter && (
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.refundable}
                        onChange={(e) => setFilters({ ...filters, refundable: e.target.checked })}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300"
                      />
                      <span className="text-sm text-gray-700">Refundable</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.nonRefundable}
                        onChange={(e) => setFilters({ ...filters, nonRefundable: e.target.checked })}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300"
                      />
                      <span className="text-sm text-gray-700">Non-Refundable</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.holdAvailable}
                        onChange={(e) => setFilters({ ...filters, holdAvailable: e.target.checked })}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300"
                      />
                      <span className="text-sm text-gray-700">Hold Available</span>
                    </label>
                  </div>
                )}
              </div>

              {/* Stops Count */}
              <div className="mb-4 border-b border-gray-200 pb-4">
                <button
                  onClick={() => setShowStopsCountFilter(!showStopsCountFilter)}
                  className="flex items-center justify-between w-full mb-3"
                >
                  <span className="font-semibold text-sm text-gray-900">Stops</span>
                  {showStopsCountFilter ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {showStopsCountFilter && (
                  <div className="space-y-2">
                    <label className="flex items-center justify-between cursor-pointer">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={filters.nonStop}
                          onChange={(e) => setFilters({ ...filters, nonStop: e.target.checked })}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300"
                        />
                        <span className="text-sm text-gray-700">Non-stop</span>
                      </div>
                      <span className="text-xs text-gray-500">₹ 4,099</span>
                    </label>
                    <label className="flex items-center justify-between cursor-pointer">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={filters.oneStop}
                          onChange={(e) => setFilters({ ...filters, oneStop: e.target.checked })}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300"
                        />
                        <span className="text-sm text-gray-700">1 Stop</span>
                      </div>
                      <span className="text-xs text-gray-500">₹ 4,099</span>
                    </label>
                    <label className="flex items-center justify-between cursor-pointer">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={filters.twoPlus}
                          onChange={(e) => setFilters({ ...filters, twoPlus: e.target.checked })}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300"
                        />
                        <span className="text-sm text-gray-700">2+ Stops</span>
                      </div>
                      <span className="text-xs text-gray-500">₹ 4,599</span>
                    </label>
                  </div>
                )}
              </div>

              {/* Price Range */}
              <div className="mb-4 border-b border-gray-200 pb-4">
                <button
                  onClick={() => setShowPriceFilter(!showPriceFilter)}
                  className="flex items-center justify-between w-full mb-3"
                >
                  <span className="font-semibold text-sm text-gray-900">Price Range</span>
                  {showPriceFilter ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {showPriceFilter && (
                  <div>
                    <div className="flex justify-between text-xs text-gray-600 mb-2">
                      <span>₹ {filters.priceMin}</span>
                      <span>₹ {filters.priceMax}</span>
                    </div>
                    <input
                      type="range"
                      min="1433"
                      max="10000"
                      value={filters.priceMax}
                      onChange={(e) => setFilters({ ...filters, priceMax: parseInt(e.target.value) })}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                )}
              </div>

              {/* Arrival Time */}
              <div className="mb-4 border-b border-gray-200 pb-4">
                <button
                  onClick={() => setShowArrivalTimeFilter(!showArrivalTimeFilter)}
                  className="flex items-center justify-between w-full mb-3"
                >
                  <span className="font-semibold text-sm text-gray-900">Arrival Time</span>
                  {showArrivalTimeFilter ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {showArrivalTimeFilter && (
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.arrivalBefore6}
                        onChange={(e) => setFilters({ ...filters, arrivalBefore6: e.target.checked })}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300"
                      />
                      <span className="text-sm text-gray-700">Before 6AM</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.arrival6to12}
                        onChange={(e) => setFilters({ ...filters, arrival6to12: e.target.checked })}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300"
                      />
                      <span className="text-sm text-gray-700">6AM - 12PM</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.arrival12to6}
                        onChange={(e) => setFilters({ ...filters, arrival12to6: e.target.checked })}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300"
                      />
                      <span className="text-sm text-gray-700">12PM - 6PM</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.arrivalAfter6}
                        onChange={(e) => setFilters({ ...filters, arrivalAfter6: e.target.checked })}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300"
                      />
                      <span className="text-sm text-gray-700">After 6PM</span>
                    </label>
                  </div>
                )}
              </div>

              {/* Airlines */}
              <div className="mb-4">
                <button
                  onClick={() => setShowAirlinesFilter(!showAirlinesFilter)}
                  className="flex items-center justify-between w-full mb-3"
                >
                  <span className="font-semibold text-sm text-gray-900">Airlines</span>
                  {showAirlinesFilter ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {showAirlinesFilter && (
                  <div className="space-y-2">
                    <label className="flex items-center justify-between cursor-pointer">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={filters.airIndia}
                          onChange={(e) => setFilters({ ...filters, airIndia: e.target.checked })}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300"
                        />
                        <span className="text-sm text-gray-700">Air India</span>
                      </div>
                      <span className="text-xs text-gray-500">₹ 4,099</span>
                    </label>
                    <label className="flex items-center justify-between cursor-pointer">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={filters.indigo}
                          onChange={(e) => setFilters({ ...filters, indigo: e.target.checked })}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300"
                        />
                        <span className="text-sm text-gray-700">Indigo</span>
                      </div>
                      <span className="text-xs text-gray-500">₹ 3,499</span>
                    </label>
                    <label className="flex items-center justify-between cursor-pointer">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={filters.indigoAlt}
                          onChange={(e) => setFilters({ ...filters, indigoAlt: e.target.checked })}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300"
                        />
                        <span className="text-sm text-gray-700">Indigo</span>
                      </div>
                      <span className="text-xs text-gray-500">₹ 3,899</span>
                    </label>
                  </div>
                )}
              </div>

              <button className="w-full mt-6 py-2 text-center text-blue-600 hover:text-blue-700 font-medium flex items-center justify-center gap-2">
                SCROLL TO TOP
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
              </button>
            </div>
          </div>

          {/* Main Content - Flight Results */}
          <div className="flex-1">
            <div className="bg-white rounded-lg shadow-sm mb-6 p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  Select flight from {segments[currentSegment]?.from} to {segments[currentSegment]?.to}
                </h2>
                <span className="text-sm text-gray-600">{flights.length} flights found</span>
              </div>

              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setSortBy('cheapest')}
                  className={`flex - 1 px - 6 py - 3 rounded - lg font - medium transition - colors ${sortBy === 'cheapest'
                    ? 'bg-blue-900 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    } `}
                >
                  <div className="text-sm">Cheapest</div>
                  <div className="text-xs opacity-80">07:15h</div>
                </button>
                <button
                  onClick={() => setSortBy('fastest')}
                  className={`flex - 1 px - 6 py - 3 rounded - lg font - medium transition - colors ${sortBy === 'fastest'
                    ? 'bg-blue-900 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    } `}
                >
                  <div className="text-sm">Fastest</div>
                  <div className="text-xs opacity-80">02h 45m</div>
                </button>
                <button
                  onClick={() => setSortBy('best')}
                  className={`flex - 1 px - 6 py - 3 rounded - lg font - medium transition - colors ${sortBy === 'best'
                    ? 'bg-blue-900 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    } `}
                >
                  <div className="text-sm">Best</div>
                  <div className="text-xs opacity-80">Recommended</div>
                </button>
              </div>
            </div>

            {/* Flight Cards */}
            <div className="space-y-4">
              {isLoading ? (
                <div className="flex items-center justify-center py-20">
                  <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Searching for flights...</p>
                  </div>
                </div>
              ) : flights.length === 0 ? (
                <div className="flex items-center justify-center py-20">
                  <div className="text-center">
                    <p className="text-gray-600 mb-2">No flights found for this route</p>
                    <p className="text-sm text-gray-500">Try adjusting your filters</p>
                  </div>
                </div>
              ) : (
                flights.map((flight) => (
                  <div key={flight.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      {/* Airline Info */}
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Plane className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">{flight.airline}</div>
                          <div className="text-sm text-gray-500">{flight.flightNumber}</div>
                        </div>
                      </div>

                      {/* Flight Times */}
                      <div className="flex items-center gap-8">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-gray-900">{flight.departureTime}</div>
                          <div className="text-sm text-gray-500">{flight.departureAirport}</div>
                        </div>

                        <div className="text-center">
                          <div className="text-sm text-gray-500">{flight.duration}</div>
                          <div className="w-24 h-px bg-gray-300 my-2 relative">
                            <div className="absolute top-1/2 left-0 w-2 h-2 bg-gray-400 rounded-full transform -translate-y-1/2"></div>
                            <div className="absolute top-1/2 right-0 w-2 h-2 bg-gray-400 rounded-full transform -translate-y-1/2"></div>
                          </div>
                          <div className="text-xs text-green-600 font-medium">{flight.stops}</div>
                        </div>

                        <div className="text-center">
                          <div className="text-2xl font-bold text-gray-900">{flight.arrivalTime}</div>
                          <div className="text-sm text-gray-500">{flight.arrivalAirport}</div>
                        </div>
                      </div>

                      {/* Price and Select */}
                      <div className="text-right">
                        <div className="text-2xl font-bold text-gray-900">₹{flight.price.toLocaleString()}</div>
                        <div className="text-xs text-gray-500 mb-3">PER ADULT</div>
                        <button
                          onClick={() => handleSelectFlight(flight)}
                          className={`px - 8 py - 2 rounded - lg font - semibold transition - colors ${selectedFlights.get(currentSegment)?.id === flight.id
                            ? 'bg-green-600 text-white'
                            : 'bg-red-500 hover:bg-red-600 text-white'
                            } `}
                        >
                          {selectedFlights.get(currentSegment)?.id === flight.id ? 'Selected' : 'Select'}
                        </button>
                        <button className="mt-2 text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1 justify-end w-full">
                          View Flight Details
                          <ChevronDown className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Pagination */}
            <div className="mt-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Items per page :</span>
                <select className="border border-gray-300 rounded px-2 py-1 text-sm">
                  <option>10</option>
                  <option>25</option>
                  <option>50</option>
                </select>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">01 of 10</span>
                <div className="flex gap-1">
                  <button className="p-1 hover:bg-gray-100 rounded">
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                    </svg>
                  </button>
                  <button className="p-1 hover:bg-gray-100 rounded">
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <button className="p-1 hover:bg-gray-100 rounded">
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                  <button className="p-1 hover:bg-gray-100 rounded">
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar - Selected Flights Summary */}
      {selectedFlights.size > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-gray-900 text-white shadow-2xl z-50">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-8">
                {Array.from(selectedFlights.entries()).map(([segmentIndex, flight]) => (
                  <div key={segmentIndex} className="flex items-center gap-4">
                    {segmentIndex > 0 && <div className="h-8 w-px bg-gray-700" />}
                    <div className="flex items-center gap-3">
                      <Plane className="w-5 h-5 text-gray-400 rotate-90" />
                      <div>
                        <div className="text-xs text-gray-400">{flight.departureAirport} - {flight.arrivalAirport}</div>
                        <div className="text-sm font-semibold">{flight.flightNumber}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-6">
                <div className="text-right">
                  <div className="text-xs text-gray-400">Total</div>
                  <div className="text-2xl font-bold">₹ {totalPrice.toLocaleString()}</div>
                </div>
                {currentSegment < segments.length - 1 ? (
                  <button
                    onClick={handleNextFlight}
                    disabled={!selectedFlights.has(currentSegment)}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-8 py-3 rounded-lg font-semibold transition-colors"
                  >
                    NEXT FLIGHT
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      // Save selected flights to sessionStorage
                      const firstSegment = segments[0];
                      const lastSegment = segments[segments.length - 1];
                      const totalCost = Array.from(selectedFlights.values()).reduce((sum, flight) => sum + flight.price, 0);

                      sessionStorage.setItem('selectedFlight', JSON.stringify({
                        tripType: 'multicity',
                        airline: Array.from(selectedFlights.values())[0]?.airline,
                        flightNumber: Array.from(selectedFlights.values())[0]?.flightNumber,
                        from: firstSegment.from.match(/\(([A-Z]{3})\)/)?.[1] || 'BOM',
                        to: lastSegment.to.match(/\(([A-Z]{3})\)/)?.[1] || 'DEL',
                        departureDate: firstSegment.date,
                        departureTime: Array.from(selectedFlights.values())[0]?.departureTime,
                        arrivalDate: lastSegment.date,
                        arrivalTime: Array.from(selectedFlights.values())[selectedFlights.size - 1]?.arrivalTime,
                        duration: Array.from(selectedFlights.values())[0]?.duration,
                        stops: `Multi - City(${segments.length} segments)`,
                        basefare: totalCost,
                        taxes: 1503,
                        insurance: 0,
                      }));
                      onBookNow?.();
                    }}
                    className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
                  >
                    BOOK NOW
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
