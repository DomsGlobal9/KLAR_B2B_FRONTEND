// InternationalMultiCity.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlaneTakeoff, PlaneLanding } from 'lucide-react';

interface InternationalCityAirport {
    city: string;
    airportCode: string;
    time: string;
    date: string;
    day: string;
}

interface InternationalFlightLeg {
    legIndex: number;
    flightKey: string;
    airline: string;
    airlineCode: string;
    flightNumber: string;
    cabinClass: string;
    from: InternationalCityAirport;
    to: InternationalCityAirport;
    stops: number;
    duration: string;
    price: number;
}

interface InternationalItinerary {
    itineraryKey: string;
    totalPrice: number;
    legs: InternationalFlightLeg[];
}

interface SearchParams {
    tripType: string;
    from?: string;
    to?: string;
    departureDate?: string;
    returnDate?: string;
    travelers: string;
    class: string;
    fareType: string;
    travelerDetails?: {
        adults: number;
        children: number;
        infants: number;
        total: number;
    };
    segments?: Array<{
        from: string;
        fromCode: string;
        to: string;
        toCode: string;
        departureDate: string;
    }>;
}

interface InternationalMultiCityProps {
    itineraries: InternationalItinerary[];
    searchParams: SearchParams | null;
    cities: Array<{ from: string; to: string; date: string }>;
    onBack: () => void;
    onSelectItinerary: (itinerary: InternationalItinerary) => void;
    isSelecting?: string | null;
}

