import React from 'react';
import { Plane, ChevronDown, ArrowRight, ArrowLeft, Luggage, Wifi, Coffee, Briefcase } from 'lucide-react';
import { Flight, LocationInfo, SearchParams } from '../../types/types.returnFlight';
import { formatDateForDisplay } from '../../utils/utils';

interface PairedFlightCardProps {
    departureFlight: Flight;
    returnFlight: Flight;
    totalFare: number;
    currency: string;
    isSelected: boolean;
    onSelect: () => void;
    onDeselect: () => void;
    onViewDetails: (flight: Flight) => void;
    fromLocation: LocationInfo;
    toLocation: LocationInfo;
    activeSearchParams: SearchParams;
}

export default function PairedFlightCard({
    departureFlight,
    returnFlight,
    totalFare,
    currency,
    isSelected,
    onSelect,
    onDeselect,
    onViewDetails,
    fromLocation,
    toLocation,
    activeSearchParams,
}: PairedFlightCardProps) {
    // Format duration from minutes to hours and minutes
    const formatDuration = (minutes: number) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}m`;
    };

    // Format stops text
    const getStopsText = (stops: number) => {
        if (stops === 0) return 'Non-stop';
        if (stops === 1) return '1 Stop';
        return `${stops} Stops`;
    };

    // Format time to 12-hour format
    const formatTime = (timeString: string) => {
        try {
            const date = new Date(timeString);
            return date.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            });
        } catch {
            return timeString;
        }
    };

    // Format date to readable format
    const formatDate = (dateString: string) => {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
            });
        } catch {
            return dateString;
        }
    };

    // Flight row component for side-by-side display
    const FlightRow = ({ flight, type }: { flight: Flight; type: 'departure' | 'return' }) => (
        <div className="flex items-center justify-between w-full">
            {/* Airline Info - Fixed width */}
            <div className="flex items-center gap-3 w-40">
                <div className="flex flex-col items-center">
                    <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center">
                        <Plane className={`w-4 h-4 text-blue-600 ${type === 'return' ? 'rotate-180' : ''}`} />
                    </div>
                    <span className="text-[10px] font-semibold text-blue-600 mt-0.5">{flight.airlineCode}</span>
                </div>
                <div>
                    <p className="text-xs font-semibold text-gray-900">{flight.airline}</p>
                    <p className="text-[10px] text-gray-500">{flight.flightNumber} • {flight.class}</p>
                </div>
            </div>

            {/* Departure Time & Airport */}
            <div className="text-center min-w-[90px]">
                <p className="text-base font-bold text-gray-900">{formatTime(flight.departure.time)}</p>
                <p className="text-xs font-medium text-gray-900">{flight.departure.airport}</p>
                <p className="text-[10px] text-gray-500">{formatDate(flight.departure.date)}</p>
                {flight.departure.terminal && (
                    <p className="text-[10px] text-gray-400">Terminal {flight.departure.terminal}</p>
                )}
            </div>

            {/* Duration & Stops */}
            <div className="text-center min-w-[80px]">
                <p className="text-xs text-gray-500 mb-1">{formatDuration(flight.duration)}</p>
                <div className="relative w-16 mx-auto">
                    <div className="absolute top-1/2 left-0 right-0 h-px bg-gray-300 -translate-y-1/2"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                </div>
                <p className="text-[10px] font-medium text-red-500 mt-1">{getStopsText(flight.stops)}</p>
            </div>

            {/* Arrival Time & Airport */}
            <div className="text-center min-w-[90px]">
                <p className="text-base font-bold text-gray-900">{formatTime(flight.arrival.time)}</p>
                <p className="text-xs font-medium text-gray-900">{flight.arrival.airport}</p>
                <p className="text-[10px] text-gray-500">{formatDate(flight.arrival.date)}</p>
                {flight.arrival.terminal && (
                    <p className="text-[10px] text-gray-400">Terminal {flight.arrival.terminal}</p>
                )}
            </div>
        </div>
    );

    return (
        <div
            className={`bg-white rounded-xl border-2 overflow-hidden transition-all ${isSelected
                    ? 'border-red-500 shadow-lg shadow-red-100'
                    : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                }`}
        >
            {/* Header with route summary */}
            <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-3 border-b border-gray-200">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-900">{fromLocation.city}</span>
                        <span className="text-xs text-gray-400">({fromLocation.code})</span>
                        <ArrowRight className="w-3 h-3 text-gray-400 mx-1" />
                        <span className="text-sm font-semibold text-gray-900">{toLocation.city}</span>
                        <span className="text-xs text-gray-400">({toLocation.code})</span>
                        <span className="ml-2 text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
                            {formatDateForDisplay(activeSearchParams.departure)}
                        </span>
                    </div>
                    <div className="h-4 w-px bg-gray-300"></div>
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-900">{toLocation.city}</span>
                        <span className="text-xs text-gray-400">({toLocation.code})</span>
                        <ArrowRight className="w-3 h-3 text-gray-400 mx-1" />
                        <span className="text-sm font-semibold text-gray-900">{fromLocation.city}</span>
                        <span className="text-xs text-gray-400">({fromLocation.code})</span>
                        <span className="ml-2 text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full">
                            {formatDateForDisplay(activeSearchParams.returnDate)}
                        </span>
                    </div>
                </div>
            </div>

            {/* Main Content - Both flights in rows */}
            <div className="p-6 space-y-6">
                {/* Departure Flight */}
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <div className="bg-blue-100 p-1 rounded">
                            <ArrowRight className="w-3 h-3 text-blue-600" />
                        </div>
                        <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider">DEPARTURE FLIGHT</p>
                    </div>
                    <div className="w-full">
                        <FlightRow flight={departureFlight} type="departure" />
                    </div>
                </div>

                {/* Return Flight */}
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <div className="bg-green-100 p-1 rounded">
                            <ArrowLeft className="w-3 h-3 text-green-600" />
                        </div>
                        <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider">RETURN FLIGHT</p>
                    </div>
                    <div className="w-full">
                        <FlightRow flight={returnFlight} type="return" />
                    </div>
                </div>
            </div>

            {/* Amenities & Baggage */}
            <div className="px-6 py-3 bg-gray-50/80 border-t border-gray-200">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        {/* Refundable Status */}
                        <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${departureFlight.isRefundable ? 'bg-green-500' : 'bg-red-500'}`} />
                            <span className="text-xs text-gray-700">
                                {departureFlight.isRefundable ? 'Refundable' : 'Non-refundable'}
                            </span>
                        </div>

                        {/* Baggage */}
                        {departureFlight.baggage?.checkin && (
                            <div className="flex items-center gap-1.5">
                                <Luggage className="w-4 h-4 text-gray-500" />
                                <span className="text-xs text-gray-700">{departureFlight.baggage.checkin}</span>
                            </div>
                        )}

                        {/* Cabin Baggage */}
                        {departureFlight.baggage?.cabin && (
                            <div className="flex items-center gap-1.5">
                                <Briefcase className="w-4 h-4 text-gray-500" />
                                <span className="text-xs text-gray-700">Cabin: {departureFlight.baggage.cabin}</span>
                            </div>
                        )}

                        {/* Amenities */}
                        <div className="flex items-center gap-2">
                            <Wifi className="w-4 h-4 text-gray-400" />
                            <Coffee className="w-4 h-4 text-gray-400" />
                        </div>
                    </div>

                    {/* Fare Options Badge */}
                    {(departureFlight.fareOptions || returnFlight.fareOptions) && (
                        <div className="flex items-center gap-1">
                            <span className="text-xs text-blue-600">Multiple fare options available</span>
                            <span className="text-blue-400">·</span>
                            <span className="text-xs text-blue-600 font-medium">Click select to view</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Footer with Price and Actions */}
            <div className="flex items-center justify-between px-6 py-4 bg-white border-t border-gray-200">
                <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-gray-900">
                        {currency || '₹'} {totalFare?.toLocaleString()}
                    </span>
                    <span className="text-xs text-gray-500">per adult</span>
                    <span className="text-xs text-gray-400 ml-2">Total for round trip</span>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => onViewDetails(departureFlight)} 
                        className="px-4 py-2 text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 border border-gray-200 rounded-lg hover:border-blue-200 transition-colors"
                    >
                        Details
                        <ChevronDown className="w-4 h-4" />
                    </button>

                    <button
                        onClick={isSelected ? onDeselect : onSelect}
                        className={`px-8 py-2.5 rounded-lg font-semibold text-sm transition-all min-w-[100px] ${isSelected
                                ? 'bg-gray-900 text-white hover:bg-gray-800'
                                : 'bg-red-500 hover:bg-red-600 text-white shadow-sm hover:shadow-md'
                            }`}
                    >
                        {isSelected ? 'Selected ✓' : 'Select'}
                    </button>
                </div>
            </div>
        </div>
    );
}