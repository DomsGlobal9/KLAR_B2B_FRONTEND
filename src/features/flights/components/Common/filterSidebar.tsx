import { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, Sliders } from 'lucide-react';
import { searchFlightsWithFilters } from '@/api/flights.api';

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
    const [primarySort, setPrimarySort] = useState('CHEAPEST');
    const [secondarySort, setSecondarySort] = useState('NONE');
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
            primarySort !== 'CHEAPEST' ||
            secondarySort !== 'NONE' ||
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
        setPrimarySort('CHEAPEST');
        setSecondarySort('NONE');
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
            const filterParams = {
                searchQuery: searchQuery,
                page: 1,
                limit: 10,
                // Don't include any filter parameters - only the search query
            };

            const response = await searchFlightsWithFilters(filterParams);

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
            const filterParams = {
                searchQuery: searchQuery,
                page: 1,
                limit: 10,
                primarySort: primarySort,
                secondarySort: secondarySort,
                stops: selectedStops,
                refundType: selectedRefundTypes,
                minPrice: minPrice,
                maxPrice: maxPrice,
                arrivalTime: selectedArrivalTimes,
            };

            const response = await searchFlightsWithFilters(filterParams);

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
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="radio"
                                name="primarySort"
                                value="CHEAPEST"
                                checked={primarySort === 'CHEAPEST'}
                                onChange={(e) => setPrimarySort(e.target.value)}
                                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <span className="text-gray-700">Cheapest</span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="radio"
                                name="primarySort"
                                value="QUICKEST"
                                checked={primarySort === 'QUICKEST'}
                                onChange={(e) => setPrimarySort(e.target.value)}
                                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <span className="text-gray-700">Quickest</span>
                        </label>
                        <div className="space-y-2 pl-7">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="radio"
                                    name="secondarySort"
                                    value="EARLY_DEPARTURE"
                                    checked={secondarySort === 'EARLY_DEPARTURE'}
                                    onChange={(e) => setSecondarySort(e.target.value)}
                                    className="w-3.5 h-3.5 text-blue-600 border-gray-300"
                                />
                                <span className="text-sm text-gray-600">Early Departure</span>
                            </label>
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="radio"
                                    name="secondarySort"
                                    value="EARLY_ARRIVAL"
                                    checked={secondarySort === 'EARLY_ARRIVAL'}
                                    onChange={(e) => setSecondarySort(e.target.value)}
                                    className="w-3.5 h-3.5 text-blue-600 border-gray-300"
                                />
                                <span className="text-sm text-gray-600">Early Arrival</span>
                            </label>
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="radio"
                                    name="secondarySort"
                                    value="NONE"
                                    checked={secondarySort === 'NONE'}
                                    onChange={(e) => setSecondarySort(e.target.value)}
                                    className="w-3.5 h-3.5 text-blue-600 border-gray-300"
                                />
                                <span className="text-sm text-gray-600">No Secondary Sort</span>
                            </label>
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