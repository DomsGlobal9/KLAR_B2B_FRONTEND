// ModificationRoundTripFlightCard.tsx
import React, { useState } from 'react';

const formatCurrency = (amount: number) => {
    return `₹ ${amount?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

interface ModificationRoundTripFlightCardProps {
    flight: any;
    currentPrice: number;
    isSelected: boolean;
    onSelect: () => void;
}

const ModificationRoundTripFlightCard: React.FC<ModificationRoundTripFlightCardProps> = ({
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
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        Round Trip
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

            {/* Outbound Flight */}
            <div className="mb-4 pb-3 border-b border-gray-200">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded">Outbound</span>
                    <span className="text-xs text-gray-500">{flight.outbound?.date}</span>
                </div>
                <div className="flex items-center justify-between">
                    <div className="flex-1">
                        <p className="text-xl font-bold">{flight.outbound?.departureTime}</p>
                        <p className="text-sm font-semibold">{flight.outbound?.from}</p>
                        <p className="text-xs text-gray-600">{flight.outbound?.fromCity || ''}</p>
                    </div>
                    <div className="flex-1 text-center px-4">
                        <p className="text-sm text-gray-600">{flight.outbound?.duration}</p>
                        <div className="relative py-2">
                            <div className="w-full h-px bg-gray-300"></div>
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-2">
                                <span className="text-xs text-gray-500">✈️</span>
                            </div>
                        </div>
                        <p className="text-xs text-gray-500">{flight.outbound?.stops || 'Direct'}</p>
                    </div>
                    <div className="flex-1 text-right">
                        <p className="text-xl font-bold">{flight.outbound?.arrivalTime}</p>
                        <p className="text-sm font-semibold">{flight.outbound?.to}</p>
                        <p className="text-xs text-gray-600">{flight.outbound?.toCity || ''}</p>
                    </div>
                </div>
            </div>

            {/* Return Flight */}
            {flight.return && (
                <div className="mb-3">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded">Return</span>
                        <span className="text-xs text-gray-500">{flight.return?.date}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="flex-1">
                            <p className="text-xl font-bold">{flight.return?.departureTime}</p>
                            <p className="text-sm font-semibold">{flight.return?.from}</p>
                            <p className="text-xs text-gray-600">{flight.return?.fromCity || ''}</p>
                        </div>
                        <div className="flex-1 text-center px-4">
                            <p className="text-sm text-gray-600">{flight.return?.duration}</p>
                            <div className="relative py-2">
                                <div className="w-full h-px bg-gray-300"></div>
                                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-2">
                                    <span className="text-xs text-gray-500">✈️</span>
                                </div>
                            </div>
                            <p className="text-xs text-gray-500">{flight.return?.stops || 'Direct'}</p>
                        </div>
                        <div className="flex-1 text-right">
                            <p className="text-xl font-bold">{flight.return?.arrivalTime}</p>
                            <p className="text-sm font-semibold">{flight.return?.to}</p>
                            <p className="text-xs text-gray-600">{flight.return?.toCity || ''}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Total Journey Info */}
            <div className="mt-3 pt-2 text-xs text-gray-500">
                Total Duration: {flight.duration} • {flight.stops || 'Direct Flight'}
            </div>

            {/* Toggle Button for Detailed Information */}
            <div className="mt-2 pt-2">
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

            {/* Detailed Information */}
            {isExpanded && (
                <div className="mt-3 pt-3 border-t border-gray-200">
                    {/* Outbound Segments */}
                    {flight.outbound?.segments && flight.outbound.segments.length > 0 && (
                        <div className="mb-3">
                            <p className="text-xs font-semibold text-gray-700 mb-2">Outbound Flight Details:</p>
                            {flight.outbound.segments.map((seg: any, idx: number) => (
                                <div key={idx} className="text-sm text-gray-600 mb-1 ml-2">
                                    <span className="font-medium">{seg.fromCode}</span> → 
                                    <span className="font-medium">{seg.toCode}</span>
                                    <span className="text-xs text-gray-400 ml-2">
                                        {seg.departureTime} - {seg.arrivalTime}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Return Segments */}
                    {flight.return?.segments && flight.return.segments.length > 0 && (
                        <div>
                            <p className="text-xs font-semibold text-gray-700 mb-2">Return Flight Details:</p>
                            {flight.return.segments.map((seg: any, idx: number) => (
                                <div key={idx} className="text-sm text-gray-600 mb-1 ml-2">
                                    <span className="font-medium">{seg.fromCode}</span> → 
                                    <span className="font-medium">{seg.toCode}</span>
                                    <span className="text-xs text-gray-400 ml-2">
                                        {seg.departureTime} - {seg.arrivalTime}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Flight Key */}
            {flight.flightKey && (
                <div className="mt-2 text-xs text-gray-400">
                    Flight Key: {flight.flightKey}
                </div>
            )}
        </div>
    );
};

export default ModificationRoundTripFlightCard;