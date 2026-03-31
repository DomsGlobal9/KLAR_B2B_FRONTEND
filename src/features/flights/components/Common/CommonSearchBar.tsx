// CommonSearchBar.tsx
import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, ArrowRightLeft } from 'lucide-react';
import { CommonSearchBarProps, Segment } from '../../types/types.commonSearchbar';
import ModifySearchModal, { ModifySearchValues } from './ModifySearchModal';

export default function CommonSearchBarEnhanced({
  onSearch,
  isLoading = false,
  initialParams,
  className = '',
}: CommonSearchBarProps) {
  const [, setSearchParams] = useSearchParams();
  // Initialize state with initialParams - but don't auto-search
  const [tripType, setTripType] = useState<'oneway' | 'return' | 'multicity'>(
    initialParams?.tripType || 'oneway'
  );
  const [from, setFrom] = useState(initialParams?.from || '');
  const [to, setTo] = useState(initialParams?.to || '');
  const [departureDate, setDepartureDate] = useState(initialParams?.departureDate || '');
  const [returnDate, setReturnDate] = useState(initialParams?.returnDate || '');
  const [segments, setSegments] = useState<Segment[]>(
    initialParams?.segments || [
      { from: '', to: '', date: '' },
      { from: '', to: '', date: '' },
    ]
  );
  const [paxInfo, setPaxInfo] = useState({
    ADULT: initialParams?.paxInfo?.ADULT || 1,
    CHILD: initialParams?.paxInfo?.CHILD || 0,
    INFANT: initialParams?.paxInfo?.INFANT || 0,
  });
  const [cabinClass, setCabinClass] = useState(initialParams?.cabinClass || 'ECONOMY');
  const [fareType, setFareType] = useState('Regular');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showTravelerDropdown, setShowTravelerDropdown] = useState(false);
  const travelerRef = useRef<HTMLDivElement>(null);

  // CRITICAL: Update state when initialParams changes (this is where the URL data comes in)
  useEffect(() => {
    if (initialParams) {
      console.log('CommonSearchBar: Updating with initialParams:', initialParams);
      
      // Update all fields when initialParams changes
      if (initialParams.tripType) {
        setTripType(initialParams.tripType);
      }
      if (initialParams.from) {
        setFrom(initialParams.from);
      }
      if (initialParams.to) {
        setTo(initialParams.to);
      }
      if (initialParams.departureDate) {
        setDepartureDate(initialParams.departureDate);
      }
      if (initialParams.returnDate) {
        setReturnDate(initialParams.returnDate);
      }
      if (initialParams.segments) {
        setSegments(initialParams.segments);
      }
      if (initialParams.cabinClass) {
        setCabinClass(initialParams.cabinClass);
      }
      if (initialParams.paxInfo) {
        setPaxInfo(initialParams.paxInfo);
      }
    }
  }, [initialParams]); // This runs when initialParams changes

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (travelerRef.current && !travelerRef.current.contains(event.target as Node)) {
        setShowTravelerDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Check if we have valid data to display
  const hasValidData = () => {
    if (tripType === 'multicity') {
      return segments.some(seg => seg.from && seg.to && seg.date);
    }
    return from && to && departureDate;
  };

  // Automatically open the modal if the page loads with no valid data
  useEffect(() => {
    if (!hasValidData()) {
      setShowEditModal(true);
    }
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

    // Update URL parameters
    const params = new URLSearchParams();
    const tripTypeCode = tripType === 'oneway' ? 'O' : tripType === 'return' ? 'R' : 'M';
    params.set('tripType', tripTypeCode);
    
    if (tripType === 'multicity') {
      const segs = segments.map(seg => ({
        from: seg.from,
        to: seg.to,
        date: seg.date
      }));
      params.set('segments', JSON.stringify(segs));
    } else {
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      if (departureDate) params.set('departureDate', departureDate);
      if (tripType === 'return' && returnDate) {
        params.set('returnDate', returnDate);
      }
    }
    
    params.set('cabinClass', cabinClass);
    params.set('paxType', `A-${paxInfo.ADULT}_C-${paxInfo.CHILD}_I-${paxInfo.INFANT}`);
    
    setSearchParams(params);

    console.log('CommonSearchBar: Triggering search with payload:', payload);
    setShowEditModal(false);
    onSearch(payload);
  };

  const handleModalSearch = (values: ModifySearchValues) => {
    setTripType(values.tripType);
    setFrom(values.from);
    setTo(values.to);
    setDepartureDate(values.departureDate);
    setReturnDate(values.returnDate);
    setPaxInfo(values.paxInfo);
    setCabinClass(values.cabinClass);
    setSegments(values.segments);

    const extractCode = (loc: string) => {
      const match = loc.match(/\(([A-Z]{3})\)/);
      return match ? match[1] : loc;
    };

    let routeInfos: any[] = [];

    if (values.tripType === 'multicity') {
      routeInfos = values.segments.map((seg) => ({
        fromCityOrAirport: { code: extractCode(seg.from) },
        toCityOrAirport: { code: extractCode(seg.to) },
        travelDate: seg.date,
      }));
    } else {
      routeInfos.push({
        fromCityOrAirport: { code: extractCode(values.from) },
        toCityOrAirport: { code: extractCode(values.to) },
        travelDate: values.departureDate,
      });

      if (values.tripType === 'return' && values.returnDate) {
        routeInfos.push({
          fromCityOrAirport: { code: extractCode(values.to) },
          toCityOrAirport: { code: extractCode(values.from) },
          travelDate: values.returnDate,
        });
      }
    }

    const payload = {
      searchQuery: {
        cabinClass: values.cabinClass,
        paxInfo: {
          ADULT: values.paxInfo.ADULT,
          CHILD: values.paxInfo.CHILD,
          INFANT: values.paxInfo.INFANT,
        },
        routeInfos,
        searchModifiers: {
          isDirectFlight: false,
          isConnectingFlight: true,
        },
      },
    };

    // Update URL parameters
    const params = new URLSearchParams();
    const tripTypeCode = values.tripType === 'oneway' ? 'O' : values.tripType === 'return' ? 'R' : 'M';
    params.set('tripType', tripTypeCode);
    
    if (values.tripType === 'multicity') {
      const segs = values.segments.map(seg => ({
        from: seg.from,
        to: seg.to,
        date: seg.date
      }));
      params.set('segments', JSON.stringify(segs));
    } else {
      if (values.from) params.set('from', values.from);
      if (values.to) params.set('to', values.to);
      if (values.departureDate) params.set('departureDate', values.departureDate);
      if (values.tripType === 'return' && values.returnDate) {
        params.set('returnDate', values.returnDate);
      }
    }
    
    params.set('cabinClass', values.cabinClass);
    params.set('paxType', `A-${values.paxInfo.ADULT}_C-${values.paxInfo.CHILD}_I-${values.paxInfo.INFANT}`);
    
    setSearchParams(params);

    setShowEditModal(false);
    onSearch(payload);
  };

  const currentSearchValues: ModifySearchValues = {
    tripType,
    from,
    to,
    departureDate,
    returnDate,
    paxInfo,
    cabinClass,
    segments,
  };

  const totalTravelers = paxInfo.ADULT + paxInfo.CHILD + paxInfo.INFANT;
  const travelersLabel = `${totalTravelers} Pax, ${cabinClass.charAt(0) + cabinClass.slice(1).toLowerCase().replace('_', ' ')}, ${fareType}`;

  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  // If no data and not in edit mode, show a button to open the modal
  if (!hasValidData() && !showEditModal) {
    return (
      <div className={`w-full ${className}`}>
        <button
          onClick={() => setShowEditModal(true)}
          className="w-full bg-[#E3F2FD] px-6 py-4 rounded-lg text-center hover:bg-[#d4e6f8] transition-colors"
        >
          <Search className="w-5 h-5 inline mr-2" />
          Search Flights
        </button>
      </div>
    );
  }

  return (
    <>
      <div className={`w-full ${className}`}>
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
              <div className="text-sm font-medium">{from || 'Select origin'}</div>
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
              <div className="text-sm font-medium">{to || 'Select destination'}</div>
            </button>

            <div className="h-12 w-px bg-gray-300"></div>

            {/* Departure */}
            <button
              onClick={() => setShowEditModal(true)}
              className="flex-shrink-0 w-32 text-left hover:bg-white/50 -m-2 p-2 rounded transition-colors"
            >
              <div className="text-xs font-medium text-gray-600 mb-2">Departure</div>
              <div className="text-sm font-medium">
                {departureDate ? formatDisplayDate(departureDate) : 'Select date'}
              </div>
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
        <ModifySearchModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          initialValues={currentSearchValues}
          onSearch={handleModalSearch}
        />
      )}
    </>
  );
}