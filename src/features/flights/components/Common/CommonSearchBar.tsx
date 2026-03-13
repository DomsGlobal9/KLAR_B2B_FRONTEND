import React, { useState, useEffect, useRef } from 'react';
import { Search, Calendar, Users, Plus, Minus, X, ArrowRightLeft } from 'lucide-react';
import LocationAutocomplete from './LocationAutocomplete';
import { CommonSearchBarProps, Segment } from '../../types/types.commonSearchbar';

export default function CommonSearchBarEnhanced({
  onSearch,
  isLoading = false,
  initialParams,
  className = '',
}: CommonSearchBarProps) {
  const [tripType, setTripType] = useState<'oneway' | 'return' | 'multicity'>(
    initialParams?.tripType || 'oneway',
  );

  // One Way / Return
  const [from, setFrom] = useState(initialParams?.from || 'Mumbai (Bombay), India');
  const [to, setTo] = useState(initialParams?.to || 'IXC – Chandigarh, India');
  const [departureDate, setDepartureDate] = useState(initialParams?.departureDate || '2025-12-05');
  const [returnDate, setReturnDate] = useState(initialParams?.returnDate || '');

  // Multi City
  const [segments, setSegments] = useState<Segment[]>(
    initialParams?.segments || [
      { from: '', to: '', date: '' },
      { from: '', to: '', date: '' },
    ],
  );

  // Travelers & Class
  const [paxInfo, setPaxInfo] = useState({
    ADULT: initialParams?.paxInfo?.ADULT || 1,
    CHILD: initialParams?.paxInfo?.CHILD || 0,
    INFANT: initialParams?.paxInfo?.INFANT || 0,
  });
  const [cabinClass, setCabinClass] = useState(initialParams?.cabinClass || 'ECONOMY');
  const [fareType, setFareType] = useState('Regular');

  // UI State
  const [showEditModal, setShowEditModal] = useState(false);
  const [showTravelerDropdown, setShowTravelerDropdown] = useState(false);
  const travelerRef = useRef<HTMLDivElement>(null);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (travelerRef.current && !travelerRef.current.contains(event.target as Node)) {
        setShowTravelerDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSwapLocations = () => {
    setFrom(to);
    setTo(from);
  };

  const handleAddSegment = () => {
    if (segments.length < 5) {
      setSegments([...segments, { from: '', to: '', date: '' }]);
    }
  };

  const handleRemoveSegment = (index: number) => {
    if (segments.length > 2) {
      const newSegments = [...segments];
      newSegments.splice(index, 1);
      setSegments(newSegments);
    }
  };

  const updateSegment = (index: number, field: keyof Segment, value: string) => {
    const newSegments = [...segments];
    newSegments[index][field] = value;
    setSegments(newSegments);
  };

  const handleSearch = () => {
    const extractCode = (loc: string) => {
      const match = loc.match(/\(([A-Z]{3})\)/);
      return match ? match[1] : loc;
    };

    let routeInfos: any[] = [];

    if (tripType === 'multicity') {
      routeInfos = segments.map((seg) => ({
        fromCityOrAirport: { code: extractCode(seg.from) },
        toCityOrAirport: { code: extractCode(seg.to) },
        travelDate: seg.date,
      }));
    } else {
      routeInfos.push({
        fromCityOrAirport: { code: extractCode(from) },
        toCityOrAirport: { code: extractCode(to) },
        travelDate: departureDate,
      });

      if (tripType === 'return' && returnDate) {
        routeInfos.push({
          fromCityOrAirport: { code: extractCode(to) },
          toCityOrAirport: { code: extractCode(from) },
          travelDate: returnDate,
        });
      }
    }

    const payload = {
      searchQuery: {
        cabinClass,
        paxInfo: {
          ADULT: paxInfo.ADULT,
          CHILD: paxInfo.CHILD,
          INFANT: paxInfo.INFANT,
        },
        routeInfos,
        searchModifiers: {
          isDirectFlight: false,
          isConnectingFlight: true,
        },
      },
    };

    setShowEditModal(false);
    onSearch(payload);
  };

  const totalTravelers = paxInfo.ADULT + paxInfo.CHILD + paxInfo.INFANT;
  const travelersLabel = `${totalTravelers} Pax, ${cabinClass.charAt(0) + cabinClass.slice(1).toLowerCase().replace('_', ' ')}, ${fareType}`;

  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <>
      <div className={`w-full ${className}`}>
        {/* Compact Horizontal Display */}
        <div className="bg-[#E3F2FD] px-6 py-4 rounded-lg hover:shadow-md transition-shadow">
          <div className="flex items-center gap-6">
            {/* Trip Type */}
            <div className="flex-shrink-0">
              <div className="text-xs font-medium text-gray-600 mb-2">Trip Type</div>
              <button
                onClick={() => setShowEditModal(true)}
                className="text-sm font-medium border-b border-gray-800 pb-0.5 hover:text-blue-600 transition-colors"
              >
                {tripType === 'oneway'
                  ? 'One Way'
                  : tripType === 'return'
                    ? 'Round Trip'
                    : 'Multi City'}
              </button>
            </div>

            <div className="h-12 w-px bg-gray-300"></div>

            {/* From */}
            <button
              onClick={() => setShowEditModal(true)}
              className="flex-1 text-left hover:bg-white/50 -m-2 p-2 rounded transition-colors"
            >
              <div className="text-xs font-medium text-gray-600 mb-2">From</div>
              <div className="text-sm font-medium">{from}</div>
            </button>

            {/* Swap Button */}
            <button
              onClick={handleSwapLocations}
              className="flex-shrink-0 p-2 rounded-full bg-red-500 hover:bg-red-600 text-white transition-colors"
              aria-label="Swap origin and destination"
            >
              <ArrowRightLeft className="w-4 h-4" />
            </button>

            {/* To */}
            <button
              onClick={() => setShowEditModal(true)}
              className="flex-1 text-left hover:bg-white/50 -m-2 p-2 rounded transition-colors"
            >
              <div className="text-xs font-medium text-gray-600 mb-2">To</div>
              <div className="text-sm font-medium">{to}</div>
            </button>

            <div className="h-12 w-px bg-gray-300"></div>

            {/* Departure */}
            <button
              onClick={() => setShowEditModal(true)}
              className="flex-shrink-0 w-32 text-left hover:bg-white/50 -m-2 p-2 rounded transition-colors"
            >
              <div className="text-xs font-medium text-gray-600 mb-2">Departure</div>
              <div className="text-sm font-medium">{formatDisplayDate(departureDate)}</div>
            </button>

            <div className="h-12 w-px bg-gray-300"></div>

            {/* Return */}
            <button
              onClick={() => setShowEditModal(true)}
              className="flex-shrink-0 w-24 text-left hover:bg-white/50 -m-2 p-2 rounded transition-colors"
            >
              <div className="text-xs font-medium text-gray-600 mb-2">Return</div>
              <div className="text-sm font-medium">
                {tripType === 'return' && returnDate ? formatDisplayDate(returnDate) : 'No'}
              </div>
            </button>

            <div className="h-12 w-px bg-gray-300"></div>

            {/* Travelers / Class / Fare */}
            <button
              onClick={() => setShowEditModal(true)}
              className="flex-1 text-left hover:bg-white/50 -m-2 p-2 rounded transition-colors"
            >
              <div className="text-xs font-medium text-gray-600 mb-2">
                Travellers / Class / Fare
              </div>
              <div className="text-sm font-medium">{travelersLabel}</div>
            </button>

            <div className="h-12 w-px bg-gray-300"></div>

            {/* Search Button */}
            <button
              onClick={handleSearch}
              disabled={isLoading}
              className="flex-shrink-0 bg-[#000000] hover:bg-gray-900 text-white px-12 py-3 rounded-lg font-medium transition-colors disabled:opacity-60"
            >
              {isLoading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center pt-20 px-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[80vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Modify Search</h2>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Trip Type Tabs */}
            <div className="flex bg-gray-50/80 border-b border-gray-200">
              {['oneway', 'return', 'multicity'].map((type) => (
                <button
                  key={type}
                  onClick={() => setTripType(type as any)}
                  className={`flex-1 py-3.5 px-5 text-sm font-medium transition-all ${
                    tripType === type
                      ? 'bg-white text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:bg-gray-100/60'
                  }`}
                >
                  {type === 'oneway' ? 'One Way' : type === 'return' ? 'Round Trip' : 'Multi City'}
                </button>
              ))}
            </div>

            <div className="p-6">
              {tripType === 'multicity' ? (
                <div className="space-y-5">
                  {segments.map((segment, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end bg-gray-50 p-5 rounded-xl relative"
                    >
                      <div className="md:col-span-5 space-y-1.5">
                        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                          From
                        </label>
                        <LocationAutocomplete
                          value={segment.from}
                          onChange={(val) => updateSegment(index, 'from', val)}
                          placeholder="Origin city or airport"
                        />
                      </div>

                      <div className="md:col-span-1 flex justify-center items-end pb-3">
                        <ArrowRightLeft className="w-5 h-5 text-gray-400" />
                      </div>
                      

                      <div className="md:col-span-5 space-y-1.5">
                        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                          To
                        </label>
                        <LocationAutocomplete
                          value={segment.to}
                          onChange={(val) => updateSegment(index, 'to', val)}
                          placeholder="Destination city or airport"
                        />
                      </div>

                      <div className="md:col-span-1 space-y-1.5">
                        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                          Date
                        </label>
                        <input
                          type="date"
                          value={segment.date}
                          min={today}
                          onChange={(e) => updateSegment(index, 'date', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm"
                        />
                      </div>

                      {index > 1 && (
                        <button
                          onClick={() => handleRemoveSegment(index)}
                          className="absolute -right-3 -top-3 bg-red-100 text-red-600 p-1.5 rounded-full shadow hover:bg-red-200 transition"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}

                  <button
                    onClick={handleAddSegment}
                    disabled={segments.length >= 5}
                    className="flex items-center gap-2 text-blue-600 font-medium text-sm hover:text-blue-700 disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4" /> Add another city
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Locations Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-4 items-end">
                    <div className="lg:col-span-3 space-y-1.5">
                      <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                        From
                      </label>
                      <LocationAutocomplete
                        value={from}
                        onChange={setFrom}
                        placeholder="Mumbai (BOM)"
                      />
                    </div>

                    <div className="flex justify-center items-end pb-3">
                      <button
                        onClick={handleSwapLocations}
                        className="p-2.5 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                      >
                        <ArrowRightLeft className="w-5 h-5 text-gray-600" />
                      </button>
                    </div>
                    

                    <div className="lg:col-span-3 space-y-1.5">
                      <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                        To
                      </label>
                      <LocationAutocomplete
                        value={to}
                        onChange={setTo}
                        placeholder="Chandigarh (IXC)"
                      />
                    </div>
                  </div>

                  {/* Dates and Travelers Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                        Departure
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-500 pointer-events-none" />
                        <input
                          type="date"
                          value={departureDate}
                          min={today}
                          onChange={(e) => setDepartureDate(e.target.value)}
                          className="w-full pl-10 py-3 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm"
                        />
                      </div>
                    </div>

                    {tripType === 'return' && (
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                          Return
                        </label>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-500 pointer-events-none" />
                          <input
                            type="date"
                            value={returnDate}
                            min={departureDate || today}
                            onChange={(e) => setReturnDate(e.target.value)}
                            className="w-full pl-10 py-3 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm"
                          />
                        </div>
                      </div>
                    )}

                    <div className="lg:col-span-2 space-y-1.5">
                      <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                        Travelers & Class
                      </label>
                      <div className="relative" ref={travelerRef}>
                        <button
                          onClick={() => setShowTravelerDropdown(!showTravelerDropdown)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg flex items-center justify-between text-sm bg-white hover:border-gray-400 transition"
                        >
                          <div className="flex items-center gap-2.5">
                            <Users className="w-5 h-5 text-gray-500" />
                            <span className="font-medium">{travelersLabel}</span>
                          </div>
                        </button>

                        {showTravelerDropdown && (
                          <div className="absolute z-50 mt-2 w-80 right-0 bg-white border border-gray-200 rounded-xl shadow-2xl p-6">
                            {/* Adults */}
                            <div className="flex items-center justify-between mb-5">
                              <div>
                                <div className="font-semibold">Adults</div>
                                <div className="text-xs text-gray-500">12+ years</div>
                              </div>
                              <div className="flex items-center gap-3">
                                <button
                                  onClick={() =>
                                    setPaxInfo({
                                      ...paxInfo,
                                      ADULT: Math.max(1, paxInfo.ADULT - 1),
                                    })
                                  }
                                  className="w-9 h-9 rounded-full border hover:bg-gray-100"
                                >
                                  <Minus className="w-4 h-4 mx-auto" />
                                </button>
                                <span className="w-8 text-center font-semibold">
                                  {paxInfo.ADULT}
                                </span>
                                <button
                                  onClick={() =>
                                    setPaxInfo({ ...paxInfo, ADULT: paxInfo.ADULT + 1 })
                                  }
                                  className="w-9 h-9 rounded-full border hover:bg-gray-100"
                                >
                                  <Plus className="w-4 h-4 mx-auto" />
                                </button>
                              </div>
                            </div>

                            {/* Children */}
                            <div className="flex items-center justify-between mb-5">
                              <div>
                                <div className="font-semibold">Children</div>
                                <div className="text-xs text-gray-500">2-11 years</div>
                              </div>
                              <div className="flex items-center gap-3">
                                <button
                                  onClick={() =>
                                    setPaxInfo({
                                      ...paxInfo,
                                      CHILD: Math.max(0, paxInfo.CHILD - 1),
                                    })
                                  }
                                  className="w-9 h-9 rounded-full border hover:bg-gray-100"
                                >
                                  <Minus className="w-4 h-4 mx-auto" />
                                </button>
                                <span className="w-8 text-center font-semibold">
                                  {paxInfo.CHILD}
                                </span>
                                <button
                                  onClick={() =>
                                    setPaxInfo({ ...paxInfo, CHILD: paxInfo.CHILD + 1 })
                                  }
                                  className="w-9 h-9 rounded-full border hover:bg-gray-100"
                                >
                                  <Plus className="w-4 h-4 mx-auto" />
                                </button>
                              </div>
                            </div>

                            {/* Infants */}
                            <div className="flex items-center justify-between mb-5">
                              <div>
                                <div className="font-semibold">Infants</div>
                                <div className="text-xs text-gray-500">Under 2 years</div>
                              </div>
                              <div className="flex items-center gap-3">
                                <button
                                  onClick={() =>
                                    setPaxInfo({
                                      ...paxInfo,
                                      INFANT: Math.max(0, paxInfo.INFANT - 1),
                                    })
                                  }
                                  className="w-9 h-9 rounded-full border hover:bg-gray-100"
                                >
                                  <Minus className="w-4 h-4 mx-auto" />
                                </button>
                                <span className="w-8 text-center font-semibold">
                                  {paxInfo.INFANT}
                                </span>
                                <button
                                  onClick={() =>
                                    setPaxInfo({ ...paxInfo, INFANT: paxInfo.INFANT + 1 })
                                  }
                                  className="w-9 h-9 rounded-full border hover:bg-gray-100"
                                >
                                  <Plus className="w-4 h-4 mx-auto" />
                                </button>
                              </div>
                            </div>

                            {/* Cabin Class */}
                            <div className="pt-5 border-t">
                              <div className="font-semibold mb-3 text-sm">Cabin Class</div>
                              <div className="grid grid-cols-2 gap-2">
                                {['ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS', 'FIRST'].map((cls) => (
                                  <button
                                    key={cls}
                                    onClick={() => setCabinClass(cls)}
                                    className={`py-2 px-3 text-sm rounded-lg border-2 transition ${
                                      cabinClass === cls
                                        ? 'bg-blue-600 border-blue-600 text-white'
                                        : 'border-gray-200 hover:border-gray-300'
                                    }`}
                                  >
                                    {cls.replace('_', ' ')}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <button
                              onClick={() => setShowTravelerDropdown(false)}
                              className="mt-6 w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700"
                            >
                              Done
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 mt-8 pt-6 border-t">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSearch}
                  disabled={isLoading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      Search Flights
                      <Search className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
