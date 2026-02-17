
import { Plane } from 'lucide-react';
import { FlightOption } from '../../types/types.multiCityFlight';

interface FlightCardProps {
    flight: FlightOption;
    isSelected: boolean;
    onSelect: () => void;
    onViewDetails: () => void;
    getFlightPrice: (flight: FlightOption) => number;
}

export default function FlightCard({
    flight,
    isSelected,
    onSelect,
    onViewDetails,
    getFlightPrice,
}: FlightCardProps) {
    return (
        <div
            className={`bg-white rounded-2xl p-6 shadow-sm border-2 transition-all ${isSelected
                ? 'border-blue-600 ring-4 ring-blue-50'
                : 'border-transparent hover:border-gray-200 hover:shadow-md'
                }`}
        >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center border border-gray-100">
                        <Plane className="w-6 h-6 text-gray-400" />
                    </div>
                    <div>
                        <div className="font-bold text-gray-900 uppercase tracking-tight">
                            {flight.airline?.name || 'Unknown Airline'}
                        </div>
                        <div className="text-xs font-bold text-blue-600">{flight.flightNumber}</div>
                    </div>
                </div>

                <div className="flex-1 flex items-center justify-between max-w-md mx-auto w-full">
                    <div className="text-center">
                        <div className="text-xl font-black text-gray-900">{flight.departure?.time}</div>
                        <div className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-relaxed">
                            {flight.departure?.airportCode}
                        </div>
                    </div>

                    <div className="flex-1 px-8 text-center">
                        <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
                            {Math.floor(flight.duration / 60)}h {flight.duration % 60}m
                        </div>
                        <div className="relative flex items-center justify-center">
                            <div className="w-full h-[2px] bg-gray-100"></div>
                            <div className="absolute w-2 h-2 bg-blue-600 rounded-full scale-110"></div>
                        </div>
                        <div className="text-[10px] font-bold text-blue-600 mt-1 uppercase tracking-widest">
                            {flight.stops === 0 ? 'Non-stop' : `${flight.stops} Stop${flight.stops > 1 ? 's' : ''}`}
                        </div>

                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onViewDetails();
                            }}
                            className="text-xs text-blue-600 font-semibold mt-2 hover:underline"
                        >
                            Flight Details
                        </button>
                    </div>

                    <div className="text-center">
                        <div className="text-xl font-black text-gray-900">{flight.arrival?.time}</div>
                        <div className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-relaxed">
                            {flight.arrival?.airportCode}
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between md:flex-col md:items-end gap-2 md:w-32">
                    <div className="text-right">
                        <div className="text-sm font-bold text-gray-400 leading-none">Price</div>
                        <div className="text-2xl font-black text-gray-900">
                            ₹{getFlightPrice(flight).toLocaleString()}
                        </div>
                    </div>
                    <button
                        onClick={onSelect}
                        className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${isSelected
                            ? 'bg-green-600 text-white shadow-lg shadow-green-100'
                            : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-100 hover:-translate-y-0.5'
                            }`}
                    >
                        {isSelected ? 'Selected' : 'Select'}
                    </button>
                </div>
            </div>
        </div>
    );
}
