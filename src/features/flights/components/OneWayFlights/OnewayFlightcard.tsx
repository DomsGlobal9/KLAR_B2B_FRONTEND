import React from "react";
import { Plane, ChevronDown, Clock, MapPin } from 'lucide-react';

interface FlightData {
    id: string;
    airline: string;
    airlineCode?: string;
    flightNumber: string;
    from: string;
    to: string;
    departureTime: string;
    arrivalTime: string;
    departureDate: string;
    arrivalDate: string;
    duration: string;
    durationMinutes?: number;
    stops: number;
    stopsDisplay?: string;
    viaCity?: string;
    price: number;
    class: string;
    refundable: boolean;
    baggage: string;
    displayDate?: string;
    departureDisplayDate?: string;
    arrivalDisplayDate?: string;
    flightId?: string;
    fareOptionsCount?: number;
    fareOptions?: {
        id: string;
        totalFare: number;
        [key: string]: any;
    }[];
    departure?: {
        airport: string;
        time: string;
        date: string;
    };
    arrival?: {
        airport: string;
        time: string;
        date: string;
    };
}

interface OneWayFlightCardProps {
    flight: FlightData;
    isSelected: boolean;
    onSelect: () => void;
    onDeselect: () => void;
    onViewDetails: () => void;
}

export default function OneWayFlightCard({
    flight,
    isSelected,
    onSelect,
    onDeselect,
    onViewDetails,
}: OneWayFlightCardProps) {

    // Get full city name from airport code
    const getCityName = (code: string) => {
        const cities: Record<string, string> = {
            'BOM': 'Mumbai',
            'DEL': 'Delhi',
            'BLR': 'Bengaluru',
            'HYD': 'Hyderabad',
            'MAA': 'Chennai',
            'CCU': 'Kolkata',
            'AMD': 'Ahmedabad',
            'GOI': 'Goa',
            'GOX': 'Goa (Mopa)',
            'IXC': 'Chandigarh',
            'JAI': 'Jaipur',
            'LKO': 'Lucknow',
            'IXJ': 'Jammu',
            'BBI': 'Bhubaneswar',
            'VGA': 'Vijayawada',
            'NMI': 'Mumbai', // Navi Mumbai? 
            'IXR': 'Ranchi',
        };
        return cities[code] || code;
    };

    // Get airline logo/icon
    const getAirlineIcon = () => {
        if (flight.airline.toLowerCase().includes('indigo')) return '🟡';
        if (flight.airline.toLowerCase().includes('air india')) return '🔴';
        if (flight.airline.toLowerCase().includes('akasa')) return '🟣';
        if (flight.airline.toLowerCase().includes('ai express')) return '🔵';
        if (flight.airline.toLowerCase().includes('spicejet')) return '🟠';
        if (flight.airline.toLowerCase().includes('vistara')) return '🟢';
        if (flight.airline.toLowerCase().includes('go first')) return '🟤';
        return '✈️';
    };

    // Get stop color based on number of stops
    const getStopColor = () => {
        if (flight.stops === 0) return 'text-green-600';
        if (flight.stops === 1) return 'text-orange-500';
        return 'text-red-500';
    };

    return (
        <div
            className={`bg-white rounded-xl border-2 p-6 transition-all ${isSelected
                ? 'border-red-500 shadow-lg ring-2 ring-red-100'
                : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                }`}
        >
            <div className="flex items-start justify-between">
                {/* Left Section - Airline Info */}
                <div className="flex items-start gap-4 w-56">
                    <div className="flex flex-col items-center">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-2xl">
                            {getAirlineIcon()}
                        </div>
                        <span className="text-xs font-semibold text-gray-700 mt-1">
                            {flight.airlineCode}
                        </span>
                    </div>
                    <div>
                        <p className="text-sm font-bold text-gray-900">{flight.airline}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{flight.flightNumber}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{flight.class}</p>
                    </div>
                </div>

                {/* Middle Section - Flight Route */}
                <div className="flex-1 flex items-center justify-center gap-8">
                    {/* Departure */}
                    <div className="text-center min-w-[120px]">
                        <p className="text-2xl font-bold text-gray-900">{flight.from}</p>
                        <p className="text-lg font-semibold text-gray-900 mt-1">{flight.departureTime}</p>
                        <p className="text-xs text-gray-500 mt-1">{flight.departureDisplayDate}</p>
                        <p className="text-xs font-medium text-gray-600 mt-1">
                            {getCityName(flight.from)}
                        </p>
                    </div>

                    {/* Duration & Stops */}
                    <div className="flex flex-col items-center px-4">
                        <div className="flex items-center gap-1 text-xs text-gray-600 mb-2">
                            <Clock className="w-3 h-3" />
                            <span>{flight.duration}</span>
                        </div>

                        <div className="relative w-32">
                            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-200"></div>
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                                <div className={`w-3 h-3 bg-white border-2 ${flight.stops === 0 ? 'border-green-500' :
                                    flight.stops === 1 ? 'border-orange-500' : 'border-red-500'
                                    } rounded-full`}></div>
                            </div>
                        </div>

                        <p className={`text-xs font-semibold mt-2 ${getStopColor()}`}>
                            {flight.stopsDisplay || (flight.stops === 0 ? 'Non-stop' : `${flight.stops} Stop${flight.stops > 1 ? 's' : ''}`)}
                        </p>
                        {flight.viaCity && flight.stops > 0 && (
                            <p className="text-xs text-gray-500 mt-0.5">via {flight.viaCity}</p>
                        )}

                        <div className="flex items-center gap-1 text-xs text-gray-500 mt-2">
                            <MapPin className="w-3 h-3" />
                            <span>{getCityName(flight.to)}</span>
                        </div>
                    </div>

                    {/* Arrival */}
                    <div className="text-center min-w-[120px]">
                        <p className="text-2xl font-bold text-gray-900">{flight.to}</p>
                        <p className="text-lg font-semibold text-gray-900 mt-1">{flight.arrivalTime}</p>
                        <p className="text-xs text-gray-500 mt-1">{flight.arrivalDisplayDate}</p>
                        <p className="text-xs font-medium text-gray-600 mt-1">
                            {getCityName(flight.to)}
                        </p>
                    </div>
                </div>

                {/* Right Section - Price & Actions */}
                <div className="flex flex-col items-end gap-3 w-56">
                    <div className="text-right">
                        <p className="text-3xl font-bold text-gray-900">
                            ₹ {flight.price.toLocaleString('en-IN')}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">PER ADULT</p>
                        {flight.fareOptionsCount && flight.fareOptionsCount > 0 && flight.fareOptions && flight.fareOptions.length > 0 && (
                            <p className="text-xs text-green-600 mt-1">
                                {flight.fareOptionsCount} fare options from ₹{Math.min(...flight.fareOptions.map(f => f.totalFare)).toLocaleString('en-IN')}
                            </p>
                        )}
                    </div>

                    <div className="flex gap-3 w-full">
                        <button
                            onClick={onViewDetails}
                            className="flex-1 px-4 py-2.5 border border-blue-600 text-blue-600 rounded-lg text-sm font-semibold hover:bg-blue-50 transition-colors"
                        >
                            Details
                        </button>
                        <button
                            onClick={isSelected ? onDeselect : onSelect}
                            className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${isSelected
                                ? 'bg-gray-900 text-white hover:bg-gray-800'
                                : 'bg-red-500 text-white hover:bg-red-600'
                                }`}
                        >
                            {isSelected ? 'Selected' : 'Select'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Bottom Section - Additional Info */}
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-6">
                    {/* Refund Status */}
                    <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${flight.refundable ? 'bg-green-500' : 'bg-yellow-500'}`} />
                        <span className="text-xs font-medium text-gray-700">
                            {flight.refundable ? 'REFUNDABLE' : 'NON-REFUNDABLE'}
                        </span>
                    </div>

                    {/* Baggage */}
                    <div className="flex items-center gap-1.5 text-gray-600">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                        <span className="text-xs">{flight.baggage}</span>
                    </div>

                    {/* Cabin Class */}
                    <div className="flex items-center gap-1.5 text-gray-600">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                        </svg>
                        <span className="text-xs">{flight.class}</span>
                    </div>

                    {/* Flight ID */}
                    {flight.flightId && (
                        <div className="flex items-center gap-1.5 text-gray-500">
                            <span className="text-xs">ID: {flight.flightId.split('_')[0]}</span>
                        </div>
                    )}
                </div>

                <button
                    onClick={onViewDetails}
                    className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1"
                >
                    View Flight Details
                    <ChevronDown className="w-3.5 h-3.5" />
                </button>
            </div>
        </div>
    );
}