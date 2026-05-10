import { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, Sliders } from 'lucide-react';
import { searchFlightsWithFilters } from '@/api/flights.api';
import { searchOneWayFilterFlights } from '@/api/flightService.api';

interface FlightFilterSidebarProps {
    searchQuery: any; // The current search query payload
    onFilterChange: (filteredFlights: any[]) => void;
    onLoadingChange?: (isLoading: boolean) => void;
    onError?: (error: string) => void;
}

export default function FlightFilterSidebar({
    searchQuery,
    onFilterChange,
    onLoadingChange,
    onError
}: FlightFilterSidebarProps) {
    const [openSections, setOpenSections] = useState({
        sortBy: true,
        stops: true,
        refundType: true,
        priceRange: true,
        arrivalTime: true,
    });

    // Filter states
    const [primarySort, setPrimarySort] = useState('PRICE');
    const [secondarySort, setSecondarySort] = useState('LOW_TO_HIGH');
    const [selectedStops, setSelectedStops] = useState<string[]>([]);
    const [selectedRefundTypes, setSelectedRefundTypes] = useState<string[]>([]);
    const [minPrice, setMinPrice] = useState<number>(0);
    const [maxPrice, setMaxPrice] = useState<number>(100000);
    const [selectedArrivalTimes, setSelectedArrivalTimes] = useState<string[]>([]);

    const [isApplying, setIsApplying] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);

    // Track changes to enable/disable apply button
    useEffect(() => {
        // Check if any filter has non-default values
        const hasActiveFilters =
            primarySort !== 'PRICE' ||
            secondarySort !== 'LOW_TO_HIGH' ||
            selectedStops.length > 0 ||
            selectedRefundTypes.length > 0 ||
            minPrice > 0 ||
            maxPrice < 100000 ||
            selectedArrivalTimes.length > 0;

        setHasChanges(hasActiveFilters);
    }, [primarySort, secondarySort, selectedStops, selectedRefundTypes, minPrice, maxPrice, selectedArrivalTimes]);

    const toggleSection = (section: keyof typeof openSections) => {
        setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    const handleStopChange = (stop: string) => {
        setSelectedStops(prev =>
            prev.includes(stop)
                ? prev.filter(s => s !== stop)
                : [...prev, stop]
        );
    };

    const handleRefundTypeChange = (type: string) => {
        setSelectedRefundTypes(prev =>
            prev.includes(type)
                ? prev.filter(t => t !== type)
                : [...prev, type]
        );
    };

    const handleArrivalTimeChange = (time: string) => {
        setSelectedArrivalTimes(prev =>
            prev.includes(time)
                ? prev.filter(t => t !== time)
                : [...prev, time]
        );
    };

    const resetAllFilters = async () => {
        // Reset all filter states to default
        setPrimarySort('PRICE');
        setSecondarySort('LOW_TO_HIGH');
        setSelectedStops([]);
        setSelectedRefundTypes([]);
        setMinPrice(0);
        setMaxPrice(100000);
        setSelectedArrivalTimes([]);

        // Call API without any filters
        if (!searchQuery) {
            onError?.('No search query available');
            return;
        }

        setIsApplying(true);
        onLoadingChange?.(true);

        try {
            // Call API with no sort parameters (default sorting)
            const response = await searchOneWayFilterFlights(searchQuery);

            if (response.success === true) {
                const filteredFlights = response.data.flights || [];
                onFilterChange(filteredFlights);
                console.log(`Reset filters, found ${filteredFlights.length} flights`);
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
        if (!searchQuery) {
            onError?.('No search query available');
            return;
        }

        setIsApplying(true);
        onLoadingChange?.(true);

        try {
            // Map frontend sort options to API parameters
            let sortBy: string | undefined;
            let sortOrder: string | undefined;

            // Handle Price sorting
            if (primarySort === 'PRICE') {
                sortBy = 'price';
                sortOrder = secondarySort === 'LOW_TO_HIGH' ? 'asc' : 'desc';
            }
            // Handle Stops (Minimum)
            else if (primarySort === 'STOPS_MINIMUM') {
                sortBy = 'stops';
                sortOrder = 'asc';
            }
            // Handle Duration (Minimum)
            else if (primarySort === 'DURATION_MINIMUM') {
                sortBy = 'duration';
                sortOrder = 'asc';
            }
            // Handle Arrival (Earliest)
            else if (primarySort === 'ARRIVAL_EARLIEST') {
                sortBy = 'arrivalTime';
                sortOrder = 'asc';
            }
            // Handle Departure (Earliest)
            else if (primarySort === 'DEPARTURE_EARLIEST') {
                sortBy = 'departureTime';
                sortOrder = 'asc';
            }
            // Handle Airline sorting
            else if (primarySort === 'AIRLINE') {
                sortBy = 'airline';
                sortOrder = secondarySort === 'A_TO_Z' ? 'asc' : 'desc';
            }

            // Build filter parameters - add to searchModifiers
            const filterPayload = {
                ...searchQuery,
                searchModifiers: {
                    ...searchQuery.searchModifiers,
                    // Add stops filter if any selected
                    ...(selectedStops.length > 0 && { stops: selectedStops }),
                    // Add refund type filter if any selected
                    ...(selectedRefundTypes.length > 0 && { refundType: selectedRefundTypes }),
                    // Add price range filter
                    ...(minPrice > 0 && { minPrice }),
                    ...(maxPrice < 100000 && { maxPrice }),
                    // Add arrival time filter if any selected
                    ...(selectedArrivalTimes.length > 0 && { arrivalTime: selectedArrivalTimes }),
                }
            };

            console.log('Calling API with:', { filterPayload, sortBy, sortOrder }); // Debug log

            // Call the API with sort parameters
            const response = await searchOneWayFilterFlights(filterPayload, sortBy, sortOrder);

            console.log('API Response:', response); // Debug log

            if (response.success === true) {
                const filteredFlights = response.data.flights || [];
                onFilterChange(filteredFlights);
                console.log(`Found ${filteredFlights.length} flights with applied filters`);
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

    return (
        <div className="w-80 bg-white rounded-lg shadow-sm border border-gray-200 p-4 h-fit sticky top-24">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-200 mb-4">
                <div className="flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-gray-600" />
                    <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
                </div>
                <button
                    onClick={resetAllFilters}
                    disabled={isApplying}
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isApplying ? 'Resetting...' : 'Reset All'}
                </button>
            </div>

            {/* Sort By Section */}
            <div className="mb-6 border-b border-gray-100 pb-4">
                <button
                    onClick={() => toggleSection('sortBy')}
                    className="flex items-center justify-between w-full mb-3"
                >
                    <span className="font-medium text-gray-900">Sort By</span>
                    {openSections.sortBy ? (
                        <ChevronUp className="w-4 h-4 text-gray-500" />
                    ) : (
                        <ChevronDown className="w-4 h-4 text-gray-500" />
                    )}
                </button>

                {openSections.sortBy && (
                    <div className="space-y-3">
                        {/* Price option */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between cursor-pointer" onClick={() => {
                                if (primarySort === 'PRICE') {
                                    // Toggle between low-to-high and high-to-low
                                    setSecondarySort(prev => prev === 'LOW_TO_HIGH' ? 'HIGH_TO_LOW' : 'LOW_TO_HIGH');
                                } else {
                                    setPrimarySort('PRICE');
                                    setSecondarySort('LOW_TO_HIGH');
                                }
                            }}>
                                <div className="flex items-center gap-3">
                                    <div className={`w-4 h-4 rounded-full border ${primarySort === 'PRICE' ? 'border-blue-600 bg-blue-600' : 'border-gray-300'}`}>
                                        {primarySort === 'PRICE' && <div className="w-2 h-2 rounded-full bg-white m-0.5"></div>}
                                    </div>
                                    <span className="text-gray-700">Price</span>
                                </div>
                                {primarySort === 'PRICE' && (
                                    <div className="flex gap-2">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSecondarySort('LOW_TO_HIGH');
                                            }}
                                            className={`px-2 py-1 text-xs rounded ${secondarySort === 'LOW_TO_HIGH' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'}`}
                                        >
                                            Low to High
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSecondarySort('HIGH_TO_LOW');
                                            }}
                                            className={`px-2 py-1 text-xs rounded ${secondarySort === 'HIGH_TO_LOW' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'}`}
                                        >
                                            High to Low
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Stops (Minimum) option */}
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="radio"
                                name="primarySort"
                                value="STOPS_MINIMUM"
                                checked={primarySort === 'STOPS_MINIMUM'}
                                onChange={(e) => {
                                    setPrimarySort(e.target.value);
                                    setSecondarySort('NONE');
                                }}
                                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <span className="text-gray-700">Stops (Minimum)</span>
                        </label>

                        {/* Duration (Minimum) option */}
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="radio"
                                name="primarySort"
                                value="DURATION_MINIMUM"
                                checked={primarySort === 'DURATION_MINIMUM'}
                                onChange={(e) => {
                                    setPrimarySort(e.target.value);
                                    setSecondarySort('NONE');
                                }}
                                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <span className="text-gray-700">Duration (Minimum)</span>
                        </label>

                        {/* Arrival (Earliest) option */}
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="radio"
                                name="primarySort"
                                value="ARRIVAL_EARLIEST"
                                checked={primarySort === 'ARRIVAL_EARLIEST'}
                                onChange={(e) => {
                                    setPrimarySort(e.target.value);
                                    setSecondarySort('NONE');
                                }}
                                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <span className="text-gray-700">Arrival (Earliest)</span>
                        </label>

                        {/* Departure (Earliest) option */}
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="radio"
                                name="primarySort"
                                value="DEPARTURE_EARLIEST"
                                checked={primarySort === 'DEPARTURE_EARLIEST'}
                                onChange={(e) => {
                                    setPrimarySort(e.target.value);
                                    setSecondarySort('NONE');
                                }}
                                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <span className="text-gray-700">Departure (Earliest)</span>
                        </label>

                        {/* Airline option */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between cursor-pointer" onClick={() => {
                                if (primarySort === 'AIRLINE') {
                                    // Toggle between A-Z and Z-A
                                    setSecondarySort(prev => prev === 'A_TO_Z' ? 'Z_TO_A' : 'A_TO_Z');
                                } else {
                                    setPrimarySort('AIRLINE');
                                    setSecondarySort('A_TO_Z');
                                }
                            }}>
                                <div className="flex items-center gap-3">
                                    <div className={`w-4 h-4 rounded-full border ${primarySort === 'AIRLINE' ? 'border-blue-600 bg-blue-600' : 'border-gray-300'}`}>
                                        {primarySort === 'AIRLINE' && <div className="w-2 h-2 rounded-full bg-white m-0.5"></div>}
                                    </div>
                                    <span className="text-gray-700">Airline</span>
                                </div>
                                {primarySort === 'AIRLINE' && (
                                    <div className="flex gap-2">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSecondarySort('A_TO_Z');
                                            }}
                                            className={`px-2 py-1 text-xs rounded ${secondarySort === 'A_TO_Z' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'}`}
                                        >
                                            A to Z
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSecondarySort('Z_TO_A');
                                            }}
                                            className={`px-2 py-1 text-xs rounded ${secondarySort === 'Z_TO_A' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'}`}
                                        >
                                            Z to A
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Stops Section */}
            <div className="mb-6 border-b border-gray-100 pb-4">
                <button
                    onClick={() => toggleSection('stops')}
                    className="flex items-center justify-between w-full mb-3"
                >
                    <span className="font-medium text-gray-900">Stops</span>
                    {openSections.stops ? (
                        <ChevronUp className="w-4 h-4 text-gray-500" />
                    ) : (
                        <ChevronDown className="w-4 h-4 text-gray-500" />
                    )}
                </button>

                {openSections.stops && (
                    <div className="space-y-3">
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={selectedStops.includes('NON_STOP')}
                                onChange={() => handleStopChange('NON_STOP')}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="text-gray-700">Non-stop</span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={selectedStops.includes('ONE_STOP')}
                                onChange={() => handleStopChange('ONE_STOP')}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="text-gray-700">1 Stop</span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={selectedStops.includes('TWO_PLUS_STOPS')}
                                onChange={() => handleStopChange('TWO_PLUS_STOPS')}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="text-gray-700">2+ Stops</span>
                        </label>
                    </div>
                )}
            </div>

            {/* Refund Type Section */}
            <div className="mb-6 border-b border-gray-100 pb-4">
                <button
                    onClick={() => toggleSection('refundType')}
                    className="flex items-center justify-between w-full mb-3"
                >
                    <span className="font-medium text-gray-900">Refund Type</span>
                    {openSections.refundType ? (
                        <ChevronUp className="w-4 h-4 text-gray-500" />
                    ) : (
                        <ChevronDown className="w-4 h-4 text-gray-500" />
                    )}
                </button>

                {openSections.refundType && (
                    <div className="space-y-3">
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={selectedRefundTypes.includes('REFUNDABLE')}
                                onChange={() => handleRefundTypeChange('REFUNDABLE')}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="text-gray-700">Refundable</span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={selectedRefundTypes.includes('NON_REFUNDABLE')}
                                onChange={() => handleRefundTypeChange('NON_REFUNDABLE')}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="text-gray-700">Non-refundable</span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={selectedRefundTypes.includes('HOLD_AVAILABLE')}
                                onChange={() => handleRefundTypeChange('HOLD_AVAILABLE')}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="text-gray-700">Hold Available</span>
                        </label>
                    </div>
                )}
            </div>

            {/* Price Range Section */}
            <div className="mb-6 border-b border-gray-100 pb-4">
                <button
                    onClick={() => toggleSection('priceRange')}
                    className="flex items-center justify-between w-full mb-3"
                >
                    <span className="font-medium text-gray-900">Price Range</span>
                    {openSections.priceRange ? (
                        <ChevronUp className="w-4 h-4 text-gray-500" />
                    ) : (
                        <ChevronDown className="w-4 h-4 text-gray-500" />
                    )}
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
                            <span>₹0</span>
                            <span>₹25,000</span>
                            <span>₹50,000</span>
                            <span>₹75,000</span>
                            <span>₹100,000</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Arrival Time Section */}
            <div className="mb-6">
                <button
                    onClick={() => toggleSection('arrivalTime')}
                    className="flex items-center justify-between w-full mb-3"
                >
                    <span className="font-medium text-gray-900">Arrival Time</span>
                    {openSections.arrivalTime ? (
                        <ChevronUp className="w-4 h-4 text-gray-500" />
                    ) : (
                        <ChevronDown className="w-4 h-4 text-gray-500" />
                    )}
                </button>

                {openSections.arrivalTime && (
                    <div className="space-y-3">
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={selectedArrivalTimes.includes('BEFORE_6AM')}
                                onChange={() => handleArrivalTimeChange('BEFORE_6AM')}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="text-gray-700">Before 6 AM</span>
                            <span className="text-xs text-gray-500 ml-auto">00:00 - 06:00</span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={selectedArrivalTimes.includes('6AM_TO_12PM')}
                                onChange={() => handleArrivalTimeChange('6AM_TO_12PM')}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="text-gray-700">6 AM - 12 PM</span>
                            <span className="text-xs text-gray-500 ml-auto">06:00 - 12:00</span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={selectedArrivalTimes.includes('12PM_TO_6PM')}
                                onChange={() => handleArrivalTimeChange('12PM_TO_6PM')}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="text-gray-700">12 PM - 6 PM</span>
                            <span className="text-xs text-gray-500 ml-auto">12:00 - 18:00</span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={selectedArrivalTimes.includes('AFTER_6PM')}
                                onChange={() => handleArrivalTimeChange('AFTER_6PM')}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="text-gray-700">After 6 PM</span>
                            <span className="text-xs text-gray-500 ml-auto">18:00 - 24:00</span>
                        </label>
                    </div>
                )}
            </div>

            {/* Apply Filters Button */}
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
                ) : (
                    'Apply Filters'
                )}
            </button>
        </div>
    );
}