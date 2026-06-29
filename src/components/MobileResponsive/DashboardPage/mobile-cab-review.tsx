import React, { useState, useRef } from 'react';
import { Users, Search, ArrowLeftRight, ChevronDown, Minus, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import CabLocationAutocomplete from '@/features/cabs/components/CabLocationAutocomplete';
import BottomNav from './BottomNav';

const MobileCabReview: React.FC = () => {
    const navigate = useNavigate();
    const [cabMode, setCabMode] = useState<'airport' | 'outstation' | 'local'>('airport');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [fromPoints, setFromPoints] = useState(null);
    const [toPoints, setToPoints] = useState(null);
    const [fromCity, setFromCity] = useState(undefined);
    const [showGlobalError, setShowGlobalError] = useState(false);

    const getLocalISOString = (date) => {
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
    const pickupInputRef = useRef(null);
    const returnInputRef = useRef(null);
    const [focusedField, setFocusedField] = useState(null);
    const [passengers, setPassengers] = useState(1);
    const [bags, setBags] = useState(2);
    const [showPaxDropdown, setShowPaxDropdown] = useState(false);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});

    const formatDateDisplay = (dateStr) => {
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

    const inputWrapperClass = (fieldName) => `bg-white rounded-xl flex items-center px-4 py-3 shadow-sm h-[52px] w-full relative border transition-all ${focusedField === fieldName ? "border-blue-500 ring-2 ring-blue-50" : (errors[fieldName] && touched[fieldName] ? "border-red-300 bg-red-50" : "border-gray-100 hover:border-blue-400")}`;

    const validate = () => {
        const newErrors = {};
        if (!from.trim()) newErrors.from = "Pickup location is required.";
        if (!to.trim()) newErrors.to = "Destination is required.";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSearch = () => {
        setTouched({ from: true, to: true });
        const isValid = validate();
        if (isValid) {
            const searchParams = {
                journeyType: cabMode === 'airport' ? 'airport_transfer' : cabMode.toLowerCase(),
                tripType: returnDateRaw ? 'roundtrip' : 'oneway',
                pickupDate: pickupDateRaw.replace('T', ' '),
                passengers,
                bags,
                from,
                to,
                returnDate: returnDateRaw ? returnDateRaw.replace('T', ' ') : undefined
            };
            sessionStorage.setItem('cabSearchParams', JSON.stringify(searchParams));
            navigate('/cabs/search');
        } else {
            setShowGlobalError(true);
        }
    };

    const handleSwap = (e) => {
        e.stopPropagation();
        const temp = from;
        setFrom(to);
        setTo(temp);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="container mx-auto px-4 py-4 pb-24">
                {/* ===== LUXURY HEADER ===== */}
                <div className="mb-4">
                    <h1 className="text-lg font-bold text-gray-800">Unforgettable Luxury.</h1>
                    <p className="text-sm text-gray-500">Handpicked luxury travel experiences crafted around you</p>
                </div>

                {/* ===== FEATURES ===== */}
                <div className="grid grid-cols-4 gap-2 mb-6">
                    {[
                        { icon: '✨', label: 'Curated Luxury' },
                        { icon: '🎯', label: 'Personalised Service' },
                        { icon: '🔒', label: 'Trusted and Secure' },
                        { icon: '🕐', label: '24/7 Support' }
                    ].map((item, index) => (
                        <div key={index} className="text-center">
                            <div className="w-8 h-8 mx-auto bg-blue-100 rounded-full flex items-center justify-center mb-1">
                                <span className="text-blue-600 text-xs">{item.icon}</span>
                            </div>
                            <p className="text-[10px] font-medium text-gray-700">{item.label}</p>
                        </div>
                    ))}
                </div>

                <input
                    type="datetime-local"
                    ref={pickupInputRef}
                    style={{ position: 'absolute', opacity: 0, width: '1px', height: '1px', zIndex: -1 }}
                    value={pickupDateRaw}
                    onChange={(e) => setPickupDateRaw(e.target.value)}
                    min={getLocalISOString(new Date())}
                />
                <input
                    type="datetime-local"
                    ref={returnInputRef}
                    style={{ position: 'absolute', opacity: 0, width: '1px', height: '1px', zIndex: -1 }}
                    value={returnDateRaw}
                    onChange={(e) => setReturnDateRaw(e.target.value)}
                    min={pickupDateRaw || getLocalISOString(new Date())}
                />

                {/* ===== MOBILE CAB SEARCH ===== */}
                <div className="flex flex-col relative mt-2">
                    {/* Cab Mode Selection */}
                    <div className="flex items-center gap-4 mb-4 overflow-x-auto pb-2">
                        {[
                            { id: 'airport', label: 'Airport Transfers' },
                            { id: 'outstation', label: 'Outstation' },
                            { id: 'local', label: 'Local' }
                        ].map((mode) => (
                            <label key={mode.id} className="flex items-center gap-2 cursor-pointer group whitespace-nowrap">
                                <div className="relative flex items-center justify-center">
                                    <input
                                        type="radio"
                                        name="cabModeMobile"
                                        checked={cabMode === mode.id}
                                        onChange={() => setCabMode(mode.id)}
                                        className="w-5 h-5 appearance-none border-2 border-gray-300 rounded-full checked:border-orange-500 transition-all cursor-pointer"
                                    />
                                    {cabMode === mode.id && (
                                        <div className="absolute w-2.5 h-2.5 bg-orange-500 rounded-full" />
                                    )}
                                </div>
                                <span className={`text-sm font-medium transition-colors ${cabMode === mode.id ? 'text-gray-900' : 'text-gray-500'}`}>
                                    {mode.label}
                                </span>
                            </label>
                        ))}
                    </div>

                    {/* From and To */}
                    <div className="grid grid-cols-1 gap-2 items-start mb-2 relative z-[60]">
                        <div className="flex flex-col gap-1 w-full">
                            <div className={inputWrapperClass('from')}>
                                <CabLocationAutocomplete
                                    value={from}
                                    onFocus={() => setFocusedField('from')}
                                    onBlur={() => setFocusedField(null)}
                                    onChange={(val, details) => {
                                        setFrom(val);
                                        if (details) setFromPoints(details);
                                        if (touched.from) validate();
                                    }}
                                    placeholder="Where from?"
                                />
                            </div>
                            {errors.from && touched.from && (
                                <p className="text-[11px] text-red-500 font-medium ml-1">{errors.from}</p>
                            )}
                        </div>

                        <div className="flex justify-center -my-3 relative z-10">
                            <button
                                onClick={handleSwap}
                                className="bg-white p-1.5 rounded-full border border-gray-200 shadow-sm text-gray-500"
                            >
                                <ArrowLeftRight className="w-4 h-4 rotate-90" />
                            </button>
                        </div>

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

                    {/* Pickup and Return Dates */}
                    <div className="grid grid-cols-2 gap-2 mb-2 relative z-10">
                        <div
                            onClick={() => pickupInputRef.current?.showPicker?.()}
                            className={`${inputWrapperClass('pickupDate')} flex-col items-start py-2 h-auto`}
                        >
                            <div className="flex items-center mb-1">
                                <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">Pickup Date</span>
                            </div>
                            <span className="text-[13px] font-bold text-gray-900 truncate w-full">
                                {formatDateDisplay(pickupDateRaw) || "Select Date"}
                            </span>
                        </div>

                        <div
                            onClick={() => returnInputRef.current?.showPicker?.()}
                            className={`${inputWrapperClass('returnDate')} flex-col items-start py-2 h-auto`}
                        >
                            <div className="flex items-center mb-1">
                                <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">Return (Opt)</span>
                            </div>
                            <span className={`text-[13px] font-bold truncate w-full ${returnDateRaw ? 'text-gray-900' : 'text-gray-400'}`}>
                                {returnDateRaw ? formatDateDisplay(returnDateRaw) : "Select date"}
                            </span>
                        </div>
                    </div>

                    {/* Passengers */}
                    <div className="relative mb-4">
                        <button
                            onClick={() => setShowPaxDropdown(!showPaxDropdown)}
                            className={`${inputWrapperClass('passengers')} justify-between text-left`}
                        >
                            <div className="flex items-center">
                                <Users className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
                                <span className="text-sm font-bold text-gray-800">
                                    {passengers} Pass, {bags} Bags
                                </span>
                            </div>
                            <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showPaxDropdown ? 'rotate-180' : ''}`} />
                        </button>
                        {showPaxDropdown && (
                            <div className="absolute top-[110%] left-0 right-0 bg-white rounded-xl shadow-xl border border-gray-100 p-4 z-50">
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-bold text-gray-900">Passengers</span>
                                        <div className="flex items-center gap-4">
                                            <button onClick={() => setPassengers(Math.max(1, passengers - 1))} className="w-8 h-8 rounded-full border border-orange-200 flex items-center justify-center text-orange-500 hover:bg-orange-50"><Minus className="w-4 h-4" /></button>
                                            <span className="text-sm font-bold text-gray-900 min-w-[20px] text-center">{passengers}</span>
                                            <button onClick={() => setPassengers(Math.min(10, passengers + 1))} className="w-8 h-8 rounded-full border border-orange-200 flex items-center justify-center text-orange-500 hover:bg-orange-50"><Plus className="w-4 h-4" /></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-bold text-gray-900">Bags</span>
                                        <div className="flex items-center gap-4">
                                            <button onClick={() => setBags(Math.max(0, bags - 1))} className="w-8 h-8 rounded-full border border-orange-200 flex items-center justify-center text-orange-500 hover:bg-orange-50"><Minus className="w-4 h-4" /></button>
                                            <span className="text-sm font-bold text-gray-900 min-w-[20px] text-center">{bags}</span>
                                            <button onClick={() => setBags(Math.min(10, bags + 1))} className="w-8 h-8 rounded-full border border-orange-200 flex items-center justify-center text-orange-500 hover:bg-orange-50"><Plus className="w-4 h-4" /></button>
                                        </div>
                                    </div>
                                    <button onClick={() => setShowPaxDropdown(false)} className="w-full bg-orange-500 text-white font-bold py-2.5 rounded-lg mt-2">Done</button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Search Button */}
                    <div className="flex justify-center">
                        <button
                            onClick={handleSearch}
                            className="bg-orange-500 hover:bg-orange-600 text-white font-bold flex items-center gap-2 px-10 py-3 rounded-lg shadow-lg transition-all active:scale-95 whitespace-nowrap"
                        >
                            <Search className="w-5 h-5" />
                            Search Cabs
                        </button>
                    </div>
                </div>
            </div>
            <BottomNav />
        </div>
    );
};

export default MobileCabReview;