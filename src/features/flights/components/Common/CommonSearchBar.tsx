import React, { useState, useEffect, useRef } from 'react';
import { Search, Calendar, Users, Plus, Minus, X, ArrowRightLeft, Edit2, Check, XCircle } from 'lucide-react';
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

  // UI State - For inline editing
  const [isEditing, setIsEditing] = useState(false);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [tempSegments, setTempSegments] = useState<Segment[]>([]);

  // Existing UI State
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

  // Initialize segments for multi-city from initialParams
  useEffect(() => {
    if (initialParams?.tripType === 'multicity' && initialParams?.segments) {
      const validSegments = initialParams.segments.map(seg => ({
        from: seg.from || '',
        to: seg.to || '',
        date: seg.date || ''
      }));
      setSegments(validSegments);

      // Initialize temp segments for editing
      if (isEditing) {
        setTempSegments(JSON.parse(JSON.stringify(validSegments)));
      }
    }
  }, []); // Run only once on mount

  // Sync segments when initialParams changes
  useEffect(() => {
    if (initialParams?.segments && initialParams?.tripType === 'multicity') {
      // Check if segments have actually changed
      const currentSegmentsStr = JSON.stringify(segments);
      const newSegmentsStr = JSON.stringify(initialParams.segments);

      if (currentSegmentsStr !== newSegmentsStr) {
        console.log('Syncing segments from initialParams:', initialParams.segments);
        setSegments(initialParams.segments);

        // Also update tempSegments if in edit mode
        if (isEditing) {
          setTempSegments(JSON.parse(JSON.stringify(initialParams.segments)));
        }
      }
    }
  }, [initialParams?.segments, initialParams?.tripType]);

  // Initialize temp segments when entering edit mode
  useEffect(() => {
    if (isEditing) {
      setTempSegments(JSON.parse(JSON.stringify(segments)));
    }
  }, [isEditing, segments]);

  const handleSwapLocations = () => {
    setFrom(to);
    setTo(from);
    // if (!isEditing) {
    //   setFrom(to);
    //   setTo(from);
    // }
  };

  const handleAddSegment = () => {
    if (segments.length < 5 && isEditing) {
      setTempSegments([...tempSegments, { from: '', to: '', date: '' }]);
    } else if (segments.length < 5 && !isEditing && tripType === 'multicity') {
      setSegments([...segments, { from: '', to: '', date: '' }]);
    }
  };

  const handleRemoveSegment = (index: number) => {
    if (tripType === 'multicity') {
      if (!isEditing && segments.length > 2) {
        const newSegments = [...segments];
        newSegments.splice(index, 1);
        setSegments(newSegments);
      } else if (isEditing && tempSegments.length > 2) {
        const newSegments = [...tempSegments];
        newSegments.splice(index, 1);
        setTempSegments(newSegments);
      }
    }
  };

  const updateSegment = (index: number, field: keyof Segment, value: string, isTemp: boolean = false) => {
    if (isTemp) {
      const newSegments = [...tempSegments];
      newSegments[index][field] = value;
      setTempSegments(newSegments);
    } else {
      const newSegments = [...segments];
      newSegments[index][field] = value;
      setSegments(newSegments);
    }
  };

  // Update the handleSearch function to save to sessionStorage
  const handleSearch = () => {
    const extractCode = (loc: string) => {
      if (!loc) return '';
      const match = loc.match(/\(([A-Z]{3})\)/);
      return match ? match[1] : loc;
    };

    let routeInfos: any[] = [];

    if (tripType === 'multicity') {
      // Use current segments (either from state or tempSegments if editing)
      const currentSegments = isEditing ? tempSegments : segments;

      // Filter out incomplete segments
      const validSegments = currentSegments.filter(seg => seg.from && seg.to && seg.date);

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

    // 🔥 CRITICAL: Save to sessionStorage so child components can access updated values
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
      segments: tripType === 'multicity' ? (isEditing ? tempSegments : segments) : undefined,
    };

    // Update sessionStorage with new search parameters
    sessionStorage.setItem('flightSearchParams', JSON.stringify(searchParamsToStore));

    // Also store separately for different trip types if needed
    if (tripType === 'multicity') {
      sessionStorage.setItem('multiCitySearchParams', JSON.stringify({
        segments: isEditing ? tempSegments : segments,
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
      // For oneway and return, also update the specific session storage
      sessionStorage.setItem('flightSearchParams', JSON.stringify(searchParamsToStore));
    }

    onSearch(payload);
  };

  // Update handleSaveChanges to also save to sessionStorage
  const handleSaveChanges = () => {
    let updatedSegments;

    if (tripType === 'multicity') {
      // Filter out incomplete segments before saving
      const validSegments = tempSegments.filter(seg => seg.from && seg.to && seg.date);

      if (validSegments.length < 2) {
        alert('Please add at least 2 complete segments for multi-city trip');
        return;
      }

      updatedSegments = validSegments;
      setSegments(updatedSegments);
    }

    // Save to sessionStorage before searching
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
      segments: tripType === 'multicity' ? updatedSegments : undefined,
    };

    sessionStorage.setItem('flightSearchParams', JSON.stringify(searchParamsToStore));

    setIsEditing(false);
    setEditingField(null);
    handleSearch(); // Trigger new search with updated values
  };

  // Cancel editing
  const handleCancelEditing = () => {
    // Reset temp data
    setTempSegments(JSON.parse(JSON.stringify(segments)));
    setIsEditing(false);
    setEditingField(null);
  };

  const totalTravelers = paxInfo.ADULT + paxInfo.CHILD + paxInfo.INFANT;
  const displayCabinClass = cabinClass || 'Economy';
  const travelersLabel = `${totalTravelers} ${totalTravelers === 1 ? 'Pax' : 'Pax'}, ${displayCabinClass.charAt(0) + displayCabinClass.slice(1).toLowerCase().replace('_', ' ')}, ${fareType || 'Regular'}`;

  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  // Helper for MMT mobile summary card
  const getCode = (loc: string) => loc?.match(/\(([^)]+)\)/)?.[1] || loc?.split('(')[0].trim() || 'Select';

  // Render editable vs view mode
  return (
    <>
      <div className={`w-full ${className}`}>
        
        {/* MOBILE READ-ONLY MMT CARD (Only visible on mobile when NOT editing) */}
        {!isEditing && (
          <div
            onClick={() => setIsEditing(true)}
            className="md:hidden bg-white px-4 py-3 rounded-xl shadow-sm border border-gray-200 cursor-pointer flex justify-between items-center hover:shadow-md transition-shadow group mb-2"
          >
            <div className="flex flex-col min-w-0 pr-4">
              {tripType === 'multicity' ? (
                <div className="font-bold text-gray-900 text-base truncate">
                  Multi-City • {segments.length} Flights
                </div>
              ) : (
                <div className="font-bold text-gray-900 text-base flex items-center gap-2 truncate">
                  <span className="truncate">{getCode(from)}</span>
                  {tripType === 'return' ? (
                    <ArrowRightLeft className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  ) : (
                    <span className="text-gray-400 shrink-0">→</span>
                  )}
                  <span className="truncate">{getCode(to)}</span>
                </div>
              )}

              <div className="text-xs text-gray-500 mt-1 flex items-center gap-1.5 flex-wrap">
                {tripType === 'multicity' ? (
                  <span>
                    {formatDisplayDate(segments[0]?.date)}
                    {segments.length > 1 && ` - ${formatDisplayDate(segments[segments.length - 1]?.date)}`}
                  </span>
                ) : (
                  <>
                    <span>{formatDisplayDate(departureDate)}</span>
                    {tripType === 'return' && returnDate && (
                      <>
                        <span className="text-gray-300">•</span>
                        <span>{formatDisplayDate(returnDate)}</span>
                      </>
                    )}
                  </>
                )}
                <span className="text-gray-300">•</span>
                <span className="truncate">{travelersLabel}</span>
              </div>
            </div>

            <div className="p-2 bg-blue-50 text-blue-600 rounded-full shrink-0">
              <Edit2 className="w-4 h-4" />
            </div>
          </div>
        )}

        {/* MAIN FORM (Desktop always, Mobile only when editing) */}
        <div className={`relative ${!isEditing ? 'hidden md:block' : 'block'} ${isEditing ? 'bg-white border-2 border-blue-400' : 'bg-[#E3F2FD]'} px-6 py-4 rounded-lg transition-shadow`}>

          {/* Edit Mode Header */}
          {isEditing && (
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-200">
              <h3 className="text-md font-semibold text-gray-800">✏️ Modify Search</h3>
              <div className="flex gap-2">
                <button
                  onClick={handleCancelEditing}
                  className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 flex items-center gap-1"
                >
                  <XCircle className="w-4 h-4" /> Cancel
                </button>
                <button
                  onClick={handleSaveChanges}
                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-1"
                >
                  <Check className="w-4 h-4" /> Apply & Search
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
            {/* Trip Type - NON-EDITABLE (Display only) */}
            <div className="flex-shrink-0">
              <div className="text-xs font-medium text-gray-600 mb-2">Trip Type</div>
              <div className="text-sm font-medium">
                {tripType === 'oneway'
                  ? 'One Way'
                  : tripType === 'return'
                    ? 'Round Trip'
                    : 'Multi City'}
              </div>
            </div>

            <div className="hidden md:block h-12 w-px bg-gray-300"></div>
            <div className="md:hidden w-full h-px bg-gray-300"></div>

            {/* Route Information */}
            {tripType === 'multicity' ? (
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium text-gray-600 mb-2">Route</div>
                <div className="space-y-2">
                  {(isEditing ? tempSegments : segments).map((seg, idx) => {
                    // Always show all segments in edit mode, even if incomplete
                    if (!isEditing && (!seg.from || !seg.to || !seg.date)) return null;

                    return (
                      <div key={idx} className="text-sm flex items-center gap-2 flex-wrap">
                        <span className="font-medium">{idx + 1}.</span>
                        {isEditing ? (
                          <>
                            <LocationAutocomplete
                              value={seg.from}
                              onChange={(val) => updateSegment(idx, 'from', val, true)}
                              placeholder={`From ${idx + 1}`}
                              className="flex-1 min-w-[150px]"
                            />
                            <span>→</span>
                            <LocationAutocomplete
                              value={seg.to}
                              onChange={(val) => updateSegment(idx, 'to', val, true)}
                              placeholder={`To ${idx + 1}`}
                              className="flex-1 min-w-[150px]"
                            />
                            <input
                              type="date"
                              value={seg.date}
                              onChange={(e) => updateSegment(idx, 'date', e.target.value, true)}
                              min={today}
                              className="border rounded px-2 py-1 text-sm"
                            />
                            {tempSegments.length > 2 && (
                              <button
                                onClick={() => handleRemoveSegment(idx)}
                                className="p-1 text-red-500 hover:text-red-700"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                            )}
                          </>
                        ) : (
                          <>
                            <span className="ml-2">
                              {seg.from?.match(/\(([^)]+)\)/)?.[1] || seg.from?.split('(')[0].trim()} →
                              {seg.to?.match(/\(([^)]+)\)/)?.[1] || seg.to?.split('(')[0].trim()}
                            </span>
                            {seg.date && (
                              <span className="text-xs text-gray-500 ml-2">
                                ({formatDisplayDate(seg.date)})
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })}
                  {isEditing && tempSegments.length < 5 && (
                    <button
                      onClick={handleAddSegment}
                      className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 mt-1"
                    >
                      <Plus className="w-3 h-3" /> Add Segment
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <>
                <div className="flex-1">
                  <div className="text-xs font-medium text-gray-600 mb-2">From</div>
                  {isEditing ? (
                    <LocationAutocomplete
                      value={from}
                      onChange={setFrom}
                      placeholder="From"
                    />
                  ) : (
                    <div className="text-sm font-medium">{from || 'Not selected'}</div>
                  )}
                </div>

                <div
                  className="flex-shrink-0 mt-6 p-2 rounded-full text-white cursor-pointer transition-colors bg-red-500 hover:bg-red-600 self-center"
                  onClick={handleSwapLocations}
                  aria-label="Swap origin and destination"
                >
                  <ArrowRightLeft className="w-4 h-4" />
                </div>

                <div className="flex-1">
                  <div className="text-xs font-medium text-gray-600 mb-2">To</div>
                  {isEditing ? (
                    <LocationAutocomplete
                      value={to}
                      onChange={setTo}
                      placeholder="To"
                    />
                  ) : (
                    <div className="text-sm font-medium">{to || 'Not selected'}</div>
                  )}
                </div>
              </>
            )}

            <div className="hidden md:block h-12 w-px bg-gray-300"></div>
            <div className="md:hidden w-full h-px bg-gray-300"></div>

            {/* Date Information */}
            {tripType === 'multicity' ? (
              <div className="flex-shrink-0 w-56">
                <div className="text-xs font-medium text-gray-600 mb-2">Travel Dates</div>
                <div className="space-y-1">
                  {(isEditing ? tempSegments : segments).map((seg, idx) => {
                    if (!isEditing && !seg.date) return null;
                    return (
                      <div key={idx} className="text-sm">
                        <span className="font-medium">{idx + 1}.</span>
                        <span className="ml-2">
                          {isEditing ? (
                            <input
                              type="date"
                              value={seg.date}
                              onChange={(e) => updateSegment(idx, 'date', e.target.value, true)}
                              min={today}
                              className="border rounded px-2 py-1 text-sm"
                            />
                          ) : (
                            formatDisplayDate(seg.date)
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : tripType === 'return' ? (
              <>
                <div className="flex-shrink-0 w-32">
                  <div className="text-xs font-medium text-gray-600 mb-2">Departure</div>
                  {isEditing ? (
                    <input
                      type="date"
                      value={departureDate}
                      onChange={(e) => setDepartureDate(e.target.value)}
                      min={today}
                      className="text-sm border rounded px-2 py-1 w-full"
                    />
                  ) : (
                    <div className="text-sm font-medium">{formatDisplayDate(departureDate)}</div>
                  )}
                </div>
                <div className="hidden md:block h-12 w-px bg-gray-300"></div>
                <div className="md:hidden w-full h-px bg-gray-300"></div>
                <div className="flex-shrink-0 w-24">
                  <div className="text-xs font-medium text-gray-600 mb-2">Return</div>
                  {isEditing ? (
                    <input
                      type="date"
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      min={departureDate}
                      className="text-sm border rounded px-2 py-1 w-full"
                    />
                  ) : (
                    <div className="text-sm font-medium">
                      {returnDate ? formatDisplayDate(returnDate) : 'Not selected'}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex-shrink-0 w-32">
                <div className="text-xs font-medium text-gray-600 mb-2">Departure</div>
                {isEditing ? (
                  <input
                    type="date"
                    value={departureDate}
                    onChange={(e) => setDepartureDate(e.target.value)}
                    min={today}
                    className="text-sm border rounded px-2 py-1 w-full"
                  />
                ) : (
                  <div className="text-sm font-medium">{formatDisplayDate(departureDate)}</div>
                )}
              </div>
            )}

            <div className="hidden md:block h-12 w-px bg-gray-300"></div>
            <div className="md:hidden w-full h-px bg-gray-300"></div>

            {/* Travelers / Class / Fare */}
            <div className="flex-1 relative" ref={travelerRef}>
              <div className="text-xs font-medium text-gray-600 mb-2">
                Travellers / Class / Fare
              </div>
              {isEditing ? (
                <button
                  onClick={() => setShowTravelerDropdown(!showTravelerDropdown)}
                  className="text-sm font-medium text-left w-full border rounded px-2 py-1 bg-white"
                >
                  {travelersLabel}
                </button>
              ) : (
                <div className="text-sm font-medium cursor-pointer hover:text-blue-600" onClick={() => setIsEditing(true)}>
                  {travelersLabel}
                </div>
              )}

              {/* Traveler Dropdown */}
              {showTravelerDropdown && isEditing && (
                <div className="absolute top-full left-0 mt-2 bg-white border rounded-lg shadow-lg p-4 z-50 w-80">
                  <div className="space-y-4">
                    {['ADULT', 'CHILD', 'INFANT'].map((type) => (
                      <div key={type} className="flex justify-between items-center">
                        <div>
                          <div className="font-medium">{type}</div>
                          <div className="text-xs text-gray-500">
                            {type === 'ADULT' ? '12+ years' : type === 'CHILD' ? '2-12 years' : 'Under 2 years'}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => setPaxInfo(prev => ({ ...prev, [type]: Math.max(0, prev[type as keyof typeof prev] - 1) }))}
                            className="w-8 h-8 rounded-full border flex items-center justify-center hover:bg-gray-50"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center">{paxInfo[type as keyof typeof paxInfo]}</span>
                          <button
                            onClick={() => setPaxInfo(prev => ({ ...prev, [type]: prev[type as keyof typeof prev] + 1 }))}
                            className="w-8 h-8 rounded-full border flex items-center justify-center hover:bg-gray-50"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-3 border-t">
                    <select
                      value={cabinClass}
                      onChange={(e) => setCabinClass(e.target.value)}
                      className="w-full border rounded px-2 py-1"
                    >
                      <option value="ECONOMY">Economy</option>
                      <option value="PREMIUM_ECONOMY">Premium Economy</option>
                      <option value="BUSINESS">Business</option>
                      <option value="FIRST">First Class</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Edit Button - Only show when not in edit mode */}
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="flex-shrink-0 p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-full transition-colors"
                aria-label="Edit search"
              >
                <Edit2 className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}