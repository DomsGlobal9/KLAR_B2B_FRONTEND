import { useState, useEffect } from 'react';
import { X, ChevronDown, ChevronUp, DollarSign, Plane, MapPin } from 'lucide-react';
import { searchOneWayFlightsPrint } from '@/api/flightService.api';

interface PrintDataModalProps {
    isOpen: boolean;
    onClose: () => void;
    searchQuery: any;
    flightType: any;
}

interface Fare {
    fareIdentifier: string;
    TF: number;
}

interface Flight {
    flightKey: string;
    airline: string;
    airlineCode: string;
    flightNumber: string;
    cabinClass: string;
    from: {
        city: string;
        airportCode: string;
        time: string;
        date: string;
        day: string;
    };
    to: {
        city: string;
        airportCode: string;
        time: string;
        date: string;
        day: string;
    };
    duration: string;
    stops: number;
    fareList: Fare[];
    cheapestPrice?: number;
}

export default function PrintDataModal({ isOpen, onClose, searchQuery }: PrintDataModalProps) {
    const [flights, setFlights] = useState<Flight[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [expandedFlight, setExpandedFlight] = useState<string | null>(null);
    const [sortBy, setSortBy] = useState<'price' | 'airline' | 'duration'>('price');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

    useEffect(() => {
        if (isOpen && searchQuery) {
            fetchPrintData();
        }
    }, [isOpen, searchQuery]);

    const fetchPrintData = async () => {
        setLoading(true);
        setError(null);
        try {
            const { filters, ...printPayload } = searchQuery;
            const response = await searchOneWayFlightsPrint(printPayload);

            if (response.success === true && response.data?.flights) {
                setFlights(response.data.flights);
            } else {
                setError(response.message || 'Failed to fetch flight data');
            }
        } catch (err: any) {
            setError(err.message || 'An error occurred while fetching data');
            console.error('Error fetching print data:', err);
        } finally {
            setLoading(false);
        }
    };

    const toggleFlightExpand = (flightKey: string) => {
        setExpandedFlight(expandedFlight === flightKey ? null : flightKey);
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(price);
    };

    const getSortedFlights = () => {
        const sorted = [...flights];
        sorted.sort((a, b) => {
            let aValue: any;
            let bValue: any;

            switch (sortBy) {
                case 'price':
                    aValue = a.cheapestPrice || Math.min(...a.fareList.map(f => f.TF));
                    bValue = b.cheapestPrice || Math.min(...b.fareList.map(f => f.TF));
                    break;
                case 'airline':
                    aValue = a.airline;
                    bValue = b.airline;
                    break;
                case 'duration':
                    aValue = parseInt(a.duration) || 0;
                    bValue = parseInt(b.duration) || 0;
                    break;
                default:
                    aValue = a.cheapestPrice;
                    bValue = b.cheapestPrice;
            }

            if (sortOrder === 'asc') {
                return aValue > bValue ? 1 : -1;
            } else {
                return aValue < bValue ? 1 : -1;
            }
        });
        return sorted;
    };

    const getStopText = (stops: number) => {
        if (stops === 0) return 'Non-stop';
        if (stops === 1) return '1 Stop';
        return `${stops} Stops`;
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose}></div>

                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-6xl sm:w-full">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-semibold text-white">
                                    Flight Details with All Fares
                                </h3>
                                <p className="text-blue-100 text-sm mt-1">
                                    Showing all available fare options for each flight
                                </p>
                            </div>
                            <button
                                onClick={onClose}
                                className="text-white hover:text-blue-200 transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                    </div>

                    {/* Body */}
                    <div className="bg-gray-50 px-6 py-4">
                        {/* Sort Controls */}
                        <div className="mb-4 flex gap-3 items-center">
                            <span className="text-sm text-gray-600">Sort by:</span>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => {
                                        setSortBy('price');
                                        setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                                    }}
                                    className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${sortBy === 'price'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                        }`}
                                >
                                    Price {sortBy === 'price' && (sortOrder === 'asc' ? '↑' : '↓')}
                                </button>
                                <button
                                    onClick={() => {
                                        setSortBy('airline');
                                        setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                                    }}
                                    className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${sortBy === 'airline'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                        }`}
                                >
                                    Airline {sortBy === 'airline' && (sortOrder === 'asc' ? '↑' : '↓')}
                                </button>
                                <button
                                    onClick={() => {
                                        setSortBy('duration');
                                        setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                                    }}
                                    className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${sortBy === 'duration'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                        }`}
                                >
                                    Duration {sortBy === 'duration' && (sortOrder === 'asc' ? '↑' : '↓')}
                                </button>
                            </div>
                            <div className="ml-auto text-sm text-gray-500">
                                {flights.length} flights found
                            </div>
                        </div>

                        {/* Loading State */}
                        {loading && (
                            <div className="flex flex-col items-center justify-center py-12">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                                <p className="mt-4 text-gray-600">Loading flight data...</p>
                            </div>
                        )}

                        {/* Error State */}
                        {error && !loading && (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                <p className="text-red-600 text-center">{error}</p>
                                <button
                                    onClick={fetchPrintData}
                                    className="mt-3 w-full bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
                                >
                                    Retry
                                </button>
                            </div>
                        )}

                        {/* Flights List */}
                        {!loading && !error && flights.length === 0 && (
                            <div className="text-center py-12">
                                <p className="text-gray-500">No flights found</p>
                            </div>
                        )}

                        {!loading && !error && flights.length > 0 && (
                            <div className="space-y-3">
                                {getSortedFlights().map((flight) => (
                                    <div
                                        key={flight.flightKey}
                                        className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
                                    >
                                        {/* Flight Summary - Always Visible */}
                                        <div
                                            className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                                            onClick={() => toggleFlightExpand(flight.flightKey)}
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4 flex-1">
                                                    {/* Airline Info */}
                                                    <div className="w-32">
                                                        <div className="font-semibold text-gray-900">
                                                            {flight.airline}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            {flight.flightNumber}
                                                        </div>
                                                        <div className="text-xs text-gray-400">
                                                            {flight.cabinClass}
                                                        </div>
                                                    </div>

                                                    {/* Route Info */}
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-3">
                                                            <div className="text-right">
                                                                <div className="text-lg font-semibold text-gray-900">
                                                                    {flight.from.time}
                                                                </div>
                                                                <div className="text-sm text-gray-600">
                                                                    {flight.from.airportCode}
                                                                </div>
                                                            </div>
                                                            <div className="flex-1 flex flex-col items-center">
                                                                <div className="text-xs text-gray-500">
                                                                    {flight.duration}
                                                                </div>
                                                                <div className="relative w-full flex items-center">
                                                                    <div className="flex-1 h-px bg-gray-300"></div>
                                                                    <Plane className="w-4 h-4 text-gray-400 mx-2" />
                                                                    <div className="flex-1 h-px bg-gray-300"></div>
                                                                </div>
                                                                <div className="text-xs text-gray-500">
                                                                    {getStopText(flight.stops)}
                                                                </div>
                                                            </div>
                                                            <div className="text-left">
                                                                <div className="text-lg font-semibold text-gray-900">
                                                                    {flight.to.time}
                                                                </div>
                                                                <div className="text-sm text-gray-600">
                                                                    {flight.to.airportCode}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Price Summary */}
                                                    <div className="text-right">
                                                        <div className="text-sm text-gray-500">Starting from</div>
                                                        <div className="text-xl font-bold text-blue-600">
                                                            {formatPrice(Math.min(...flight.fareList.map(f => f.TF)))}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            {flight.fareList.length} fare options
                                                        </div>
                                                    </div>

                                                    {/* Expand/Collapse Icon */}
                                                    <div className="ml-2">
                                                        {expandedFlight === flight.flightKey ? (
                                                            <ChevronUp className="w-5 h-5 text-gray-400" />
                                                        ) : (
                                                            <ChevronDown className="w-5 h-5 text-gray-400" />
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Fare Details - Expanded View */}
                                        {expandedFlight === flight.flightKey && (
                                            <div className="border-t border-gray-200 bg-gray-50 p-4">
                                                <div className="mb-3">
                                                    <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                                        <DollarSign className="w-4 h-4" />
                                                        Available Fares
                                                    </h4>
                                                </div>
                                                <div className="grid gap-2">
                                                    {flight.fareList.map((fare, index) => (
                                                        <div
                                                            key={index}
                                                            className="bg-white rounded-lg border border-gray-200 p-3 flex items-center justify-between hover:shadow-sm transition-shadow"
                                                        >
                                                            <div>
                                                                <div className="font-medium text-gray-900">
                                                                    {fare.fareIdentifier}
                                                                </div>
                                                                <div className="text-xs text-gray-500 mt-1">
                                                                    Includes all taxes & fees
                                                                </div>
                                                            </div>
                                                            <div className="text-right">
                                                                <div className="text-lg font-bold text-gray-900">
                                                                    {formatPrice(fare.TF)}
                                                                </div>
                                                                <button
                                                                    onClick={() => {
                                                                        // You can add select fare functionality here
                                                                        console.log('Selected fare:', fare);
                                                                    }}
                                                                    className="mt-1 text-xs text-blue-600 hover:text-blue-700 font-medium"
                                                                >
                                                                    Select
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Flight Details */}
                                                <div className="mt-4 pt-3 border-t border-gray-200">
                                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                                        <div>
                                                            <div className="flex items-center gap-2 text-gray-600 mb-2">
                                                                <MapPin className="w-4 h-4" />
                                                                <span className="font-semibold">Departure</span>
                                                            </div>
                                                            <div className="text-gray-900">
                                                                {flight.from.city} ({flight.from.airportCode})
                                                            </div>
                                                            <div className="text-gray-500 text-xs">
                                                                {flight.from.date} • {flight.from.day}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center gap-2 text-gray-600 mb-2">
                                                                <MapPin className="w-4 h-4" />
                                                                <span className="font-semibold">Arrival</span>
                                                            </div>
                                                            <div className="text-gray-900">
                                                                {flight.to.city} ({flight.to.airportCode})
                                                            </div>
                                                            <div className="text-gray-500 text-xs">
                                                                {flight.to.date} • {flight.to.day}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
                        <div className="flex justify-end">
                            <button
                                onClick={onClose}
                                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}