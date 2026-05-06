import React, { useState, useEffect, useRef } from 'react';
import { Search, Calendar, Users, Plus, Minus, X, ArrowRightLeft } from 'lucide-react';
import LocationAutocomplete from './LocationAutocomplete';
import { CommonSearchBarProps, Segment } from '../../types/types.commonSearchbar';
import ModifySearchModal, { ModifySearchValues } from './ModifySearchModal.tsx';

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
  const [cabinClass, setCabinClass] = useState(initialParams?.cabinClass || '');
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
          isDirectFlight: true,
          isConnectingFlight: true,
        },
      },
    };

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
          isDirectFlight: true,
          isConnectingFlight: true,
        },
      },
    };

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
const displayCabinClass = cabinClass || 'Economy';
const travelersLabel = `${totalTravelers} ${totalTravelers === 1 ? 'Pax' : 'Pax'}, ${displayCabinClass.charAt(0) + displayCabinClass.slice(1).toLowerCase().replace('_', ' ')}, ${fareType || 'Regular'}`;

const getMultiCitySummary = () => {
  if (tripType !== 'multicity') return null;
  
  const segmentCount = segments.length;
  const firstSegment = segments[0];
  const lastSegment = segments[segments.length - 1];
  
  if (!firstSegment?.from || !lastSegment?.to) return `${segmentCount} Segments`;
  
  const fromCity = firstSegment.from.split('(')[0].trim();
  const toCity = lastSegment.to.split('(')[0].trim();
  return `${fromCity} → ${toCity} (${segmentCount} Segments)`;
};

 useEffect(() => {
  console.log('Current values:', { cabinClass, fareType, paxInfo, travelersLabel });
}, [cabinClass, fareType, paxInfo, travelersLabel]);

  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <>
      <div className={`w-full ${className}`}>
        {/* Compact Horizontal Display */}
        <div className="bg-[#E3F2FD] px-6 py-4 rounded-lg transition-shadow">
          <div className="flex items-center gap-6">
            {/* Trip Type */}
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

            <div className="h-12 w-px bg-gray-300"></div>

            {/* From */}
            <div className="flex-1">
              <div className="text-xs font-medium text-gray-600 mb-2">From</div>
              <div className="text-sm font-medium">{from}</div>
            </div>

            {/* Swap Button */}
            <div className="flex-shrink-0 p-2 rounded-full bg-red-500 text-grey-500" aria-label="Swap origin and destination">
              <ArrowRightLeft className="w-4 h-4" />
            </div>

            {/* To */}
            <div className="flex-1">
              <div className="text-xs font-medium text-gray-600 mb-2">To</div>
              <div className="text-sm font-medium">{to}</div>
            </div>

            <div className="h-12 w-px bg-gray-300"></div>

            {/* Departure */}
            <div className="flex-shrink-0 w-32">
              <div className="text-xs font-medium text-gray-600 mb-2">Departure</div>
              <div className="text-sm font-medium">{formatDisplayDate(departureDate)}</div>
            </div>

            <div className="h-12 w-px bg-gray-300"></div>

            {/* Return */}
            <div className="flex-shrink-0 w-24">
              <div className="text-xs font-medium text-gray-600 mb-2">Return</div>
              <div className="text-sm font-medium">
                {tripType === 'return' && returnDate ? formatDisplayDate(returnDate) : 'No'}
              </div>
            </div>

            <div className="h-12 w-px bg-gray-300"></div>

            {/* Travelers / Class / Fare */}
            <div className="flex-1">
              <div className="text-xs font-medium text-gray-600 mb-2">
                Travellers / Class / Fare
              </div>
              <div className="text-sm font-medium">{travelersLabel}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {/* {showEditModal && (
        <ModifySearchModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          initialValues={currentSearchValues}
          onSearch={handleModalSearch}
        />
      )} */}
    </>
  );
}
