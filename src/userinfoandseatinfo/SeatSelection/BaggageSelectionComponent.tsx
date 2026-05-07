import React, { useEffect, useState } from 'react';
import { Package } from 'lucide-react';

interface BaggageSelectionComponentProps {
  travelerCount: number;
  availableSegments: string[];
  currentSegmentIdForBaggage: string;
  setCurrentSegmentIdForBaggage: (segmentId: string) => void;
  selectedTravelerForBaggage: number;
  setSelectedTravelerForBaggage: (index: number) => void;
  selectedBaggagePerTravelerPerSegment: { [travelerIndex: number]: { [segmentId: string]: { [baggageId: string]: number } } };
  setSelectedBaggagePerTravelerPerSegment: React.Dispatch<React.SetStateAction<{ [travelerIndex: number]: { [segmentId: string]: { [baggageId: string]: number } } }>>;
  showBaggageLimitWarning: boolean;
  setShowBaggageLimitWarning: (show: boolean) => void;
  getFlightInfoBySegmentId: (segmentId: string) => { flightNumber: string; departure: string; arrival: string } | null;
  baggageBySegment?: { [segmentId: string]: any[] };
  isRoundTrip?: boolean;
  isConnectingFlight?: boolean;
  isMultiCity?: boolean;
  segmentsList?: any[];
}

// Helper function to extract included baggage from API response
const getIncludedBaggageFromAPI = (segmentId: string): any[] => {
  try {
    const priceData = JSON.parse(sessionStorage.getItem('priceAvailabilityResponse') || '{}');
    const trips = priceData?.data?.mappedData?.TripInformation || [];

    for (const trip of trips) {
      const segments = trip.SegmentInformation || [];
      const hasSegment = segments.some((s: any) => s.SegmentID === segmentId);

      if (hasSegment) {
        const fareDetails = trip.TotalPriceList?.[0]?.FareDetails?.AdultFare;
        if (fareDetails?.BaggageInfo) {
          const baggageList = [];
          if (fareDetails.BaggageInfo.CheckInBaggage) {
            baggageList.push({
              type: 'Check-in Baggage',
              weight: fareDetails.BaggageInfo.CheckInBaggage,
              isIncluded: true
            });
          }
          if (fareDetails.BaggageInfo.CabinBaggage) {
            baggageList.push({
              type: 'Cabin Baggage',
              weight: fareDetails.BaggageInfo.CabinBaggage,
              isIncluded: true
            });
          }
          return baggageList;
        }
        break;
      }
    }
    return [];
  } catch (error) {
    console.error('Error extracting baggage:', error);
    return [];
  }
};

