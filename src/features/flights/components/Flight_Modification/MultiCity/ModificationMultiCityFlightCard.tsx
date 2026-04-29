// ModificationMultiCityFlightCard.tsx
import React, { useState } from 'react';

const formatCurrency = (amount: number) => {
    return `₹ ${amount?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

interface ModificationMultiCityFlightCardProps {
    flight: any;
    currentPrice: number;
    isSelected: boolean;
    onSelect: () => void;
}

const ModificationMultiCityFlightCard: React.FC<ModificationMultiCityFlightCardProps> = ({
    flight,
    currentPrice,
    isSelected,
    onSelect
}) => {
    const [expandedSegment, setExpandedSegment] = useState<number | null>(null);

    return (
        <div
            onClick={onSelect}
            className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${isSelected
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300'
                } ${flight.isRecommended ? 'relative' : ''}`}
        >
            {flight.isRecommended && (
                <div className="absolute -top-3 left-4">
                    <span className="bg-green-500 text-white text-xs px-2 py-0.5 rounded-full">
                        Recommended
                    </span>
                </div>
            )}

            {/* Flight Header */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                    <div>
                        <p className="font-bold text-lg">{flight.airline}</p>
                        <p className="text-sm text-gray-600">{flight.code}</p>
                    </div>
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {flight.cabinClass?.replace('_', ' ') || 'Economy'}
                    </span>
                    <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                        Multi-City • {flight.segments?.length || 0} Flights
                    </span>
                </div>
                <div className="text-right">
                    <p className="text-2xl font-bold text-green-600">
                        {formatCurrency(flight.price)}
                    </p>
                    <p className="text-xs text-gray-500">per person</p>
                    {flight.price < currentPrice && (
                        <p className="text-xs text-green-600">Save {formatCurrency(currentPrice - flight.price)}</p>
                    )}
                    {flight.price > currentPrice && (
                        <p className="text-xs text-orange-600">Extra {formatCurrency(flight.price - currentPrice)}</p>
                    )}
                </div>
            </div>

            {/* All Flight Segments */}
            <div className="space-y-4">
                {flight.segments && flight.segments.map((segment: any, idx: number) => (
                    <div key={idx} className={`relative ${idx < flight.segments.length - 1 ? 'mb-4' : ''}`}>
                        {/* Segment Number Badge */}
                        <div className="flex items-center justify-between mb-2">
                            <span className={`text-xs font-semibold px-2 py-1 rounded ${
                                idx === 0 ? 'bg-blue-100 text-blue-700' :
                                idx === flight.segments.length - 1 ? 'bg-green-100 text-green-700' :
                                'bg-purple-100 text-purple-700'
                            }`}>
                                {idx === 0 ? 'Departure' : idx === flight.segments.length - 1 ? 'Arrival' : `Flight ${idx + 1}`}
                            </span>
                            <span className="text-xs text-gray-500">{segment.date}</span>
                        </div>

                        {/* Flight Path */}
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <p className="text-xl font-bold">{segment.departureTime}</p>
                                <p className="text-sm font-semibold">{segment.from}</p>
                                <p className="text-xs text-gray-600">{segment.fromCity || ''}</p>
                            </div>
                            <div className="flex-1 text-center px-4">
                                <p className="text-sm text-gray-600">{segment.duration}</p>
                                <div className="relative py-2">
                                    <div className="w-full h-px bg-gray-300"></div>
                                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-2">
                                        <span className="text-xs text-gray-500">✈️</span>
                                    </div>
                                </div>
                                <p className="text-xs text-gray-500">{segment.stops === 0 ? 'Direct' : `${segment.stops} Stop`}</p>
                            </div>
                            <div className="flex-1 text-right">
                                <p className="text-xl font-bold">{segment.arrivalTime}</p>
                                <p className="text-sm font-semibold">{segment.to}</p>
                                <p className="text-xs text-gray-600">{segment.toCity || ''}</p>
                            </div>
                        </div>

                        {/* Expand/Collapse Button for Segment Details */}
                        {segment.subSegments && segment.subSegments.length > 0 && (
                            <div className="mt-2">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setExpandedSegment(expandedSegment === idx ? null : idx);
                                    }}
                                    className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                                >
                                    {expandedSegment === idx ? '▼ Less Details' : '▶ More Details'}
                                </button>
                            </div>
                        )}

                        {/* Expanded Segment Details */}
                        {expandedSegment === idx && segment.subSegments && segment.subSegments.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-gray-200">
                                <p className="text-xs font-semibold text-gray-700 mb-2">Flight Details:</p>
                                {segment.subSegments.map((subSeg: any, subIdx: number) => (
                                    <div key={subIdx} className="mb-2">
                                        <div className="text-sm flex items-center gap-2 text-gray-600">
                                            <span className="font-medium">{subSeg.fromCode}</span>
                                            <span>→</span>
                                            <span className="font-medium">{subSeg.toCode}</span>
                                            <span className="text-xs text-gray-400">
                                                {subSeg.departureTime} - {subSeg.arrivalTime}
                                            </span>
                                        </div>
                                        <div className="text-xs text-gray-400 ml-4">
                                            Duration: {Math.floor(subSeg.duration / 60)}h {subSeg.duration % 60}m
                                            {subSeg.flightNumber && ` • Flight: ${subSeg.flightNumber}`}
                                        </div>
                                        {subIdx < segment.subSegments.length - 1 && subSeg.layover && (
                                            <div className="text-xs text-orange-600 mt-1 ml-4">
                                                Layover: {Math.floor(subSeg.layover / 60)}h {subSeg.layover % 60}m in {subSeg.to} ({subSeg.toCode})
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Layover Information between segments */}
                        {idx < flight.segments.length - 1 && segment.nextSegmentLayover && (
                            <div className="mt-3 text-center">
                                <div className="inline-block bg-orange-50 px-3 py-1 rounded-full">
                                    <span className="text-xs text-orange-700">
                                        Layover: {segment.nextSegmentLayover.duration} in {segment.nextSegmentLayover.city} ({segment.nextSegmentLayover.code})
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Total Journey Summary */}
            <div className="mt-4 pt-3 border-t border-gray-200">
                <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Duration:</span>
                    <span className="font-semibold">{flight.totalDuration}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                    <span className="text-gray-600">Total Stops:</span>
                    <span className="font-semibold">{flight.totalStops}</span>
                </div>
            </div>

            {/* Flight Key */}
            {flight.flightKey && (
                <div className="mt-2 text-xs text-gray-400">
                    Flight Key: {flight.flightKey}
                </div>
            )}
        </div>
    );
};

export default ModificationMultiCityFlightCard;