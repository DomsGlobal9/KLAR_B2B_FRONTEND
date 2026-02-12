import React from "react";
import { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Calendar, Users, Plus, Minus, X, ArrowRightLeft } from 'lucide-react';
import LocationAutocomplete from './LocationAutocomplete';

interface Segment {
    from: string;
    to: string;
    date: string;
}

interface CommonSearchBarProps {
    onSearch: (params: any) => void;
    isLoading?: boolean;
    initialParams?: any;
    className?: string;
}

export default function CommonSearchBar({
    onSearch,
    isLoading = false,
    initialParams,
    className = '',
}: CommonSearchBarProps) {
    const [tripType, setTripType] = useState<'oneway' | 'return' | 'multicity'>(
        initialParams?.tripType || 'return'
    );

    // One Way / Return State
    const [from, setFrom] = useState(initialParams?.from || '');
    const [to, setTo] = useState(initialParams?.to || '');
    const [departureDate, setDepartureDate] = useState(initialParams?.departureDate || '');
    const [returnDate, setReturnDate] = useState(initialParams?.returnDate || '');

    // Multi City State
    const [segments, setSegments] = useState<Segment[]>(
        initialParams?.segments || [
            { from: '', to: '', date: '' },
            { from: '', to: '', date: '' },
        ]
    );

    // Travelers & Class State
    const [paxInfo, setPaxInfo] = useState({
        ADULT: initialParams?.paxInfo?.ADULT || 1,
        CHILD: initialParams?.paxInfo?.CHILD || 0,
        INFANT: initialParams?.paxInfo?.INFANT || 0,
    });
    const [cabinClass, setCabinClass] = useState(initialParams?.cabinClass || 'ECONOMY');
    const [showTravelerDropdown, setShowTravelerDropdown] = useState(false);
    const travelerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (travelerRef.current && !travelerRef.current.contains(event.target as Node)) {
                setShowTravelerDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleAddSegment = () => {
        if (segments.length < 5) {
            setSegments([...segments, { from: '', to: '', date: '' }]);
        }
    };

    const handleRemoveSegment = (index: number) => {
        if (segments.length > 2) {
            const newSegments = [...segments];
            newSegments.splice(index, 1);
            setSegments(newSegments);
        }
    };

    const updateSegment = (index: number, field: keyof Segment, value: string) => {
        const newSegments = [...segments];
        newSegments[index][field] = value;
        setSegments(newSegments);
    };

    const handleSearch = () => {
        const extractCode = (loc: string) => {
            const match = loc.match(/\(([A-Z]{3})\)/);
            return match ? match[1] : loc;
        };

        let routeInfos: any[] = [];

        if (tripType === 'multicity') {
            routeInfos = segments.map((seg) => ({
                fromCityOrAirport: { code: extractCode(seg.from) },
                toCityOrAirport: { code: extractCode(seg.to) },
                travelDate: seg.date,
            }));
        } else {
            routeInfos.push({
                fromCityOrAirport: { code: extractCode(from) },
                toCityOrAirport: { code: extractCode(to) },
                travelDate: departureDate,
            });

            if (tripType === 'return' && returnDate) {
                routeInfos.push({
                    fromCityOrAirport: { code: extractCode(to) },
                    toCityOrAirport: { code: extractCode(from) },
                    travelDate: returnDate,
                });
            }
        }

        const payload = {
            searchQuery: {
                cabinClass: cabinClass,
                paxInfo: {
                    ADULT: String(paxInfo.ADULT),
                    CHILD: String(paxInfo.CHILD),
                    INFANT: String(paxInfo.INFANT),
                },
                routeInfos,
                searchModifiers: {
                    isDirectFlight: false,
                    isConnectingFlight: true,
                },
            },
        };

        onSearch(payload);
    };

    const totalTravelers = paxInfo.ADULT + paxInfo.CHILD + paxInfo.INFANT;
    const travelersLabel = `${totalTravelers} Traveler${totalTravelers > 1 ? 's' : ''}, ${cabinClass.toLowerCase()}`;

    return (
        <div className={`w-full`}>
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                {/* Trip Type Selector */}
                <div className="flex bg-gray-50 border-b border-gray-200">
                    <button
                        onClick={() => setTripType('oneway')}
                        className={`px-6 py-4 text-sm font-semibold transition-colors flex items-center gap-2 ${tripType === 'oneway' ? 'text-blue-600 bg-white border-b-2 border-blue-600' : 'text-gray-600 hover:bg-gray-100'
                            }`}
                    >
                        One Way
                    </button>
                    <button
                        onClick={() => setTripType('return')}
                        className={`px-6 py-4 text-sm font-semibold transition-colors flex items-center gap-2 ${tripType === 'return' ? 'text-blue-600 bg-white border-b-2 border-blue-600' : 'text-gray-600 hover:bg-gray-100'
                            }`}
                    >
                        Round Trip
                    </button>
                    <button
                        onClick={() => setTripType('multicity')}
                        className={`px-6 py-4 text-sm font-semibold transition-colors flex items-center gap-2 ${tripType === 'multicity' ? 'text-blue-600 bg-white border-b-2 border-blue-600' : 'text-gray-600 hover:bg-gray-100'
                            }`}
                    >
                        Multi City
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {tripType === 'multicity' ? (
                        <div className="space-y-4">
                            {segments.map((segment, index) => (
                                <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end bg-gray-50 p-4 rounded-lg relative">
                                    <div className="md:col-span-5 space-y-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase">From</label>
                                        <LocationAutocomplete
                                            value={segment.from}
                                            onChange={(val) => updateSegment(index, 'from', val)}
                                            placeholder="Origin"
                                        />
                                    </div>
                                    <div className="md:col-span-1 flex justify-center pb-3">
                                        <ArrowRightLeft className="text-gray-400 w-5 h-5" />
                                    </div>
                                    <div className="md:col-span-5 space-y-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase">To</label>
                                        <LocationAutocomplete
                                            value={segment.to}
                                            onChange={(val) => updateSegment(index, 'to', val)}
                                            placeholder="Destination"
                                        />
                                    </div>
                                    <div className="md:col-span-1 space-y-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase">Date</label>
                                        <input
                                            type="date"
                                            value={segment.date}
                                            onChange={(e) => updateSegment(index, 'date', e.target.value)}
                                            className="w-full px-3 py-2.5 text-sm font-medium border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    {index > 1 && (
                                        <button
                                            onClick={() => handleRemoveSegment(index)}
                                            className="absolute -right-2 -top-2 bg-red-100 text-red-600 p-1 rounded-full shadow-sm hover:bg-red-200"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            ))}
                            <button
                                onClick={handleAddSegment}
                                disabled={segments.length >= 5}
                                className="flex items-center gap-2 text-blue-600 font-semibold text-sm hover:text-blue-700 disabled:text-gray-400"
                            >
                                <Plus className="w-4 h-4" />
                                Add City
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                            <div className="md:col-span-3 space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase">From</label>
                                <LocationAutocomplete
                                    value={from}
                                    onChange={setFrom}
                                    placeholder="Origin"
                                />
                            </div>
                            <div className="md:col-span-1 flex justify-center pb-3">
                                <ArrowRightLeft className="text-gray-400 w-5 h-5" />
                            </div>
                            <div className="md:col-span-3 space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase">To</label>
                                <LocationAutocomplete
                                    value={to}
                                    onChange={setTo}
                                    placeholder="Destination"
                                />
                            </div>
                            <div className="md:col-span-2 space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase">Departure</label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <input
                                        type="date"
                                        value={departureDate}
                                        onChange={(e) => setDepartureDate(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2.5 text-sm font-medium border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                            {tripType === 'return' && (
                                <div className="md:col-span-2 space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Return</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <input
                                            type="date"
                                            value={returnDate}
                                            onChange={(e) => setReturnDate(e.target.value)}
                                            className="w-full pl-10 pr-4 py-2.5 text-sm font-medium border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="flex flex-col md:flex-row gap-6 items-end pt-4 border-t border-gray-100">
                        {/* Travelers & Class */}
                        <div className="w-full md:w-80 relative" ref={travelerRef}>
                            <label className="text-xs font-bold text-gray-500 uppercase block mb-2">Travelers & Class</label>
                            <button
                                onClick={() => setShowTravelerDropdown(!showTravelerDropdown)}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg flex items-center justify-between text-sm font-medium bg-white hover:border-gray-300 transition-all"
                            >
                                <div className="flex items-center gap-2">
                                    <Users className="w-5 h-5 text-gray-400" />
                                    <span className="text-gray-900 capitalize">{travelersLabel}</span>
                                </div>
                            </button>

                            {showTravelerDropdown && (
                                <div className="absolute z-50 mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-2xl p-6">
                                    <div className="space-y-6">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <div className="font-bold text-gray-900">Adults</div>
                                                <div className="text-xs text-gray-500">12+ years</div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <button
                                                    onClick={() => setPaxInfo({ ...paxInfo, ADULT: Math.max(1, paxInfo.ADULT - 1) })}
                                                    className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-100"
                                                >
                                                    <Minus className="w-4 h-4" />
                                                </button>
                                                <span className="w-6 text-center font-bold">{paxInfo.ADULT}</span>
                                                <button
                                                    onClick={() => setPaxInfo({ ...paxInfo, ADULT: paxInfo.ADULT + 1 })}
                                                    className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-100"
                                                >
                                                    <Plus className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <div>
                                                <div className="font-bold text-gray-900">Children</div>
                                                <div className="text-xs text-gray-500">2-12 years</div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <button
                                                    onClick={() => setPaxInfo({ ...paxInfo, CHILD: Math.max(0, paxInfo.CHILD - 1) })}
                                                    className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-100"
                                                >
                                                    <Minus className="w-4 h-4" />
                                                </button>
                                                <span className="w-6 text-center font-bold">{paxInfo.CHILD}</span>
                                                <button
                                                    onClick={() => setPaxInfo({ ...paxInfo, CHILD: paxInfo.CHILD + 1 })}
                                                    className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-100"
                                                >
                                                    <Plus className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <div>
                                                <div className="font-bold text-gray-900">Infants</div>
                                                <div className="text-xs text-gray-500">Below 2 years</div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <button
                                                    onClick={() => setPaxInfo({ ...paxInfo, INFANT: Math.max(0, paxInfo.INFANT - 1) })}
                                                    className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-100"
                                                >
                                                    <Minus className="w-4 h-4" />
                                                </button>
                                                <span className="w-6 text-center font-bold">{paxInfo.INFANT}</span>
                                                <button
                                                    onClick={() => setPaxInfo({ ...paxInfo, INFANT: paxInfo.INFANT + 1 })}
                                                    className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-100"
                                                >
                                                    <Plus className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="pt-4 border-t border-gray-100">
                                            <div className="font-bold text-gray-900 mb-3 uppercase text-xs">Cabin Class</div>
                                            <div className="grid grid-cols-2 gap-2">
                                                {['ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS', 'FIRST_CLASS'].map((cls) => (
                                                    <button
                                                        key={cls}
                                                        onClick={() => setCabinClass(cls)}
                                                        className={`px-3 py-2 text-xs font-bold rounded-lg border-2 transition-all ${cabinClass === cls
                                                                ? 'bg-blue-600 border-blue-600 text-white'
                                                                : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                                                            }`}
                                                    >
                                                        {cls.replace('_', ' ')}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => setShowTravelerDropdown(false)}
                                            className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors mt-4 shadow-lg shadow-blue-200"
                                        >
                                            Apply
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={handleSearch}
                            disabled={isLoading}
                            className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-3 px-8 rounded-xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-blue-200 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                        >
                            {isLoading ? (
                                <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <Search className="w-5 h-5" />
                            )}
                            {isLoading ? 'Searching...' : 'Search Flights'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
