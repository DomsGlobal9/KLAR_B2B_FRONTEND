// ModificationOneWayFlightCard.tsx
import React, { useState } from 'react';

const formatCurrency = (amount: number) => {
    return `₹ ${amount?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

interface ModificationOneWayFlightCardProps {
    flight: any;
    currentPrice: number;
    isSelected: boolean;
    onSelect: () => void;
}

const ModificationOneWayFlightCard: React.FC<ModificationOneWayFlightCardProps> = ({
    flight,
    currentPrice,
    isSelected,
    onSelect
}) => {
    const [isExpanded, setIsExpanded] = useState(false);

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
                    {flight.stops && flight.stops !== 'Non Stop' && (
                        <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded">
                            {flight.stops}
                        </span>
                    )}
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

            {/* Flight Journey */}
            <div className="flex items-center justify-between">
                {/* Departure */}
                <div className="flex-1">
                    <p className="text-2xl font-bold">{flight.departureTime}</p>
                    <p className="text-sm font-semibold">{flight.from}</p>
                    <p className="text-xs text-gray-600">{flight.fromCity || ''}</p>
                    <p className="text-xs text-gray-500">{flight.departureDate} • {flight.departureDay}</p>
                </div>

                {/* Duration */}
                <div className="flex-1 text-center px-4">
                    <p className="text-sm text-gray-600">{flight.duration}</p>
                    <div className="relative py-2">
                        <div className="w-full h-px bg-gray-300"></div>
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-2">
                            <span className="text-xs text-gray-500">✈️</span>
                        </div>
                    </div>
                    <p className="text-xs text-gray-500">{flight.stops || 'Direct'}</p>
                </div>

                {/* Arrival */}
                <div className="flex-1 text-right">
                    <p className="text-2xl font-bold">{flight.arrivalTime}</p>
                    <p className="text-sm font-semibold">{flight.to}</p>
                    <p className="text-xs text-gray-600">{flight.toCity || ''}</p>
                    <p className="text-xs text-gray-500">{flight.arrivalDate} • {flight.arrivalDay}</p>
                </div>
            </div>

            {/* Toggle Button for Flight Details */}
            {flight.segments && flight.segments.length > 0 && (
                <div className="mt-3 pt-2">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsExpanded(!isExpanded);
                        }}
                        className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                    >
                        {isExpanded ? '▼ Less Details' : '▶ More Details'}
                    </button>
                </div>
            )}

            {/* Flight Details (Collapsible) */}
            {isExpanded && flight.segments && flight.segments.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-xs text-gray-500 mb-2">Flight Details:</p>
                    {flight.segments.map((seg: any, idx: number) => (
                        <div key={idx} className="mb-2">
                            <div className="text-sm flex items-center gap-2 text-gray-600">
                                <span className="font-medium">{seg.fromCode}</span>
                                <span>→</span>
                                <span className="font-medium">{seg.toCode}</span>
                                <span className="text-xs text-gray-400">
                                    {seg.departureTime} - {seg.arrivalTime}
                                </span>
                            </div>
                            <div className="text-xs text-gray-400 ml-4">
                                Duration: {Math.floor(seg.duration / 60)}h {seg.duration % 60}m
                                {seg.isInternational && ' • International Flight'}
                            </div>
                            {idx < flight.segments.length - 1 && (
                                <div className="text-xs text-orange-600 mt-1 ml-4">
                                    Layover: {Math.floor(seg.layover / 60)}h {seg.layover % 60}m in {seg.to} ({seg.toCode})
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Flight Key (for debugging) */}
            {flight.flightKey && (
                <div className="mt-2 text-xs text-gray-400">
                    Flight Key: {flight.flightKey}
                </div>
            )}
        </div>
    );
};

export default ModificationOneWayFlightCard;