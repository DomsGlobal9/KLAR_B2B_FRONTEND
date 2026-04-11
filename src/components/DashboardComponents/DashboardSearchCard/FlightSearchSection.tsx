import { useState, useRef, useEffect } from 'react';
import { Plane, MapPin, Calendar, Users, Search, ArrowRightLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import LocationAutocomplete from '@/features/flights/components/Common/LocationAutocomplete';
import TravelerDropdown from '@/features/flights/components/Common/TravelerDropdown';

interface FlightSearchSectionProps {
    onFlightSearch: ((params: any) => void) | undefined;
}

export default function FlightSearchSection({ onFlightSearch }: FlightSearchSectionProps) {
    const navigate = useNavigate();
    const today = new Date().toISOString().split('T')[0];

    const [tripType, setTripType] = useState<'oneway' | 'return' | 'multicity'>('oneway');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [departureDate, setDepartureDate] = useState(today);
    const [returnDate, setReturnDate] = useState('');
    const [adults, setAdults] = useState(1);
    const [children, setChildren] = useState(0);
    const [infants, setInfants] = useState(0);
    const [travelClass, setTravelClass] = useState('Economy');
    const [fareType, setFareType] = useState('Regular');
    const [showTravelerDropdown, setShowTravelerDropdown] = useState(false);
    const travelerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (travelerRef.current && !travelerRef.current.contains(e.target as Node)) {
                setShowTravelerDropdown(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const validateTravelerCounts = () => {
        if (children > adults || infants > adults) {
            return { isValid: false, error: 'Children/Infants cannot exceed adults' };
        }
        return { isValid: true, error: null };
    };

    const handleFlightSearch = () => {
        const extractCode = (loc: string) => {
            const match = loc.match(/\(([A-Z]{3})\)/);
            return match ? match[1] : loc.trim();
        };

        const routeInfos: any[] = [
            {
                fromCityOrAirport: { code: extractCode(from) },
                toCityOrAirport: { code: extractCode(to) },
                travelDate: departureDate,
            },
        ];
        if (tripType === 'return' && returnDate) {
            routeInfos.push({
                fromCityOrAirport: { code: extractCode(to) },
                toCityOrAirport: { code: extractCode(from) },
                travelDate: returnDate,
            });
        }

        const cabinClassMap: Record<string, string> = {
            'Economy': 'ECONOMY',
            'Premium Economy': 'PREMIUM_ECONOMY',
            'Business': 'BUSINESS',
            'First Class': 'FIRST',
        };

        const params = {
            tripType,
            from,
            to,
            departureDate,
            returnDate,
            travelers: `${adults + children + infants}`,
            class: cabinClassMap[travelClass] || 'ECONOMY',
            fareType,
            travelerDetails: { adults, children, infants, total: adults + children + infants },
            searchQuery: {
                cabinClass: cabinClassMap[travelClass] || 'ECONOMY',
                paxInfo: {
                    ADULT: adults.toString(),
                    CHILD: children.toString(),
                    INFANT: infants.toString(),
                },
                routeInfos,
                searchModifiers: { isDirectFlight: false, isConnectingFlight: true },
            },
        };

        sessionStorage.setItem('flightSearchParams', JSON.stringify(params));

        if (onFlightSearch) {
            onFlightSearch(params);
        }
    };

    const totalTravelers = adults + children + infants;
    const classPretty = travelClass;
    const inputWrapperClass = "bg-white rounded-xl flex items-center px-4 py-3 shadow-sm h-[52px] w-full relative border border-gray-200";

    return (
        <div className="flex-1 flex flex-col justify-between">
            {/* Trip Type Selector */}
            <div className="flex items-center gap-6 mb-6">
                {(['oneway', 'return', 'multicity'] as const).map((t) => (
                    <label
                        key={t}
                        className="flex items-center gap-2 cursor-pointer select-none"
                        onClick={() => setTripType(t)}
                    >
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${tripType === t ? 'border-blue-600' : 'border-gray-400'
                            }`}>
                            {tripType === t && <div className="w-2 h-2 bg-blue-600 rounded-full" />}
                        </div>
                        <span className={`text-sm font-medium ${tripType === t ? 'text-blue-600' : 'text-gray-700'
                            }`}>
                            {t === 'oneway' ? 'One Way' : t === 'return' ? 'Round Trip' : 'Multi City'}
                        </span>
                    </label>
                ))}
            </div>

            <div className="space-y-4">
                {/* From/To Row */}
                <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-center">
                    <div className="bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full border border-gray-200 hover:border-blue-400 transition-colors duration-200">
                        <LocationAutocomplete
                            value={from}
                            onChange={setFrom}
                            placeholder="Where from?"
                            className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full !px-4 !pl-11 rounded-xl"
                        />
                        <Plane className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                    </div>

                    <button
                        onClick={() => { const tmp = from; setFrom(to); setTo(tmp); }}
                        className="p-2.5 rounded-full bg-gray-100 hover:bg-blue-600 text-gray-600 hover:text-white shadow-sm transition-all duration-200 mx-auto"
                    >
                        <ArrowRightLeft className="w-4 h-4" />
                    </button>

                    <div className="bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full border border-gray-200 hover:border-blue-400 transition-colors duration-200">
                        <LocationAutocomplete
                            value={to}
                            onChange={setTo}
                            placeholder="Where to?"
                            className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full !px-4 !pl-11 rounded-xl"
                        />
                        <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                    </div>
                </div>

                {/* Dates and Travelers Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className={`${inputWrapperClass} hover:border-blue-400 transition-colors duration-200`}>
                        <Calendar className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
                        <input
                            type={departureDate ? "date" : "text"}
                            value={departureDate}
                            min={today}
                            onChange={(e) => setDepartureDate(e.target.value)}
                            onFocus={(e) => (e.target.type = "date")}
                            onBlur={(e) => {
                                if (!e.target.value) e.target.type = "text";
                            }}
                            placeholder="Depart"
                            className="w-full text-sm font-medium text-gray-700 bg-transparent focus:outline-none"
                        />
                    </div>

                    {tripType === 'return' ? (
                        <div className={`${inputWrapperClass} hover:border-blue-400 transition-colors duration-200`}>
                            <Calendar className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
                            <input
                                type={returnDate ? "date" : "text"}
                                value={returnDate}
                                min={departureDate || today}
                                onChange={(e) => setReturnDate(e.target.value)}
                                onFocus={(e) => (e.target.type = "date")}
                                onBlur={(e) => {
                                    if (!e.target.value) e.target.type = "text";
                                }}
                                placeholder="Return"
                                className="w-full text-sm font-medium text-gray-700 bg-transparent focus:outline-none"
                            />
                        </div>
                    ) : (
                        <div className="hidden md:block"></div>
                    )}

                    <div className={`${inputWrapperClass} relative hover:border-blue-400 transition-colors duration-200`} ref={travelerRef}>
                        <button
                            onClick={() => setShowTravelerDropdown(!showTravelerDropdown)}
                            className="w-full text-left flex items-center"
                        >
                            <Users className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
                            <span className="text-sm font-medium text-gray-700">
                                {totalTravelers} Pax · {classPretty}
                            </span>
                        </button>
                        {showTravelerDropdown && (
                            <div className="absolute top-14 left-0 mt-1 z-50">
                                <TravelerDropdown
                                    adults={adults}
                                    children={children}
                                    infants={infants}
                                    travelClass={travelClass}
                                    fareType={fareType}
                                    onAddAdult={() => setAdults((a) => Math.min(a + 1, 9))}
                                    onRemoveAdult={() => setAdults((a) => Math.max(a - 1, 1))}
                                    onAddChild={() => setChildren((c) => c + 1)}
                                    onRemoveChild={() => setChildren((c) => Math.max(c - 1, 0))}
                                    onAddInfant={() => setInfants((i) => i + 1)}
                                    onRemoveInfant={() => setInfants((i) => Math.max(i - 1, 0))}
                                    onClassChange={setTravelClass}
                                    onFareTypeChange={setFareType}
                                    onClose={() => setShowTravelerDropdown(false)}
                                    validateTravelerCounts={validateTravelerCounts}
                                    maxTravelers={9}
                                    minAdults={1}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="flex items-end justify-between mt-6">
                <div className="flex items-center gap-2 text-gray-500 text-[12px] font-medium tracking-wide">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    Live prices • Best deals guaranteed
                </div>
                <button
                    onClick={handleFlightSearch}
                    className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold flex items-center gap-2 px-8 py-3.5 rounded-xl shadow-lg transition-all duration-200 whitespace-nowrap"
                >
                    <Search className="w-4 h-4" />
                    Search Flights
                </button>
            </div>
        </div>
    );
}