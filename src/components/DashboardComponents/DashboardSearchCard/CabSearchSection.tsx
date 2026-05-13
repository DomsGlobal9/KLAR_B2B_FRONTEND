import { useState, useRef } from 'react';
import { MapPin, Calendar, Users, Briefcase, Search, ArrowLeftRight, ChevronDown, Minus, Plus, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import CabLocationAutocomplete from '@/features/cabs/components/CabLocationAutocomplete';

interface CabSearchSectionProps {
    // onSearch?: (params: any) => void;
}

export default function CabSearchSection({ }: CabSearchSectionProps) {
    const navigate = useNavigate();
    const [cabMode, setCabMode] = useState<'airport' | 'outstation' | 'local'>('airport');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [fromPoints, setFromPoints] = useState<{ lat: number, long: number, city?: string, country?: string } | null>(null);
    const [toPoints, setToPoints] = useState<{ lat: number, long: number, city?: string, country?: string } | null>(null);
    const [fromCity, setFromCity] = useState<string | undefined>(undefined);
    const [showGlobalError, setShowGlobalError] = useState(false);
    
    // Initialize with a date in the future (e.g., tomorrow at 10 AM)
    const getLocalISOString = (date: Date) => {
        const offset = date.getTimezoneOffset() * 60000;
        return new Date(date.getTime() - offset).toISOString().slice(0, 16);
    };

    const getDefaultDate = () => {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        d.setHours(10, 0, 0, 0);
        return getLocalISOString(d);
    };

    const [pickupDateRaw, setPickupDateRaw] = useState(getDefaultDate());
    const [returnDateRaw, setReturnDateRaw] = useState('');
    const pickupInputRef = useRef<HTMLInputElement>(null);
    const returnInputRef = useRef<HTMLInputElement>(null);
    const [focusedField, setFocusedField] = useState<string | null>(null);
    const [passengers, setPassengers] = useState(1);
    const [bags, setBags] = useState(2);
    const [showPaxDropdown, setShowPaxDropdown] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});

    const formatDateDisplay = (dateStr: string) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-GB', {
            weekday: 'short',
            day: '2-digit',
            month: 'short',
            year: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        }).replace(/,/g, '');
    };

    const inputWrapperClass = (fieldName: string) => `bg-white rounded-xl flex items-center px-4 py-3 shadow-sm h-[52px] w-full relative border transition-all ${
        focusedField === fieldName ? "border-blue-500 ring-2 ring-blue-50" : (errors[fieldName] && touched[fieldName] ? "border-red-300 bg-red-50" : "border-gray-100 hover:border-blue-400")
    }`;

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!from.trim()) newErrors.from = "Pickup location is required.";
        if (!to.trim()) newErrors.to = "Destination is required.";
        if (!fromPoints) newErrors.from = "Please select a location from the dropdown.";
        if (!toPoints) newErrors.to = "Please select a location from the dropdown.";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSearch = () => {
        setTouched({ from: true, to: true });
        const isValid = validate();
        if (isValid) {
            const searchParams = {
                journeyType: cabMode === 'airport' ? 'airport_transfer' : cabMode.toLowerCase(),
                tripType: (cabMode === 'outstation' && returnDateRaw) ? 'roundtrip' : 'oneway',
                pickupDate: pickupDateRaw.replace('T', ' '), // Format: 2025-05-24 10:00
                origin: fromPoints ? {
                    type: "location",
                    lat: fromPoints.lat.toString(),
                    long: fromPoints.long.toString(),
                    displayAddress: from,
                    address: {
                        city: fromPoints.city || "",
                        country: fromPoints.country || "India" // Default to India if not specified
                    }
                } : null,
                destination: toPoints ? {
                    type: "location",
                    lat: toPoints.lat.toString(),
                    long: toPoints.long.toString(),
                    displayAddress: to,
                    address: {
                        city: toPoints.city || "",
                        country: toPoints.country || "India"
                    }
                } : null,
                passengers,
                bags,
                from,
                to,
                returnDate: (cabMode === 'outstation' && returnDateRaw) ? returnDateRaw.replace('T', ' ') : undefined
            };
            sessionStorage.setItem('cabSearchParams', JSON.stringify(searchParams));
            navigate('/cabs/search');
        } else {
            setShowGlobalError(true);
        }
    };
    
    const handleSwap = (e: React.MouseEvent) => {
        e.stopPropagation();
        const temp = from;
        const tempCoords = fromPoints;
        const tempCity = fromCity;
        setFrom(to);
        setFromPoints(toPoints);
        setFromCity(undefined); // Reset city context on swap to be safe
        setTo(temp);
        setToPoints(tempCoords);
    };

    return (
        <div className="flex-1 flex flex-col mt-4 relative">
            {/* Global Error Toast */}
            {showGlobalError && (
                <div className="absolute -top-12 right-0 bg-red-100 border border-red-200 text-red-600 px-4 py-2 rounded-lg flex items-center gap-3 shadow-md z-50 animate-in slide-in-from-top-2 duration-300">
                    <span className="text-sm font-medium">Errors here</span>
                    <button onClick={() => setShowGlobalError(false)} className="hover:bg-red-200 p-0.5 rounded transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Cab Mode Selection */}
            <div className="flex items-center gap-6 mb-6">
                {[
                    { id: 'airport', label: 'Airport Transfers' },
                    { id: 'outstation', label: 'Outstation' },
                    { id: 'local', label: 'Local' }
                ].map((mode) => (
                    <label key={mode.id} className="flex items-center gap-2 cursor-pointer group">
                        <div className="relative flex items-center justify-center">
                            <input
                                type="radio"
                                name="cabMode"
                                checked={cabMode === mode.id}
                                onChange={() => setCabMode(mode.id as any)}
                                className="w-5 h-5 appearance-none border-2 border-gray-300 rounded-full checked:border-orange-500 transition-all cursor-pointer"
                            />
                            {cabMode === mode.id && (
                                <div className="absolute w-2.5 h-2.5 bg-orange-500 rounded-full" />
                            )}
                        </div>
                        <span className={`text-sm font-medium transition-colors ${cabMode === mode.id ? 'text-gray-900' : 'text-gray-500 group-hover:text-gray-700'}`}>
                            {mode.label}
                        </span>
                    </label>
                ))}
            </div>

            {/* Main Inputs Row 1: From & To */}
            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-0 items-start mb-4 relative z-[60]">
                <div className="flex flex-col gap-1 w-full">
                    <div className={inputWrapperClass('from')}>
                        <CabLocationAutocomplete 
                            value={from}
                            onFocus={() => setFocusedField('from')}
                            onBlur={() => setFocusedField(null)}
                            onChange={(val, details) => {
                                setFrom(val);
                                if (details) {
                                    setFromPoints(details);
                                    if (details.city) setFromCity(details.city);
                                }
                                if (touched.from) validate();
                            }}
                            placeholder="Where from?"
                        />
                    </div>
                    {errors.from && touched.from && (
                        <p className="text-[11px] text-red-500 font-medium ml-1">{errors.from}</p>
                    )}
                </div>
                
                <button 
                    onClick={handleSwap}
                    className="z-10 -mx-3 mt-4 bg-white p-1.5 rounded-full border border-gray-200 shadow-sm hover:shadow-md transition-all text-gray-500 hover:text-blue-500"
                >
                    <ArrowLeftRight className="w-4 h-4" />
                </button>

                <div className="flex flex-col gap-1 w-full">
                    <div className={inputWrapperClass('to')}>
                        <CabLocationAutocomplete 
                            value={to}
                            contextCity={fromCity}
                            onFocus={() => setFocusedField('to')}
                            onBlur={() => setFocusedField(null)}
                            onChange={(val, details) => {
                                setTo(val);
                                if (details) setToPoints(details);
                                if (touched.to) validate();
                            }}
                            placeholder="Where to?"
                        />
                    </div>
                    {errors.to && touched.to && (
                        <p className="text-[11px] text-red-500 font-medium ml-1">{errors.to}</p>
                    )}
                </div>
            </div>

            {/* Row 2: Dates & Passengers */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2 relative z-10">
                <div 
                    onClick={() => (pickupInputRef.current as any)?.showPicker?.()}
                    className={`${inputWrapperClass('pickupDate')} cursor-pointer group hover:bg-gray-50 transition-colors`}
                >
                    <Calendar className="w-5 h-5 text-gray-400 shrink-0 mr-3 group-hover:text-orange-500 transition-colors" />
                    <div className="flex flex-col flex-1 relative">
                        <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Pickup Date & Time</span>
                        <span className="text-[13px] font-bold text-gray-900">
                            {formatDateDisplay(pickupDateRaw) || "Select Date"}
                        </span>
                        <input
                            ref={pickupInputRef}
                            type="datetime-local"
                            value={pickupDateRaw}
                            min={getLocalISOString(new Date())}
                            onChange={(e) => setPickupDateRaw(e.target.value)}
                            onFocus={() => setFocusedField('pickupDate')}
                            onBlur={() => setFocusedField(null)}
                            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full pointer-events-none"
                        />
                    </div>
                </div>

                <div 
                    onClick={() => cabMode === 'outstation' && (returnInputRef.current as any)?.showPicker?.()}
                    className={`${inputWrapperClass('returnDate')} ${cabMode !== 'outstation' ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer group hover:bg-gray-50'}`}
                >
                    <Calendar className="w-5 h-5 text-gray-400 shrink-0 mr-3 group-hover:text-orange-500 transition-colors" />
                    <div className="flex flex-col flex-1 relative">
                        <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Return Date (Optional)</span>
                        <span className={`text-[13px] font-bold ${returnDateRaw ? 'text-gray-900' : 'text-gray-400'}`}>
                            {returnDateRaw ? formatDateDisplay(returnDateRaw) : "Select return date"}
                        </span>
                        {cabMode === 'outstation' && (
                            <input
                                ref={returnInputRef}
                                type="datetime-local"
                                value={returnDateRaw}
                                min={pickupDateRaw}
                                onChange={(e) => setReturnDateRaw(e.target.value)}
                                onFocus={() => setFocusedField('returnDate')}
                                onBlur={() => setFocusedField(null)}
                                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full pointer-events-none"
                            />
                        )}
                    </div>
                    {returnDateRaw && (
                        <button 
                            onClick={(e) => { e.stopPropagation(); setReturnDateRaw(''); }}
                            className="ml-auto text-gray-400 hover:text-gray-600 transition-colors bg-gray-100 rounded-full p-0.5"
                        >
                            <X className="w-3 h-3" />
                        </button>
                    )}
                </div>

                <div className="relative">
                    <button 
                        onClick={() => setShowPaxDropdown(!showPaxDropdown)}
                        className={`${inputWrapperClass('passengers')} justify-between text-left`}
                    >
                        <div className="flex items-center">
                            <Users className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
                            <span className="text-sm font-bold text-gray-800">
                                {passengers} Passenger, {bags} Bags
                            </span>
                        </div>
                        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showPaxDropdown ? 'rotate-180' : ''}`} />
                    </button>

                    {/* Passenger/Bag Dropdown */}
                    {showPaxDropdown && (
                        <div className="absolute top-[110%] left-0 right-0 bg-white rounded-xl shadow-xl border border-gray-100 p-4 z-50 animate-in fade-in zoom-in duration-200">
                            <div className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex flex-col">
                                        <span className="text-sm font-bold text-gray-900">Passengers</span>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <button 
                                            onClick={() => setPassengers(Math.max(1, passengers - 1))}
                                            className="w-8 h-8 rounded-full border border-orange-200 flex items-center justify-center text-orange-500 hover:bg-orange-50 transition-colors"
                                        >
                                            <Minus className="w-4 h-4" />
                                        </button>
                                        <span className="text-sm font-bold text-gray-900 min-w-[20px] text-center">{passengers}</span>
                                        <button 
                                            onClick={() => setPassengers(Math.min(10, passengers + 1))}
                                            className="w-8 h-8 rounded-full border border-orange-200 flex items-center justify-center text-orange-500 hover:bg-orange-50 transition-colors"
                                        >
                                            <Plus className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex flex-col">
                                        <span className="text-sm font-bold text-gray-900">Bags</span>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <button 
                                            onClick={() => setBags(Math.max(0, bags - 1))}
                                            className="w-8 h-8 rounded-full border border-orange-200 flex items-center justify-center text-orange-500 hover:bg-orange-50 transition-colors"
                                        >
                                            <Minus className="w-4 h-4" />
                                        </button>
                                        <span className="text-sm font-bold text-gray-900 min-w-[20px] text-center">{bags}</span>
                                        <button 
                                            onClick={() => setBags(Math.min(10, bags + 1))}
                                            className="w-8 h-8 rounded-full border border-orange-200 flex items-center justify-center text-orange-500 hover:bg-orange-50 transition-colors"
                                        >
                                            <Plus className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setShowPaxDropdown(false)}
                                    className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-2.5 rounded-lg transition-colors mt-2"
                                >
                                    Done
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex justify-end mt-4">
                <button
                    onClick={handleSearch}
                    className="bg-orange-500 hover:bg-orange-600 text-white font-bold flex items-center gap-2 px-10 py-3 rounded-lg shadow-lg transition-all active:scale-95 whitespace-nowrap"
                >
                    <Search className="w-5 h-5" />
                    Search Cabs
                </button>
            </div>
        </div>
    );
}
