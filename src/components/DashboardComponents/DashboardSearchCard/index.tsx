import { useState, useRef, useEffect } from 'react';
import { Plane, Building2, Palmtree, FileText, Shield, MapPin, Calendar, Users, Search, ArrowRightLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import LocationAutocomplete from '@/features/flights/components/Common/LocationAutocomplete';
import TravelerDropdown from '@/features/flights/components/Common/TravelerDropdown';
import HotelAutocomplete from '@/features/hotels/components/HotelAutocomplete';
import DestinationAutocomplete from '@/features/hotels/components/DestinationAutocomplete';
import RoomGuestSelector from '@/features/hotels/components/RoomGuestSelector';
import { config } from '@/config/env.config';
import type { RoomOccupancy } from '@/features/hotels/types/hotelTypes';
import { searchHotels } from '@/features/hotels/services/hotelSearchService';
import { encodeRoomsToUrl, saveRecentSearch } from '@/utils/hotelUtils';

interface DashboardSearchCardProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onFlightSearch?: (params: any) => void;
}

const TABS = [
  { key: 'flights', label: 'Flights', icon: Plane },
  { key: 'hotels', label: 'Hotels', icon: Building2 },
  { key: 'tours', label: 'Tours & packages', icon: Palmtree },
  { key: 'visa', label: 'Visa', icon: FileText },
  { key: 'insurance', label: 'Insurance', icon: Shield },
];

