import { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp, Sliders, Printer } from 'lucide-react';
import { 
    searchOneWayFilterFlights, 
    searchReturnFilterFlights, 
    searchMultiCityFilterFlights,
    searchReturnFlightsPrint,
    searchMultiCityFlightsPrint,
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
    const [selectedStops, setSelectedStops] = useState<string[]>([]);
    const [minPrice, setMinPrice] = useState<number>(0);
    const [maxPrice, setMaxPrice] = useState<number>(100000);
    const [selectedArrivalTimes, setSelectedArrivalTimes] = useState<string[]>([]);
    const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
    
    // UI states
    const [isApplying, setIsApplying] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const [isPrinting, setIsPrinting] = useState(false);

    // Check if any filter is active
    useEffect(() => {
        const hasActiveFilters =
            primarySort !== '' ||
            secondarySort !== '' ||
            selectedStops.length > 0 ||
            minPrice > 0 ||
            maxPrice < 100000 ||
            selectedArrivalTimes.length > 0 ||
            selectedAirlines.length > 0;
        setHasChanges(hasActiveFilters);
    }, [primarySort, secondarySort, selectedStops, minPrice, maxPrice, selectedArrivalTimes, selectedAirlines]);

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
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const toggleSection = (section: keyof typeof openSections) => {
        setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    // Handle sort selection with toggle/deselect
    const handleSortSelect = (sortKey: string) => {
        if (primarySort === sortKey) {
            // If clicking the same sort, deselect it
            setPrimarySort('');
            setSecondarySort('');
        } else {
            setPrimarySort(sortKey);
            // Set default secondary sort based on the sort type
            if (sortKey === 'PRICE') {
                setSecondarySort('LOW_TO_HIGH');
            } else if (sortKey === 'AIRLINE') {
                setSecondarySort('A_TO_Z');
            } else {
                setSecondarySort('NONE');
            }
        }
    };

    // Handle secondary sort selection with toggle/deselect
    const handleSecondarySortSelect = (value: string) => {
        if (secondarySort === value) {
            setSecondarySort('');
        } else {
            setSecondarySort(value);
        }
    };

    // Handle stop selection with toggle/deselect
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

    // Handle arrival time selection with toggle/deselect
    const handleArrivalTimeChange = (time: string) => {
        setSelectedArrivalTimes(prev =>
            prev.includes(time) ? prev.filter(t => t !== time) : [...prev, time]
        );
    };

    // Reset all filters
    const resetAllFilters = async () => {
        setPrimarySort('');
        setSecondarySort('');
        setSelectedStops([]);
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
    const applyFilters = async () => {
        if (!searchQuery) {
            onError?.('No search query available');
            return;
        }

        setIsApplying(true);
        onLoadingChange?.(true);

        try {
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
                sortOrder = 'asc';
            } else if (primarySort === 'AIRLINE') {
                sortBy = 'airline';
                sortOrder = secondarySort === 'A_TO_Z' ? 'asc' : 'desc';
            }

            const filters: any = {};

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
                filters.priceRange = { min: minPrice, max: maxPrice };
            }

            // Airlines filter
            if (selectedAirlines.length > 0) {
                filters.airlines = selectedAirlines;
            }

            // Arrival time filter
            if (selectedArrivalTimes.length > 0) {
                const timeRanges = selectedArrivalTimes.map(time => {
                    switch (time) {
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
            }

            const filterPayload = {
                ...searchQuery,
                filters: Object.keys(filters).length > 0 ? filters : undefined
            };

            let response;
            if (flightType === 'return') {
                response = await searchReturnFilterFlights(filterPayload, sortBy, sortOrder);
                sessionStorage.setItem("returnFlightSessionId", response.data.sessionId);
            } else if (flightType === 'multicity') {
                response = await searchMultiCityFilterFlights(filterPayload, sortBy, sortOrder);
                sessionStorage.setItem("multiCitySessionId", response.data.sessionId);
            } else {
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
                    {/* Print Button */}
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
                    <span className="font-medium text-gray-900">Price Range</span>
                    {openSections.priceRange ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                </button>
                {openSections.priceRange && (
                    <div className="space-y-4">
                        <div className="flex gap-3">
                            <div className="flex-1">
                                <label className="block text-xs text-gray-600 mb-1">Min Price (₹)</label>
                                <input 
                                    type="number" 
                                    value={minPrice} 
                                    onChange={(e) => setMinPrice(Number(e.target.value))} 
                                    placeholder="0" 
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm" 
                                />
                            </div>
                            <div className="flex-1">
                                <label className="block text-xs text-gray-600 mb-1">Max Price (₹)</label>
                                <input 
                                    type="number" 
                                    value={maxPrice} 
                                    onChange={(e) => setMaxPrice(Number(e.target.value))} 
                                    placeholder="100000" 
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm" 
                                />
                            </div>
                        </div>
                        <input 
                            type="range" 
                            min="0" 
                            max="100000" 
                            value={maxPrice} 
                            onChange={(e) => setMaxPrice(Number(e.target.value))} 
                            className="w-full" 
                        />
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>₹0</span><span>₹25k</span><span>₹50k</span><span>₹75k</span><span>₹100k</span>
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
                                onClick={() => handleSortSelect('PRICE')}
                                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                                    primarySort === 'PRICE' 
                                        ? 'bg-blue-600 text-white hover:bg-blue-700' 
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                Price {primarySort === 'PRICE' && '✓'}
                            </button>

                            {/* Stops */}
                            <button
                                onClick={() => handleSortSelect('STOPS_MINIMUM')}
                                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                                    primarySort === 'STOPS_MINIMUM' 
                                        ? 'bg-blue-600 text-white hover:bg-blue-700' 
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                Stops {primarySort === 'STOPS_MINIMUM' && '✓'}
                            </button>

                            {/* Duration */}
                            <button
                                onClick={() => handleSortSelect('DURATION_MINIMUM')}
                                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                                    primarySort === 'DURATION_MINIMUM' 
                                        ? 'bg-blue-600 text-white hover:bg-blue-700' 
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                Duration {primarySort === 'DURATION_MINIMUM' && '✓'}
                            </button>

                            {/* Arrival */}
                            <button
                                onClick={() => handleSortSelect('ARRIVAL_EARLIEST')}
                                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                                    primarySort === 'ARRIVAL_EARLIEST' 
                                        ? 'bg-blue-600 text-white hover:bg-blue-700' 
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                Arrival {primarySort === 'ARRIVAL_EARLIEST' && '✓'}
                            </button>

                            {/* Departure */}
                            <button
                                onClick={() => handleSortSelect('DEPARTURE_EARLIEST')}
                                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                                    primarySort === 'DEPARTURE_EARLIEST' 
                                        ? 'bg-blue-600 text-white hover:bg-blue-700' 
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                Departure {primarySort === 'DEPARTURE_EARLIEST' && '✓'}
                            </button>

                            {/* Airline */}
                            <button
                                onClick={() => handleSortSelect('AIRLINE')}
                                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                                    primarySort === 'AIRLINE' 
                                        ? 'bg-blue-600 text-white hover:bg-blue-700' 
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                Airline {primarySort === 'AIRLINE' && '✓'}
                            </button>
                        </div>

                        {/* Secondary options for Price and Airline */}
                        {primarySort === 'PRICE' && (
                            <div className="mt-3 pt-3 border-t border-gray-200">
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleSecondarySortSelect('LOW_TO_HIGH')}
                                        className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors ${
                                            secondarySort === 'LOW_TO_HIGH'
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                        }`}
                                    >
                                        Low to High {secondarySort === 'LOW_TO_HIGH' && '✓'}
                                    </button>
                                    <button
                                        onClick={() => handleSecondarySortSelect('HIGH_TO_LOW')}
                                        className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors ${
                                            secondarySort === 'HIGH_TO_LOW'
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                        }`}
                                    >
                                        High to Low {secondarySort === 'HIGH_TO_LOW' && '✓'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {primarySort === 'AIRLINE' && (
                            <div className="mt-3 pt-3 border-t border-gray-200">
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleSecondarySortSelect('A_TO_Z')}
                                        className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors ${
                                            secondarySort === 'A_TO_Z'
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                        }`}
                                    >
                                        A to Z {secondarySort === 'A_TO_Z' && '✓'}
                                    </button>
                                    <button
                                        onClick={() => handleSecondarySortSelect('Z_TO_A')}
                                        className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors ${
                                            secondarySort === 'Z_TO_A'
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                        }`}
                                    >
                                        Z to A {secondarySort === 'Z_TO_A' && '✓'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* STOPS */}
            <div className="mb-6 border-b border-gray-100 pb-4">
                <button onClick={() => toggleSection('stops')} className="flex items-center justify-between w-full mb-3">
                    <span className="font-medium text-gray-900">Stops {selectedStops.length > 0 && `(${selectedStops.length})`}</span>
                    {openSections.stops ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                </button>
                {openSections.stops && (
                    <div className="grid grid-cols-3 gap-2">
                        <button
                            onClick={() => handleStopChange('NON_STOP')}
                            className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                                selectedStops.includes('NON_STOP')
                                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            Non-stop {selectedStops.includes('NON_STOP') && '✓'}
                        </button>
                        <button
                            onClick={() => handleStopChange('ONE_STOP')}
                            className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                                selectedStops.includes('ONE_STOP')
                                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            1 Stop {selectedStops.includes('ONE_STOP') && '✓'}
                        </button>
                        <button
                            onClick={() => handleStopChange('TWO_PLUS_STOPS')}
                            className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                                selectedStops.includes('TWO_PLUS_STOPS')
                                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            2+ Stops {selectedStops.includes('TWO_PLUS_STOPS') && '✓'}
                        </button>
                    </div>
                )}
            </div>

            {/* ARRIVAL TIME */}
            {/* <div className="mb-6 border-b border-gray-100 pb-4">
                <button onClick={() => toggleSection('arrivalTime')} className="flex items-center justify-between w-full mb-3">
                    <span className="font-medium text-gray-900">Arrival Time {selectedArrivalTimes.length > 0 && `(${selectedArrivalTimes.length})`}</span>
                    {openSections.arrivalTime ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                </button>
                {openSections.arrivalTime && (
                    <div className="space-y-2">
                        <button
                            onClick={() => handleArrivalTimeChange('BEFORE_6AM')}
                            className={`w-full px-3 py-2 text-sm font-medium rounded-md transition-colors text-left ${
                                selectedArrivalTimes.includes('BEFORE_6AM')
                                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            Before 6 AM {selectedArrivalTimes.includes('BEFORE_6AM') && '✓'}
                        </button>
                        <button
                            onClick={() => handleArrivalTimeChange('6AM_TO_12PM')}
                            className={`w-full px-3 py-2 text-sm font-medium rounded-md transition-colors text-left ${
                                selectedArrivalTimes.includes('6AM_TO_12PM')
                                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            6 AM - 12 PM {selectedArrivalTimes.includes('6AM_TO_12PM') && '✓'}
                        </button>
                        <button
                            onClick={() => handleArrivalTimeChange('12PM_TO_6PM')}
                            className={`w-full px-3 py-2 text-sm font-medium rounded-md transition-colors text-left ${
                                selectedArrivalTimes.includes('12PM_TO_6PM')
                                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            12 PM - 6 PM {selectedArrivalTimes.includes('12PM_TO_6PM') && '✓'}
                        </button>
                        <button
                            onClick={() => handleArrivalTimeChange('AFTER_6PM')}
                            className={`w-full px-3 py-2 text-sm font-medium rounded-md transition-colors text-left ${
                                selectedArrivalTimes.includes('AFTER_6PM')
                                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            After 6 PM {selectedArrivalTimes.includes('AFTER_6PM') && '✓'}
                        </button>
                    </div>
                )}
            </div> */}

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
                            availableAirlines.map((airlineData) => (
                                <button
                                    key={airlineData.airline}
                                    onClick={() => handleAirlineChange(airlineData.airline)}
                                    className={`w-full flex items-center justify-between px-3 py-2 rounded-md transition-colors text-sm ${
                                        selectedAirlines.includes(airlineData.airline)
                                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                                >
                                    <span>{airlineData.airline}</span>
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                                        selectedAirlines.includes(airlineData.airline)
                                            ? 'bg-white text-blue-600'
                                            : 'bg-gray-200 text-gray-600'
                                    }`}>
                                        {airlineData.flights}
                                    </span>
                                    {selectedAirlines.includes(airlineData.airline) && (
                                        <span className="ml-2">✓</span>
                                    )}
                                </button>
                            ))
                        )}
                    </div>
                )}
            </div>

            {/* Apply Button */}
            <button 
                onClick={applyFilters} 
                disabled={isApplying || !hasChanges} 
                className="w-full mt-4 bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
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