const InternationalMultiCity: React.FC<InternationalMultiCityProps> = ({
    itineraries,
    searchParams,
    cities,
    onBack,
    onSelectItinerary,
    isSelecting,
}) => {

    const getTravellerDisplay = () => {
        if (!searchParams?.travelerDetails) return '1 Adult';
        const { adults, children, infants } = searchParams.travelerDetails;
        const parts = [];
        if (adults > 0) parts.push(`${adults} Adult${adults > 1 ? 's' : ''}`);
        if (children > 0) parts.push(`${children} Child${children > 1 ? 'ren' : ''}`);
        if (infants > 0) parts.push(`${infants} Infant${infants > 1 ? 's' : ''}`);
        return parts.join(' • ') || '1 Adult';
    };

    const formatDate = (dateStr: string) => {
        if (!dateStr) return '';
        try {
            const date = new Date(dateStr);
            return date.toLocaleDateString('en-US', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            });
        } catch {
            return dateStr;
        }
    };

    const getStopDisplay = (stops: number) => {
        if (stops === 0) return 'Non-stop';
        return `${stops} Stop${stops > 1 ? 's' : ''}`;
    };

    const getCabinDisplay = (cabinClass: string) => {
        const cabinMap: Record<string, string> = {
            'ECONOMY': 'Economy',
            'PREMIUM_ECONOMY': 'Premium Economy',
            'BUSINESS': 'Business',
            'FIRST': 'First Class'
        };
        return cabinMap[cabinClass] || cabinClass;
    };

    const formatPrice = (price: number) => {
        return `₹ ${price.toLocaleString('en-IN')}`;
    };

    const renderAirlineLogo = (airlineCode: string, airline: string) => {
        const airlineLogo = airlineCode ? `/airline-logos/${airlineCode}.png` : null;

        if (airlineLogo) {
            return (
                <img
                    src={airlineLogo}
                    alt={airline}
                    className="w-6 h-6 sm:w-8 sm:h-8 object-contain rounded-lg"
                    onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        const parent = e.currentTarget.parentElement;
                        if (parent) {
                            const fallback = document.createElement('span');
                            fallback.className = 'text-xs font-bold text-blue-600';
                            fallback.textContent = airlineCode || airline?.substring(0, 2) || 'NA';
                            parent.appendChild(fallback);
                        }
                    }}
                />
            );
        }

        return (
            <span className="text-xs font-bold text-blue-600">
                {airlineCode || airline?.substring(0, 2) || 'NA'}
            </span>
        );
    };

    const renderFlightLeg = (leg: InternationalFlightLeg, legIndex: number, showDivider: boolean = true) => {
        return (
            <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center space-x-2">
                        <span className="text-[8px] sm:text-[10px] font-bold text-[#060E49] uppercase">
                            Leg {legIndex + 1}
                        </span>
                        {renderAirlineLogo(leg.airlineCode, leg.airline)}
                        <span className="font-semibold text-gray-800 text-[10px] sm:text-xs">
                            {leg.airline}
                        </span>
                    </div>
                    <span className="text-[6px] sm:text-[7px] bg-blue-100 text-blue-700 px-1 sm:px-1.5 py-0.5 rounded-full font-medium">
                        {getCabinDisplay(leg.cabinClass)}
                    </span>
                </div>

                <div className="flex items-center space-x-1 mb-1 sm:mb-1.5">
                    <span className="text-[8px] sm:text-[9px] text-gray-600">{leg.flightNumber}</span>
                    <span className="text-gray-400 text-[8px] sm:text-[9px]">•</span>
                    <span className="text-[8px] sm:text-[9px] text-gray-500">{leg.flightKey}</span>
                </div>

                <div className="mb-0.5">
                    <div className="flex items-center gap-1">
                        <PlaneTakeoff size={12} className="text-[#060E49]" />
                        <div className="font-bold text-gray-800 text-xs sm:text-sm">{leg.from.time}</div>
                    </div>
                    <div className="text-[8px] sm:text-[9px] text-gray-500 font-medium pl-5">
                        {leg.from.airportCode} • {leg.from.city}
                    </div>
                    <div className="text-[6px] sm:text-[7px] text-gray-400 pl-5">{leg.from.day}, {leg.from.date}</div>
                </div>

                <div className="relative my-0.5 sm:my-1">
                    <div className="border-t border-gray-300"></div>
                    <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-0.5 sm:px-1">
                        <div className="text-center">
                            <div className="text-[8px] sm:text-[9px] text-gray-400">{leg.duration}</div>
                            <div className="text-[6px] sm:text-[7px] text-[#EF4444]">{getStopDisplay(leg.stops)}</div>
                        </div>
                    </div>
                </div>

                <div className="text-right mb-0.5 sm:mb-1">
                    <div className="flex items-center justify-end gap-1">
                        <div className="font-bold text-gray-800 text-xs sm:text-sm">{leg.to.time}</div>
                        <PlaneLanding size={12} className="text-[#060E49]" />
                    </div>
                    <div className="text-[8px] sm:text-[9px] text-gray-500 font-medium pr-5">
                        {leg.to.airportCode} • {leg.to.city}
                    </div>
                    <div className="text-[6px] sm:text-[7px] text-gray-400 pr-5">{leg.to.day}, {leg.to.date}</div>
                </div>

                {showDivider && (
                    <div className="border-t border-gray-200 my-2 sm:my-3"></div>
                )}
            </div>
        );
    };

    const handleSelect = (itinerary: InternationalItinerary) => {
        onSelectItinerary(itinerary);
    };

    return (
        <>
            {/* Header - Route & Trip Details */}
            <div className="bg-white rounded-xl shadow-lg p-3 sm:p-4 mb-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 sm:space-x-3">
                        <button
                            className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
                            onClick={onBack}
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2.5}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                                />
                            </svg>
                        </button>

                        <div className="flex items-center space-x-1">
                            <span
                                className="font-bold tracking-normal text-base sm:text-xl"
                                style={{
                                    fontFamily: 'Playfair Display, serif',
                                    fontWeight: 700,
                                    color: '#060E49'
                                }}
                            >
                                {cities[0]?.from || 'From'}
                            </span>
                            <span className="font-bold text-base sm:text-xl text-[#060E49]">→</span>
                            <span
                                className="font-bold tracking-normal text-base sm:text-xl"
                                style={{
                                    fontFamily: 'Playfair Display, serif',
                                    fontWeight: 700,
                                    color: '#060E49'
                                }}
                            >
                                {cities[cities.length - 1]?.to || 'To'}
                            </span>
                        </div>
                    </div>

                    <div className="text-right">
                        <div className="text-[10px] sm:text-xs text-gray-500">{searchParams?.class || 'Economy'}</div>
                        <div className="text-[10px] sm:text-xs text-gray-500">{getTravellerDisplay()}</div>
                    </div>
                </div>

                <div className="mt-2 pt-2 border-t border-gray-100">
                    <div className="flex flex-wrap items-center gap-1 text-[10px] sm:text-xs text-gray-500">
                        {cities.map((city, index) => (
                            <React.Fragment key={index}>
                                <span className="font-medium text-gray-700">
                                    {city.from} → {city.to}
                                </span>
                                <span className="text-gray-400">{formatDate(city.date)}</span>
                                {index < cities.length - 1 && (
                                    <span className="text-gray-300">•</span>
                                )}
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            </div>

            {/* International Itineraries */}
            <div className="space-y-3 sm:space-y-4">
                {itineraries.map((itinerary) => {
                   const isSelected = isSelecting === itinerary.itineraryKey;

                    return (
                        <div key={itinerary.itineraryKey} className="bg-white rounded-xl border border-[#0A2662] shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                            <div className="p-2 sm:p-3">
                                {itinerary.legs.map((leg, index) => (
                                    <React.Fragment key={leg.flightKey || index}>
                                        {renderFlightLeg(leg, index, index < itinerary.legs.length - 1)}
                                    </React.Fragment>
                                ))}

                                <div className="border-t border-gray-200 my-1 sm:my-2"></div>

                                <div className="flex items-center justify-between">
                                    <div className="text-[8px] sm:text-[9px] text-gray-500">Total Price</div>
                                    <div className="text-right">
                                        <div className="font-bold text-[#EF4444] text-sm sm:text-base">
                                            {formatPrice(itinerary.totalPrice)}
                                        </div>
                                        <div className="text-[6px] sm:text-[7px] text-gray-400">PER ADULT</div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => handleSelect(itinerary)}
                                    disabled={isSelecting === itinerary.itineraryKey}
                                    className={`w-full mt-1 sm:mt-2 ${isSelecting === itinerary.itineraryKey
                                            ? 'bg-gray-400 cursor-not-allowed'
                                            : 'bg-[#060E49] hover:bg-blue-700'
                                        } text-white py-1 sm:py-1.5 rounded-md text-[8px] sm:text-[9px] font-medium transition-colors`}
                                >
                                    {isSelecting === itinerary.itineraryKey ? 'Selecting...' : 'Select'}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </>
    );
};

export default InternationalMultiCity;