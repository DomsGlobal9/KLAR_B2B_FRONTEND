import React from "react";
import { ArrowRight, Loader2, Plane, AlertCircle } from 'lucide-react';
import OneWayFlightCard from './OnewayFlightcard';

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

interface OneWayFlightListProps {
    flights: FlightData[];
    selectedFlight: FlightData | null;
    setSelectedFlight: (flight: FlightData | null) => void;
    fromLocation: string;
    toLocation: string;
    departureDate: string;
    isFetching: boolean;
    fetchError: string;
    setModalFlight: (flight: FlightData) => void;
    setShowFareOptionsModal: (show: boolean) => void;
    setShowFlightDetailsModal: (show: boolean) => void;
}

export default function OneWayFlightList({
    flights = [],
    selectedFlight,
    setSelectedFlight,
    fromLocation,
    toLocation,
    departureDate,
    isFetching,
    fetchError,
    setModalFlight,
    setShowFareOptionsModal,
    setShowFlightDetailsModal,
}: OneWayFlightListProps) {

    console.log('=== ONE WAY FLIGHT LIST ===');
    console.log('Flights received as props:', flights);
    console.log('Flights length:', flights.length);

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
            'NMI': 'Mumbai',
            'IXR': 'Ranchi',
        };
        return cities[code] || code;
    };

    // Format departure date for display
    const formattedDate = departureDate ? new Date(departureDate).toLocaleDateString('en-US', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    }).toUpperCase() : '';

    if (fetchError) {
        return (
            <div className="mb-6 p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-start gap-4">
                <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <div>
                    <h4 className="font-semibold text-red-800 mb-1">Error fetching flights</h4>
                    <p className="text-sm text-red-700">{fetchError}</p>
                </div>
            </div>
        );
    }

    if (isFetching) {
        return (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl shadow-sm border border-gray-100 mb-8">
                <div className="relative">
                    <Loader2 className="w-16 h-16 text-blue-600 animate-spin" />
                    <Plane className="w-6 h-6 text-blue-800 absolute top-5 left-5" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mt-6 mb-2">Searching for the best fares</h3>
                <p className="text-gray-500 text-center max-w-md">
                    We're comparing hundreds of flights from {getCityName(fromLocation)} to {getCityName(toLocation)} to find you the best deals...
                </p>
            </div>
        );
    }


    if (flights.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl shadow-sm border border-gray-100 mb-8">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <Plane className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No flights found</h3>
                <p className="text-gray-500 text-center max-w-md mb-6">
                    We couldn't find any flights from {getCityName(fromLocation)} to {getCityName(toLocation)} on {formattedDate}.
                </p>
                <div className="flex gap-4">
                    <button className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">
                        Modify Search
                    </button>
                    <button className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors">
                        View Nearby Dates
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="mb-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-gray-500">From</span>
                            <span className="text-lg font-bold text-gray-900">{getCityName(fromLocation)}</span>
                            <span className="text-sm text-gray-600">({fromLocation})</span>
                        </div>
                        <ArrowRight className="w-5 h-5 text-gray-400" />
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-gray-500">To</span>
                            <span className="text-lg font-bold text-gray-900">{getCityName(toLocation)}</span>
                            <span className="text-sm text-gray-600">({toLocation})</span>
                        </div>
                    </div>
                </div>
                <div className="bg-gray-900 text-white px-4 py-2 rounded-lg">
                    <span className="text-sm font-semibold">{formattedDate}</span>
                </div>
            </div>

            {/* Results Summary */}
            <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-gray-600">
                    <span className="font-semibold text-gray-900">{flights.length}</span> flights found
                </p>
                <p className="text-sm text-gray-600">
                    Prices start from <span className="font-semibold text-gray-900">₹ {Math.min(...flights.map(f => f.price)).toLocaleString('en-IN')}</span>
                </p>
            </div>

            {/* Flight Cards */}
            <div className="space-y-4">
                {flights.map((flight) => (
                    <OneWayFlightCard
                        key={flight.id}
                        flight={flight}
                        isSelected={selectedFlight?.id === flight.id}
                        onSelect={() => {
                            setSelectedFlight(flight);
                            setModalFlight(flight);
                            setShowFareOptionsModal(true);
                        }}
                        onDeselect={() => setSelectedFlight(null)}
                        onViewDetails={() => {
                            setModalFlight(flight);
                            setShowFlightDetailsModal(true);
                        }}
                    />
                ))}
            </div>
        </div>
    );
}