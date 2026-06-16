import { useState, useEffect, useRef } from 'react';
import { ChevronDown, Sliders, Printer } from 'lucide-react';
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

    const [primarySort, setPrimarySort] = useState<string>('');
    const [secondarySort, setSecondarySort] = useState<string>('');
    const [selectedStops, setSelectedStops] = useState<string[]>([]);
    const [minPrice, setMinPrice] = useState<number>(0);
    const [maxPrice, setMaxPrice] = useState<number>(100000);
    const [selectedArrivalTimes, setSelectedArrivalTimes] = useState<string[]>([]);
    const [isApplying, setIsApplying] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const [showPrintModal, setShowPrintModal] = useState(false);
    const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
    const [isPrinting, setIsPrinting] = useState(false);


    const filterBarRef = useRef<HTMLDivElement>(null);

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

    const applyFilters = async () => {
        setActiveDropdown(null);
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

            if (minPrice > 0 || maxPrice < 100000) {
                filters.priceRange = { min: minPrice, max: maxPrice };
            }

            if (selectedAirlines.length > 0) {
                filters.airlines = selectedAirlines;
            }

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

            // Get the blob from response.data
            const blob = response?.data;

            // Check if blob exists and has size
            if (blob && blob.size > 0) {
                // Create download link directly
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
        <>
            <div ref={filterBarRef} className="w-full bg-white rounded-lg shadow-sm border border-gray-200 p-3 h-fit flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 z-40 relative">
                <div className="flex items-center gap-3 flex-wrap w-full sm:pr-4">
                    <div className="flex items-center gap-2 pr-3 border-r border-gray-200 shrink-0">
                        <Sliders className="w-5 h-5 text-gray-600" />
                        <h2 className="text-sm font-semibold text-gray-900 hidden sm:block">Filters</h2>
                    </div>

                    {/* Sort By Dropdown */}
                    <div className="relative shrink-0">
                        <button
                            onClick={() => toggleDropdown('sortBy')}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-medium transition-colors ${primarySort ? 'border-blue-600 text-blue-600 bg-blue-50' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                        >
                            <span>Sort By</span>
                            <ChevronDown className="w-4 h-4" />
                        </button>
                        {activeDropdown === 'sortBy' && (
                            <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-100 p-4 z-50">
                                <div className="space-y-3">
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between cursor-pointer" onClick={() => {
                                            if (primarySort === 'PRICE') {
                                                setSecondarySort(prev => prev === 'LOW_TO_HIGH' ? 'HIGH_TO_LOW' : 'LOW_TO_HIGH');
                                            } else {
                                                setPrimarySort('PRICE');
                                                setSecondarySort('LOW_TO_HIGH');
                                            }
                                        }}>
                                            <div className="flex items-center gap-3">
                                                <input type="radio" checked={primarySort === 'PRICE'} readOnly className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500" />
                                                <span className="text-gray-700 text-sm">Price</span>
                                            </div>
                                            {primarySort === 'PRICE' && (
                                                <div className="flex gap-1">
                                                    <button onClick={(e) => { e.stopPropagation(); setSecondarySort('LOW_TO_HIGH'); }} className={`px-2 py-0.5 text-xs rounded ${secondarySort === 'LOW_TO_HIGH' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'}`}>Asc</button>
                                                    <button onClick={(e) => { e.stopPropagation(); setSecondarySort('HIGH_TO_LOW'); }} className={`px-2 py-0.5 text-xs rounded ${secondarySort === 'HIGH_TO_LOW' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'}`}>Desc</button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input type="radio" checked={primarySort === 'STOPS_MINIMUM'} onChange={() => { setPrimarySort('STOPS_MINIMUM'); setSecondarySort('NONE'); }} className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500" />
                                        <span className="text-gray-700 text-sm">Stops (Minimum)</span>
                                    </label>
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input type="radio" checked={primarySort === 'DURATION_MINIMUM'} onChange={() => { setPrimarySort('DURATION_MINIMUM'); setSecondarySort('NONE'); }} className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500" />
                                        <span className="text-gray-700 text-sm">Duration (Minimum)</span>
                                    </label>
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input type="radio" checked={primarySort === 'ARRIVAL_EARLIEST'} onChange={() => { setPrimarySort('ARRIVAL_EARLIEST'); setSecondarySort('NONE'); }} className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500" />
                                        <span className="text-gray-700 text-sm">Arrival (Earliest)</span>
                                    </label>
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input type="radio" checked={primarySort === 'DEPARTURE_EARLIEST'} onChange={() => { setPrimarySort('DEPARTURE_EARLIEST'); setSecondarySort('NONE'); }} className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500" />
                                        <span className="text-gray-700 text-sm">Departure (Earliest)</span>
                                    </label>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Stops Dropdown */}
                    <div className="relative shrink-0">
                        <button
                            onClick={() => toggleDropdown('stops')}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-medium transition-colors ${selectedStops.length > 0 ? 'border-blue-600 text-blue-600 bg-blue-50' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                        >
                            <span>Stops {selectedStops.length > 0 && `(${selectedStops.length})`}</span>
                            <ChevronDown className="w-4 h-4" />
                        </button>
                        {activeDropdown === 'stops' && (
                            <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-100 p-4 z-50">
                                <div className="space-y-3">
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input type="checkbox" checked={selectedStops.includes('NON_STOP')} onChange={() => handleStopChange('NON_STOP')} className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" />
                                        <span className="text-gray-700 text-sm">Non-stop</span>
                                    </label>
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input type="checkbox" checked={selectedStops.includes('ONE_STOP')} onChange={() => handleStopChange('ONE_STOP')} className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" />
                                        <span className="text-gray-700 text-sm">1 Stop</span>
                                    </label>
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input type="checkbox" checked={selectedStops.includes('TWO_PLUS_STOPS')} onChange={() => handleStopChange('TWO_PLUS_STOPS')} className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" />
                                        <span className="text-gray-700 text-sm">2+ Stops</span>
                                    </label>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Price Range Dropdown */}
                    <div className="relative shrink-0">
                        <button
                            onClick={() => toggleDropdown('priceRange')}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-medium transition-colors ${(minPrice > 0 || maxPrice < 100000) ? 'border-blue-600 text-blue-600 bg-blue-50' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                        >
                            <span>Price Range</span>
                            <ChevronDown className="w-4 h-4" />
                        </button>
                        {activeDropdown === 'priceRange' && (
                            <div className="absolute top-full left-0 mt-2 w-72 bg-white rounded-lg shadow-xl border border-gray-100 p-4 z-50">
                                <div className="space-y-4">
                                    <div className="flex gap-3">
                                        <div className="flex-1">
                                            <label className="block text-xs text-gray-600 mb-1">Min (₹)</label>
                                            <input type="number" value={minPrice} onChange={(e) => setMinPrice(Number(e.target.value))} className="w-full px-2 py-1.5 border border-gray-300 rounded-md text-sm" />
                                        </div>
                                        <div className="flex-1">
                                            <label className="block text-xs text-gray-600 mb-1">Max (₹)</label>
                                            <input type="number" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-full px-2 py-1.5 border border-gray-300 rounded-md text-sm" />
                                        </div>
                                    </div>
                                    <input type="range" min="0" max="100000" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-full" />
                                    <div className="flex justify-between text-[10px] text-gray-500">
                                        <span>₹0</span><span>₹50k</span><span>₹100k+</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Airlines Dropdown */}
                    <div className="relative shrink-0">
                        <button
                            onClick={() => toggleDropdown('airlines')}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-medium transition-colors ${selectedAirlines.length > 0 ? 'border-blue-600 text-blue-600 bg-blue-50' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                        >
                            <span>Airlines {selectedAirlines.length > 0 && `(${selectedAirlines.length})`}</span>
                            <ChevronDown className="w-4 h-4" />
                        </button>
                        {activeDropdown === 'airlines' && (
                            <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-100 p-4 z-50 max-h-64 overflow-y-auto">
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

                <div className="flex items-center gap-3 shrink-0 sm:ml-auto sm:border-l pl-0 sm:pl-4 border-gray-200 w-full sm:w-auto justify-end mt-2 sm:mt-0">
                    {hasChanges && (
                        <button
                            onClick={resetAllFilters}
                            disabled={isApplying}
                            className="text-sm text-gray-500 hover:text-red-600 font-medium transition-colors"
                        >
                            Clear
                        </button>
                    )}

                    {/* Print Data Button */}
                    <button
                        onClick={handlePrintData}
                        disabled={isPrinting}
                        className="bg-gray-600 text-white px-5 py-1.5 rounded-full hover:bg-gray-700 transition-colors text-sm font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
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

                    <button
                        onClick={applyFilters}
                        disabled={isApplying || !hasChanges}
                        className="bg-blue-600 text-white px-5 py-1.5 rounded-full hover:bg-blue-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                    >
                        {isApplying ? (
                            <>
                                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
                                Applying...
                            </>
                        ) : 'Apply'}
                    </button>
                </div>
            </div>
        </>
    );
}