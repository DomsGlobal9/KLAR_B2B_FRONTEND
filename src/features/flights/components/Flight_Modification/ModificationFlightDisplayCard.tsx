// ModificationFlightDisplayCard.tsx
import React, { useState } from 'react';

const formatCurrency = (amount: number) => {
    return `₹ ${amount?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

interface ModificationFlightDisplayCardProps {
    flight: any;
    currentPrice: number;
    isSelected: boolean;
    onSelect: () => void;
}

const ModificationFlightDisplayCard: React.FC<ModificationFlightDisplayCardProps> = ({
    flight,
    currentPrice,
    isSelected,
    onSelect
}) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const renderJourneyTypeSpecific = () => {
        switch (flight.journeyType) {
            case 'round':
                return renderRoundTripContent();
            case 'multi':
                return renderMultiCityContent();
            default:
                return renderOneWayContent();
        }
    };

    const renderOneWayContent = () => (
        <>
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
                        <div key={idx} className="text-sm flex items-center gap-2 text-gray-600 mb-1">
                            <span className="font-medium">{seg.fromCode}</span>
                            <span>→</span>
                            <span className="font-medium">{seg.toCode}</span>
                            <span className="text-xs text-gray-400">
                                {seg.departureTime} - {seg.arrivalTime}
                            </span>
                            {idx < flight.segments.length - 1 && (
                                <span className="text-xs text-gray-400 ml-2">
                                    (Layover in {seg.to})
                                </span>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </>
    );

    const renderRoundTripContent = () => (
        <>
            {/* Outbound Flight */}
            <div className="mb-4 pb-3 border-b border-gray-200">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded">Outbound</span>
                    <span className="text-xs text-gray-500">{flight.outbound?.date}</span>
                </div>
                <div className="flex items-center justify-between">
                    <div className="flex-1">
                        <p className="text-lg font-bold">{flight.outbound?.departureTime}</p>
                        <p className="text-sm font-semibold">{flight.outbound?.from}</p>
                    </div>
                    <div className="flex-1 text-center px-2">
                        <p className="text-xs text-gray-600">{flight.outbound?.duration}</p>
                        <div className="relative py-1">
                            <div className="w-full h-px bg-gray-300"></div>
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-2">
                                <span className="text-xs text-gray-500">✈️</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex-1 text-right">
                        <p className="text-lg font-bold">{flight.outbound?.arrivalTime}</p>
                        <p className="text-sm font-semibold">{flight.outbound?.to}</p>
                    </div>
                </div>
            </div>

            {/* Return Flight */}
            {flight.return && (
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded">Return</span>
                        <span className="text-xs text-gray-500">{flight.return?.date}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="flex-1">
                            <p className="text-lg font-bold">{flight.return?.departureTime}</p>
                            <p className="text-sm font-semibold">{flight.return?.from}</p>
                        </div>
                        <div className="flex-1 text-center px-2">
                            <p className="text-xs text-gray-600">{flight.return?.duration}</p>
                            <div className="relative py-1">
                                <div className="w-full h-px bg-gray-300"></div>
                                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-2">
                                    <span className="text-xs text-gray-500">✈️</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex-1 text-right">
                            <p className="text-lg font-bold">{flight.return?.arrivalTime}</p>
                            <p className="text-sm font-semibold">{flight.return?.to}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Stops Information */}
            {flight.stops && flight.stops !== 'Non Stop' && (
                <div className="mt-3 pt-2 text-xs text-gray-500">
                    {flight.stops} • Total Duration: {flight.duration}
                </div>
            )}
        </>
    );

    const renderMultiCityContent = () => (
        <>
            {flight.segments && flight.segments.map((segment: any, idx: number) => (
                <div key={idx} className={`mb-3 ${idx < flight.segments.length - 1 ? 'pb-3 border-b border-gray-200' : ''}`}>
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-purple-600 bg-purple-50 px-2 py-1 rounded">
                            Flight {idx + 1}
                        </span>
                        <span className="text-xs text-gray-500">{segment.date}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="flex-1">
                            <p className="text-lg font-bold">{segment.departureTime}</p>
                            <p className="text-sm font-semibold">{segment.from}</p>
                            <p className="text-xs text-gray-600">{segment.fromCity || ''}</p>
                        </div>
                        <div className="flex-1 text-center px-2">
                            <p className="text-xs text-gray-600">{segment.duration}</p>
                            <div className="relative py-1">
                                <div className="w-full h-px bg-gray-300"></div>
                                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-2">
                                    <span className="text-xs text-gray-500">✈️</span>
                                </div>
                            </div>
                            <p className="text-xs text-gray-500">{segment.stops === 0 ? 'Direct' : `${segment.stops} Stop`}</p>
                        </div>
                        <div className="flex-1 text-right">
                            <p className="text-lg font-bold">{segment.arrivalTime}</p>
                            <p className="text-sm font-semibold">{segment.to}</p>
                            <p className="text-xs text-gray-600">{segment.toCity || ''}</p>
                        </div>
                    </div>
                    
                    {idx < flight.segments.length - 1 && segment.layover && (
                        <div className="mt-2 text-center">
                            <span className="text-xs text-orange-600 bg-orange-50 px-2 py-1 rounded">
                                Layover: {segment.layover.duration} in {segment.layover.city} ({segment.layover.code})
                            </span>
                        </div>
                    )}
                </div>
            ))}
        </>
    );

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
                    {flight.stops && flight.stops !== 'Non Stop' && flight.journeyType !== 'round' && (
                        <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded">
                            {flight.stops}
                        </span>
                    )}
                    {flight.journeyType === 'round' && flight.return && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                            Round Trip
                        </span>
                    )}
                    {flight.journeyType === 'multi' && (
                        <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                            Multi-City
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

            {/* Journey Type Specific Content */}
            {renderJourneyTypeSpecific()}

            {/* Flight Key (for debugging) */}
            {flight.flightKey && (
                <div className="mt-2 text-xs text-gray-400">
                    Flight Key: {flight.flightKey}
                </div>
            )}
        </div>
    );
};

export default ModificationFlightDisplayCard;