import React, { useEffect, useState } from 'react';
import { Utensils } from 'lucide-react';

const storeMealCodeMapping = (mealId: string, airlineCode: string) => {
    const mealCodeMapping = JSON.parse(sessionStorage.getItem('mealCodeMapping') || '{}');
    mealCodeMapping[mealId] = airlineCode;
    sessionStorage.setItem('mealCodeMapping', JSON.stringify(mealCodeMapping));
};

const removeMealCodeMapping = (mealId: string) => {
    const mealCodeMapping = JSON.parse(sessionStorage.getItem('mealCodeMapping') || '{}');
    delete mealCodeMapping[mealId];
    sessionStorage.setItem('mealCodeMapping', JSON.stringify(mealCodeMapping));
};

// Helper function to extract meals from segment - MUST be defined before component
const extractMealsFromSegment = (segmentId: string): any[] => {
    try {
        const priceData = JSON.parse(sessionStorage.getItem('priceAvailabilityResponse') || '{}');
        const trips = priceData?.data?.mappedData?.TripInformation || [];

        for (const trip of trips) {
            const segments = trip.SegmentInformation || [];
            for (const segment of segments) {
                if (segment.SegmentID === segmentId) {
                    const meals = segment.ssrInfo?.MEAL || [];
                    return meals.map((meal: any) => ({
                        ...meal,
                        code: meal.AirlineCode,
                        description: meal.Description,
                        price: meal.amount
                    }));
                }
            }
        }
        return [];
    } catch (error) {
        console.error('Error extracting meals:', error);
        return [];
    }
};

interface MealSelectionComponentProps {
    travelerCount: number;
    availableSegments: string[];
    currentSegmentIdForMeals: string;
    setCurrentSegmentIdForMeals: (segmentId: string) => void;
    selectedTravelerForMeals: number;
    setSelectedTravelerForMeals: (index: number) => void;
    selectedMealsPerTravelerPerSegment: { [travelerIndex: number]: { [segmentId: string]: { [mealId: string]: number } } };
    setSelectedMealsPerTravelerPerSegment: React.Dispatch<React.SetStateAction<{ [travelerIndex: number]: { [segmentId: string]: { [mealId: string]: number } } }>>;
    selectedMeals: { [key: string]: number };
    getFlightInfoBySegmentId: (segmentId: string) => { flightNumber: string; departure: string; arrival: string } | null;
    mealsBySegment?: { [segmentId: string]: any[] };
    isRoundTrip?: boolean;
    allFlights?: any[];
}

