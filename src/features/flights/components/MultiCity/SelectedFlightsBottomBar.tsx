// MultiCity/SelectedFlightsBottomBar.tsx
import React from 'react';
import { Plane, ChevronRight, CheckCircle } from 'lucide-react';
import { FlightOption, FlightSegment } from '../../types/types.multiCityFlight';

interface SelectedFlightsBottomBarProps {
    segments: FlightSegment[];
    selectedFlights: Map<number, FlightOption>;
    totalPrice: number;
    onBookNow: () => void;
    getFlightPrice: (flight: FlightOption) => number;
    currentSegment: number;
    onSegmentClick?: (index: number) => void;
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

    const selectedCount = Array.from(selectedFlights.values()).filter(Boolean).length;
    const totalSegments = segments.length;
    const allSelected = selectedCount === totalSegments;

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                {/* Selected Flights Summary */}
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                            <CheckCircle className={`w-5 h-5 ${selectedCount === totalSegments ? 'text-green-500' : 'text-blue-500'}`} />
                            <span className="font-semibold text-gray-900">
                                {selectedCount} of {totalSegments} Segments Selected
                            </span>
                        </div>
                        <span className="text-sm text-gray-500">
                            • Total {formatCurrency(totalPrice)}
                        </span>
                    </div>

                    <button
                        onClick={onBookNow}
                        disabled={!allSelected}
                        className={`px-8 py-3 rounded-lg font-bold transition-all ${allSelected
                                ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white hover:shadow-lg hover:scale-105'
                                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                            }`}
                    >
                        Book Now
                    </button>
                </div>

                {/* Flight Segments Carousel */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300">
                    {segments.map((segment, index) => {
                        const flight = selectedFlights.get(index);
                        const isSelected = !!flight;
                        const isCurrent = currentSegment === index;

                        return (
                            <React.Fragment key={index}>
                                {index > 0 && (
                                    <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
                                )}

                                <button
                                    onClick={() => onSegmentClick?.(index)}
                                    className={`
                    flex-shrink-0 flex items-center gap-3 p-3 rounded-lg border-2 transition-all
                    ${isCurrent ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}
                    ${!isSelected && 'opacity-60'}
                  `}
                                >
                                    {/* Segment Indicator */}
                                    <div className={`
                    w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                    ${isSelected
                                            ? 'bg-green-500 text-white'
                                            : isCurrent
                                                ? 'bg-blue-500 text-white'
                                                : 'bg-gray-200 text-gray-600'
                                        }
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
                                        ) : (
                                            <div className="text-xs text-orange-500 font-medium">
                                                Select flight
                                            </div>
                                        )}
                                    </div>

                                    {/* Price */}
                                    {flight && (
                                        <div className="text-right">
                                            <div className="font-bold text-gray-900">
                                                {formatCurrency(getFlightPrice(flight))}
                                            </div>
                                            <div className="text-xs text-green-600">
                                                Selected
                                            </div>
                                        </div>
                                    )}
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