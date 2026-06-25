// DomesticMultiCity.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface FlightSegment {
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
    stops: number;
    duration: string;
    price: number;
}

interface RouteData {
    legIndex: number;
    flights: FlightSegment[];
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

interface DomesticMultiCityProps {
    flightsData: RouteData[];
    searchParams: SearchParams | null;
    cities: Array<{ from: string; to: string; date: string }>;
    onBack: () => void;
    onSelectFlight: (flight: FlightSegment) => void;
    isSelecting?: string | null;
}

const DomesticMultiCity: React.FC<DomesticMultiCityProps> = ({
    flightsData,
    searchParams,
    cities,
    onBack,
    onSelectFlight,
    isSelecting,
}) => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<number>(0);
    const [expandedFlight, setExpandedFlight] = useState<string | null>(null);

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

    const renderAirlineLogo = (airlineCode: string, airline: string) => {
        const airlineLogo = airlineCode ? `/airline-logos/${airlineCode}.png` : null;

        if (airlineLogo) {
            return (
                <img
                    src={airlineLogo}
                    alt={airline}
                    className="w-10 h-10 object-contain rounded-lg"
                    onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        const parent = e.currentTarget.parentElement;
                        if (parent) {
                            const fallback = document.createElement('span');
                            fallback.className = 'text-sm font-bold text-blue-600';
                            fallback.textContent = airlineCode || airline?.substring(0, 2) || 'NA';
                            parent.appendChild(fallback);
                        }
                    }}
                />
            );
        }

        return (
            <span className="text-sm font-bold text-blue-600">
                {airlineCode || airline?.substring(0, 2) || 'NA'}
            </span>
        );
    };

    const getFilteredFlights = () => {
        const route = flightsData.find(r => r.legIndex === activeTab);
        if (route && route.flights && Array.isArray(route.flights)) {
            return route.flights;
        }
        if (flightsData[activeTab] && flightsData[activeTab].flights) {
            return flightsData[activeTab].flights;
        }
        return [];
    };

    const toggleFlightDetails = (flightKey: string) => {
        setExpandedFlight(expandedFlight === flightKey ? null : flightKey);
    };

    const currentFlights = getFilteredFlights();

    return (
        <>
            {/* Header - Route & Trip Details */}
            <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 mb-4">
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
                                className="font-bold tracking-normal text-xl sm:text-2xl"
                                style={{
                                    fontFamily: 'Playfair Display, serif',
                                    fontWeight: 700,
                                    color: '#060E49'
                                }}
                            >
                                {cities[0]?.from || 'From'}
                            </span>
                            <span className="font-bold text-xl sm:text-2xl text-[#060E49]">→</span>
                            <span
                                className="font-bold tracking-normal text-xl sm:text-2xl"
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
                        <div className="text-xs text-gray-500">{searchParams?.class || 'Economy'}</div>
                        <div className="text-xs text-gray-500">{getTravellerDisplay()}</div>
                    </div>
                </div>

                {/* Trip Details */}
                <div className="mt-3 pt-3 border-t border-gray-100">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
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

            {/* Route Tabs */}
            <div className="flex flex-nowrap gap-1 sm:gap-2 mb-4 overflow-x-auto pb-1">
                {cities.map((city, index) => {
                    const route = flightsData.find(r => r.legIndex === index);
                    const flightCount = route?.flights?.length ||
                        (flightsData[index]?.flights?.length || 0);

                    return (
                        <button
                            key={index}
                            onClick={() => setActiveTab(index)}
                            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap flex-shrink-0 ${activeTab === index
                                    ? 'bg-[#060E49] text-white shadow-md'
                                    : 'bg-white text-gray-600 hover:bg-gray-100 shadow-sm'
                                }`}
                        >
                            <span className="font-semibold">{city.from}</span>
                            <span className="mx-1">→</span>
                            <span className="font-semibold">{city.to}</span>
                            <span className="ml-1 text-[10px] opacity-75">
                                ({flightCount})
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Flight Cards */}
            <div className="space-y-3 sm:space-y-4">
                {currentFlights.length === 0 ? (
                    <div className="bg-white rounded-xl p-8 text-center shadow-lg">
                        <div className="text-4xl mb-3">🛫</div>
                        <p className="text-gray-600">No flights available for this route</p>
                        <p className="text-xs text-gray-400 mt-1">Try selecting a different route or date</p>
                    </div>
                ) : (
                    currentFlights.map((flight, index) => {
                        const isExpanded = expandedFlight === flight.flightKey;
                        const stopsText = flight.stops === 0 ? 'Non-stop' : `${flight.stops} Stop${flight.stops > 1 ? 's' : ''}`;
                        const uniqueKey = `${flight.flightKey}-${flight.airlineCode}-${flight.from.airportCode}-${flight.to.airportCode}-${flight.from.time}-${index}`;

                        return (
                            <div
                                key={uniqueKey}
                                className="bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300"
                            >
                                <div className="p-3 sm:p-5">
                                    {/* Airline & Flight Info */}
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center space-x-2">
                                            {renderAirlineLogo(flight.airlineCode, flight.airline)}
                                            <div>
                                                <div className="font-semibold text-gray-800 text-sm sm:text-base">
                                                    {flight.airline}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {flight.flightNumber}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <span className="text-[10px] sm:text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full font-medium">
                                                {flight.cabinClass}
                                            </span>
                                            {flight.stops === 0 && (
                                                <span className="text-[10px] sm:text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full font-medium">
                                                    Direct
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Route Info */}
                                    <div className="flex items-center justify-between py-2">
                                        <div className="flex-1">
                                            <div className="font-bold text-gray-800 text-lg sm:text-xl">
                                                {flight.from.time}
                                            </div>
                                            <div className="text-xs text-gray-600 font-medium">
                                                {flight.from.airportCode}
                                            </div>
                                            <div className="text-[10px] text-gray-400">
                                                {flight.from.city}
                                            </div>
                                            <div className="text-[10px] text-gray-400">
                                                {flight.from.date}
                                            </div>
                                        </div>

                                        <div className="flex-1 text-center px-2">
                                            <div className="text-xs text-gray-500 font-medium">
                                                {flight.duration}
                                            </div>
                                            <div className="relative my-2">
                                                <div className="border-t border-gray-300 w-full"></div>
                                                <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
                                                    <div className="w-2 h-2 bg-[#EF4444] rounded-full"></div>
                                                </div>
                                            </div>
                                            <div className="text-[10px] text-[#EF4444] font-medium">
                                                {stopsText}
                                            </div>
                                        </div>

                                        <div className="flex-1 text-right">
                                            <div className="font-bold text-gray-800 text-lg sm:text-xl">
                                                {flight.to.time}
                                            </div>
                                            <div className="text-xs text-gray-600 font-medium">
                                                {flight.to.airportCode}
                                            </div>
                                            <div className="text-[10px] text-gray-400">
                                                {flight.to.city}
                                            </div>
                                            <div className="text-[10px] text-gray-400">
                                                {flight.to.date}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Price & Action */}
                                    <div className="mt-3 pt-3 border-t border-gray-100">
                                        <div className="flex items-center justify-between">
                                            <button
                                                onClick={() => toggleFlightDetails(flight.flightKey)}
                                                className="text-xs text-[#B01616] hover:underline flex items-center"
                                            >
                                                {isExpanded ? 'Hide Details ▲' : 'Flight Details ▼'}
                                            </button>

                                            <div className="flex items-center space-x-3">
                                                <div className="text-right">
                                                    <div className="font-bold text-[#EF4444] text-lg sm:text-xl">
                                                        ₹ {flight.price.toLocaleString()}
                                                    </div>
                                                    <div className="text-[10px] text-gray-400">PER ADULT</div>
                                                </div>
                                                <button
                                                    onClick={() => onSelectFlight(flight)}
                                                    disabled={isSelecting === flight.flightKey}
                                                    className={`bg-[#060E49] hover:bg-blue-800 text-white px-4 sm:px-6 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors shadow-md hover:shadow-lg ${isSelecting === flight.flightKey ? 'opacity-50 cursor-not-allowed' : ''
                                                        }`}
                                                >
                                                    {isSelecting === flight.flightKey ? 'Selecting...' : 'Select'}
                                                </button>
                                            </div>
                                        </div>

                                        {isExpanded && (
                                            <div className="mt-3 pt-3 border-t border-gray-100">
                                                <div className="grid grid-cols-2 gap-2 text-xs">
                                                    <div>
                                                        <span className="text-gray-500">Flight Key:</span>
                                                        <span className="ml-1 text-gray-700">{flight.flightKey}</span>
                                                    </div>
                                                    <div>
                                                        <span className="text-gray-500">Airline Code:</span>
                                                        <span className="ml-1 text-gray-700">{flight.airlineCode}</span>
                                                    </div>
                                                    <div>
                                                        <span className="text-gray-500">Departure Day:</span>
                                                        <span className="ml-1 text-gray-700">{flight.from.day}</span>
                                                    </div>
                                                    <div>
                                                        <span className="text-gray-500">Arrival Day:</span>
                                                        <span className="ml-1 text-gray-700">{flight.to.day}</span>
                                                    </div>
                                                    <div className="col-span-2">
                                                        <span className="text-gray-500">Route:</span>
                                                        <span className="ml-1 text-gray-700">
                                                            {flight.from.city} ({flight.from.airportCode}) → {flight.to.city} ({flight.to.airportCode})
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Flight Count Summary */}
            <div className="mt-4 text-center text-xs text-gray-500">
                Showing {currentFlights.length} flight{currentFlights.length > 1 ? 's' : ''} for {cities[activeTab]?.from} → {cities[activeTab]?.to}
            </div>
        </>
    );
};

export default DomesticMultiCity;