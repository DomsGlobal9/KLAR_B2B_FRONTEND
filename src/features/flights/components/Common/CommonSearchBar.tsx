import { useState, useEffect, useRef } from 'react';
import { Plus, Minus, X, ArrowRightLeft } from 'lucide-react';
import LocationAutocomplete from './LocationAutocomplete';
import { CommonSearchBarProps, Segment } from '../../types/types.commonSearchbar';
import { Button } from "../../../../../@/components/ui/button";

export default function CommonSearchBarEnhanced({
  onSearch,
  isLoading = false,
  initialParams,
  className = '',
}: CommonSearchBarProps) {
  const [tripType, setTripType] = useState<'oneway' | 'return' | 'multicity'>(
    initialParams?.tripType || 'oneway',
  );

  const [from, setFrom] = useState(initialParams?.from || 'Mumbai (Bombay), India');
  const [to, setTo] = useState(initialParams?.to || 'IXC – Chandigarh, India');
  const [departureDate, setDepartureDate] = useState(initialParams?.departureDate || '2025-12-05');
  const [returnDate, setReturnDate] = useState(initialParams?.returnDate || '');

  const [segments, setSegments] = useState<Segment[]>(
    initialParams?.segments || [
      { from: '', to: '', date: '' },
      { from: '', to: '', date: '' },
    ],
  );

  const [paxInfo, setPaxInfo] = useState({
    ADULT: initialParams?.paxInfo?.ADULT || 1,
    CHILD: initialParams?.paxInfo?.CHILD || 0,
    INFANT: initialParams?.paxInfo?.INFANT || 0,
  });
  const [cabinClass, setCabinClass] = useState(initialParams?.cabinClass || 'ECONOMY');

  const [editingField, setEditingField] = useState<string | null>(null);
  const [editingSegmentIndex, setEditingSegmentIndex] = useState<number | null>(null);
  const [editingSegmentField, setEditingSegmentField] = useState<string | null>(null);

  const [showTravelerDropdown, setShowTravelerDropdown] = useState(false);
  const travelerRef = useRef<HTMLDivElement>(null);

  const today = new Date().toISOString().split('T')[0];

  const getCityName = (location: string) => {
    if (!location) return 'Not selected';
    return location.replace(/\([^)]*\)/g, '').trim();
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (travelerRef.current && !travelerRef.current.contains(event.target as Node)) {
        setShowTravelerDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (initialParams?.tripType === 'multicity' && initialParams?.segments) {
      const validSegments = initialParams.segments.map((seg: any) => ({
        from: seg.from || '',
        to: seg.to || '',
        date: seg.date || ''
      }));
      setSegments(validSegments);
    }
  }, [initialParams]);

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
    if (!newSegments[index]) return;
    newSegments[index][field] = value;
    setSegments(newSegments);
  };

  const handleSegmentFieldClick = (index: number, field: string) => {
    setEditingSegmentIndex(index);
    setEditingSegmentField(field);
  };

  const handleSegmentFieldBlur = () => {
    setEditingSegmentIndex(null);
    setEditingSegmentField(null);
  };

  const handleSearch = () => {
    const extractCode = (loc: string) => {
      if (!loc) return '';
      const match = loc.match(/\(([A-Z]{3})\)/);
      return match ? match[1] : loc;
    };

    let routeInfos: any[] = [];

    if (tripType === 'multicity') {
      const validSegments = segments.filter(seg => seg.from && seg.to && seg.date);

      if (validSegments.length === 0) {
        console.error('No valid segments to search');
        return;
      }

      routeInfos = validSegments.map((seg) => ({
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
          isDirectFlight: true,
          isConnectingFlight: true,
        },
      },
    };

    const searchParamsToStore = {
      tripType,
      from,
      to,
      departureDate,
      returnDate,
      class: cabinClass,
      paxInfo: {
        ADULT: paxInfo.ADULT,
        CHILD: paxInfo.CHILD,
        INFANT: paxInfo.INFANT,
      },
      travelerDetails: {
        adults: paxInfo.ADULT,
        children: paxInfo.CHILD,
        infants: paxInfo.INFANT,
        total: paxInfo.ADULT + paxInfo.CHILD + paxInfo.INFANT
      },
      segments: tripType === 'multicity' ? segments : undefined,
    };

    sessionStorage.setItem('flightSearchParams', JSON.stringify(searchParamsToStore));

    if (tripType === 'multicity') {
      sessionStorage.setItem('multiCitySearchParams', JSON.stringify({
        segments: segments,
        travelers: `${paxInfo.ADULT + paxInfo.CHILD + paxInfo.INFANT} Traveler${paxInfo.ADULT + paxInfo.CHILD + paxInfo.INFANT > 1 ? 's' : ''}, ${cabinClass}`,
        class: cabinClass,
        travelerDetails: {
          adults: paxInfo.ADULT,
          children: paxInfo.CHILD,
          infants: paxInfo.INFANT,
          total: paxInfo.ADULT + paxInfo.CHILD + paxInfo.INFANT
        },
        paxInfo: { ADULT: paxInfo.ADULT, CHILD: paxInfo.CHILD, INFANT: paxInfo.INFANT }
      }));
    } else {
      sessionStorage.setItem('flightSearchParams', JSON.stringify(searchParamsToStore));
    }

    onSearch(payload);
  };

  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const handleFieldEdit = (fieldName: string) => {
    setEditingField(editingField === fieldName ? null : fieldName);
  };

  // Multi-city rendering with responsive design
  const renderMultiCity = () => {
    return (
      <div className="space-y-2">
        {/* Main Box - First Row with Trip Type and Passenger Info */}
        <div className="bg-white px-2 sm:px-3 py-2 rounded-lg border-2 border-black">
          <div className="flex flex-col lg:flex-row lg:items-center gap-1 lg:gap-2">
            {/* Trip Type */}
            <div className="flex-1 min-w-[60px] sm:min-w-[70px] flex flex-col">
              <div className="text-[8px] sm:text-[10px] font-medium text-gray-600 mb-0.5">Trip Type</div>
              <div className="text-[11px] sm:text-[13px] font-semibold truncate">Multi City</div>
            </div>

            <div className="hidden lg:block h-8 w-px bg-gray-300 flex-shrink-0"></div>
            <div className="lg:hidden w-full h-px bg-gray-300"></div>

            {/* First Segment - From, To, Depart */}
            {segments.length > 0 && (
              <>
                <div className="flex-1 min-w-[60px] sm:min-w-[70px] flex flex-col">
                  <div className="bg-[#F8F9FA] border rounded p-1 sm:p-1.5 flex flex-col justify-center" style={{ borderWidth: '0.79px', minHeight: '36px sm:min-h-[42px]' }}>
                    <div className="text-[8px] sm:text-[10px] font-medium text-gray-600">From</div>
                    {editingSegmentIndex === 0 && editingSegmentField === 'from' ? (
                      <LocationAutocomplete
                        value={segments[0]?.from || ''}
                        onChange={(val) => updateSegment(0, 'from', val)}
                        placeholder="From"
                        className="w-full text-xs sm:text-sm"
                        onBlur={handleSegmentFieldBlur}
                        autoFocus
                      />
                    ) : (
                      <div
                        className="text-[11px] sm:text-[13px] font-semibold truncate cursor-pointer hover:text-blue-600"
                        onClick={() => handleSegmentFieldClick(0, 'from')}
                      >
                        {getCityName(segments[0]?.from || '')}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex-1 min-w-[60px] sm:min-w-[70px] flex flex-col">
                  <div className="bg-[#F8F9FA] border rounded p-1 sm:p-1.5 flex flex-col justify-center" style={{ borderWidth: '0.79px', minHeight: '36px sm:min-h-[42px]' }}>
                    <div className="text-[8px] sm:text-[10px] font-medium text-gray-600">To</div>
                    {editingSegmentIndex === 0 && editingSegmentField === 'to' ? (
                      <LocationAutocomplete
                        value={segments[0]?.to || ''}
                        onChange={(val) => updateSegment(0, 'to', val)}
                        placeholder="To"
                        className="w-full text-xs sm:text-sm"
                        onBlur={handleSegmentFieldBlur}
                        autoFocus
                      />
                    ) : (
                      <div
                        className="text-[11px] sm:text-[13px] font-semibold truncate cursor-pointer hover:text-blue-600"
                        onClick={() => handleSegmentFieldClick(0, 'to')}
                      >
                        {getCityName(segments[0]?.to || '')}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex-1 min-w-[60px] sm:min-w-[70px] flex flex-col">
                  <div className="bg-[#F8F9FA] border rounded p-1 sm:p-1.5 flex flex-col justify-center" style={{ borderWidth: '0.79px', minHeight: '36px sm:min-h-[42px]' }}>
                    <div className="text-[8px] sm:text-[10px] font-medium text-gray-600">Depart</div>
                    {editingSegmentIndex === 0 && editingSegmentField === 'date' ? (
                      <input
                        type="date"
                        value={segments[0]?.date || ''}
                        onChange={(e) => updateSegment(0, 'date', e.target.value)}
                        min={today}
                        className="text-[10px] sm:text-xs border rounded px-1 sm:px-1.5 py-0.5 w-full"
                        onBlur={handleSegmentFieldBlur}
                        autoFocus
                      />
                    ) : (
                      <div
                        className="text-[11px] sm:text-[13px] font-semibold truncate cursor-pointer hover:text-blue-600"
                        onClick={() => handleSegmentFieldClick(0, 'date')}
                      >
                        {formatDisplayDate(segments[0]?.date || '') || 'Select date'}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            <div className="hidden lg:block h-8 w-px bg-gray-300 flex-shrink-0"></div>
            <div className="lg:hidden w-full h-px bg-gray-300"></div>

            {/* Passenger & Class */}
            <div className="flex-1 min-w-[80px] sm:min-w-[90px] relative flex flex-col" ref={travelerRef}>
              <div className="bg-[#F8F9FA] border rounded p-1 sm:p-1.5 flex flex-col justify-center" style={{ borderWidth: '0.79px', minHeight: '36px sm:min-h-[42px]' }}>
                <div className="text-[8px] sm:text-[10px] font-medium text-gray-600">Passenger & Class</div>
                <div
                  className="text-[11px] sm:text-[13px] font-semibold truncate cursor-pointer hover:text-blue-600"
                  onClick={() => handleFieldEdit('passenger')}
                >
                  {`${paxInfo.ADULT} Adult${paxInfo.ADULT > 1 ? 's' : ''}${paxInfo.CHILD > 0 ? `, ${paxInfo.CHILD} Child${paxInfo.CHILD > 1 ? 'ren' : ''}` : ''}${paxInfo.INFANT > 0 ? `, ${paxInfo.INFANT} Infant${paxInfo.INFANT > 1 ? 's' : ''}` : ''}, ${cabinClass.charAt(0) + cabinClass.slice(1).toLowerCase().replace('_', ' ')}`}
                </div>

                {showTravelerDropdown && editingField === 'passenger' && (
                  <div className="absolute top-full left-0 mt-2 bg-white border rounded-lg shadow-lg p-3 sm:p-4 z-50 w-64 sm:w-72">
                    <div className="space-y-3 sm:space-y-4">
                      {['ADULT', 'CHILD', 'INFANT'].map((type) => (
                        <div key={type} className="flex justify-between items-center">
                          <div>
                            <div className="font-medium text-xs sm:text-sm">{type}</div>
                            <div className="text-[10px] sm:text-xs text-gray-500">
                              {type === 'ADULT' ? '12+ years' : type === 'CHILD' ? '2-12 years' : 'Under 2 years'}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 sm:gap-3">
                            <button
                              onClick={() => setPaxInfo(prev => ({ ...prev, [type]: Math.max(0, prev[type as keyof typeof prev] - 1) }))}
                              className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border flex items-center justify-center hover:bg-gray-50"
                            >
                              <Minus className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                            </button>
                            <span className="w-5 sm:w-6 text-center text-xs sm:text-sm">{paxInfo[type as keyof typeof paxInfo]}</span>
                            <button
                              onClick={() => setPaxInfo(prev => ({ ...prev, [type]: prev[type as keyof typeof prev] + 1 }))}
                              className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border flex items-center justify-center hover:bg-gray-50"
                            >
                              <Plus className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 sm:mt-4 pt-3 border-t">
                      <select
                        value={cabinClass}
                        onChange={(e) => setCabinClass(e.target.value)}
                        className="w-full border rounded px-2 py-1 text-xs sm:text-sm"
                      >
                        <option value="ECONOMY">Economy</option>
                        <option value="PREMIUM_ECONOMY">Premium Economy</option>
                        <option value="BUSINESS">Business</option>
                        <option value="FIRST">First Class</option>
                      </select>
                    </div>
                    <div className="mt-3 pt-3 border-t flex justify-end">
                      <button
                        onClick={() => setEditingField(null)}
                        className="px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-600 text-white rounded text-xs sm:text-sm hover:bg-blue-700"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Search Button */}
            <Button
              onClick={handleSearch}
              className="flex-shrink-0 text-[#1A1A1A] font-medium text-[10px] sm:text-[12px] px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg transition-opacity h-[36px] sm:h-[42px] flex items-center hover:opacity-80"
              style={{
                background: 'linear-gradient(90deg, rgba(248, 169, 13, 0.7) 0%, rgba(239, 194, 105, 0.7) 41.65%)'
              }}
              aria-label="Search Results"
            >
              <span className="hidden xs:inline">Search Flights</span>
              <span className="xs:hidden">Search</span>
            </Button>
          </div>
        </div>

        {/* Additional Segments - Each in its own box */}
        {segments.slice(1).map((segment, index) => {
          const actualIndex = index + 1;
          const isLast = actualIndex === segments.length - 1;

          return (
            <div key={actualIndex} className="bg-white px-2 sm:px-3 py-2 rounded-lg border-2 border-black">
              <div className="flex flex-col lg:flex-row lg:items-center gap-1 lg:gap-2">
                {/* From */}
                <div className="flex-1 min-w-[60px] sm:min-w-[70px] flex flex-col">
                  <div className="bg-[#F8F9FA] border rounded p-1 sm:p-1.5 flex flex-col justify-center" style={{ borderWidth: '0.79px', minHeight: '36px sm:min-h-[42px]' }}>
                    <div className="text-[8px] sm:text-[10px] font-medium text-gray-600">From</div>
                    {editingSegmentIndex === actualIndex && editingSegmentField === 'from' ? (
                      <LocationAutocomplete
                        value={segment.from || ''}
                        onChange={(val) => updateSegment(actualIndex, 'from', val)}
                        placeholder="From"
                        className="w-full text-xs sm:text-sm"
                        onBlur={handleSegmentFieldBlur}
                        autoFocus
                      />
                    ) : (
                      <div
                        className="text-[11px] sm:text-[13px] font-semibold truncate cursor-pointer hover:text-blue-600"
                        onClick={() => handleSegmentFieldClick(actualIndex, 'from')}
                      >
                        {getCityName(segment.from || '')}
                      </div>
                    )}
                  </div>
                </div>

                {/* To */}
                <div className="flex-1 min-w-[60px] sm:min-w-[70px] flex flex-col">
                  <div className="bg-[#F8F9FA] border rounded p-1 sm:p-1.5 flex flex-col justify-center" style={{ borderWidth: '0.79px', minHeight: '36px sm:min-h-[42px]' }}>
                    <div className="text-[8px] sm:text-[10px] font-medium text-gray-600">To</div>
                    {editingSegmentIndex === actualIndex && editingSegmentField === 'to' ? (
                      <LocationAutocomplete
                        value={segment.to || ''}
                        onChange={(val) => updateSegment(actualIndex, 'to', val)}
                        placeholder="To"
                        className="w-full text-xs sm:text-sm"
                        onBlur={handleSegmentFieldBlur}
                        autoFocus
                      />
                    ) : (
                      <div
                        className="text-[11px] sm:text-[13px] font-semibold truncate cursor-pointer hover:text-blue-600"
                        onClick={() => handleSegmentFieldClick(actualIndex, 'to')}
                      >
                        {getCityName(segment.to || '')}
                      </div>
                    )}
                  </div>
                </div>

                {/* Depart */}
                <div className="flex-1 min-w-[60px] sm:min-w-[70px] flex flex-col">
                  <div className="bg-[#F8F9FA] border rounded p-1 sm:p-1.5 flex flex-col justify-center" style={{ borderWidth: '0.79px', minHeight: '36px sm:min-h-[42px]' }}>
                    <div className="text-[8px] sm:text-[10px] font-medium text-gray-600">Depart</div>
                    {editingSegmentIndex === actualIndex && editingSegmentField === 'date' ? (
                      <input
                        type="date"
                        value={segment.date || ''}
                        onChange={(e) => updateSegment(actualIndex, 'date', e.target.value)}
                        min={today}
                        className="text-[10px] sm:text-xs border rounded px-1 sm:px-1.5 py-0.5 w-full"
                        onBlur={handleSegmentFieldBlur}
                        autoFocus
                      />
                    ) : (
                      <div
                        className="text-[11px] sm:text-[13px] font-semibold truncate cursor-pointer hover:text-blue-600"
                        onClick={() => handleSegmentFieldClick(actualIndex, 'date')}
                      >
                        {formatDisplayDate(segment.date || '') || 'Select date'}
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons - Add and Cross on right side */}
                <div className="flex items-center justify-end gap-1 sm:gap-2 flex-shrink-0 ml-auto">
                  {/* Add button - shown only on the last segment */}
                  {isLast && segments.length < 5 && (
                    <button
                      onClick={handleAddSegment}
                      className="text-blue-600 hover:text-blue-800 text-[10px] sm:text-sm font-medium flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded hover:bg-blue-50 transition-colors whitespace-nowrap"
                      aria-label="Add another city"
                    >
                      <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span className="hidden sm:inline">Add another city</span>
                      <span className="sm:hidden">Add</span>
                    </button>
                  )}

                  {/* Cross button - shown for all segments except first */}
                  <button
                    onClick={() => handleRemoveSegment(actualIndex)}
                    className="p-1 sm:p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors"
                    aria-label="Remove segment"
                  >
                    <X className="w-3 h-3 sm:w-4 sm:h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // Main return for oneway and return trips with responsive design
  return (
    <>
      <div className={`w-full ${className}`}>
        {tripType === 'multicity' ? (
          renderMultiCity()
        ) : (
          <div className="relative bg-white px-2 sm:px-3 md:px-4 py-2 sm:py-3 rounded-lg border-2 border-black transition-shadow">
            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-2">
              {/* Trip Type */}
              <div className="flex-1 min-w-[60px] sm:min-w-[80px] flex flex-col">
                <div className="text-[9px] sm:text-[11px] font-medium text-gray-600 mb-0.5 sm:mb-1">Trip Type</div>
                <div className="text-[12px] sm:text-[14px] font-semibold truncate">
                  {tripType === 'oneway' ? 'One Way' : 'Round Trip'}
                </div>
              </div>

              <div className="hidden md:block h-10 w-px bg-gray-300 flex-shrink-0"></div>
              <div className="md:hidden w-full h-px bg-gray-300"></div>

              {/* From */}
              <div className="flex-1 min-w-[70px] sm:min-w-[80px] flex flex-col">
                <div className="bg-[#F8F9FA] border rounded p-1.5 sm:p-2 flex flex-col justify-center" style={{ borderWidth: '0.79px', minHeight: '44px sm:min-h-[52px]' }}>
                  <div className="text-[9px] sm:text-[11px] font-medium text-gray-600">From</div>
                  <LocationAutocomplete
                    value={from}
                    onChange={setFrom}
                    placeholder="From"
                    className="text-xs sm:text-sm"
                  />
                </div>
              </div>

              <div
                className="flex-shrink-0 p-1 rounded-full cursor-pointer transition-colors hover:bg-gray-100 flex items-center"
                onClick={handleSwapLocations}
                aria-label="Swap origin and destination"
              >
                <ArrowRightLeft className="w-3 h-3 sm:w-4 sm:h-4 text-black" />
              </div>

              {/* To */}
              <div className="flex-1 min-w-[70px] sm:min-w-[80px] flex flex-col">
                <div className="bg-[#F8F9FA] border rounded p-1.5 sm:p-2 flex flex-col justify-center" style={{ borderWidth: '0.79px', minHeight: '44px sm:min-h-[52px]' }}>
                  <div className="text-[9px] sm:text-[11px] font-medium text-gray-600">To</div>
                  <LocationAutocomplete
                    value={to}
                    onChange={setTo}
                    placeholder="To"
                    className="text-xs sm:text-sm"
                  />
                </div>
              </div>

              <div className="hidden md:block h-10 w-px bg-gray-300 flex-shrink-0"></div>
              <div className="md:hidden w-full h-px bg-gray-300"></div>

              {/* Departure/Return Dates */}
              {tripType === 'return' ? (
                <>
                  <div className="flex-1 min-w-[70px] sm:min-w-[80px] flex flex-col">
                    <div className="bg-[#F8F9FA] border rounded p-1.5 sm:p-2 flex flex-col justify-center" style={{ borderWidth: '0.79px', minHeight: '44px sm:min-h-[52px]' }}>
                      <div className="text-[9px] sm:text-[11px] font-medium text-gray-600">Depart</div>
                      <input
                        type="date"
                        value={departureDate}
                        onChange={(e) => setDepartureDate(e.target.value)}
                        min={today}
                        className="text-[10px] sm:text-xs border rounded px-1.5 sm:px-2 py-1 w-full"
                      />
                    </div>
                  </div>
                  <div className="flex-1 min-w-[70px] sm:min-w-[80px] flex flex-col">
                    <div className="bg-[#F8F9FA] border rounded p-1.5 sm:p-2 flex flex-col justify-center" style={{ borderWidth: '0.79px', minHeight: '44px sm:min-h-[52px]' }}>
                      <div className="text-[9px] sm:text-[11px] font-medium text-gray-600">Return</div>
                      <input
                        type="date"
                        value={returnDate}
                        onChange={(e) => setReturnDate(e.target.value)}
                        min={departureDate}
                        className="text-[10px] sm:text-xs border rounded px-1.5 sm:px-2 py-1 w-full"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 min-w-[70px] sm:min-w-[80px] flex flex-col">
                  <div className="bg-[#F8F9FA] border rounded p-1.5 sm:p-2 flex flex-col justify-center" style={{ borderWidth: '0.79px', minHeight: '44px sm:min-h-[52px]' }}>
                    <div className="text-[9px] sm:text-[11px] font-medium text-gray-600">Depart</div>
                    <input
                      type="date"
                      value={departureDate}
                      onChange={(e) => setDepartureDate(e.target.value)}
                      min={today}
                      className="text-[10px] sm:text-xs border rounded px-1.5 sm:px-2 py-1 w-full"
                    />
                  </div>
                </div>
              )}

              <div className="hidden md:block h-10 w-px bg-gray-300 flex-shrink-0"></div>
              <div className="md:hidden w-full h-px bg-gray-300"></div>

              {/* Passenger & Class */}
              <div className="flex-1 min-w-[90px] sm:min-w-[100px] relative flex flex-col" ref={travelerRef}>
                <div className="bg-[#F8F9FA] border rounded p-1.5 sm:p-2 flex flex-col justify-center" style={{ borderWidth: '0.79px', minHeight: '44px sm:min-h-[52px]' }}>
                  <div className="text-[9px] sm:text-[11px] font-medium text-gray-600">Passenger & Class</div>
                  <div
                    className="text-[11px] sm:text-[14px] font-semibold truncate cursor-pointer hover:text-blue-600"
                    onClick={() => handleFieldEdit('passenger')}
                  >
                    {`${paxInfo.ADULT} Adult${paxInfo.ADULT > 1 ? 's' : ''}${paxInfo.CHILD > 0 ? `, ${paxInfo.CHILD} Child${paxInfo.CHILD > 1 ? 'ren' : ''}` : ''}${paxInfo.INFANT > 0 ? `, ${paxInfo.INFANT} Infant${paxInfo.INFANT > 1 ? 's' : ''}` : ''}, ${cabinClass.charAt(0) + cabinClass.slice(1).toLowerCase().replace('_', ' ')}`}
                  </div>

                  {showTravelerDropdown && editingField === 'passenger' && (
                    <div className="absolute top-full left-0 mt-2 bg-white border rounded-lg shadow-lg p-3 sm:p-4 z-50 w-64 sm:w-72">
                      <div className="space-y-3 sm:space-y-4">
                        {['ADULT', 'CHILD', 'INFANT'].map((type) => (
                          <div key={type} className="flex justify-between items-center">
                            <div>
                              <div className="font-medium text-xs sm:text-sm">{type}</div>
                              <div className="text-[10px] sm:text-xs text-gray-500">
                                {type === 'ADULT' ? '12+ years' : type === 'CHILD' ? '2-12 years' : 'Under 2 years'}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 sm:gap-3">
                              <button
                                onClick={() => setPaxInfo(prev => ({ ...prev, [type]: Math.max(0, prev[type as keyof typeof prev] - 1) }))}
                                className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border flex items-center justify-center hover:bg-gray-50"
                              >
                                <Minus className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                              </button>
                              <span className="w-5 sm:w-6 text-center text-xs sm:text-sm">{paxInfo[type as keyof typeof paxInfo]}</span>
                              <button
                                onClick={() => setPaxInfo(prev => ({ ...prev, [type]: prev[type as keyof typeof prev] + 1 }))}
                                className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border flex items-center justify-center hover:bg-gray-50"
                              >
                                <Plus className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 sm:mt-4 pt-3 border-t">
                        <select
                          value={cabinClass}
                          onChange={(e) => setCabinClass(e.target.value)}
                          className="w-full border rounded px-2 py-1 text-xs sm:text-sm"
                        >
                          <option value="ECONOMY">Economy</option>
                          <option value="PREMIUM_ECONOMY">Premium Economy</option>
                          <option value="BUSINESS">Business</option>
                          <option value="FIRST">First Class</option>
                        </select>
                      </div>
                      <div className="mt-3 pt-3 border-t flex justify-end">
                        <button
                          onClick={() => setEditingField(null)}
                          className="px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-600 text-white rounded text-xs sm:text-sm hover:bg-blue-700"
                        >
                          Apply
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Search Button */}
              <Button
                onClick={handleSearch}
                className="flex-shrink-0 text-[#1A1A1A] font-medium text-[11px] sm:text-[13px] px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg transition-opacity h-[44px] sm:h-[52px] flex items-center hover:opacity-80"
                style={{
                  background: 'linear-gradient(90deg, rgba(248, 169, 13, 0.7) 0%, rgba(239, 194, 105, 0.7) 41.65%)'
                }}
                aria-label="Search Results"
              >
                <span className="hidden xs:inline">Search Flights</span>
                <span className="xs:hidden">Search</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}