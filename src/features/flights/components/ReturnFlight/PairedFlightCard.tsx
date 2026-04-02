import { Plane, ArrowRight, ArrowLeft, Luggage, Wifi, Coffee, Briefcase } from 'lucide-react';
import { Flight, LocationInfo, SearchParams } from '../../types/types.returnFlight';
import { formatDateForDisplay } from '../../utils/utils';

interface PairedFlightCardProps {
    departureFlight: Flight;
    returnFlight: Flight;
    totalFare: number;
    currency: string;
    isSelected: boolean;
    onSelect: () => void;
    onDeselect: () => void;
    onViewDetails: (flight: Flight) => void;
    fromLocation: LocationInfo;
    toLocation: LocationInfo;
    activeSearchParams: SearchParams;
}

export default function PairedFlightCard({
    departureFlight,
    returnFlight,
    totalFare,
    currency,
    isSelected,
    onSelect,
    onDeselect,
    onViewDetails,
    fromLocation,
    toLocation,
    activeSearchParams,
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
            return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
        } catch {
            return dateString;
        }
    };

    const FlightRow = ({ flight, type }: { flight: Flight; type: 'departure' | 'return' }) => {
        const isReturn = type === 'return';
        const accentColor = isReturn ? 'text-green-600' : 'text-blue-600';
        const iconBg = isReturn ? 'bg-green-50' : 'bg-blue-50';

        return (
            <div className="flex items-center justify-between">

                {/* Airline */}
                <div className="flex items-center gap-2 min-w-[140px]">
                    <div className={`w-8 h-8 rounded-full ${iconBg} flex items-center justify-center flex-shrink-0`}>
                        <Plane size={14} className={accentColor} style={{ transform: isReturn ? 'rotate(180deg)' : 'none' }} />
                    </div>
                    <div>
                        <div className="text-xs font-bold text-gray-900">{flight.airline}</div>
                        <div className="text-[10.5px] text-gray-400">{flight.flightNumber} · {flight.class}</div>
                    </div>
                </div>

                {/* Departure time */}
                <div className="text-center min-w-[84px]">
                    <div className="text-lg font-extrabold text-gray-900 leading-none">{formatTime(flight.departure.time)}</div>
                    <div className="text-xs font-bold text-gray-700 mt-0.5">{flight.departure.airport}</div>
                    <div className="text-[10px] text-gray-400 mt-px">{formatDate(flight.departure.date)}</div>
                    {flight.departure.terminal && (
                        <div className="text-[10px] text-gray-300 mt-px">T-{flight.departure.terminal}</div>
                    )}
                </div>

                {/* Duration / stops */}
                <div className="text-center min-w-[90px] px-2">
                    <div className="text-[10.5px] text-gray-400 mb-1">{formatDuration(flight.duration)}</div>
                    <div className="relative h-0.5 bg-gray-200 mx-auto w-4/5">
                        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full border-2 border-white shadow-[0_0_0_1.5px_${flight.stops === 0 ? '#22c55e' : '#f59e0b'}] ${flight.stops === 0 ? 'bg-green-500' : 'bg-amber-500'}`} />
                    </div>
                    <div className={`text-[10px] font-semibold mt-1 ${flight.stops === 0 ? 'text-green-500' : 'text-amber-500'}`}>
                        {getStopsText(flight.stops)}
                    </div>
                </div>

                {/* Arrival time */}
                <div className="text-center min-w-[84px]">
                    <div className="text-lg font-extrabold text-gray-900 leading-none">{formatTime(flight.arrival.time)}</div>
                    <div className="text-xs font-bold text-gray-700 mt-0.5">{flight.arrival.airport}</div>
                    <div className="text-[10px] text-gray-400 mt-px">{formatDate(flight.arrival.date)}</div>
                    {flight.arrival.terminal && (
                        <div className="text-[10px] text-gray-300 mt-px">T-{flight.arrival.terminal}</div>
                    )}
                </div>

            </div>
        );
    };

    return (
        <div className={`bg-gray-50 rounded-2xl overflow-hidden transition-all duration-200 ease-in-out font-['DM_Sans'] ${
            isSelected 
                ? 'border-2 border-blue-500 shadow-[0_8px_30px_rgba(59,130,246,0.13)]' 
                : 'border border-gray-200 shadow-[0_1px_6px_rgba(0,0,0,0.06)]'
        }`}>
            <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');`}</style>

            {/* Selected top stripe */}
            <div className={`h-1 ${isSelected ? 'bg-gradient-to-r from-blue-500 to-blue-400' : 'bg-transparent'}`} />

            {/* Route header */}
            <div className="bg-gray-50 border-b border-gray-100 px-5 py-2.5 flex items-center gap-2 flex-wrap text-xs">
                <span className="font-bold text-gray-900">{fromLocation.city}</span>
                {/* <span className="text-gray-400">({fromLocation.code})</span> */}
                <ArrowRight size={12} className="text-gray-400" />
                <span className="font-bold text-gray-900">{toLocation.city}</span>
                {/* <span className="text-gray-400">({toLocation.code})</span> */}
                <span className="text-lg font-semibold text-black rounded-full px-1 py-0.5">
                    {formatDateForDisplay(activeSearchParams.departure)}
                </span>

                <span className="w-px h-[15px] bg-gray-200 mx-1" />

                <span className="font-bold text-gray-900">{toLocation.city}</span>
                {/* <span className="text-gray-400">({toLocation.code})</span> */}
                <ArrowRight size={12} className="text-gray-400" />
                <span className="font-bold text-gray-900">{fromLocation.city}</span>
                {/* <span className="text-gray-400">({fromLocation.code})</span> */}
                <span className="text-lg font-semibold text-black  rounded-full py-0.5">
                    {formatDateForDisplay(activeSearchParams.returnDate)}
                </span>

                <span>
                    {/* console.log(flight) */}
                    {  }
                </span>
            </div>

            {/* Flight rows */}
            <div className="px-5 py-2">

                {/* Departure section */}
                <div className="border-l-3 border-blue-600 pl-3.5">
                    <div className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wide text-blue-700 bg-blue-50 rounded-full px-2.5 py-0.5 mb-2.5">
                        <ArrowRight size={10} /> Departure
                    </div>
                    <FlightRow flight={departureFlight} type="departure" />
                </div>

                {/* Dashed divider */}
                <div className="border-t border-dashed border-gray-100" />

                {/* Return section */}
                <div className="border-l-3 border-green-600 pl-3.5">
                    <div className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wide text-green-700 bg-green-50 rounded-full px-2.5 py-0.5 mb-2.5">
                        <ArrowLeft size={10} /> Return
                    </div>
                    <FlightRow flight={returnFlight} type="return" />
                </div>

            </div>

            {/* Amenities bar */}
            <div className="bg-gray-50 border-t border-gray-100 px-5 py-2.5 flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-4 flex-wrap">


                    {departureFlight.baggage?.checkin && (
                        <div className="flex items-center gap-1.5 text-xs text-gray-700">
                            <Luggage size={14} className="text-gray-400" />
                            {departureFlight.baggage.checkin}
                        </div>
                    )}

                    {departureFlight.baggage?.cabin && (
                        <div className="flex items-center gap-1.5 text-xs text-gray-700">
                            <Briefcase size={14} className="text-gray-400" />
                            Cabin: {departureFlight.baggage.cabin}
                        </div>
                    )}

                    <div className="flex gap-1.5">
                        <Wifi size={14} className="text-gray-300" />
                        <Coffee size={14} className="text-gray-300" />
                    </div>
                </div>

                {(departureFlight.fareOptions || returnFlight.fareOptions) && (
                    <div className="flex items-center gap-1 text-[11.5px] text-blue-600">
                        <span>Multiple fare options available</span>
                        <span className="text-blue-300">·</span>
                        <span className="font-semibold">Click select to view</span>
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="border-t border-gray-100 px-5 py-3.5 flex items-center justify-between flex-wrap gap-2.5">
                <div>
                    <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-extrabold text-gray-900 tracking-tight">
                            {currency || '₹'} {totalFare?.toLocaleString()}
                        </span>
                        <span className="text-xs text-gray-400">per adult</span>
                    </div>
                    <div className="text-[11px] text-gray-400 mt-0.5">Total for round trip</div>
                </div>

                <div className="flex gap-2.5">
                    <button
                        onClick={() => onViewDetails(departureFlight)}
                        className="px-4 py-2 text-sm font-semibold text-blue-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all flex items-center gap-1.5"
                    >
                        Details
                    </button>

                    <button
                        onClick={isSelected ? onDeselect : onSelect}
                        className={`px-7 py-2 text-sm font-bold text-white border-none rounded-lg transition-all min-w-[100px] focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                            isSelected 
                                ? 'bg-gray-900 hover:bg-gray-800 focus:ring-gray-900' 
                                : 'bg-gradient-to-r from-red-500 to-red-600 shadow-[0_4px_14px_rgba(239,68,68,0.28)] hover:shadow-[0_6px_18px_rgba(239,68,68,0.35)] focus:ring-red-500'
                        }`}
                    >
                        {isSelected ? 'Selected' : 'Select'}
                    </button>
                </div>
            </div>

        </div>
    );
}