export default function MealSelectionComponent({
    travelerCount,
    availableSegments,
    currentSegmentIdForMeals,
    setCurrentSegmentIdForMeals,
    selectedTravelerForMeals,
    setSelectedTravelerForMeals,
    selectedMealsPerTravelerPerSegment,
    setSelectedMealsPerTravelerPerSegment,
    selectedMeals,
    getFlightInfoBySegmentId,
    mealsBySegment: mealsBySegmentProp,
    isRoundTrip: isRoundTripProp,
    allFlights: allFlightsProp
}: MealSelectionComponentProps) {

    const [mealSelectionWarning, setMealSelectionWarning] = useState<string | null>(null);


    useEffect(() => {
        if (travelerCount > 0 && availableSegments.length > 0) {
            setSelectedMealsPerTravelerPerSegment(prev => {
                const updated = JSON.parse(JSON.stringify(prev));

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
    }, [travelerCount, availableSegments, setSelectedMealsPerTravelerPerSegment]);

    const updateMealCount = (mealId: string, increment: boolean, segmentId: string, travelerIndex: number, airlineCode?: string) => {
        setSelectedMealsPerTravelerPerSegment((prev) => {
            const newSelections = JSON.parse(JSON.stringify(prev));

            if (!newSelections[travelerIndex]) newSelections[travelerIndex] = {};
            if (!newSelections[travelerIndex][segmentId]) {
                newSelections[travelerIndex][segmentId] = {};
            }

            const currentCount = newSelections[travelerIndex][segmentId][mealId] || 0;
            const hasAnySelection = Object.values(newSelections[travelerIndex][segmentId] || {}).some((count: any) => count > 0);

            if (increment) {
                if (hasAnySelection && currentCount === 0) {
                    setMealSelectionWarning(`Traveler ${travelerIndex + 1} can only select one meal per flight segment. Please remove the current selection first.`);
                    setTimeout(() => setMealSelectionWarning(null), 3000);
                    return prev;
                }

                setMealSelectionWarning(null);
                newSelections[travelerIndex][segmentId][mealId] = 1;
                if (airlineCode) {
                    storeMealCodeMapping(mealId, airlineCode);
                }
            } else {
                setMealSelectionWarning(null);
                delete newSelections[travelerIndex][segmentId][mealId];
                removeMealCodeMapping(mealId);

                if (Object.keys(newSelections[travelerIndex][segmentId]).length === 0) {
                    delete newSelections[travelerIndex][segmentId];
                }
            }

            return newSelections;
        });
    };

    // Get all flights for segment selector
    const allFlights = allFlightsProp || JSON.parse(sessionStorage.getItem('priceAvailabilityResponse') || '{}')?.data?.flights || [];
    const isRoundTrip = isRoundTripProp !== undefined ? isRoundTripProp : (allFlights.length === 2 &&
        allFlights[0]?.departure?.airportCode === allFlights[1]?.arrival?.airportCode &&
        allFlights[0]?.arrival?.airportCode === allFlights[1]?.departure?.airportCode);

    // Get meal options from props or sessionStorage (backward compatibility)
    let currentSegmentMealOptions: any[] = [];
    let isMealAvailableFromAPI = false;

    // First try to get from props
    if (mealsBySegmentProp && mealsBySegmentProp[currentSegmentIdForMeals]) {
        currentSegmentMealOptions = mealsBySegmentProp[currentSegmentIdForMeals];
        isMealAvailableFromAPI = currentSegmentMealOptions.length > 0;
        console.log(`[Meal] Found ${currentSegmentMealOptions.length} options from props for segment ${currentSegmentIdForMeals}`);
    }

    // Fallback to sessionStorage if props not available
    if (!isMealAvailableFromAPI) {
        const mealsBySegment = JSON.parse(sessionStorage.getItem('mealsBySegment') || '{}');
        currentSegmentMealOptions = mealsBySegment[currentSegmentIdForMeals] || [];
        isMealAvailableFromAPI = currentSegmentMealOptions.length > 0;
        if (isMealAvailableFromAPI) {
            console.log(`[Meal] Found ${currentSegmentMealOptions.length} options from sessionStorage for segment ${currentSegmentIdForMeals}`);
        }
    }

    // Fallback to priceData if no meals found from new API
    if (!isMealAvailableFromAPI) {
        currentSegmentMealOptions = extractMealsFromSegment(currentSegmentIdForMeals);
        isMealAvailableFromAPI = currentSegmentMealOptions.length > 0;
        if (isMealAvailableFromAPI) {
            console.log(`[Meal] Found ${currentSegmentMealOptions.length} options from extractMealsFromSegment for segment ${currentSegmentIdForMeals}`);
        }
    }

    // Log available segments for debugging
    useEffect(() => {
        console.log('[Meal] Component mounted/updated with:');
        console.log('  - travelerCount:', travelerCount);
        console.log('  - availableSegments:', availableSegments);
        console.log('  - currentSegmentIdForMeals:', currentSegmentIdForMeals);
        console.log('  - mealsBySegmentProp keys:', mealsBySegmentProp ? Object.keys(mealsBySegmentProp) : 'undefined');
        console.log('  - isMealAvailableFromAPI:', isMealAvailableFromAPI);
        console.log('  - currentSegmentMealOptions length:', currentSegmentMealOptions.length);
    }, [travelerCount, availableSegments, currentSegmentIdForMeals, mealsBySegmentProp, isMealAvailableFromAPI, currentSegmentMealOptions.length]);

    if (!isMealAvailableFromAPI) {
        return (
            <div className="p-8 text-center">
                <div className="mb-4">
                    <div className="mx-auto w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center">
                        <Utensils className="w-8 h-8 text-amber-600" />
                    </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Meals Not Available for Pre-booking</h3>
                <p className="text-gray-600 mb-4">
                    Meal pre-selection is not available for this flight segment.
                    You can purchase meals onboard or at the airport.
                </p>
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 inline-block mx-auto">
                    <p className="text-sm text-amber-700 flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Meal service may be available during the flight</span>
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {/* Segment Selector for Meals */}
            {availableSegments.length > 1 && (
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Flight Segment for Meal Selection
                        {isRoundTrip && <span className="text-xs text-gray-500 ml-2">(Onward / Return)</span>}
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {availableSegments.map((segmentId, index) => {
                            const flightInfo = getFlightInfoBySegmentId(segmentId);
                            const isOnward = index === 0;
                            const isReturn = isRoundTrip && index === 1;
                            return (
                                <button
                                    key={segmentId}
                                    onClick={() => setCurrentSegmentIdForMeals(segmentId)}
                                    className={`px-4 py-2 rounded-lg font-medium transition-all ${currentSegmentIdForMeals === segmentId
                                        ? 'bg-blue-600 text-white shadow-md'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                >
                                    {flightInfo?.flightNumber || `Segment ${index + 1}`}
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

            {mealSelectionWarning && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {mealSelectionWarning}
                </div>
            )}

            {/* Meal selection summary */}
            {/* <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
                <p className="text-sm text-blue-700 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="font-medium">Total selected meals:</span>
                    <span className="bg-white px-3 py-1 rounded-full text-blue-800 font-bold">
                        {Object.values(selectedMeals).reduce((sum, count) => sum + count, 0)}
                    </span>
                    <span>item(s)</span>
                </p>
            </div> */}

            {/* Traveler Tabs */}
            {travelerCount > 1 && (
                <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                    {Array.from({ length: travelerCount }, (_, i) => {
                        const travelerTotal = Object.values(selectedMealsPerTravelerPerSegment[i] || {}).reduce(
                            (sum, segmentSelections) => sum + Object.values(segmentSelections).reduce((s, count) => s + count, 0),
                            0
                        );
                        return (
                            <button
                                key={i}
                                onClick={() => setSelectedTravelerForMeals(i)}
                                className={`px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 whitespace-nowrap shadow-sm ${selectedTravelerForMeals === i
                                    ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-200 transform scale-105'
                                    : 'bg-white text-gray-700 border border-gray-200 hover:border-orange-300 hover:bg-orange-50 hover:shadow-md'
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">
                                        {i + 1}
                                    </span>
                                    <span>Traveler {i + 1}</span>
                                    {travelerTotal > 0 && (
                                        <span className={`ml-1 text-xs px-1.5 py-0.5 rounded-full ${selectedTravelerForMeals === i
                                            ? 'bg-white text-orange-600'
                                            : 'bg-orange-100 text-orange-600'
                                            }`}>
                                            {travelerTotal}
                                        </span>
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Meal selection per traveler summary for current segment */}
            {/* {currentSegmentIdForMeals && (
                <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
                    <p className="text-sm text-blue-700 flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="font-medium">
                            Traveler {selectedTravelerForMeals + 1} - Current Segment ({getFlightInfoBySegmentId(currentSegmentIdForMeals)?.flightNumber || 'Flight'}):
                        </span>
                        <span className="bg-white px-3 py-1 rounded-full text-blue-800 font-bold ml-2">
                            {Object.values(selectedMealsPerTravelerPerSegment[selectedTravelerForMeals]?.[currentSegmentIdForMeals] || {}).reduce((sum, count) => sum + count, 0)}
                        </span>
                        <span>item(s) selected</span>
                    </p>
                </div>
            )} */}

            {/* Meal options */}
            {currentSegmentMealOptions.map((meal: any, index: number) => {
                const mealId = `meal_${currentSegmentIdForMeals}_${index}`;
                const airlineCode = meal.code || meal.AirlineCode;
                const quantity = currentSegmentIdForMeals && selectedMealsPerTravelerPerSegment[selectedTravelerForMeals]?.[currentSegmentIdForMeals]?.[mealId] || 0;
                const pricePerItem = meal.price !== undefined ? meal.price : (meal.amount || 0);
                const isSelected = quantity > 0;
                const isFree = pricePerItem === 0;
                const mealDescription = meal.description || meal.desc || meal.name || meal.Description || 'Meal';

                return (
                    <div
                        key={mealId}
                        className={`group relative flex items-center justify-between p-5 border-2 rounded-xl transition-all duration-300 hover:shadow-lg ${isSelected
                            ? isFree
                                ? 'border-green-300 bg-gradient-to-r from-green-50 to-emerald-50 shadow-md'
                                : 'border-orange-300 bg-gradient-to-r from-orange-50 to-amber-50 shadow-md'
                            : isFree
                                ? 'border-gray-200 hover:border-green-200 hover:bg-green-50/30'
                                : 'border-gray-200 hover:border-orange-200 hover:bg-orange-50/30'
                            }`}
                    >
                        <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-xl transition-all duration-300 ${isSelected
                            ? isFree
                                ? 'bg-gradient-to-b from-green-500 to-emerald-500'
                                : 'bg-gradient-to-b from-orange-500 to-amber-500'
                            : 'bg-transparent'
                            }`}></div>

                        <div className="flex items-center gap-4">
                            <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all duration-300 ${isSelected
                                ? isFree
                                    ? 'bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-md'
                                    : 'bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-md'
                                : isFree
                                    ? 'bg-green-100 text-green-600 group-hover:scale-110 group-hover:bg-green-200'
                                    : 'bg-orange-100 text-orange-600 group-hover:scale-110 group-hover:bg-orange-200'
                                }`}>
                                <Utensils className="w-7 h-7" />
                            </div>
                            <div>
                                <div className="font-bold text-gray-900 text-lg">{mealDescription}</div>
                                <div className="text-sm text-gray-600 flex items-center gap-2">
                                    <span className={`font-medium ${isFree ? 'text-green-600' : ''}`}>
                                        {isFree ? 'Free' : `INR ${pricePerItem.toFixed(2)}`}
                                    </span>
                                    {airlineCode && (
                                        <>
                                            <span className="text-gray-400">•</span>
                                            <span className="text-gray-500 text-xs font-mono">{airlineCode}</span>
                                        </>
                                    )}
                                    {!isFree && (
                                        <>
                                            <span className="text-gray-400">•</span>
                                            <span className="text-gray-500">per item</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            {isSelected && (
                                <>
                                    <div className={`flex items-center gap-1 bg-white px-3 py-1.5 rounded-full border ${isFree ? 'border-green-200' : 'border-gray-200'}`}>
                                        <Utensils className={`w-4 h-4 ${isFree ? 'text-green-500' : 'text-orange-500'}`} />
                                        <span className="text-sm font-bold text-gray-700 mx-1">1</span>
                                        <span className="text-xs text-gray-500">selected</span>
                                    </div>
                                    <button
                                        onClick={() => updateMealCount(mealId, false, currentSegmentIdForMeals, selectedTravelerForMeals, airlineCode)}
                                        className="relative w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold bg-gradient-to-br from-red-400 to-red-500 text-white hover:from-red-500 hover:to-red-600 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-110 active:scale-95"
                                        title="Remove"
                                    >
                                        <span className="text-xl font-light">−</span>
                                    </button>
                                </>
                            )}

                            {/* Only show Add button if no meal is selected for this traveler on this segment */}
                            {!isSelected && (
                                <button
                                    onClick={() => updateMealCount(mealId, true, currentSegmentIdForMeals, selectedTravelerForMeals, airlineCode)}
                                    className={`relative w-12 h-12 rounded-full flex items-center justify-center text-2xl font-bold transition-all duration-300 transform hover:scale-110 active:scale-95 shadow-lg hover:shadow-xl ${isFree
                                        ? 'bg-gradient-to-br from-green-400 to-emerald-500 text-white hover:from-green-500 hover:to-emerald-600'
                                        : 'bg-gradient-to-br from-emerald-400 to-teal-500 text-white hover:from-emerald-500 hover:to-teal-600'
                                        }`}
                                    title="Add"
                                >
                                    <span className="relative z-10">+</span>
                                </button>
                            )}
                        </div>
                    </div>
                );
            })}

            {/* Summary for multiple travelers across segments */}
            {travelerCount > 1 && availableSegments.length > 0 && (
                <div className="mt-6 p-5 bg-gradient-to-br from-gray-50 to-white border border-gray-200 rounded-xl">
                    <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <div className="w-1 h-6 bg-orange-500 rounded-full"></div>
                        Summary by Traveler and Segment
                        {isRoundTrip && <span className="text-xs text-gray-500 font-normal">(Onward + Return)</span>}
                    </h4>
                    <div className="space-y-4 max-h-80 overflow-y-auto">
                        {Array.from({ length: travelerCount }, (_, i) => {
                            const totalItems = Object.values(selectedMealsPerTravelerPerSegment[i] || {}).reduce(
                                (sum, segmentSelections) => sum + Object.values(segmentSelections).reduce((s, count) => s + count, 0),
                                0
                            );
                            return (
                                <div key={i} className="border-b border-gray-200 pb-3 last:border-0">
                                    <div className="flex items-center justify-between text-sm mb-2">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${selectedTravelerForMeals === i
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
                                    <div className="ml-9 space-y-1">
                                        {availableSegments.map(segmentId => {
                                            const segmentItems = Object.values(selectedMealsPerTravelerPerSegment[i]?.[segmentId] || {}).reduce((sum, count) => sum + count, 0);
                                            if (segmentItems === 0) return null;
                                            const flightInfo = getFlightInfoBySegmentId(segmentId);
                                            const isOnward = segmentId === allFlights[0]?.segmentId;
                                            const isReturn = isRoundTrip && segmentId === allFlights[1]?.segmentId;
                                            return (
                                                <div key={segmentId} className="text-xs text-gray-500 flex justify-between items-center">
                                                    <div className="flex items-center gap-2">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-orange-400"></span>
                                                        <span>
                                                            {flightInfo?.flightNumber || segmentId.slice(0, 8)}
                                                            {isOnward && isRoundTrip && <span className="ml-1 text-green-600 font-medium">(Onward)</span>}
                                                            {isReturn && isRoundTrip && <span className="ml-1 text-orange-600 font-medium">(Return)</span>}
                                                        </span>
                                                    </div>
                                                    <span className="font-medium text-gray-600">{segmentItems} item(s)</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}