import React, { useState, useEffect } from 'react';
import { ArrowRightLeft } from 'lucide-react';
import ModifySearchModal, { ModifySearchValues } from './ModifySearchModal';
import { CommonSearchBarProps, Segment } from '../../types/types.commonSearchbar';

export default function CommonSearchBar({
  onSearch,
  isLoading = false,
  initialParams,
}: CommonSearchBarProps) {

  const [tripType, setTripType] = useState<'oneway' | 'return' | 'multicity'>(
    initialParams?.tripType || 'oneway'
  );

  // One Way / Return
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [departureDate, setDepartureDate] = useState('');
  const [returnDate, setReturnDate] = useState('');

  // Multi City
  const [segments, setSegments] = useState<Segment[]>([
    { from: '', to: '', date: '' },
    { from: '', to: '', date: '' },
  ]);

  const [paxInfo, setPaxInfo] = useState({
    ADULT: 1,
    CHILD: 0,
    INFANT: 0,
  });
  const [cabinClass, setCabinClass] = useState('ECONOMY');

  const [showEditModal, setShowEditModal] = useState(false);

  // ==================== KEY FIX: Sync initialParams properly ====================
  useEffect(() => {
    if (!initialParams) return;

    setTripType(initialParams.tripType || 'oneway');

    if (initialParams.tripType === 'multicity') {
      if (initialParams.segments?.length > 0) {
        setSegments(initialParams.segments);
      } else {
        // Fallback from sessionStorage
        const stored = sessionStorage.getItem('multiCitySearchParams');
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            if (parsed.segments?.length > 0) {
              setSegments(parsed.segments);
            }
          } catch (e) {
            console.error('Failed to parse multiCitySearchParams', e);
          }
        }
      }
    } else {
      // OneWay or Return
      setFrom(initialParams.from || '');
      setTo(initialParams.to || '');
      setDepartureDate(initialParams.departureDate || '');
      setReturnDate(initialParams.returnDate || '');
    }

    // Sync travelers & class
    if (initialParams.paxInfo) {
      setPaxInfo(initialParams.paxInfo);
    }
    if (initialParams.cabinClass) {
      setCabinClass(initialParams.cabinClass);
    }
  }, [initialParams]);

  const handleSwapLocations = () => {
    if (tripType !== 'multicity') {
      setFrom(to);
      setTo(from);
    }
  };

  const totalTravelers = paxInfo.ADULT + paxInfo.CHILD + paxInfo.INFANT;
  const travelersLabel = `${totalTravelers} Pax, ${cabinClass}`;

  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return 'Select Date';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  };

  // Display text for MultiCity
  const getMultiCityDisplay = () => {
    if (segments.length === 0) return 'Multi City';
    return segments
      .map((seg, i) => `${seg.from ? seg.from.split(' (')[0] : '??'} → ${seg.to ? seg.to.split(' (')[0] : '??'}`)
      .join(' | ');
  };

  return (
    <>
      <div className="w-full">
        <div className="bg-[#E3F2FD] px-6 py-4 rounded-lg hover:shadow-md transition-shadow">
          <div className="flex items-center gap-6 flex-wrap">

            {/* Trip Type */}
            <div className="flex-shrink-0">
              <div className="text-xs font-medium text-gray-600 mb-1">Trip Type</div>
              <button
                onClick={() => setShowEditModal(true)}
                className="text-sm font-medium border-b border-gray-800 pb-0.5 hover:text-blue-600"
              >
                {tripType === 'oneway' ? 'One Way' : tripType === 'return' ? 'Round Trip' : 'Multi City'}
              </button>
            </div>

            <div className="h-10 w-px bg-gray-300" />

            {/* From / To / Segments */}
            {tripType === 'multicity' ? (
              <button
                onClick={() => setShowEditModal(true)}
                className="flex-1 text-left hover:bg-white/50 -m-2 p-2 rounded transition-colors min-w-0"
              >
                <div className="text-xs font-medium text-gray-600 mb-1">Segments</div>
                <div className="text-sm font-medium truncate">
                  {getMultiCityDisplay()}
                </div>
              </button>
            ) : (
              <>
                {/* From */}
                <button
                  onClick={() => setShowEditModal(true)}
                  className="flex-1 text-left hover:bg-white/50 -m-2 p-2 rounded transition-colors"
                >
                  <div className="text-xs font-medium text-gray-600 mb-1">From</div>
                  <div className="text-sm font-medium">{from || 'Select Origin'}</div>
                </button>

                <button
                  onClick={handleSwapLocations}
                  className="flex-shrink-0 p-2 rounded-full bg-red-500 hover:bg-red-600 text-white transition-colors"
                >
                  <ArrowRightLeft className="w-4 h-4" />
                </button>

                {/* To */}
                <button
                  onClick={() => setShowEditModal(true)}
                  className="flex-1 text-left hover:bg-white/50 -m-2 p-2 rounded transition-colors"
                >
                  <div className="text-xs font-medium text-gray-600 mb-1">To</div>
                  <div className="text-sm font-medium">{to || 'Select Destination'}</div>
                </button>
              </>
            )}

            <div className="h-10 w-px bg-gray-300" />

            {/* Departure Date */}
            <button
              onClick={() => setShowEditModal(true)}
              className="flex-shrink-0 w-32 text-left hover:bg-white/50 -m-2 p-2 rounded transition-colors"
            >
              <div className="text-xs font-medium text-gray-600 mb-1">Departure</div>
              <div className="text-sm font-medium">
                {formatDisplayDate(departureDate)}
              </div>
            </button>

            {/* Return Date (only for return trip) */}
            {tripType === 'return' && (
              <>
                <div className="h-10 w-px bg-gray-300" />
                <button
                  onClick={() => setShowEditModal(true)}
                  className="flex-shrink-0 w-28 text-left hover:bg-white/50 -m-2 p-2 rounded transition-colors"
                >
                  <div className="text-xs font-medium text-gray-600 mb-1">Return</div>
                  <div className="text-sm font-medium">
                    {formatDisplayDate(returnDate)}
                  </div>
                </button>
              </>
            )}

            <div className="h-10 w-px bg-gray-300" />

            {/* Travelers */}
            <button
              onClick={() => setShowEditModal(true)}
              className="flex-1 text-left hover:bg-white/50 -m-2 p-2 rounded transition-colors"
            >
              <div className="text-xs font-medium text-gray-600 mb-1">Travelers</div>
              <div className="text-sm font-medium">{travelersLabel}</div>
            </button>
          </div>
        </div>
      </div>

      {/* Modify Search Modal */}
      {showEditModal && (
        <ModifySearchModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          initialValues={{
            tripType,
            from,
            to,
            departureDate,
            returnDate,
            paxInfo,
            cabinClass,
            segments,
          }}
          onSearch={(values) => {
            // Update local state
            setTripType(values.tripType);
            setFrom(values.from || '');
            setTo(values.to || '');
            setDepartureDate(values.departureDate || '');
            setReturnDate(values.returnDate || '');
            setSegments(values.segments || []);
            setPaxInfo(values.paxInfo);
            setCabinClass(values.cabinClass);

            // Call parent search
            onSearch(/* build payload here or let modal handle it */);
          }}
        />
      )}
    </>
  );
}