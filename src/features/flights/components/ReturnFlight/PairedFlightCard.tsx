import { Plane, Luggage, Wifi, Coffee, Briefcase, Clock, MapPin } from 'lucide-react';
import { Flight, LocationInfo } from '../../types/types.returnFlight';

interface PairedFlightCardProps {
    flight: Flight;
    type: 'onward' | 'return';
    isSelected: boolean;
    onSelect: () => void;
    onViewDetails: (flight: Flight) => void;
    fromLocation: LocationInfo;
    toLocation: LocationInfo;
}

export default function FlightCard({
    flight,
    type,
    isSelected,
    onSelect,
    onViewDetails,
    fromLocation,
    toLocation,
}: PairedFlightCardProps) {

    const formatDuration = (minutes: number) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}m`;
    };

    const getStopsText = (stops: number) => {
        if (stops === 0) return 'Non-stop';
        if (stops === 1) return '1 Stop';
        return `${stops} Stops`;
    };

    const formatTime = (timeString: string) => {
        try {
            const date = new Date(timeString);
            return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
        } catch {
            return timeString;
        }
    };

    const formatDate = (dateString: string) => {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
        } catch {
            return dateString;
        }
    };

    const accentColor = type === 'onward' ? 'blue' : 'green';
    const iconBg = type === 'onward' ? 'bg-blue-50' : 'bg-green-50';
    const selectedBorder = type === 'onward' ? 'border-blue-500' : 'border-green-500';
    const selectedShadow = type === 'onward' ? 'shadow-[0_8px_30px_rgba(59,130,246,0.13)]' : 'shadow-[0_8px_30px_rgba(34,197,94,0.13)]';

    return (
        <div className={`bg-white rounded-xl overflow-hidden transition-all duration-200 ease-in-out font-['DM_Sans'] cursor-pointer hover:shadow-md ${isSelected
                ? `border-2 ${selectedBorder} ${selectedShadow}`
                : 'border border-gray-200 shadow-[0_1px_6px_rgba(0,0,0,0.06)]'
            }`}>
            <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');`}</style>

            {/* Selected top stripe */}
            <div className={`h-1 ${isSelected ? `bg-gradient-to-r from-${accentColor}-500 to-${accentColor}-400` : 'bg-transparent'}`} />

            {/* Main content */}
            <div className="p-4">
                {/* Airline and Flight Info */}
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full ${iconBg} flex items-center justify-center flex-shrink-0`}>
                            <Plane size={18} className={`text-${accentColor}-600`} style={{ transform: type === 'return' ? 'rotate(180deg)' : 'none' }} />
                        </div>
                        <div>
                            <div className="font-bold text-gray-900">{flight.airline}</div>
                            <div className="text-xs text-gray-500">{flight.flightNumber}</div>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-lg font-bold text-gray-900">{flight.class}</div>
                        <div className="text-xs text-gray-500">Class</div>
                    </div>
                </div>

                {/* Route Timeline */}
                <div className="relative mb-4">
                    {/* Departure */}
                    <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                            <div className="text-xl font-bold text-gray-900">{formatTime(flight.departure.time)}</div>
                            <div className="text-sm font-semibold text-gray-700">{flight.departure.airport}</div>
                            <div className="text-xs text-gray-400">{formatDate(flight.departure.date)}</div>
                            {flight.departure.terminal && (
                                <div className="text-xs text-gray-300">Terminal {flight.departure.terminal}</div>
                            )}
                        </div>

                        {/* Duration/Stops */}
                        <div className="flex-1 text-center">
                            <div className="text-xs text-gray-500 mb-1">{formatDuration(flight.duration)}</div>
                            <div className="relative h-0.5 bg-gray-200 w-full my-2">
                                <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full border-2 border-white shadow-[0_0_0_1.5px_${flight.stops === 0 ? '#22c55e' : '#f59e0b'}] ${flight.stops === 0 ? 'bg-green-500' : 'bg-amber-500'}`} />
                            </div>
                            <div className={`text-xs font-semibold ${flight.stops === 0 ? 'text-green-600' : 'text-amber-600'}`}>
                                {getStopsText(flight.stops)}
                            </div>
                        </div>

                        {/* Arrival */}
                        <div className="flex-1 text-right">
                            <div className="text-xl font-bold text-gray-900">{formatTime(flight.arrival.time)}</div>
                            <div className="text-sm font-semibold text-gray-700">{flight.arrival.airport}</div>
                            <div className="text-xs text-gray-400">{formatDate(flight.arrival.date)}</div>
                            {flight.arrival.terminal && (
                                <div className="text-xs text-gray-300">Terminal {flight.arrival.terminal}</div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Baggage Info */}
                {flight.baggage && (
                    <div className="flex items-center gap-4 mb-3 pt-2 border-t border-gray-100">
                        {flight.baggage.checkin && (
                            <div className="flex items-center gap-1.5 text-xs text-gray-600">
                                <Luggage size={14} className="text-gray-400" />
                                Checked: {flight.baggage.checkin}
                            </div>
                        )}
                        {flight.baggage.cabin && (
                            <div className="flex items-center gap-1.5 text-xs text-gray-600">
                                <Briefcase size={14} className="text-gray-400" />
                                Cabin: {flight.baggage.cabin}
                            </div>
                        )}
                        <div className="flex gap-1.5 ml-auto">
                            <Wifi size={14} className="text-gray-300" />
                            <Coffee size={14} className="text-gray-300" />
                        </div>
                    </div>
                )}

                {/* Fare Options Indicator */}
                {flight.fareOptions && flight.fareOptions.length > 1 && (
                    <div className="mb-3 p-2 bg-amber-50 rounded-lg">
                        <p className="text-xs text-amber-700 font-medium">
                            {flight.fareOptions.length} fare options available
                        </p>
                    </div>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <div>
                        <div className="flex items-baseline gap-1">
                            <span className="text-xl font-bold text-gray-900">
                                {flight.currency || '₹'} {flight.price?.toLocaleString()}
                            </span>
                            <span className="text-xs text-gray-400">per adult</span>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onViewDetails(flight);
                            }}
                            className="px-3 py-1.5 text-sm font-semibold text-blue-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"
                        >
                            Details
                        </button>

                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onSelect();
                            }}
                            className={`px-4 py-1.5 text-sm font-bold text-white rounded-lg transition-all ${isSelected
                                    ? 'bg-gray-800 hover:bg-gray-700'
                                    : `bg-gradient-to-r from-${accentColor}-500 to-${accentColor}-600 shadow-md hover:shadow-lg`
                                }`}
                        >
                            {isSelected ? 'Selected' : 'Select'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}