export default function DashboardSearchCard({
  activeTab,
  onTabChange,
  onFlightSearch,
}: DashboardSearchCardProps) {
  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];

  // ── Flights ──────────────────────────────────────────────────────────────
  const [tripType, setTripType] = useState<'oneway' | 'return' | 'multicity'>('oneway');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [departureDate, setDepartureDate] = useState(today);
  const [returnDate, setReturnDate] = useState('');
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [travelClass, setTravelClass] = useState('Economy');
  const [fareType, setFareType] = useState('Regular');
  const [showTravelerDropdown, setShowTravelerDropdown] = useState(false);
  const travelerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (travelerRef.current && !travelerRef.current.contains(e.target as Node)) {
        setShowTravelerDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const validateTravelerCounts = () => {
    if (children > adults || infants > adults) {
      return { isValid: false, error: 'Children/Infants cannot exceed adults' };
    }
    return { isValid: true, error: null };
  };

  const handleFlightSearch = () => {
    const extractCode = (loc: string) => {
      const match = loc.match(/\(([A-Z]{3})\)/);
      return match ? match[1] : loc.trim();
    };

    const routeInfos: any[] = [
      {
        fromCityOrAirport: { code: extractCode(from) },
        toCityOrAirport: { code: extractCode(to) },
        travelDate: departureDate,
      },
    ];
    if (tripType === 'return' && returnDate) {
      routeInfos.push({
        fromCityOrAirport: { code: extractCode(to) },
        toCityOrAirport: { code: extractCode(from) },
        travelDate: returnDate,
      });
    }

    const cabinClassMap: Record<string, string> = {
      'Economy': 'ECONOMY',
      'Premium Economy': 'PREMIUM_ECONOMY',
      'Business': 'BUSINESS',
      'First Class': 'FIRST',
    };

    const params = {
      tripType,
      from,
      to,
      departureDate,
      returnDate,
      travelers: `${adults + children + infants}`,
      class: cabinClassMap[travelClass] || 'ECONOMY',
      fareType,
      travelerDetails: { adults, children, infants, total: adults + children + infants },
      searchQuery: {
        cabinClass: cabinClassMap[travelClass] || 'ECONOMY',
        paxInfo: {
          ADULT: adults.toString(),
          CHILD: children.toString(),
          INFANT: infants.toString(),
        },
        routeInfos,
        searchModifiers: { isDirectFlight: false, isConnectingFlight: true },
      },
    };

    sessionStorage.setItem('flightSearchParams', JSON.stringify(params));
    onFlightSearch?.(params);
  };

  // ── Hotels ───────────────────────────────────────────────────────────────
  const [hotelLocation, setHotelLocation] = useState('');
  const [hotelDestCode, setHotelDestCode] = useState('');
  const [hotelId, setHotelId] = useState<string | undefined>(undefined);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [bookForGroup] = useState(false);
  const [rooms, setRooms] = useState<RoomOccupancy[]>([
    { numberOfRoom: 1, Adults: 2, Children: 0, childrenAges: [], paxes: [] },
  ]);

  const handleAutocompleteChange = (loc: string, code: string, hId?: string) => {
    setHotelLocation(loc);
    setHotelDestCode(code);
    setHotelId(hId);
  };

  const handleHotelSearch = () => {
    if (!hotelLocation || !checkIn || !checkOut) return;
    const searchParams = {
      location: hotelLocation,
      destinationCode: hotelDestCode,
      checkIn,
      checkOut,
      rooms,
      bookForGroup,
    };
    
    // Convert to the format expected by the API service
    const apiParams: any = {
      destination: hotelLocation || hotelDestCode,
      checkin: checkIn,
      checkout: checkOut,
      rooms: rooms,
      countryCode: 'IN',
      currency: 'INR'
    };

    sessionStorage.setItem('hotelSearchParams', JSON.stringify(searchParams));
    sessionStorage.removeItem('hotelSearchResults');
    
    // Eagerly initiate the search in the background
    searchHotels(apiParams).catch(err => console.error('Early search initiation failed:', err));
    
    // Save to recent searches
    saveRecentSearch({
      name: hotelLocation,
      type: hotelId ? 'hotel' : 'city',
      checkIn,
      checkOut,
      rooms: rooms,
      destCode: hotelDestCode,
      hotelId: hotelId
    });

    const roomsStr = encodeRoomsToUrl(rooms);
    const searchUrl = hotelId 
      ? `/hotels/${hotelId}?city=${encodeURIComponent(hotelLocation)}&checkin=${checkIn}&checkout=${checkOut}&rooms=${roomsStr}`
      : `/hotels/search?city=${encodeURIComponent(hotelLocation)}&destCode=${encodeURIComponent(hotelDestCode)}&checkin=${checkIn}&checkout=${checkOut}&rooms=${roomsStr}`;
    
    navigate(searchUrl, { state: { triggerSearch: true } });
  };

  // ── Visa ─────────────────────────────────────────────────────────────────
  const [nationality, setNationality] = useState('');
  const [destination, setDestination] = useState('');

  const totalTravelers = adults + children + infants;
  const classPretty = travelClass;

  // Custom pill input style
  const inputWrapperClass = "bg-white rounded-xl flex items-center px-4 py-3 shadow-sm h-[52px] w-full relative";

  return (
    <div
      className="relative z-20 mx-auto w-full md:max-w-[791px] flex flex-col backdrop-blur-md"
      style={{
        minHeight: '357px',
        borderRadius: '19.18px',
        borderWidth: '0.8px',
        padding: '24px',
        gap: '24px',
        background: '#FFFFFF26',
        borderTop: '0.8px solid #FFFFFF4D',
        borderColor: 'rgba(255,255,255,0.2)',
        boxShadow: '0px 15.99px 47.96px 0px #0000004D',
      }}
    >
      {/* Tab bar */}
      <div className="flex items-center gap-3 overflow-x-auto thin-scrollbar pb-1">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => onTabChange(tab.key)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 whitespace-nowrap ${isActive
                ? 'bg-white text-blue-600 shadow-md transform scale-105'
                : 'bg-transparent text-white border border-white/40 hover:bg-white/10 hover:border-white/60'
                }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-white/80'}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="flex-1 flex flex-col">
        {/* ═══════════════ HOTELS ═══════════════ */}
        {activeTab === 'hotels' && (
          <div className="flex-1 mt-5 flex flex-col justify-between">
            {/* Inputs Grid */}
            <div className="space-y-4">
              {/* Top Row Inputs */}
              <div className="grid grid-cols-1 md:grid-cols-[2fr_1.2fr_1.2fr] gap-4">
                {/* Destination */}
                <div className="bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full">
                  {config.dashboardSearchEnabled ? (
                    <HotelAutocomplete
                      value={hotelLocation}
                      onChange={handleAutocompleteChange}
                      placeholder="e.g. Goa, Taj Palace"
                      className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full pl-11 pr-4 rounded-xl"
                    />
                  ) : (
                    <DestinationAutocomplete
                      value={hotelLocation}
                      onChange={handleAutocompleteChange}
                      placeholder="Where are you going?"
                      className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full pl-11 pr-4 rounded-xl"
                    />
                  )}
                </div>

                {/* Check In */}
                <div className={inputWrapperClass}>
                  <Calendar className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
                  <input
                    type={checkIn ? "date" : "text"}
                    value={checkIn}
                    min={today}
                    onChange={(e) => setCheckIn(e.target.value)}
                    onFocus={(e) => (e.target.type = "date")}
                    onBlur={(e) => {
                      if (!e.target.value) e.target.type = "text";
                    }}
                    className="w-full text-sm font-medium text-gray-700 bg-transparent focus:outline-none"
                    placeholder="Check-in"
                  />
                </div>

                {/* Check Out */}
                <div className={inputWrapperClass}>
                  <Calendar className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
                  <input
                    type={checkOut ? "date" : "text"}
                    value={checkOut}
                    min={checkIn || today}
                    onChange={(e) => setCheckOut(e.target.value)}
                    onFocus={(e) => (e.target.type = "date")}
                    onBlur={(e) => {
                      if (!e.target.value) e.target.type = "text";
                    }}
                    className="w-full text-sm font-medium text-gray-700 bg-transparent focus:outline-none"
                    placeholder="Check-out"
                  />
                </div>
              </div>

              {/* Bottom Row Inputs */}
              <div className="grid grid-cols-1 md:grid-cols-[2fr_1.2fr_1.2fr] gap-4">
                {/* Rooms and Guests */}
                <div className="bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full">
                  <RoomGuestSelector
                    rooms={rooms}
                    onChange={setRooms}
                    className="w-full bg-transparent px-4 border-0"
                  />
                </div>




                {/* Empty spot in grid to push Search button down below it */}
                <div className="hidden md:block"></div>
              </div>
            </div>

            {/* Bottom Footer Area */}
            <div className="flex items-end justify-between mt-6">
              <div className="flex items-center gap-2 text-white/90 text-[12px] font-medium tracking-wide">
                <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                Live prices • Best deals guaranteed
              </div>

              <button
                onClick={handleHotelSearch}
                className="bg-[#E81919] hover:bg-red-700 text-white font-semibold flex items-center gap-2 px-8 py-3.5 rounded-xl shadow-lg transition-transform active:scale-95 whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
                Search Hotels
              </button>
            </div>
          </div>
        )}

        {/* ═══════════════ FLIGHTS ═══════════════ */}
        {activeTab === 'flights' && (
          <div className="flex-1 flex flex-col justify-between">
            <div className="flex items-center gap-6 text-white text-sm font-medium mb-4">
              {(['oneway', 'return', 'multicity'] as const).map((t) => (
                <label key={t} className="flex items-center gap-2 cursor-pointer select-none" onClick={() => setTripType(t)}>
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${tripType === t ? 'border-blue-400' : 'border-white/70'}`}>
                    {tripType === t && <div className="w-2 h-2 bg-blue-400 rounded-full" />}
                  </div>
                  {t === 'oneway' ? 'One Way' : t === 'return' ? 'Round Trip' : 'Multi City'}
                </label>
              ))}
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-center">
                <div className="bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full">
                  <LocationAutocomplete
                    value={from}
                    onChange={setFrom}
                    placeholder="Where from?"
                    className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full !px-4 !pl-11 rounded-xl"
                  />
                  <Plane className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>

                <button
                  onClick={() => { const tmp = from; setFrom(to); setTo(tmp); }}
                  className="p-2.5 rounded-full bg-white/20 hover:bg-white/30 text-white shadow-sm transition-colors mx-auto"
                >
                  <ArrowRightLeft className="w-4 h-4" />
                </button>

                <div className="bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full">
                  <LocationAutocomplete
                    value={to}
                    onChange={setTo}
                    placeholder="Where to?"
                    className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full !px-4 !pl-11 rounded-xl"
                  />
                  <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className={inputWrapperClass}>
                  <Calendar className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
                  <input
                    type={departureDate ? "date" : "text"}
                    value={departureDate}
                    min={today}
                    onChange={(e) => setDepartureDate(e.target.value)}
                    onFocus={(e) => (e.target.type = "date")}
                    onBlur={(e) => {
                      if (!e.target.value) e.target.type = "text";
                    }}
                    placeholder="Depart"
                    className="w-full text-sm font-medium text-gray-700 bg-transparent focus:outline-none"
                  />
                </div>

                {tripType === 'return' ? (
                  <div className={inputWrapperClass}>
                    <Calendar className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
                    <input
                      type={returnDate ? "date" : "text"}
                      value={returnDate}
                      min={departureDate || today}
                      onChange={(e) => setReturnDate(e.target.value)}
                      onFocus={(e) => (e.target.type = "date")}
                      onBlur={(e) => {
                        if (!e.target.value) e.target.type = "text";
                      }}
                      placeholder="Return"
                      className="w-full text-sm font-medium text-gray-700 bg-transparent focus:outline-none"
                    />
                  </div>
                ) : (
                  <div className="hidden md:block"></div>
                )}

                <div className={`${inputWrapperClass} relative`} ref={travelerRef}>
                  <button
                    onClick={() => setShowTravelerDropdown(!showTravelerDropdown)}
                    className="w-full text-left flex items-center"
                  >
                    <Users className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
                    <span className="text-sm font-medium text-gray-700">
                      {totalTravelers} Pax · {classPretty}
                    </span>
                  </button>
                  {showTravelerDropdown && (
                    <div className="absolute top-14 left-0 mt-1 z-50">
                      <TravelerDropdown
                        adults={adults}
                        children={children}
                        infants={infants}
                        travelClass={travelClass}
                        fareType={fareType}
                        onAddAdult={() => setAdults((a) => Math.min(a + 1, 9))}
                        onRemoveAdult={() => setAdults((a) => Math.max(a - 1, 1))}
                        onAddChild={() => setChildren((c) => c + 1)}
                        onRemoveChild={() => setChildren((c) => Math.max(c - 1, 0))}
                        onAddInfant={() => setInfants((i) => i + 1)}
                        onRemoveInfant={() => setInfants((i) => Math.max(i - 1, 0))}
                        onClassChange={setTravelClass}
                        onFareTypeChange={setFareType}
                        onClose={() => setShowTravelerDropdown(false)}
                        validateTravelerCounts={validateTravelerCounts}
                        maxTravelers={9}
                        minAdults={1}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-end justify-between mt-6">
              <div className="flex items-center gap-2 text-white/90 text-[12px] font-medium tracking-wide">
                <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                Live prices • Best deals guaranteed
              </div>
              <button
                onClick={handleFlightSearch}
                className="bg-[#E81919] hover:bg-red-700 text-white font-semibold flex items-center gap-2 px-8 py-3.5 rounded-xl shadow-lg transition-transform active:scale-95 whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
                Search Flights
              </button>
            </div>
          </div>
        )}

        {/* ═══════════════ VISA / OTHERS ═══════════════ */}
        {['visa', 'tours', 'insurance'].includes(activeTab) && (
          <div className="flex-1 flex flex-col justify-between mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={inputWrapperClass}>
                <Users className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
                <input
                  type="text"
                  value={nationality}
                  onChange={(e) => setNationality(e.target.value)}
                  placeholder="Your Nationality (e.g. Indian)"
                  className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none"
                />
              </div>
              <div className={inputWrapperClass}>
                <MapPin className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Destination Country"
                  className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end mt-6">
              <button
                onClick={() => navigate('/visa')}
                className="bg-[#E81919] hover:bg-red-700 text-white font-semibold flex items-center gap-2 px-8 py-3.5 rounded-xl shadow-lg transition-transform active:scale-95 whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
                Check Requirements
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
