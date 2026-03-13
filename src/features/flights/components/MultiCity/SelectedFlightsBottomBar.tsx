// MultiCity/SelectedFlightsBottomBar.tsx
import React, { useState, useEffect } from 'react';
import { Plane, ChevronRight, CheckCircle } from 'lucide-react';
import { FlightOption, FlightSegment } from '../../types/types.multiCityFlight';
import { checkPriceAvailability } from '../../../../api/flights.api';

interface SelectedFlightsBottomBarProps {
    segments: FlightSegment[];
    selectedFlights: Map<number, FlightOption>;
    totalPrice: number;
    onBookNow: () => void;
    getFlightPrice: (flight: FlightOption) => number;
    currentSegment: number;
    onSegmentClick?: (index: number) => void;
}

interface StoredFareData {
    fromLocation: { code: string; city: string };
    toLocation: { code: string; city: string };
    selectedFareId: string;
    fareType: string;
    totalFare: number;
    currency: string;
}

export default function SelectedFlightsBottomBar({
    segments,
    selectedFlights,
    totalPrice,
    onBookNow,
    getFlightPrice,
    currentSegment,
    onSegmentClick
}: SelectedFlightsBottomBarProps) {

    const [storedSelections, setStoredSelections] = useState<StoredFareData[]>([]);
    const [isCheckingPrice, setIsCheckingPrice] = useState(false);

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

    const formatTime = (timeString: string) => {
        if (!timeString) return '';
        if (timeString.includes('T')) {
            return new Date(timeString).toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            });
        }
        return timeString;
    };

    /**
     * Extract airport code from location string (e.g., "Delhi (DEL), India" -> "DEL")
     */
    const extractCodeFromLocation = (locationString: string): string => {
        const match = locationString.match(/\(([^)]+)\)/);
        return match ? match[1] : locationString;
    };

    /**
     * Check if a segment has matching stored fare data
     */
    const hasStoredSelection = (segment: FlightSegment, index: number): boolean => {
        const fromCode = extractCodeFromLocation(segment.from);
        const toCode = extractCodeFromLocation(segment.to);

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

        const fromCode = extractCodeFromLocation(segment.from);
        const toCode = extractCodeFromLocation(segment.to);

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
        const fromCode = extractCodeFromLocation(segment.from);
        const toCode = extractCodeFromLocation(segment.to);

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
    const selectedCount = segments.reduce((count, segment, index) => {
        return count + (isSegmentSelected(index) ? 1 : 0);
    }, 0);

    const totalSegments = segments.length;
    const allSelected = selectedCount === totalSegments;

    const handleBookNow = async () => {
        if (!allSelected) return;

        setIsCheckingPrice(true);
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
            console.error('Failed to check price availability:', error);

            // Show error message to user (you can implement a toast or alert)
            alert(error.response?.data?.message || 'Failed to verify price availability. Please try again.');

        } finally {
            setIsCheckingPrice(false);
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
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                {/* Selected Flights Summary */}
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                            <CheckCircle className={`w-5 h-5 ${allSelected ? 'text-green-500' : 'text-blue-500'}`} />
                            <span className="font-semibold text-gray-900">
                                {selectedCount} of {totalSegments} Segments Selected
                            </span>
                        </div>
                        <span className="text-sm text-gray-500">
                            • Total {formatCurrency(displayTotalPrice)}
                        </span>
                    </div>

                    <button
                        onClick={handleBookNow}
                        disabled={!allSelected || isCheckingPrice}
                        className={`px-8 py-3 rounded-lg font-bold transition-all flex items-center gap-2 ${allSelected && !isCheckingPrice
                            ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white hover:shadow-lg hover:scale-105 cursor-pointer'
                            : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                            }`}
                    >
                        {isCheckingPrice ? (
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
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300">
                    {segments.map((segment, index) => {
                        const flight = selectedFlights.get(index);
                        const isSelected = !!flight;
                        const isCurrent = currentSegment === index;
                        const hasStored = hasStoredSelection(segment, index);
                        const storedFare = getStoredFareForSegment(segment);
                        const fullySelected = isFullySelected(segment, index);
                        const segmentSelected = isSegmentSelected(index);

                        // Determine border color based on selection status
                        const getBorderColor = () => {
                            if (fullySelected) return 'border-green-500 bg-green-50';
                            if (isCurrent) return 'border-blue-500 bg-blue-50';
                            if (isSelected) return 'border-green-500 bg-green-50';
                            if (hasStored) return 'border-purple-500 bg-purple-50';
                            return 'border-gray-200 hover:border-gray-300';
                        };

                        // Determine indicator color
                        const getIndicatorColor = () => {
                            if (fullySelected) return 'bg-green-500 text-white';
                            if (isSelected) return 'bg-green-500 text-white';
                            if (hasStored) return 'bg-purple-500 text-white';
                            if (isCurrent) return 'bg-blue-500 text-white';
                            return 'bg-gray-200 text-gray-600';
                        };

                        return (
                            <React.Fragment key={index}>
                                {index > 0 && (
                                    <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
                                )}

                                <button
                                    onClick={() => onSegmentClick?.(index)}
                                    className={`
                                        flex-shrink-0 flex items-center gap-3 p-3 rounded-lg border-2 transition-all
                                        ${getBorderColor()}
                                        ${!segmentSelected && 'opacity-60'}
                                    `}
                                >
                                    {/* Segment Indicator */}
                                    <div className={`
                                        w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                                        ${getIndicatorColor()}
                                    `}>
                                        {index + 1}
                                    </div>

                                    {/* Route */}
                                    <div className="text-left">
                                        <div className="flex items-center gap-1 text-sm font-medium">
                                            <span>{segment.from}</span>
                                            <Plane className="w-3 h-3 text-gray-400" />
                                            <span>{segment.to}</span>
                                        </div>

                                        {flight ? (
                                            <div className="text-xs text-gray-600">
                                                {flight.airline.name} • {formatTime(flight.departure.time)} - {formatTime(flight.arrival.time)}
                                            </div>
                                        ) : storedFare ? (
                                            <div className="text-xs text-purple-600 font-medium">
                                                Previously selected • {storedFare.fareType}
                                            </div>
                                        ) : (
                                            <div className="text-xs text-orange-500 font-medium">
                                                Select flight
                                            </div>
                                        )}
                                    </div>

                                    {/* Price with Green Tick for Fully Selected */}
                                    <div className="text-right flex items-center gap-2">
                                        {flight && (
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
                                        )}

                                        {!flight && storedFare && (
                                            <>
                                                <div>
                                                    <div className="font-bold text-gray-900">
                                                        {formatCurrency(storedFare.totalFare)}
                                                    </div>
                                                    <div className="text-xs text-purple-600">
                                                        Stored
                                                    </div>
                                                </div>
                                                {hasStored && (
                                                    <CheckCircle className="w-5 h-5 text-green-500" />
                                                )}
                                            </>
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