export default function BaggageSelectionComponent({
  travelerCount,
  availableSegments,
  currentSegmentIdForBaggage,
  setCurrentSegmentIdForBaggage,
  selectedTravelerForBaggage,
  setSelectedTravelerForBaggage,
  selectedBaggagePerTravelerPerSegment,
  setSelectedBaggagePerTravelerPerSegment,
  showBaggageLimitWarning,
  setShowBaggageLimitWarning,
  getFlightInfoBySegmentId,
  baggageBySegment: baggageBySegmentProp,
  isRoundTrip: isRoundTripProp,
  isConnectingFlight: isConnectingFlightProp,
  isMultiCity: isMultiCityProp,
  segmentsList: segmentsListProp
}: BaggageSelectionComponentProps) {

  // Initialize selections when component mounts
  useEffect(() => {
    if (travelerCount > 0 && availableSegments.length > 0) {
      setSelectedBaggagePerTravelerPerSegment(prev => {
        const updated = { ...prev };

        for (let i = 0; i < travelerCount; i++) {
          if (!updated[i]) {
            updated[i] = {};
          }

          availableSegments.forEach(segmentId => {
            if (!updated[i][segmentId]) {
              updated[i][segmentId] = {};
            }
          });
        }

        return updated;
      });
    }
  }, [travelerCount, availableSegments, setSelectedBaggagePerTravelerPerSegment]);

  const updateBaggageCount = (baggageId: string, increment: boolean, segmentId: string, travelerIndex: number) => {
    setSelectedBaggagePerTravelerPerSegment(prev => {
      const newSelections = JSON.parse(JSON.stringify(prev));

      if (!newSelections[travelerIndex]) {
        newSelections[travelerIndex] = {};
      }

      if (!newSelections[travelerIndex][segmentId]) {
        newSelections[travelerIndex][segmentId] = {};
      }

      const currentCount = newSelections[travelerIndex][segmentId][baggageId] || 0;

      if (increment) {
        const travelerTotal = Object.values(newSelections[travelerIndex][segmentId]).reduce((sum: number, count: any) => sum + count, 0);
        if (travelerTotal >= 1) {
          setShowBaggageLimitWarning(true);
          setTimeout(() => setShowBaggageLimitWarning(false), 3000);
          return prev;
        }
        newSelections[travelerIndex][segmentId][baggageId] = currentCount + 1;

        // Store the baggage code mapping
        const baggageCodeMapping = JSON.parse(sessionStorage.getItem('baggageCodeMapping') || '{}');
        let baggageOptionsData = baggageBySegmentProp?.[segmentId] || [];
        
        if (baggageOptionsData.length === 0) {
          const baggageBySegment = JSON.parse(sessionStorage.getItem('baggageBySegment') || '{}');
          baggageOptionsData = baggageBySegment[segmentId] || [];
        }
        
        const baggageOption = baggageOptionsData.find((_: any, idx: number) => `baggage_${segmentId}_${idx}` === baggageId);
        if (baggageOption) {
          baggageCodeMapping[baggageId] = baggageOption.code || baggageOption.AirlineCode;
          sessionStorage.setItem('baggageCodeMapping', JSON.stringify(baggageCodeMapping));
        }
      } else {
        if (currentCount <= 1) {
          delete newSelections[travelerIndex][segmentId][baggageId];
          if (Object.keys(newSelections[travelerIndex][segmentId]).length === 0) {
            delete newSelections[travelerIndex][segmentId];
          }
          if (Object.keys(newSelections[travelerIndex]).length === 0) {
            delete newSelections[travelerIndex];
          }
        } else {
          newSelections[travelerIndex][segmentId][baggageId] = currentCount - 1;
        }
      }

      return newSelections;
    });
  };

  // Get all flights data
  const allFlights = segmentsListProp || JSON.parse(sessionStorage.getItem('priceAvailabilityResponse') || '{}')?.data?.flights || [];
  
  // Calculate flight types
  const isRoundTrip = isRoundTripProp !== undefined ? isRoundTripProp : (allFlights.length === 2 &&
    allFlights[0]?.departure?.airportCode === allFlights[1]?.arrival?.airportCode &&
    allFlights[0]?.arrival?.airportCode === allFlights[1]?.departure?.airportCode);
    
  const isConnectingFlight = isConnectingFlightProp !== undefined ? isConnectingFlightProp : (allFlights.length > 1 && !isRoundTrip && allFlights.length <= 2);
  const isMultiCity = isMultiCityProp !== undefined ? isMultiCityProp : (allFlights.length > 2);

  // Get baggage options from props or sessionStorage (backward compatibility)
  let currentSegmentBaggageOptions: any[] = [];
  let isBaggageAvailableFromAPI = false;

  // First try to get from props
  if (baggageBySegmentProp && baggageBySegmentProp[currentSegmentIdForBaggage]) {
    currentSegmentBaggageOptions = baggageBySegmentProp[currentSegmentIdForBaggage];
    isBaggageAvailableFromAPI = currentSegmentBaggageOptions.length > 0;
    console.log(`[Baggage] Found ${currentSegmentBaggageOptions.length} options from props for segment ${currentSegmentIdForBaggage}`);
  }

  // Fallback to sessionStorage if props not available
  if (!isBaggageAvailableFromAPI) {
    const baggageBySegment = JSON.parse(sessionStorage.getItem('baggageBySegment') || '{}');
    currentSegmentBaggageOptions = baggageBySegment[currentSegmentIdForBaggage] || [];
    isBaggageAvailableFromAPI = currentSegmentBaggageOptions.length > 0;
    if (isBaggageAvailableFromAPI) {
      console.log(`[Baggage] Found ${currentSegmentBaggageOptions.length} options from sessionStorage for segment ${currentSegmentIdForBaggage}`);
    }
  }

  // Also try to get from priceData as fallback
  if (!isBaggageAvailableFromAPI) {
    const priceData = JSON.parse(sessionStorage.getItem('priceAvailabilityResponse') || '{}');
    const flights = priceData?.data?.flights || [];
    for (const flight of flights) {
      const baggage = flight?.fareOptions?.[0]?.baggageOptions?.[currentSegmentIdForBaggage];
      if (baggage && baggage.length > 0) {
        currentSegmentBaggageOptions = baggage;
        isBaggageAvailableFromAPI = true;
        console.log(`[Baggage] Found ${currentSegmentBaggageOptions.length} options from priceData for segment ${currentSegmentIdForBaggage}`);
        break;
      }
    }
  }

  // Log available segments for debugging
  useEffect(() => {
    console.log('[Baggage] Component mounted/updated with:');
    console.log('  - travelerCount:', travelerCount);
    console.log('  - availableSegments:', availableSegments);
    console.log('  - currentSegmentIdForBaggage:', currentSegmentIdForBaggage);
    console.log('  - baggageBySegmentProp keys:', baggageBySegmentProp ? Object.keys(baggageBySegmentProp) : 'undefined');
  }, [travelerCount, availableSegments, currentSegmentIdForBaggage, baggageBySegmentProp]);

  // Show included baggage if no extra baggage options available
  if (!isBaggageAvailableFromAPI) {
    const includedBaggage = getIncludedBaggageFromAPI(currentSegmentIdForBaggage);

    return (
      <div className="p-6 bg-green-50 border border-green-200 rounded-xl">
        <div className="flex items-center gap-3 mb-4">
          <Package className="w-8 h-8 text-green-600" />
          <h3 className="text-lg font-semibold text-gray-900">Included Baggage Allowance</h3>
        </div>
        <div className="space-y-3">
          {includedBaggage.length > 0 ? (
            includedBaggage.map((baggage, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-white rounded-lg border border-green-100">
                <div>
                  <p className="font-bold text-gray-900">{baggage.type}</p>
                  <p className="text-sm text-gray-600">Included in your fare</p>
                </div>
                <span className="px-4 py-2 bg-green-100 text-green-700 rounded-full font-semibold">
                  {baggage.weight}
                </span>
              </div>
            ))
          ) : (
            <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-green-100">
              <div>
                <p className="font-bold text-gray-900">Standard Baggage</p>
                <p className="text-sm text-gray-600">Included in your fare</p>
              </div>
              <span className="px-4 py-2 bg-green-100 text-green-700 rounded-full font-semibold">
                As per airline policy
              </span>
            </div>
          )}
        </div>
        <p className="mt-4 text-sm text-gray-500 text-center border-t pt-3">
          ✈️ Extra baggage can be purchased at the airport check-in counter
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Tripjack Info Banner */}
      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-700 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="font-medium">Tripjack Baggage Policy:</span>
          {isConnectingFlight && (
            <span>For connecting flights, baggage selected on first segment applies to all connecting segments.</span>
          )}
          {isRoundTrip && (
            <span>You can select different baggage for onward and return journeys.</span>
          )}
          {isMultiCity && (
            <span>Each flight segment can have independent baggage selection.</span>
          )}
          {!isConnectingFlight && !isRoundTrip && !isMultiCity && allFlights.length === 1 && (
            <span>Select baggage for your direct flight.</span>
          )}
        </p>
      </div>

      {/* Segment Selector for Baggage */}
      {allFlights.length > 1 && availableSegments.length > 1 && (
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Flight Segment for Baggage Selection
            {isRoundTrip && <span className="text-xs text-gray-500 ml-2">(Onward / Return)</span>}
            {isMultiCity && <span className="text-xs text-gray-500 ml-2">(Multi-city segments)</span>}
            {isConnectingFlight && <span className="text-xs text-blue-500 ml-2">(Note: Baggage applies to all connecting segments)</span>}
          </label>
          <div className="flex flex-wrap gap-2">
            {availableSegments.map((segmentId, index) => {
              const flightInfo = getFlightInfoBySegmentId(segmentId);
              const isOnward = index === 0;
              const isReturn = isRoundTrip && index === 1;
              return (
                <button
                  key={segmentId}
                  onClick={() => setCurrentSegmentIdForBaggage(segmentId)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${currentSegmentIdForBaggage === segmentId
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  {flightInfo?.flightNumber || `Flight ${index + 1}`}
                  <span className="text-xs ml-2 opacity-75">
                    {flightInfo?.departure} → {flightInfo?.arrival}
                  </span>
                  {isOnward && isRoundTrip && (
                    <span className="ml-2 text-xs bg-green-200 text-green-800 px-1 rounded">Onward</span>
                  )}
                  {isReturn && isRoundTrip && (
                    <span className="ml-2 text-xs bg-orange-200 text-orange-800 px-1 rounded">Return</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Baggage limit warning */}
      {showBaggageLimitWarning && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg animate-pulse">
          <p className="text-sm text-red-600 flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Maximum 1 baggage item per traveler per flight segment (Tripjack policy).
          </p>
        </div>
      )}

      {/* Traveler Tabs */}
      {travelerCount > 1 && (
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          {Array.from({ length: travelerCount }, (_, i) => (
            <button
              key={i}
              onClick={() => setSelectedTravelerForBaggage(i)}
              className={`px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 whitespace-nowrap shadow-sm ${selectedTravelerForBaggage === i
                ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-200 transform scale-105'
                : 'bg-white text-gray-700 border border-gray-200 hover:border-orange-300 hover:bg-orange-50 hover:shadow-md'
                }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">
                  {i + 1}
                </span>
                <span>Traveler {i + 1}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Baggage selection summary for current segment */}
      {/* <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
        <p className="text-sm text-blue-700 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="font-medium">Traveler {selectedTravelerForBaggage + 1} - Current Segment:</span>
          <span className="bg-white px-3 py-1 rounded-full text-blue-800 font-bold ml-2">
            {Object.values(selectedBaggagePerTravelerPerSegment[selectedTravelerForBaggage]?.[currentSegmentIdForBaggage] || {}).reduce((sum, count) => sum + count, 0)}
          </span>
          <span>/ 1 item selected</span>
        </p>
      </div> */}

      {/* Baggage options */}
      {currentSegmentBaggageOptions.map((baggage: any, index: number) => {
        const baggageId = `baggage_${currentSegmentIdForBaggage}_${index}`;
        const airlineCode = baggage.code || baggage.AirlineCode;
        const quantity = currentSegmentIdForBaggage && selectedBaggagePerTravelerPerSegment[selectedTravelerForBaggage]?.[currentSegmentIdForBaggage]?.[baggageId] || 0;
        const pricePerItem = baggage.price || baggage.amount || 0;
        const isSelected = quantity > 0;
        const isFree = pricePerItem === 0;

        const travelerHasReachedLimit = currentSegmentIdForBaggage
          ? Object.values(selectedBaggagePerTravelerPerSegment[selectedTravelerForBaggage]?.[currentSegmentIdForBaggage] || {}).reduce((sum, count) => sum + count, 0) >= 1
          : false;

        const handleAddBaggage = () => {
          const baggageCodeMapping = JSON.parse(sessionStorage.getItem('baggageCodeMapping') || '{}');
          baggageCodeMapping[baggageId] = airlineCode;
          sessionStorage.setItem('baggageCodeMapping', JSON.stringify(baggageCodeMapping));
          updateBaggageCount(baggageId, true, currentSegmentIdForBaggage, selectedTravelerForBaggage);
        };

        const handleRemoveBaggage = () => {
          if (quantity === 1) {
            const baggageCodeMapping = JSON.parse(sessionStorage.getItem('baggageCodeMapping') || '{}');
            delete baggageCodeMapping[baggageId];
            sessionStorage.setItem('baggageCodeMapping', JSON.stringify(baggageCodeMapping));
          }
          updateBaggageCount(baggageId, false, currentSegmentIdForBaggage, selectedTravelerForBaggage);
        };

        return (
          <div
            key={baggageId}
            className={`group relative flex items-center justify-between p-5 border-2 rounded-xl transition-all duration-300 hover:shadow-lg ${isSelected
              ? 'border-orange-300 bg-gradient-to-r from-orange-50 to-amber-50 shadow-md'
              : 'border-gray-200 hover:border-orange-200 hover:bg-orange-50/30'
              }`}
          >
            <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-xl transition-all duration-300 ${isSelected ? 'bg-gradient-to-b from-orange-500 to-amber-500' : 'bg-transparent'
              }`}></div>

            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all duration-300 ${isSelected
                ? 'bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-md'
                : 'bg-orange-100 text-orange-600 group-hover:scale-110 group-hover:bg-orange-200'
                }`}>
                <Package className="w-7 h-7" />
              </div>
              <div>
                <div className="font-bold text-gray-900 text-lg">{baggage.description || baggage.desc || baggage.Description || 'Extra Baggage'}</div>
                <div className="text-sm text-gray-600 flex items-center gap-2">
                  <span className="font-medium">
                    {isFree ? 'Free' : `INR ${pricePerItem.toFixed(2)}`}
                  </span>
                  {!isFree && (
                    <>
                      <span className="text-gray-400">•</span>
                      <span className="text-gray-500">per item</span>
                    </>
                  )}
                </div>
                {isConnectingFlight && currentSegmentIdForBaggage === allFlights[0]?.segmentId && (
                  <p className="text-xs text-blue-500 mt-1">This baggage will apply to all connecting segments</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {isSelected && (
                <>
                  <div className="flex items-center gap-1 bg-white px-3 py-1.5 rounded-full border border-gray-200">
                    <Package className="w-4 h-4 text-orange-500" />
                    <span className="text-sm font-bold text-gray-700 mx-1">{quantity}</span>
                    <span className="text-xs text-gray-500">selected</span>
                  </div>
                  <button
                    onClick={handleRemoveBaggage}
                    className="relative w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold bg-gradient-to-br from-red-400 to-red-500 text-white hover:from-red-500 hover:to-red-600 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-110 active:scale-95 group"
                    title="Remove"
                  >
                    <span className="text-xl font-light">×</span>
                  </button>
                </>
              )}
              <button
                onClick={handleAddBaggage}
                disabled={travelerHasReachedLimit && !isSelected}
                className={`relative w-12 h-12 rounded-full flex items-center justify-center text-2xl font-bold transition-all duration-300 transform hover:scale-110 active:scale-95 group ${!travelerHasReachedLimit || isSelected
                  ? isFree
                    ? 'bg-gradient-to-br from-green-400 to-emerald-500 text-white hover:from-green-500 hover:to-emerald-600 shadow-lg hover:shadow-xl'
                    : 'bg-gradient-to-br from-emerald-400 to-teal-500 text-white hover:from-emerald-500 hover:to-teal-600 shadow-lg hover:shadow-xl'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                title={travelerHasReachedLimit && !isSelected ? "Maximum 1 item per traveler" : "Add"}
              >
                <span className="relative z-10">+</span>
              </button>
            </div>
          </div>
        );
      })}

      {/* Summary for multiple travelers across segments */}
      {travelerCount > 1 && allFlights.length > 0 && (
        <div className="mt-6 p-5 bg-gradient-to-br from-gray-50 to-white border border-gray-200 rounded-xl">
          <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <div className="w-1 h-6 bg-orange-500 rounded-full"></div>
            Summary by Traveler and Segment
            {isRoundTrip && <span className="text-xs text-gray-500 font-normal">(Onward + Return)</span>}
          </h4>
          <div className="space-y-4">
            {Array.from({ length: travelerCount }, (_, i) => {
              const totalItems = Object.values(selectedBaggagePerTravelerPerSegment[i] || {}).reduce(
                (sum, segmentSelections) => sum + Object.values(segmentSelections).reduce((s, count) => s + count, 0),
                0
              );
              return (
                <div key={i} className="border-b border-gray-200 pb-3">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${selectedTravelerForBaggage === i
                        ? 'bg-orange-500 text-white'
                        : 'bg-gray-200 text-gray-700'
                        }`}>
                        {i + 1}
                      </div>
                      <span className="font-semibold text-gray-700">Traveler {i + 1}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${totalItems > 0 ? 'text-orange-600' : 'text-gray-400'}`}>
                        {totalItems}
                      </span>
                      <span className="text-gray-500 text-xs">total item(s)</span>
                    </div>
                  </div>
                  {availableSegments.map(segmentId => {
                    const segmentItems = Object.values(selectedBaggagePerTravelerPerSegment[i]?.[segmentId] || {}).reduce((sum, count) => sum + count, 0);
                    if (segmentItems === 0) return null;
                    const flightInfo = getFlightInfoBySegmentId(segmentId);
                    const isOnward = segmentId === allFlights[0]?.segmentId;
                    const isReturn = isRoundTrip && segmentId === allFlights[1]?.segmentId;
                    return (
                      <div key={segmentId} className="ml-9 text-xs text-gray-500 flex justify-between">
                        <span>
                          {flightInfo?.flightNumber || segmentId.slice(0, 8)}
                          {isOnward && isRoundTrip && <span className="ml-1 text-green-600">(Onward)</span>}
                          {isReturn && isRoundTrip && <span className="ml-1 text-orange-600">(Return)</span>}
                        </span>
                        <span className="font-medium text-gray-600">{segmentItems} item(s)</span>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}