import { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp, Sliders, Printer } from 'lucide-react';
import { ChevronDown, ChevronUp, Sliders, Printer } from 'lucide-react';
import {
    searchOneWayFilterFlights,
    searchReturnFilterFlights,
    searchMultiCityFilterFlights,
    searchReturnFlightsPrint,
    searchMultiCityFlightsPrint,
    searchOneWayFlightsPrint
    searchOneWayFlightsPrint
} from '@/api/flightService.api';

interface FlightFilterSidebarProps {
    searchQuery: any;
    onFilterChange: (filteredFlights: any) => void;
    onLoadingChange?: (isLoading: boolean) => void;
    onError?: (error: string) => void;
    flightType?: 'oneway' | 'return' | 'multicity';
    availableAirlines?: { airline: string, flights: number }[];
}

export default function FlightFilterSidebar({
    searchQuery,
    onFilterChange,
    onLoadingChange,
    onError,
    flightType = 'oneway',
    availableAirlines = []
}: FlightFilterSidebarProps) {
    // Add ref for click outside handling
    const filterBarRef = useRef<HTMLDivElement>(null);

    // State for open sections (like the main file)
    const [openSections, setOpenSections] = useState({
        priceRange: true,
        sortBy: true,
        stops: true,
        arrivalTime: true,
        airlines: true,
    });

    // State for filter values
    const [primarySort, setPrimarySort] = useState<string>('');
    const [secondarySort, setSecondarySort] = useState<string>('');
    // Add ref for click outside handling
    const filterBarRef = useRef<HTMLDivElement>(null);

    // State for open sections (like the main file)
    const [openSections, setOpenSections] = useState({
        priceRange: true,
        sortBy: true,
        stops: true,
        arrivalTime: true,
        airlines: true,
    });

    // State for filter values
    const [primarySort, setPrimarySort] = useState<string>('');
    const [secondarySort, setSecondarySort] = useState<string>('');
    const [selectedStops, setSelectedStops] = useState<string[]>([]);
    const [minPrice, setMinPrice] = useState<number>(0);
    const [maxPrice, setMaxPrice] = useState<number>(100000);
    const [selectedArrivalTimes, setSelectedArrivalTimes] = useState<string[]>([]);
    const [minPrice, setMinPrice] = useState<number>(0);
    const [maxPrice, setMaxPrice] = useState<number>(100000);
    const [selectedArrivalTimes, setSelectedArrivalTimes] = useState<string[]>([]);
    const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);

    // UI states

    // UI states
    const [isApplying, setIsApplying] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const [isPrinting, setIsPrinting] = useState(false);

    // Check if any filter is active
    // Check if any filter is active
    useEffect(() => {
        const hasActiveFilters =
            primarySort !== '' ||
            secondarySort !== '' ||
            primarySort !== '' ||
            secondarySort !== '' ||
            selectedStops.length > 0 ||
            minPrice > 0 ||
            maxPrice < 100000 ||
            selectedArrivalTimes.length > 0 ||
            selectedAirlines.length > 0;
            maxPrice < 100000 ||
            selectedArrivalTimes.length > 0 ||
            selectedAirlines.length > 0;
        setHasChanges(hasActiveFilters);
    }, [primarySort, secondarySort, selectedStops, minPrice, maxPrice, selectedArrivalTimes, selectedAirlines]);
    }, [primarySort, secondarySort, selectedStops, minPrice, maxPrice, selectedArrivalTimes, selectedAirlines]);

    // Click outside handler
    // Click outside handler
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (filterBarRef.current && !filterBarRef.current.contains(event.target as Node)) {
                // Close all sections when clicking outside
                setOpenSections({
                    priceRange: false,
                    sortBy: false,
                    stops: false,
                    arrivalTime: false,
                    airlines: false,
                });
                // Close all sections when clicking outside
                setOpenSections({
                    priceRange: false,
                    sortBy: false,
                    stops: false,
                    arrivalTime: false,
                    airlines: false,
                });
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const toggleSection = (section: keyof typeof openSections) => {
        setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    const handleStopChange = (stop: string) => {
        setSelectedStops(prev =>
            prev.includes(stop) ? prev.filter(s => s !== stop) : [...prev, stop]
        );
    };

    // Handle airline selection with toggle/deselect
    const handleAirlineChange = (airline: string) => {
        setSelectedAirlines(prev =>
            prev.includes(airline) ? prev.filter(a => a !== airline) : [...prev, airline]
        );
    };

    const handleArrivalTimeChange = (time: string) => {
        setSelectedArrivalTimes(prev =>
            prev.includes(time) ? prev.filter(t => t !== time) : [...prev, time]
        );
    };

    // Reset all filters
    // Reset all filters
    const resetAllFilters = async () => {
        setPrimarySort('');
        setSecondarySort('');
        setPrimarySort('');
        setSecondarySort('');
        setSelectedStops([]);
        setMinPrice(0);
        setMaxPrice(100000);
        setSelectedArrivalTimes([]);
        setMinPrice(0);
        setMaxPrice(100000);
        setSelectedArrivalTimes([]);
        setSelectedAirlines([]);

        if (!searchQuery) {
            onError?.('No search query available');
            return;
        }

        setIsApplying(true);
        onLoadingChange?.(true);

        try {
            const { filters, ...resetPayload } = searchQuery;
            let response;

            if (flightType === 'return') {
                response = await searchReturnFilterFlights(resetPayload);
            } else if (flightType === 'multicity') {
                response = await searchMultiCityFilterFlights(resetPayload);
            } else {
                response = await searchOneWayFilterFlights(resetPayload);
            }

            if (response.success === true) {
                if (response.data?.flights && Array.isArray(response.data.flights) && response.data.flights[0]?.itineraryKey) {
                    onFilterChange({
                        type: 'international',
                        data: {
                            itineraries: response.data.flights,
                            sessionId: response.data.sessionId
                        }
                    });
                } else if (response.data?.flights?.roundTrips) {
                    onFilterChange({
                        type: 'international',
                        data: {
                            roundTrips: response.data.flights.roundTrips,
                            sessionId: response.data.sessionId
                        }
                    });
                } else if (flightType === 'return') {
                    onFilterChange({
                        type: 'domestic',
                        data: {
                            onwardFlights: response.data?.flights?.onward || [],
                            returnFlights: response.data?.flights?.return || []
                        }
                    });
                } else {
                    onFilterChange(response.data?.flights || []);
                }
            } else {
                onError?.(response.message || 'Failed to reset filters');
            }
        } catch (error: any) {
            console.error('Error resetting filters:', error);
            onError?.(error.message || 'An error occurred while resetting filters');
        } finally {
            setIsApplying(false);
            onLoadingChange?.(false);
        }
    };

    // Apply filters
    // Apply filters
    const applyFilters = async () => {
        if (!searchQuery) {
            onError?.('No search query available');
            return;
        }

        setIsApplying(true);
        onLoadingChange?.(true);

        try {
            let sortBy: string | undefined;
            let sortBy: string | undefined;
            let sortOrder: string | undefined;

            if (primarySort === 'PRICE') {
                sortBy = 'price';
                sortOrder = secondarySort === 'LOW_TO_HIGH' ? 'asc' : 'desc';
            } else if (primarySort === 'STOPS_MINIMUM') {
                sortBy = 'stops';
                sortOrder = 'asc';
            } else if (primarySort === 'DURATION_MINIMUM') {
                sortBy = 'duration';
                sortOrder = 'asc';
            } else if (primarySort === 'ARRIVAL_EARLIEST') {
                sortBy = 'arrivalTime';
                sortOrder = 'asc';
            } else if (primarySort === 'DEPARTURE_EARLIEST') {
                sortBy = 'departureTime';
            if (primarySort === 'PRICE') {
                sortBy = 'price';
                sortOrder = secondarySort === 'LOW_TO_HIGH' ? 'asc' : 'desc';
            } else if (primarySort === 'STOPS_MINIMUM') {
                sortBy = 'stops';
                sortOrder = 'asc';
            } else if (primarySort === 'DURATION_MINIMUM') {
                sortBy = 'duration';
                sortOrder = 'asc';
            } else if (primarySort === 'ARRIVAL_EARLIEST') {
                sortBy = 'arrivalTime';
                sortOrder = 'asc';
            } else if (primarySort === 'DEPARTURE_EARLIEST') {
                sortBy = 'departureTime';
                sortOrder = 'asc';
            } else if (primarySort === 'AIRLINE') {
                sortBy = 'airline';
                sortOrder = secondarySort === 'A_TO_Z' ? 'asc' : 'desc';
            } else if (primarySort === 'AIRLINE') {
                sortBy = 'airline';
                sortOrder = secondarySort === 'A_TO_Z' ? 'asc' : 'desc';
            }

            const filters: any = {};

            // Stops filter
            // Stops filter
            if (selectedStops.length > 0) {
                const stopValues = selectedStops.map(stop => {
                    switch (stop) {
                        case 'NON_STOP': return 0;
                        case 'ONE_STOP': return 1;
                        case 'TWO_PLUS_STOPS': return 2;
                        default: return 0;
                    }
                });
                filters.stops = stopValues;
            }

            // Price range filter
            if (minPrice > 0 || maxPrice < 100000) {
            // Price range filter
            if (minPrice > 0 || maxPrice < 100000) {
                filters.priceRange = { min: minPrice, max: maxPrice };
            }

            // Airlines filter
            // Airlines filter
            if (selectedAirlines.length > 0) {
                filters.airlines = selectedAirlines;
            }

            // Arrival time filter
            if (selectedArrivalTimes.length > 0) {
                const timeRanges = selectedArrivalTimes.map(time => {
            // Arrival time filter
            if (selectedArrivalTimes.length > 0) {
                const timeRanges = selectedArrivalTimes.map(time => {
                    switch (time) {
                        case 'BEFORE_6AM': return { start: "00:00", end: "06:00" };
                        case '6AM_TO_12PM': return { start: "06:00", end: "12:00" };
                        case '12PM_TO_6PM': return { start: "12:00", end: "18:00" };
                        case 'AFTER_6PM': return { start: "18:00", end: "23:59" };
                        case 'BEFORE_6AM': return { start: "00:00", end: "06:00" };
                        case '6AM_TO_12PM': return { start: "06:00", end: "12:00" };
                        case '12PM_TO_6PM': return { start: "12:00", end: "18:00" };
                        case 'AFTER_6PM': return { start: "18:00", end: "23:59" };
                        default: return null;
                    }
                }).filter(range => range !== null);

                if (timeRanges.length > 0) {
                    filters.arrivalTimeRange = timeRanges[0];
                }

                if (timeRanges.length > 0) {
                    filters.arrivalTimeRange = timeRanges[0];
                }
            }

            const filterPayload = {
                ...searchQuery,
                filters: Object.keys(filters).length > 0 ? filters : undefined
            };

            let response;
            if (flightType === 'return') {
                response = await searchReturnFilterFlights(filterPayload, sortBy, sortOrder);
                response = await searchReturnFilterFlights(filterPayload, sortBy, sortOrder);
                sessionStorage.setItem("returnFlightSessionId", response.data.sessionId);
            } else if (flightType === 'multicity') {
                response = await searchMultiCityFilterFlights(filterPayload, sortBy, sortOrder);
                response = await searchMultiCityFilterFlights(filterPayload, sortBy, sortOrder);
                sessionStorage.setItem("multiCitySessionId", response.data.sessionId);
            } else {
                response = await searchOneWayFilterFlights(filterPayload, sortBy, sortOrder);
                response = await searchOneWayFilterFlights(filterPayload, sortBy, sortOrder);
                sessionStorage.setItem("onewayFlightSessionId", response.data.sessionId);
            }

            if (response.success === true) {
                if (response.data?.flights && Array.isArray(response.data.flights) && response.data.flights[0]?.itineraryKey) {
                    onFilterChange({
                        type: 'international',
                        data: {
                            itineraries: response.data.flights,
                            sessionId: response.data.sessionId
                        }
                    });
                } else if (response.data?.flights?.roundTrips) {
                    onFilterChange({
                        type: 'international',
                        data: {
                            roundTrips: response.data.flights.roundTrips,
                            sessionId: response.data.sessionId
                        }
                    });
                } else if (flightType === 'return') {
                    onFilterChange({
                        type: 'domestic',
                        data: {
                            onwardFlights: response.data?.flights?.onward || [],
                            returnFlights: response.data?.flights?.return || []
                        }
                    });
                } else {
                    onFilterChange(response.data?.flights || []);
                }
            } else {
                onError?.(response.message || 'Failed to apply filters');
            }
        } catch (error: any) {
            console.error('Error applying filters:', error);
            onError?.(error.message || 'An error occurred while applying filters');
        } finally {
            setIsApplying(false);
            onLoadingChange?.(false);
        }
    };

    // Print data handler
    // Print data handler
    const handlePrintData = async () => {
        if (!searchQuery) {
            onError?.('No search query available');
            return;
        }

        setIsPrinting(true);

        try {
            let response;

            if (flightType === 'return') {
                response = await searchReturnFlightsPrint(searchQuery);
            } else if (flightType === 'multicity') {
                response = await searchMultiCityFlightsPrint(searchQuery);
            } else {
                response = await searchOneWayFlightsPrint(searchQuery);
            }

            const blob = response?.data;

            if (blob && blob.size > 0) {
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `flight-search-results-${Date.now()}.pdf`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
            } else {
                onError?.('Failed to generate PDF: Empty response');
            }
        } catch (error: any) {
            console.error('Error generating PDF:', error);
            onError?.(error.message || 'Failed to generate PDF');
        } finally {
            setIsPrinting(false);
        }
    };

    return (
        <div ref={filterBarRef} className="w-80 bg-white rounded-lg shadow-sm border border-gray-200 p-4 h-fit sticky top-24">
            {/* Header with Print Button */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-200 mb-4">
                <div className="flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-gray-600" />
                    <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
                </div>
                <div className="flex items-center gap-2">
                    {/* Print Button - New */}
                    <button
                        onClick={handlePrintData}
                        disabled={isPrinting}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isPrinting ? (
                            <>
                                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                                <span>Printing...</span>
                            </>
                        ) : (
                            <>
                                <Printer className="w-4 h-4" />
                                <span>Print</span>
                            </>
                        )}
                    </button>
                    <button
                        onClick={resetAllFilters}
                        disabled={isApplying}
                        className="text-sm text-blue-600 hover:text-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isApplying ? 'Resetting...' : 'Reset All'}
                    </button>
                </div>
            </div>
            {/* PRICE RANGE */}
            <div className="mb-6 border-b border-gray-100 pb-4">
                <button onClick={() => toggleSection('priceRange')} className="flex items-center justify-between w-full mb-3">
                    <span className="font-medium text-gray-900" style={{ fontFamily: 'Inter', fontWeight: 500, fontSize: '15px', lineHeight: '18px', letterSpacing: '0px' }}>Price Range</span>
                    {openSections.priceRange ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                </button>
                {openSections.priceRange && (
                    <div className="space-y-4">
                        {/* Price display with currency */}
                        <div className="flex items-center justify-between">
                            <span className="text-lg font-medium text-gray-900" style={{ fontFamily: 'Inter', fontWeight: 500, fontSize: '16px', lineHeight: '20px', letterSpacing: '0px' }}>₹{minPrice.toLocaleString()}</span>
                            <span className="text-lg font-medium text-gray-900" style={{ fontFamily: 'Inter', fontWeight: 500, fontSize: '16px', lineHeight: '20px', letterSpacing: '0px' }}>₹{maxPrice.toLocaleString()}</span>
                        </div>

                        {/* Range slider */}
                        <div className="relative">
                            <input
                                type="range"
                                min="3758"
                                max="121190"
                                value={minPrice}
                                onChange={(e) => setMinPrice(Number(e.target.value))}
                                className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                                style={{
                                    background: `linear-gradient(to right, #e5e7eb 0%, #1A1F4D ${((minPrice - 3758) / (121190 - 3758)) * 100}%, #1A1F4D ${((maxPrice - 3758) / (121190 - 3758)) * 100}%, #e5e7eb ${((maxPrice - 3758) / (121190 - 3758)) * 100}%, #e5e7eb 100%)`,
                                    accentColor: '#1A1F4D'
                                }}
                            />
                            <input
                                type="range"
                                min="3758"
                                max="121190"
                                value={maxPrice}
                                onChange={(e) => setMaxPrice(Number(e.target.value))}
                                className="w-full h-1.5 bg-transparent rounded-lg appearance-none cursor-pointer accent-blue-600 absolute top-0 left-0"
                                style={{
                                    pointerEvents: 'auto',
                                    accentColor: '#1A1F4D'
                                }}
                            />
                        </div>

                        {/* Min/Max labels and Apply button in one row */}
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-8">
                                <div>
                                    <span className="text-xs text-gray-500" style={{ fontFamily: 'Inter', fontWeight: 400, fontSize: '14px', lineHeight: '16px', letterSpacing: '0px' }}>Min</span>
                                    <div className="text-sm font-medium text-gray-700" style={{ fontFamily: 'Inter', fontWeight: 500, fontSize: '14px', lineHeight: '16px', letterSpacing: '0px' }}>₹{minPrice.toLocaleString()}</div>
                                </div>
                                <div>
                                    <span className="text-xs text-gray-500" style={{ fontFamily: 'Inter', fontWeight: 400, fontSize: '14px', lineHeight: '16px', letterSpacing: '0px' }}>Max</span>
                                    <div className="text-sm font-medium text-gray-700" style={{ fontFamily: 'Inter', fontWeight: 500, fontSize: '14px', lineHeight: '16px', letterSpacing: '0px' }}>₹{maxPrice.toLocaleString()}</div>
                                </div>
                            </div>

                            {/* Apply button */}
                            <button
                                onClick={applyFilters}
                                disabled={isApplying}
                                className="bg-[#1A1F4D] text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                                style={{ fontFamily: 'Inter', fontWeight: 500, fontSize: '15px', lineHeight: '18px', letterSpacing: '0px' }}
                            >
                                {isApplying ? 'Applying...' : 'Apply'}
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* SORT BY */}
            <div className="mb-6 border-b border-gray-100 pb-4">
                <button onClick={() => toggleSection('sortBy')} className="flex items-center justify-between w-full mb-3">
                    <span className="font-medium text-gray-900">Sort By</span>
                    {openSections.sortBy ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                </button>
                {openSections.sortBy && (
                    <div className="space-y-3">
                        <div className="grid grid-cols-3 gap-2">
                            {/* Price */}
                            <button
                                onClick={() => {
                                    if (primarySort === 'PRICE') {
                                        setSecondarySort(prev => prev === 'LOW_TO_HIGH' ? 'HIGH_TO_LOW' : 'LOW_TO_HIGH');
                                    } else {
                                        setPrimarySort('PRICE');
                                        setSecondarySort('LOW_TO_HIGH');
                                    }
                                }}
                                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${primarySort === 'PRICE'
                                    ? 'bg-[#1A1F4D] text-white hover:bg-[#1A1F4D] hover:opacity-90'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                Price
                            </button>

                            {/* Stops */}
                            <button
                                onClick={() => {
                                    setPrimarySort('STOPS_MINIMUM');
                                    setSecondarySort('NONE');
                                }}
                                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${primarySort === 'STOPS_MINIMUM'
                                    ? 'bg-[#1A1F4D] text-white hover:bg-[#1A1F4D] hover:opacity-90'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                Stops
                            </button>

                            {/* Duration */}
                            <button
                                onClick={() => {
                                    setPrimarySort('DURATION_MINIMUM');
                                    setSecondarySort('NONE');
                                }}
                                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${primarySort === 'DURATION_MINIMUM'
                                    ? 'bg-[#1A1F4D] text-white hover:bg-[#1A1F4D] hover:opacity-90'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                Duration
                            </button>

                            {/* Arrival */}
                            <button
                                onClick={() => {
                                    setPrimarySort('ARRIVAL_EARLIEST');
                                    setSecondarySort('NONE');
                                }}
                                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${primarySort === 'ARRIVAL_EARLIEST'
                                    ? 'bg-[#1A1F4D] text-white hover:bg-[#1A1F4D] hover:opacity-90'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                Arrival
                            </button>

                            {/* Departure */}
                            <button
                                onClick={() => {
                                    setPrimarySort('DEPARTURE_EARLIEST');
                                    setSecondarySort('NONE');
                                }}
                                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${primarySort === 'DEPARTURE_EARLIEST'
                                    ? 'bg-[#1A1F4D] text-white hover:bg-[#1A1F4D] hover:opacity-90'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                Departure
                            </button>

                            {/* Airline */}

                            {/* Airline */}
                            <button
                                onClick={() => {
                                    if (primarySort === 'AIRLINE') {
                                        setSecondarySort(prev => prev === 'A_TO_Z' ? 'Z_TO_A' : 'A_TO_Z');
                                    } else {
                                        setPrimarySort('AIRLINE');
                                        setSecondarySort('A_TO_Z');
                                    }
                                }}
                                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${primarySort === 'AIRLINE'
                                    ? 'bg-[#1A1F4D] text-white hover:bg-[#1A1F4D] hover:opacity-90'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                Airline
                            </button>
                        </div>

                        {/* Secondary options for Price and Airline */}
                        {primarySort === 'PRICE' && (
                            <div className="mt-3 pt-3 border-t border-gray-200">
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setSecondarySort('LOW_TO_HIGH')}
                                        className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors ${secondarySort === 'LOW_TO_HIGH'
                                            ? 'bg-[#1A1F4D] text-white'
                                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                            }`}
                                    >
                                        Low to High
                                    </button>
                                    <button
                                        onClick={() => setSecondarySort('HIGH_TO_LOW')}
                                        className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors ${secondarySort === 'HIGH_TO_LOW'
                                            ? 'bg-[#1A1F4D] text-white'
                                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                            }`}
                                    >
                                        High to Low
                                    </button>
                                </div>
                            </div>
                        )}

                        {primarySort === 'AIRLINE' && (
                            <div className="mt-3 pt-3 border-t border-gray-200">
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setSecondarySort('A_TO_Z')}
                                        className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors ${secondarySort === 'A_TO_Z'
                                            ? 'bg-[#1A1F4D] text-white'
                                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                            }`}
                                    >
                                        A to Z
                                    </button>
                                    <button
                                        onClick={() => setSecondarySort('Z_TO_A')}
                                        className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors ${secondarySort === 'Z_TO_A'
                                            ? 'bg-[#1A1F4D] text-white'
                                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                            }`}
                                    >
                                        Z to A
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
                )}
            </div>

            {/* STOPS */}
            <div className="mb-6 border-b border-gray-100 pb-4">
                <button onClick={() => toggleSection('stops')} className="flex items-center justify-between w-full mb-3">
                    <span className="font-medium text-gray-900">Stops</span>
                    {openSections.stops ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                </button>
                {openSections.stops && (
                    <div className="grid grid-cols-3 gap-2">
                        <button
                            onClick={() => handleStopChange('NON_STOP')}
                            className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${selectedStops.includes('NON_STOP')
                                ? 'bg-[#1A1F4D] text-white hover:bg-[#1A1F4D] hover:opacity-90'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            Non-stop
                        </button>
                        <button
                            onClick={() => handleStopChange('ONE_STOP')}
                            className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${selectedStops.includes('ONE_STOP')
                                ? 'bg-[#1A1F4D] text-white hover:bg-[#1A1F4D] hover:opacity-90'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            1 Stop
                        </button>
                        <button
                            onClick={() => handleStopChange('TWO_PLUS_STOPS')}
                            className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${selectedStops.includes('TWO_PLUS_STOPS')
                                ? 'bg-[#1A1F4D] text-white hover:bg-[#1A1F4D] hover:opacity-90'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            2+ Stops
                        </button>
                    </div>
                )}
                    </div>
                )}
            </div>

            {/* ARRIVAL TIME - NEW SECTION */}
            <div className="mb-6 border-b border-gray-100 pb-4">
                <button onClick={() => toggleSection('arrivalTime')} className="flex items-center justify-between w-full mb-3">
                    <span className="font-medium text-gray-900">Arrival Time {selectedArrivalTimes.length > 0 && `(${selectedArrivalTimes.length})`}</span>
                    {openSections.arrivalTime ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                </button>
                {openSections.arrivalTime && (
                    <div className="space-y-2">
                        <button
                            onClick={() => handleArrivalTimeChange('BEFORE_6AM')}
                            className={`w-full px-3 py-2 text-sm font-medium rounded-md transition-colors text-left ${selectedArrivalTimes.includes('BEFORE_6AM')
                                ? 'bg-[#1A1F4D] text-white hover:bg-[#1A1F4D] hover:opacity-90'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            Before 6 AM
                        </button>
                        <button
                            onClick={() => handleArrivalTimeChange('6AM_TO_12PM')}
                            className={`w-full px-3 py-2 text-sm font-medium rounded-md transition-colors text-left ${selectedArrivalTimes.includes('6AM_TO_12PM')
                                ? 'bg-[#1A1F4D] text-white hover:bg-[#1A1F4D] hover:opacity-90'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            6 AM - 12 PM
                        </button>
                        <button
                            onClick={() => handleArrivalTimeChange('12PM_TO_6PM')}
                            className={`w-full px-3 py-2 text-sm font-medium rounded-md transition-colors text-left ${selectedArrivalTimes.includes('12PM_TO_6PM')
                                ? 'bg-[#1A1F4D] text-white hover:bg-[#1A1F4D] hover:opacity-90'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            12 PM - 6 PM
                        </button>
                        <button
                            onClick={() => handleArrivalTimeChange('AFTER_6PM')}
                            className={`w-full px-3 py-2 text-sm font-medium rounded-md transition-colors text-left ${selectedArrivalTimes.includes('AFTER_6PM')
                                ? 'bg-[#1A1F4D] text-white hover:bg-[#1A1F4D] hover:opacity-90'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            After 6 PM
                        </button>
                    </div>
                )}
            </div>

            {/* AIRLINES */}
            <div className="mb-6 border-b border-gray-100 pb-4">
                <button onClick={() => toggleSection('airlines')} className="flex items-center justify-between w-full mb-3">
                    <span className="font-medium text-gray-900">Airlines {selectedAirlines.length > 0 && `(${selectedAirlines.length})`}</span>
                    {openSections.airlines ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                </button>
                {openSections.airlines && (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                        {availableAirlines.length === 0 ? (
                            <div className="text-sm text-gray-500 text-center py-2">No airlines available</div>
                        ) : (
                            availableAirlines.map((airlineData) => {
                                // Extract airline code from the airline name (assuming format: "Airline Name (Code)")
                                const airlineCodeMatch = airlineData.airline.match(/\(([^)]+)\)/);
                                const airlineCode = airlineCodeMatch ? airlineCodeMatch[1] : airlineData.airline.substring(0, 2).toUpperCase();

                                return (
                                    <button
                                        key={airlineData.airline}
                                        onClick={() => handleAirlineChange(airlineData.airline)}
                                        className={`w-full flex items-center justify-between px-3 py-2 rounded-md transition-colors text-sm ${selectedAirlines.includes(airlineData.airline)
                                                ? 'bg-[#1A1F4D] text-white hover:bg-[#1A1F4D] hover:opacity-90'
                                                : 'hover:bg-gray-50 text-gray-700'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            {/* Airline Logo */}
                                            <div className="w-6 h-6 flex items-center justify-center flex-shrink-0">
                                                <img
                                                    src={`/airline-logos/${airlineCode}.png`}
                                                    alt={airlineData.airline}
                                                    className="w-5 h-5 object-contain"
                                                    onError={(e) => {
                                                        e.currentTarget.style.display = 'none';
                                                        e.currentTarget.parentElement!.innerHTML =
                                                            `<span className="text-xs font-bold ${selectedAirlines.includes(airlineData.airline) ? 'text-white' : 'text-gray-600'}">${airlineCode}</span>`;
                                                    }}
                                                />
                                            </div>
                                            <span>{airlineData.airline}</span>
                                        </div>
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${selectedAirlines.includes(airlineData.airline)
                                                ? 'bg-white/20 text-white'
                                                : 'bg-gray-100 text-gray-500'
                                            }`}>
                                            {airlineData.flights}
                                        </span>
                                    </button>
                                );
                            })
                        )}
                    </div>
                )}
            </div>

            {/* Apply Button - Now disabled when no changes */}
            <button
                onClick={applyFilters}
                disabled={isApplying || !hasChanges}
                className="w-full mt-4 bg-[#1A1F4D] text-white py-2.5 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isApplying ? (
                    <div className="flex items-center justify-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>Applying...</span>
                    </div>
                ) : 'Apply Filters'}
            </button>
        </div>
    );
}