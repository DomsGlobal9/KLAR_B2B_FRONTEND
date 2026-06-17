import { useState, useEffect, useRef } from 'react';
import { ChevronDown, Sliders, Printer, X } from 'lucide-react';
import {
    searchOneWayFilterFlights,
    searchReturnFilterFlights,
    searchMultiCityFilterFlights,
    searchReturnFlightsPrint,
    searchMultiCityFlightsPrint,
    searchOneWayFlightsPrint,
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
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
    const [selectedStops, setSelectedStops] = useState<string[]>([]);
    const [minPrice, setMinPrice] = useState<number>(3758);
    const [maxPrice, setMaxPrice] = useState<number>(121190);
    const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
    const [selectedDepartureTimes, setSelectedDepartureTimes] = useState<string[]>([]);
    const [selectedReturnTimes, setSelectedReturnTimes] = useState<string[]>([]);
    const [isApplying, setIsApplying] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const [isPrinting, setIsPrinting] = useState(false);
    const [sortBy, setSortBy] = useState<string>('');

    const filterBarRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const hasActiveFilters =
            sortBy !== '' ||
            selectedStops.length > 0 ||
            minPrice > 0 ||
            maxPrice < 121190 ||
            selectedAirlines.length > 0 ||
            selectedDepartureTimes.length > 0 ||
            selectedReturnTimes.length > 0;
        setHasChanges(hasActiveFilters);
    }, [sortBy, selectedStops, minPrice, maxPrice, selectedAirlines, selectedDepartureTimes, selectedReturnTimes]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (filterBarRef.current && !filterBarRef.current.contains(event.target as Node)) {
                setActiveDropdown(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const toggleDropdown = (section: string) => {
        setActiveDropdown(prev => prev === section ? null : section);
    };

    const handleStopChange = (stop: string) => {
        setSelectedStops(prev =>
            prev.includes(stop) ? prev.filter(s => s !== stop) : [...prev, stop]
        );
    };

    const handleAirlineChange = (airline: string) => {
        setSelectedAirlines(prev =>
            prev.includes(airline) ? prev.filter(a => a !== airline) : [...prev, airline]
        );
    };

    const handleDepartureTimeChange = (time: string) => {
        setSelectedDepartureTimes(prev =>
            prev.includes(time) ? prev.filter(t => t !== time) : [...prev, time]
        );
    };

    const handleReturnTimeChange = (time: string) => {
        setSelectedReturnTimes(prev =>
            prev.includes(time) ? prev.filter(t => t !== time) : [...prev, time]
        );
    };

    const resetAllFilters = async () => {
        setSortBy('');
        setSelectedStops([]);
        setMinPrice(3758);
        setMaxPrice(121190);
        setSelectedAirlines([]);
        setSelectedDepartureTimes([]);
        setSelectedReturnTimes([]);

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

    const applyFilters = async () => {
        setActiveDropdown(null);
        if (!searchQuery) {
            onError?.('No search query available');
            return;
        }

        setIsApplying(true);
        onLoadingChange?.(true);

        try {
            let sortByParam: string | undefined;
            let sortOrder: string | undefined;

            if (sortBy) {
                sortByParam = sortBy;
                sortOrder = 'asc';
            }

            const filters: any = {};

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

            if (minPrice > 0 || maxPrice < 121190) {
                filters.priceRange = { min: minPrice, max: maxPrice };
            }

            if (selectedAirlines.length > 0) {
                filters.airlines = selectedAirlines;
            }

            if (selectedDepartureTimes.length > 0 || selectedReturnTimes.length > 0) {
                filters.departureTimeRange = selectedDepartureTimes.map(time => {
                    switch (time) {
                        case '00:00-12:00': return { start: "00:00", end: "12:00" };
                        case '12:00-18:00': return { start: "12:00", end: "18:00" };
                        case '18:00-23:59': return { start: "18:00", end: "23:59" };
                        default: return null;
                    }
                }).filter(range => range !== null);
            }

            const filterPayload = {
                ...searchQuery,
                filters: Object.keys(filters).length > 0 ? filters : undefined
            };

            let response;
            if (flightType === 'return') {
                response = await searchReturnFilterFlights(filterPayload, sortByParam, sortOrder);
                sessionStorage.setItem("returnFlightSessionId", response.data.sessionId);
            } else if (flightType === 'multicity') {
                response = await searchMultiCityFilterFlights(filterPayload, sortByParam, sortOrder);
                sessionStorage.setItem("multiCitySessionId", response.data.sessionId);
            } else {
                response = await searchOneWayFilterFlights(filterPayload, sortByParam, sortOrder);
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
        <div ref={filterBarRef} className="w-full md:w-72 lg:w-80 bg-white rounded-xl shadow-lg border border-gray-200 p-5 h-fit">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                <div className="flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-gray-700" />
                    <h2 className="text-base font-semibold text-gray-900">Filters</h2>
                </div>
                {hasChanges && (
                    <button
                        onClick={resetAllFilters}
                        disabled={isApplying}
                        className="text-xs text-gray-500 hover:text-red-600 font-medium transition-colors flex items-center gap-1"
                    >
                        <X className="w-3 h-3" />
                        Clear All
                    </button>
                )}
            </div>

            {/* Sort By */}
            <div className="mt-4">
                <label className="text-sm font-medium text-gray-700 block mb-2">Sort By</label>
                <div className="relative">
                    <button
                        onClick={() => toggleDropdown('sortBy')}
                        className="w-full flex items-center justify-between px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                    >
                        <span className={sortBy ? 'text-gray-900 font-medium' : 'text-gray-500'}>
                            {sortBy ? sortBy.replace('_', ' ').toLowerCase() : 'Recommended'}
                        </span>
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                    </button>
                    {activeDropdown === 'sortBy' && (
                        <div className="absolute top-full left-0 mt-2 w-full bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50">
                            {['PRICE', 'STOPS_MINIMUM', 'DURATION_MINIMUM', 'ARRIVAL_EARLIEST', 'DEPARTURE_EARLIEST'].map((option) => (
                                <button
                                    key={option}
                                    onClick={() => {
                                        setSortBy(option);
                                        setActiveDropdown(null);
                                    }}
                                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 transition-colors ${sortBy === option ? 'text-blue-600 font-medium bg-blue-50' : 'text-gray-700'}`}
                                >
                                    {option.replace('_', ' ').toLowerCase()}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Price Range */}
            <div className="mt-4">
                <label className="text-sm font-medium text-gray-700 block mb-2">Price</label>
                <div className="flex items-center justify-between gap-3">
                    <div className="flex-1">
                        <input
                            type="number"
                            value={minPrice}
                            onChange={(e) => setMinPrice(Number(e.target.value))}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                            placeholder="Min"
                        />
                    </div>
                    <span className="text-gray-400 text-sm">—</span>
                    <div className="flex-1">
                        <input
                            type="number"
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(Number(e.target.value))}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                            placeholder="Max"
                        />
                    </div>
                </div>
                <div className="mt-3 px-1">
                    <input
                        type="range"
                        min="0"
                        max="200000"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(Number(e.target.value))}
                        className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>₹0</span>
                        <span>₹100k</span>
                        <span>₹200k+</span>
                    </div>
                </div>
                <button
                    onClick={() => {
                        // Apply price range filter
                    }}
                    className="mt-3 w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                    Apply
                </button>
            </div>

            {/* Popular Filters - Departure */}
            <div className="mt-5">
                <label className="text-sm font-medium text-gray-700 block mb-2">Popular Filters</label>

                {/* Onward / Departure */}
                <div className="mb-4">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Onward</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {['Non Stop', '1 Stop', 'Departure: 12-18', 'Departure: 18-00'].map((filter) => (
                            <button
                                key={filter}
                                className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-700 hover:bg-gray-100 hover:border-gray-300 transition-colors"
                            >
                                {filter}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Return */}
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Return</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {['Non Stop', '1 Stop', 'Departure: 12-18', 'Departure: 12-00'].map((filter) => (
                            <button
                                key={filter}
                                className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-700 hover:bg-gray-100 hover:border-gray-300 transition-colors"
                            >
                                {filter}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Stops */}
            <div className="mt-5">
                <label className="text-sm font-medium text-gray-700 block mb-2">Stops</label>
                <div className="flex flex-wrap gap-2">
                    {['MAA-PNQ', 'PNQ-MAA', '0', '1', '2', '3+'].map((stop) => (
                        <button
                            key={stop}
                            className={`px-3 py-1.5 border rounded-lg text-xs transition-colors ${selectedStops.includes(stop)
                                    ? 'bg-blue-600 text-white border-blue-600'
                                    : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                                }`}
                            onClick={() => handleStopChange(stop)}
                        >
                            {stop}
                        </button>
                    ))}
                </div>
            </div>

            {/* Return Special */}
            <div className="mt-5 pt-4 border-t border-gray-200">
                <button className="w-full text-left text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors">
                    Return Special →
                </button>
                <p className="text-xs text-gray-500 mt-1">Departure From Chennai</p>
            </div>

            {/* Airlines */}
            <div className="mt-5">
                <label className="text-sm font-medium text-gray-700 block mb-2">Airlines</label>
                <div className="relative">
                    <button
                        onClick={() => toggleDropdown('airlines')}
                        className="w-full flex items-center justify-between px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                    >
                        <span className={selectedAirlines.length > 0 ? 'text-gray-900 font-medium' : 'text-gray-500'}>
                            {selectedAirlines.length > 0 ? `${selectedAirlines.length} selected` : 'Select airlines'}
                        </span>
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                    </button>
                    {activeDropdown === 'airlines' && (
                        <div className="absolute top-full left-0 mt-2 w-full bg-white rounded-lg shadow-xl border border-gray-200 p-3 z-50 max-h-64 overflow-y-auto">
                            <div className="space-y-2">
                                {availableAirlines.length === 0 ? (
                                    <div className="text-sm text-gray-500 text-center py-2">No airlines available</div>
                                ) : (
                                    availableAirlines.map((airlineData) => (
                                        <label key={airlineData.airline} className="flex items-center justify-between cursor-pointer hover:bg-gray-50 px-2 py-1.5 rounded transition-colors">
                                            <div className="flex items-center gap-3">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedAirlines.includes(airlineData.airline)}
                                                    onChange={() => handleAirlineChange(airlineData.airline)}
                                                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                                />
                                                <span className="text-gray-700 text-sm">{airlineData.airline}</span>
                                            </div>
                                            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                                                {airlineData.flights}
                                            </span>
                                        </label>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-5 pt-4 border-t border-gray-200 space-y-2.5">
                <button
                    onClick={applyFilters}
                    disabled={isApplying}
                    className="w-full bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                    {isApplying ? (
                        <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Applying...
                        </>
                    ) : 'Apply Filters'}
                </button>

                <button
                    onClick={handlePrintData}
                    disabled={isPrinting}
                    className="w-full bg-gray-600 text-white px-4 py-2.5 rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isPrinting ? (
                        <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            Generating PDF...
                        </>
                    ) : (
                        <>
                            <Printer className="w-4 h-4" />
                            Print Data
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}