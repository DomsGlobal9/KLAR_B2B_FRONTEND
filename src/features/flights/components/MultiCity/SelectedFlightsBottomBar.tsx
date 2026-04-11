import React, { useState, useEffect } from 'react';
import { Plane, CheckCircle } from 'lucide-react';
import { FlightOption, FlightSegment } from '../../types/types.multiCityFlight';
import { checkPriceAvailability } from '../../../../api/flights.api';

interface SelectedFlightsBottomBarProps {
    segments: FlightSegment[];
    selectedFlights: Map<number, FlightOption>;
    onBookNow: () => void;
    getFlightPrice: (flight: FlightOption) => number;
    currentSegment: number;
    onSegmentClick: (index: number) => void;
}

interface StoredFareData {
    fromLocation: { code: string; city: string };
    toLocation: { code: string; city: string };
    selectedFareId: string;
    fareType: string;
    totalFare: number;
    currency: string;
    flight?: FlightOption; // Store full flight object for persistence
}

export default function SelectedFlightsBottomBar({
    segments,
    selectedFlights,
    onBookNow,
    getFlightPrice,
    currentSegment,
    onSegmentClick
}: SelectedFlightsBottomBarProps) {

    const [storedSelections, setStoredSelections] = useState<StoredFareData[]>([]);
    const [isBooking, setIsBooking] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [errorBanner, setErrorBanner] = useState<string | null>(null);

    // Function to load stored selections from sessionStorage
    const loadStoredSelections = () => {
        const stored = sessionStorage.getItem('selectedMultiCityFares');
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                console.log("Session data loaded in Bottom bar", parsed);
                setStoredSelections(Array.isArray(parsed) ? parsed : []);
            } catch (error) {
                console.error('Error parsing stored fare data:', error);
                setStoredSelections([]);
            }
        } else {
            setStoredSelections([]);
        }
    };

    useEffect(() => {
        // Initial load
        loadStoredSelections();

        // Listen for storage changes (when other tabs/components update storage)
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === 'selectedMultiCityFares') {
                loadStoredSelections();
            }
        };

        // Custom event listener for same-tab updates
        const handleCustomStorage = () => {
            loadStoredSelections();
        };

        window.addEventListener('storage', handleStorageChange);
        window.addEventListener('selectedFaresUpdated', handleCustomStorage);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('selectedFaresUpdated', handleCustomStorage);
        };
    }, []);


    // Also reload when selectedFlights changes (prop from parent)
    useEffect(() => {
        loadStoredSelections();
    }, [selectedFlights]);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const extractCodeFromLocation = (locationString: string): string => {
        if (!locationString) return '';
        const match = locationString.match(/\(([^)]+)\)/);
        return match && match[1] ? match[1] : locationString;
    };

    /**
     * Check if a segment has matching stored fare data
     */
    const hasStoredSelection = (segment: FlightSegment, _index: number): boolean => {
        const fromCode = extractCodeFromLocation(segment.from || '');
        const toCode = extractCodeFromLocation(segment.to || '');

        return storedSelections.some(selection =>
            selection.fromLocation?.code === fromCode &&
            selection.toLocation?.code === toCode
        );
    };

    /**
     * Check if a segment has both location match AND fare ID match (fully selected)
     */
    const isFullySelected = (segment: FlightSegment, index: number): boolean => {
        const flight = selectedFlights.get(index);
        if (!flight) return false;

        const fromCode = extractCodeFromLocation(segment.from || '');
        const toCode = extractCodeFromLocation(segment.to || '');

        return storedSelections.some(selection =>
            selection.fromLocation?.code === fromCode &&
            selection.toLocation?.code === toCode &&
            selection.selectedFareId === flight.id
        );
    };

    /**
     * Get stored fare data for a specific segment
     */
    const getStoredFareForSegment = (segment: FlightSegment): StoredFareData | undefined => {
        const fromCode = extractCodeFromLocation(segment.from || '');
        const toCode = extractCodeFromLocation(segment.to || '');

        return storedSelections.find(selection =>
            selection.fromLocation?.code === fromCode &&
            selection.toLocation?.code === toCode
        );
    };

    /**
     * Check if a segment is selected (either through selectedFlights or storedSelections)
     */
    const isSegmentSelected = (index: number): boolean => {
        const flight = selectedFlights.get(index);
        if (flight) return true;

        const segment = segments[index];
        if (!segment) return false;

        return hasStoredSelection(segment, index);
    };

    // Calculate selected count based on both selectedFlights AND storedSelections
    const selectedCount = segments.reduce((count, _segment, index) => {
        return count + (isSegmentSelected(index) ? 1 : 0);
    }, 0);

    const totalSegments = segments.length;
    const allSelected = selectedCount === totalSegments;

    const handleBookNow = async () => {
        if (!allSelected) return;

        setIsBooking(true);
        setErrorBanner(null); // Clear previous errors
        try {
            // Collect all fare IDs from selected flights
            const fareIds: string[] = [];

            // Get fare IDs from selectedFlights
            selectedFlights.forEach((flight) => {
                if (flight.id) {
                    fareIds.push(flight.id);
                }
            });

            // Get fare IDs from storedSelections for segments without selected flights
            segments.forEach((segment, index) => {
                if (!selectedFlights.get(index)) {
                    const storedFare = getStoredFareForSegment(segment);
                    if (storedFare?.selectedFareId) {
                        fareIds.push(storedFare.selectedFareId);
                    }
                }
            });

            if (fareIds.length === 0) {
                console.error('No fare IDs found');
                setErrorBanner('No flight selections found to book. Please select flights.');
                return;
            }

            console.log("Calling checkPriceAvailability with fareIds:", fareIds);

            // Call the API with fare IDs
            const response = await checkPriceAvailability(fareIds);

            console.log('Price availability response:', response);

            // Store the response in sessionStorage if needed
            sessionStorage.setItem('priceAvailabilityResponse', JSON.stringify(response));

            // Proceed with booking
            onBookNow();

        } catch (error: any) {
            console.error('Failed to verify price availability:', error);
            setErrorBanner(error.response?.data?.message || 'Failed to verify price availability. Please try again.');
        } finally {
            setIsBooking(false);
        }
    };

    // Calculate total price including stored selections
    const calculateTotalPrice = () => {
        let total = 0;

        // Add prices from selectedFlights
        selectedFlights.forEach((flight) => {
            total += getFlightPrice(flight);
        });

        // Add prices from storedSelections for segments without selected flights
        segments.forEach((segment, index) => {
            if (!selectedFlights.get(index)) {
                const storedFare = getStoredFareForSegment(segment);
                if (storedFare) {
                    total += storedFare.totalFare;
                }
            }
        });

        return total;
    };

    const displayTotalPrice = calculateTotalPrice();

    return (
        <div className=" bg-white  z-40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                {/* Selected Flights Summary */}
                {/* Error Banner */}
                {errorBanner && (
                    <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span>{errorBanner}</span>
                        </div>
                        <button onClick={() => setErrorBanner(null)} className="text-red-400 hover:text-red-600">
                            <Plane className="w-4 h-4 rotate-90" /> {/* Using Plane as a temporary close icon to avoid extra imports if not needed, or just X if it was there */}
                        </button>
                    </div>
                )}

                <div className="flex items-center justify-between mb-3">
                    <div
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors bg-white px-4 py-2 rounded-full shadow-sm border cursor-pointer"
                    >
                        <CheckCircle className={`w-5 h-5 ${allSelected ? 'text-green-500' : 'text-blue-500'}`} />
                        <span className="font-medium text-sm">
                            {selectedCount} of {totalSegments} Selected
                        </span>
                        <span className="text-sm text-gray-500">
                            • Total {formatCurrency(displayTotalPrice)}
                        </span>
                    </div>

                    <button
                        onClick={handleBookNow}
                        disabled={!allSelected || isBooking}
                        className={`px-8 py-3 rounded-lg font-bold transition-all flex items-center gap-2 ${allSelected && !isBooking
                                ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white hover:shadow-lg hover:scale-105 cursor-pointer'
                                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                            }`}
                    >
                        {isBooking ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                Checking Price...
                            </>
                        ) : (
                            'Book Now'
                        )}
                    </button>
                </div>

                {/* Flight Segments Carousel */}
                <div className="flex overflow-x-auto space-x-4 pb-2 scrollbar-hide">
                    {segments.map((segment, index) => {
                        const flight = selectedFlights.get(index);
                        const storedFareData = getStoredFareForSegment(segment);
                        const storedFare = storedFareData?.totalFare;
                        const hasStored = !!storedFareData;
                        const isCurrent = currentSegment === index;
                        const fullySelected = isFullySelected(segment, index);

                        return (
                            <React.Fragment key={index}>
                                <button
                                    onClick={() => onSegmentClick?.(index)}
                                    className={`flex-shrink-0 w-64 p-3 rounded-lg border transition-all duration-200 ease-in-out
                                        ${isCurrent ? 'border-blue-500 shadow-md bg-blue-50' : 'border-gray-200 bg-white hover:border-gray-300'}
                                        ${fullySelected ? 'border-green-500 bg-green-50' : ''}
                                        flex items-center justify-between gap-2`}
                                >
                                    {/* Flight Info */}
                                    <div className="text-left">
                                        <div className="flex items-center gap-1 text-sm font-medium">
                                            <span>{segment.from}</span>
                                            <Plane className="w-3 h-3 text-gray-400" />
                                            <span>{segment.to}</span>
                                        </div>
                                        <div className="text-xs text-gray-500 mt-0.5">
                                            {segment.date}
                                        </div>
                                    </div>

                                    {/* Fare Indication */}
                                    <div className="text-right flex items-center gap-2">
                                        {flight ? (
                                            <>
                                                <div>
                                                    <div className="font-bold text-gray-900">
                                                        {formatCurrency(getFlightPrice(flight))}
                                                    </div>
                                                    <div className="text-xs text-green-600">
                                                        Selected
                                                    </div>
                                                </div>
                                                {fullySelected && (
                                                    <CheckCircle className="w-5 h-5 text-green-500" />
                                                )}
                                            </>
                                        ) : storedFare ? (
                                            <>
                                                <div>
                                                    <div className="font-bold text-gray-900">
                                                        {formatCurrency(storedFare)}
                                                    </div>
                                                    <div className="text-xs text-purple-600">
                                                        Stored
                                                    </div>
                                                </div>
                                                {hasStored && (
                                                    <CheckCircle className="w-5 h-5 text-purple-500" />
                                                )}
                                            </>
                                        ) : isCurrent ? (
                                            <div className="text-xs font-medium text-blue-600 animate-pulse">
                                                Selecting...
                                            </div>
                                        ) : (
                                            <div className="text-xs text-gray-400 whitespace-nowrap">
                                                Pending
                                            </div>
                                        )}
                                    </div>
                                </button>
                            </React.Fragment>
                        );
                    })}
                </div>

                {/* Progress Bar */}
                <div className="mt-3 h-1 bg-gray-200 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-blue-500 to-green-500 transition-all duration-300"
                        style={{ width: `${(selectedCount / totalSegments) * 100}%` }}
                    />
                </div>
            </div>
        </div>
    );
}