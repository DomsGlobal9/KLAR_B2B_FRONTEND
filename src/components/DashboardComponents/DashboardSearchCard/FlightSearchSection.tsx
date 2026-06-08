import { useState, useRef, useEffect } from 'react';
import { Plane, MapPin, Calendar, Users, Search, ArrowRightLeft, Plus, Trash2, AlertCircle } from 'lucide-react';
import LocationAutocomplete from '@/features/flights/components/Common/LocationAutocomplete';
import TravelerDropdown from '@/features/flights/components/Common/TravelerDropdown';
import { FlightSearchValidator, ValidationError } from '@/utils/FlightSearchValidator';
import { FlightSegment } from '@/services/flightSearch';


interface FlightSearchSectionProps {
    onFlightSearch: ((params: any) => void) | undefined;
}

interface MultiCitySegment {
    id: string;
    from: string;
    to: string;
    date: string;
}

export default function FlightSearchSection({ onFlightSearch }: FlightSearchSectionProps) {
    const getTodayDate = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const today = getTodayDate();
    const [segments, setSegments] = useState<FlightSegment[]>([
        { from: '', to: '', date: getTodayDate() },  // Add today's date
        { from: '', to: '', date: getTodayDate() },  // Add today's date
    ]);

    const [tripType, setTripType] = useState<'oneway' | 'return' | 'multicity'>('oneway');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [departureDate, setDepartureDate] = useState(today);
    const [returnDate, setReturnDate] = useState('');
    const [multiCitySegments, setMultiCitySegments] = useState<MultiCitySegment[]>([
        { id: '1', from: '', to: '', date: today }
    ]);
    const [adults, setAdults] = useState(1);
    const [children, setChildren] = useState(0);
    const [infants, setInfants] = useState(0);
    const [travelClass, setTravelClass] = useState('');
    const [fareType, setFareType] = useState('Regular');
    const [showTravelerCard, setShowTravelerCard] = useState(false);
    const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
    const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());
    const travelerCardRef = useRef<HTMLDivElement>(null);
    const travelerMobileButtonRef = useRef<HTMLButtonElement>(null);
    const travelerDesktopButtonRef = useRef<HTMLDivElement>(null);
    const departDesktopRef = useRef<HTMLInputElement>(null);
    const returnDesktopRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (travelerCardRef.current && !travelerCardRef.current.contains(e.target as Node) &&
                (!travelerMobileButtonRef.current || !travelerMobileButtonRef.current.contains(e.target as Node)) &&
                (!travelerDesktopButtonRef.current || !travelerDesktopButtonRef.current.contains(e.target as Node))) {
                setShowTravelerCard(false);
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

    const runValidation = () => {
        const validationParams = {
            tripType,
            from,
            to,
            departureDate,
            returnDate,
            multiCitySegments: tripType === 'multicity' ? multiCitySegments : undefined,
            adults,
            children,
            infants,
            today
        };

        const result = FlightSearchValidator.validate(validationParams);
        setValidationErrors(result.errors);
        return result.isValid;
    };

    const markFieldAsTouched = (field: string) => {
        setTouchedFields(prev => new Set(prev).add(field));
        runValidation();
    };

    const getFieldError = (field: string): string | undefined => {
        if (!touchedFields.has(field)) return undefined;
        return validationErrors.find(error => error.field === field)?.message;
    };

    const addMultiCitySegment = () => {
        if (multiCitySegments.length < 5) {
            const newId = (multiCitySegments.length + 1).toString();
            const lastSegment = multiCitySegments[multiCitySegments.length - 1];
            const lastDate = lastSegment ? lastSegment.date : getTodayDate();
            setMultiCitySegments([
                ...multiCitySegments,
                { id: newId, from: '', to: '', date: lastDate }
            ]);
        }
    };

    const removeMultiCitySegment = (id: string) => {
        if (multiCitySegments.length > 2) {
            setMultiCitySegments(multiCitySegments.filter(segment => segment.id !== id));
            runValidation();
        }
    };

    const updateMultiCitySegment = (id: string, field: keyof MultiCitySegment, value: string) => {
        setMultiCitySegments(multiCitySegments.map(segment =>
            segment.id === id ? { ...segment, [field]: value } : segment
        ));
        markFieldAsTouched(`segment_${multiCitySegments.findIndex(s => s.id === id)}_${field}`);
    };

    const handleFlightSearch = () => {
        const allFields = new Set<string>();

        if (tripType === 'multicity') {
            multiCitySegments.forEach((_, index) => {
                allFields.add(`segment_${index}_from`);
                allFields.add(`segment_${index}_to`);
                allFields.add(`segment_${index}_date`);
            });
        } else {
            allFields.add('from');
            allFields.add('to');
            allFields.add('departureDate');
            if (tripType === 'return') {
                allFields.add('returnDate');
            }
        }
        allFields.add('travelers');

        setTouchedFields(allFields);

        const isValid = runValidation();

        if (!isValid) {
            const firstErrorField = validationErrors[0]?.field;
            if (firstErrorField) {
                const element = document.getElementById(`error-${firstErrorField}`);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }
            return;
        }

        const extractCode = (loc: string) => {
            const match = loc.match(/\(([A-Z]{3})\)/);
            return match ? match[1] : loc.trim();
        };

        let routeInfos: any[] = [];
        let segmentsForStorage: any[] = [];

        if (tripType === 'multicity') {
            // Transform multiCitySegments to the format expected by MultiCityFlight
            segmentsForStorage = multiCitySegments.map(segment => ({
                from: segment.from,
                to: segment.to,
                date: segment.date
            }));

            routeInfos = multiCitySegments.map(segment => ({
                fromCityOrAirport: { code: extractCode(segment.from) },
                toCityOrAirport: { code: extractCode(segment.to) },
                travelDate: segment.date,
            }));
        } else {
            segmentsForStorage = [{
                from: from,
                to: to,
                date: departureDate
            }];

            routeInfos = [
                {
                    fromCityOrAirport: { code: extractCode(from) },
                    toCityOrAirport: { code: extractCode(to) },
                    travelDate: departureDate,
                },
            ];

            if (tripType === 'return' && returnDate) {
                segmentsForStorage.push({
                    from: to,
                    to: from,
                    date: returnDate
                });

                routeInfos.push({
                    fromCityOrAirport: { code: extractCode(to) },
                    toCityOrAirport: { code: extractCode(from) },
                    travelDate: returnDate,
                });
            }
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
            segments: segmentsForStorage, // Use 'segments' instead of 'multiCitySegments'
            multiCitySegments: tripType === 'multicity' ? multiCitySegments : undefined,
            travelers: `${adults + children + infants}`,
            class: travelClass ? (cabinClassMap[travelClass] || '') : '',
            fareType,
            travelerDetails: { adults, children, infants, total: adults + children + infants },
            searchQuery: {
                cabinClass: travelClass ? (cabinClassMap[travelClass] || '') : '',
                paxInfo: {
                    ADULT: adults.toString(),
                    CHILD: children.toString(),
                    INFANT: infants.toString(),
                },
                routeInfos,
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
    const errorInputClass = "border-red-300 bg-red-50";
    const errorTextClass = "text-red-500 text-xs mt-1";

    const renderFieldError = (fieldName: string) => {
        const error = getFieldError(fieldName);
        if (!error) return null;
        return (
            <div id={`error-${fieldName}`} className={`${errorTextClass} flex items-center gap-1`}>
                <AlertCircle className="w-3 h-3" />
                <span>{error}</span>
            </div>
        );
    };

    const renderOneWayReturnContent = () => (
        <div key="oneway" className="w-full">
            {/* MOBILE VIEW */}
            <div className="flex flex-col lg:hidden items-start lg:items-center gap-4 w-full relative">
                <div className="w-full lg:flex-1 relative z-50">
                    <div className={`bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full border border-gray-200 hover:border-blue-400 transition-colors duration-200 ${getFieldError('from') && touchedFields.has('from') ? errorInputClass : ''
                        }`}>
                        <LocationAutocomplete
                            key="from-mobile"
                            value={from}
                            onChange={(value) => {
                                setFrom(value);
                                markFieldAsTouched('from');
                            }}
                            placeholder="Where from?"
                            className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full !px-4 !pl-11 rounded-xl"
                        />
                        <Plane className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                    </div>
                    {renderFieldError('from')}
                </div>

                <div className="hidden lg:flex z-10 -mx-7 bg-white rounded-full p-1 shadow-sm border border-gray-200 hover:border-blue-400 cursor-pointer transition-all duration-200" onClick={() => { const tmp = from; setFrom(to); setTo(tmp); }}>
                    <div className="bg-gray-50 rounded-full p-1.5 hover:bg-blue-50 text-gray-500 hover:text-blue-600">
                        <ArrowRightLeft className="w-4 h-4" />
                    </div>
                </div>
                
                <button
                    onClick={() => { const tmp = from; setFrom(to); setTo(tmp); }}
                    className="lg:hidden p-2.5 rounded-full bg-gray-100 hover:bg-blue-600 text-gray-600 hover:text-white shadow-sm transition-all duration-200 mx-auto -my-2 z-10"
                >
                    <ArrowRightLeft className="w-4 h-4 transform rotate-90" />
                </button>

                <div className="w-full lg:flex-1 relative z-40">
                    <div className={`bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full border border-gray-200 hover:border-blue-400 transition-colors duration-200 ${getFieldError('to') && touchedFields.has('to') ? errorInputClass : ''
                        }`}>
                        <LocationAutocomplete
                            key="to-mobile"
                            value={to}
                            onChange={(value) => {
                                setTo(value);
                                markFieldAsTouched('to');
                            }}
                            placeholder="Where to?"
                            className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full !px-4 !pl-11 rounded-xl"
                        />
                        <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                    </div>
                    {renderFieldError('to')}
                </div>

                <div className="w-full lg:w-44 xl:w-48 relative z-30">
                    <div className={`${inputWrapperClass} hover:border-blue-400 transition-colors duration-200 ${getFieldError('departureDate') && touchedFields.has('departureDate') ? errorInputClass : ''
                        }`}>
                        <Calendar className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
                        <input
                            type="date"
                            value={departureDate}
                            min={today}
                            onChange={(e) => {
                                setDepartureDate(e.target.value);
                                markFieldAsTouched('departureDate');
                            }}
                            onBlur={() => markFieldAsTouched('departureDate')}
                            className="w-full text-sm font-medium text-gray-700 bg-transparent focus:outline-none cursor-pointer"
                            placeholder="Depart"
                        />
                    </div>
                    {renderFieldError('departureDate')}
                </div>

                {tripType === 'return' && (
                    <div className="w-full lg:w-44 xl:w-48 relative z-20">
                        <div className={`${inputWrapperClass} hover:border-blue-400 transition-colors duration-200 ${getFieldError('returnDate') && touchedFields.has('returnDate') ? errorInputClass : ''
                            }`}>
                            <Calendar className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
                            <input
                                type="date"
                                value={returnDate}
                                min={departureDate || today}
                                onChange={(e) => {
                                    const newReturnDate = e.target.value;
                                    setReturnDate(newReturnDate);
                                    const validationParams = { tripType, from, to, departureDate, returnDate: newReturnDate, adults, children, infants, today };
                                    const result = FlightSearchValidator.validate(validationParams);
                                    setValidationErrors(result.errors);
                                    setTouchedFields(prev => new Set(prev).add('returnDate'));
                                }}
                                onBlur={() => markFieldAsTouched('returnDate')}
                                className="w-full text-sm font-medium text-gray-700 bg-transparent focus:outline-none cursor-pointer"
                                placeholder="Return"
                            />
                        </div>
                        {renderFieldError('returnDate')}
                    </div>
                )}

                <div className="w-full lg:w-56 xl:w-64 relative z-10">
                    <div className={`${inputWrapperClass} hover:border-blue-400 transition-colors duration-200 ${getFieldError('travelers') && touchedFields.has('travelers') ? errorInputClass : ''
                        }`}>
                        <button
                            ref={travelerMobileButtonRef}
                            onClick={() => setShowTravelerCard(!showTravelerCard)}
                            className="w-full text-left flex items-center"
                        >
                            <Users className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
                            <span className="text-sm font-medium text-gray-700 truncate">
                                {totalTravelers} Pax · {classPretty || 'Select Class'}
                            </span>
                        </button>
                    </div>
                    {renderFieldError('travelers')}

                    {showTravelerCard && (
                        <div
                            ref={travelerCardRef}
                            className="absolute top-full left-0 mt-2 z-50 w-80 lg:-right-4 lg:left-auto"
                        >
                            <TravelerDropdown
                                adults={adults}
                                children={children}
                                infants={infants}
                                travelClass={travelClass}
                                fareType={fareType}
                                onAddAdult={() => { setAdults((a) => Math.min(a + 1, 9)); markFieldAsTouched('travelers'); }}
                                onRemoveAdult={() => { setAdults((a) => Math.max(a - 1, 1)); markFieldAsTouched('travelers'); }}
                                onAddChild={() => { setChildren((c) => c + 1); markFieldAsTouched('travelers'); }}
                                onRemoveChild={() => { setChildren((c) => Math.max(c - 1, 0)); markFieldAsTouched('travelers'); }}
                                onAddInfant={() => { setInfants((i) => i + 1); markFieldAsTouched('travelers'); }}
                                onRemoveInfant={() => { setInfants((i) => Math.max(i - 1, 0)); markFieldAsTouched('travelers'); }}
                                onClassChange={setTravelClass}
                                onFareTypeChange={setFareType}
                                onClose={() => setShowTravelerCard(false)}
                                validateTravelerCounts={validateTravelerCounts}
                                maxTravelers={9}
                                minAdults={1}
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* DESKTOP VIEW */}
            <div className="hidden lg:flex flex-col items-center relative w-full h-full">
                <div
                    className="flex items-center justify-between bg-white relative mx-auto"
                    style={{
                        width: '1050px',
                        height: '140px',
                        borderRadius: '16px',
                        borderWidth: '0.67px',
                        borderColor: '#e5d9c5',
                        boxShadow: '0px 4px 20px rgba(0,0,0,0.05)'
                    }}
                >
                    {/* From */}
                    <div className={`px-6 border-r border-[#e5d9c5] h-[80px] flex items-center relative ${tripType === 'return' ? 'w-[25%]' : 'w-[30%]'}`}>
                        <div className="flex flex-col justify-center h-full w-full">
                            <span className="text-[13px] text-gray-500 font-medium mb-1">From</span>
                            <LocationAutocomplete
                                value={from}
                                onChange={(value) => { setFrom(value); markFieldAsTouched('from'); }}
                                placeholder="Where from?"
                                className="!text-[18px] font-semibold !bg-transparent !py-0.5 !px-1 -ml-1 !h-auto !border-none !shadow-none text-[#2c3e50] focus:!ring-2 focus:!ring-blue-400 focus:!bg-blue-50/50 focus:rounded-md focus:!outline-none transition-all w-full truncate"
                            />
                        </div>
                    </div>

                    {/* To */}
                    <div className={`px-6 border-r border-[#e5d9c5] h-[80px] flex items-center relative ${tripType === 'return' ? 'w-[25%]' : 'w-[30%]'}`}>
                        <div className="absolute -left-[14px] top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-1 border border-[#e5d9c5] hover:border-blue-400 cursor-pointer shadow-sm group" onClick={() => { const tmp = from; setFrom(to); setTo(tmp); }}>
                            <ArrowRightLeft className="w-4 h-4 text-gray-500 group-hover:text-blue-600 transition-colors" />
                        </div>
                        <div className="flex flex-col justify-center h-full w-full pl-2">
                            <span className="text-[13px] text-gray-500 font-medium mb-1">To</span>
                            <LocationAutocomplete
                                value={to}
                                onChange={(value) => { setTo(value); markFieldAsTouched('to'); }}
                                placeholder="Where to?"
                                className="!text-[18px] font-semibold !bg-transparent !py-0.5 !px-1 -ml-1 !h-auto !border-none !shadow-none text-[#2c3e50] focus:!ring-2 focus:!ring-blue-400 focus:!bg-blue-50/50 focus:rounded-md focus:!outline-none transition-all w-full truncate"
                            />
                        </div>
                    </div>

                    {/* Depart */}
                    <div 
                        className={`px-6 ${tripType === 'return' ? 'border-r border-[#e5d9c5]' : ''} h-[80px] flex items-center relative cursor-pointer ${tripType === 'return' ? 'w-[15%]' : 'w-[20%]'}`}
                        onClick={() => {
                            try { departDesktopRef.current?.showPicker(); } catch (e) { departDesktopRef.current?.focus(); }
                        }}
                    >
                        <div className="flex flex-col justify-center h-full w-full">
                            <span className="text-[13px] text-gray-500 font-medium mb-1">Depart</span>
                            <span className="text-[18px] font-semibold text-[#2c3e50] truncate">{departureDate ? new Date(departureDate).toLocaleDateString('en-GB') : 'Select'}</span>
                            <span className="text-[13px] text-gray-400 mt-1 truncate">Select date</span>
                        </div>
                        <input
                            ref={departDesktopRef}
                            type="date"
                            value={departureDate}
                            onChange={(e) => { setDepartureDate(e.target.value); markFieldAsTouched('departureDate'); }}
                            min={today}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer pointer-events-none"
                        />
                    </div>

                    {/* Return */}
                    {tripType === 'return' && (
                        <div 
                            className={`px-6 border-r border-[#e5d9c5] h-[80px] flex items-center relative cursor-pointer w-[15%]`}
                            onClick={() => {
                                try { returnDesktopRef.current?.showPicker(); } catch (e) { returnDesktopRef.current?.focus(); }
                            }}
                        >
                            <div className="flex flex-col justify-center h-full w-full">
                                <span className="text-[13px] text-gray-500 font-medium mb-1">Return</span>
                                <span className="text-[18px] font-semibold text-[#2c3e50] truncate">{returnDate ? new Date(returnDate).toLocaleDateString('en-GB') : 'Select'}</span>
                                <span className="text-[13px] text-gray-400 mt-1 truncate">Select date</span>
                            </div>
                            <input
                                ref={returnDesktopRef}
                                type="date"
                                value={returnDate}
                                onChange={(e) => { 
                                    setReturnDate(e.target.value); 
                                    markFieldAsTouched('returnDate');
                                }}
                                min={departureDate || today}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer pointer-events-none"
                            />
                        </div>
                    )}

                    {/* Travelers & Class */}
                    <div className={`px-6 h-[80px] flex items-center relative cursor-pointer ${tripType === 'return' ? 'w-[20%]' : 'w-[20%]'}`} ref={travelerDesktopButtonRef}>
                        <div className="flex flex-col justify-center h-full w-full" onClick={() => setShowTravelerCard(!showTravelerCard)}>
                            <span className="text-[13px] text-gray-500 font-medium mb-1 truncate">Travellers & Class</span>
                            <span className="text-[18px] font-semibold text-[#2c3e50] truncate">{totalTravelers} Pax</span>
                            <span className="text-[13px] text-gray-400 mt-0.5 truncate">{classPretty || 'Select Class'}</span>
                        </div>
                        {showTravelerCard && (
                            <div className="absolute top-[90px] right-0 z-50 w-80 shadow-2xl bg-white rounded-xl" ref={travelerCardRef}>
                                <TravelerDropdown
                                    adults={adults}
                                    children={children}
                                    infants={infants}
                                    travelClass={travelClass}
                                    fareType={fareType}
                                    onAddAdult={() => { setAdults((a) => Math.min(a + 1, 9)); markFieldAsTouched('travelers'); }}
                                    onRemoveAdult={() => { setAdults((a) => Math.max(a - 1, 1)); markFieldAsTouched('travelers'); }}
                                    onAddChild={() => { setChildren((c) => c + 1); markFieldAsTouched('travelers'); }}
                                    onRemoveChild={() => { setChildren((c) => Math.max(c - 1, 0)); markFieldAsTouched('travelers'); }}
                                    onAddInfant={() => { setInfants((i) => i + 1); markFieldAsTouched('travelers'); }}
                                    onRemoveInfant={() => { setInfants((i) => Math.max(i - 1, 0)); markFieldAsTouched('travelers'); }}
                                    onClassChange={setTravelClass}
                                    onFareTypeChange={setFareType}
                                    onClose={() => setShowTravelerCard(false)}
                                    validateTravelerCounts={validateTravelerCounts}
                                    maxTravelers={9}
                                    minAdults={1}
                                />
                            </div>
                        )}
                    </div>
                </div>

                {/* Search Button */}
                <button
                    onClick={handleFlightSearch}
                    className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold flex items-center justify-center gap-2 rounded-[12px] shadow-lg transition-all duration-200 mx-auto"
                    style={{ width: '220px', height: '48px', marginTop: '-24px', position: 'relative', zIndex: 10 }}
                >
                    <Search className="w-5 h-5" />
                    <span className="text-[16px]">Search Flights</span>
                </button>
            </div>
        </div>
    );

    const renderMultiCityContent = () => (
        <div key="multicity" className="w-full">
            <div className="space-y-4">
                {multiCitySegments.map((segment, index) => (
                    <div key={segment.id}>
                        <div className="flex flex-col md:flex-row items-start md:items-center gap-4 w-full">
                            {/* From */}
                            <div className={`w-full md:flex-1 relative z-[${50 - index * 2}]`}>
                                <div className={`bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full border border-gray-200 hover:border-blue-400 transition-colors duration-200 ${getFieldError(`segment_${index}_from`) && touchedFields.has(`segment_${index}_from`) ? errorInputClass : ''
                                    }`}>
                                    <LocationAutocomplete
                                        value={segment.from}
                                        onChange={(value) => updateMultiCitySegment(segment.id, 'from', value)}
                                        placeholder="Where from?"
                                        className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full !px-4 !pl-11 rounded-xl"
                                    />
                                    <Plane className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                                </div>
                                {renderFieldError(`segment_${index}_from`)}
                            </div>

                            {/* To */}
                            <div className={`w-full md:flex-1 relative z-[${49 - index * 2}]`}>
                                <div className={`bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full border border-gray-200 hover:border-blue-400 transition-colors duration-200 ${getFieldError(`segment_${index}_to`) && touchedFields.has(`segment_${index}_to`) ? errorInputClass : ''
                                    }`}>
                                    <LocationAutocomplete
                                        value={segment.to}
                                        onChange={(value) => updateMultiCitySegment(segment.id, 'to', value)}
                                        placeholder="Where to?"
                                        className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full !px-4 !pl-11 rounded-xl"
                                    />
                                    <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                                </div>
                                {renderFieldError(`segment_${index}_to`)}
                            </div>

                            {/* Date */}
                            <div className="w-full md:w-48">
                                <div className={`${inputWrapperClass} hover:border-blue-400 transition-colors duration-200 ${getFieldError(`segment_${index}_date`) && touchedFields.has(`segment_${index}_date`) ? errorInputClass : ''
                                    }`}>
                                    <Calendar className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
                                    <input
                                        type="date"
                                        value={segment.date}
                                        min={index === 0 ? today : multiCitySegments[index - 1]?.date}
                                        onChange={(e) => updateMultiCitySegment(segment.id, 'date', e.target.value)}
                                        onBlur={() => markFieldAsTouched(`segment_${index}_date`)}
                                        className="w-full text-sm font-medium text-gray-700 bg-transparent focus:outline-none cursor-pointer"
                                        placeholder="Departure date"
                                    />
                                </div>
                                {renderFieldError(`segment_${index}_date`)}
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2 w-full md:w-auto justify-end md:justify-start">
                                {multiCitySegments.length > 2 && (
                                    <button
                                        onClick={() => removeMultiCitySegment(segment.id)}
                                        className="p-2.5 rounded-full bg-red-50 hover:bg-red-100 text-red-600 transition-all duration-200"
                                        title="Remove segment"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                )}
                                {index === multiCitySegments.length - 1 && multiCitySegments.length < 6 && (
                                    <button
                                        onClick={addMultiCitySegment}
                                        className="p-2.5 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-600 transition-all duration-200"
                                        title="Add segment"
                                    >
                                        <Plus className="w-5 h-5" />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Small arrow indicator between segments */}
                        {index < multiCitySegments.length - 1 && (
                            <div className="flex justify-center my-2 md:my-1">
                                <div className="text-gray-400 text-xs md:transform md:-rotate-90">↓</div>
                            </div>
                        )}
                    </div>
                ))}
                {renderFieldError('multiCity')}
            </div>

            {/* Traveler selector for multi-city */}
            <div className="mt-4 relative">
                <div className={`${inputWrapperClass} hover:border-blue-400 transition-colors duration-200 md:w-[300px] ${getFieldError('travelers') && touchedFields.has('travelers') ? errorInputClass : ''
                    }`}>
                    <button
                        ref={travelerMobileButtonRef}
                        onClick={() => setShowTravelerCard(!showTravelerCard)}
                        className="w-full text-left flex items-center"
                    >
                        <Users className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
                        <span className="text-sm font-medium text-gray-700">
                            {totalTravelers} Pax · {classPretty || 'Select Class'}
                        </span>
                    </button>
                </div>
                {renderFieldError('travelers')}

                {/* Traveler Card - positioned above the button */}
                {showTravelerCard && (
                    <div
                        ref={travelerCardRef}
                        className="absolute bottom-full left-0 mb-16 z-50 w-80"
                    >
                        <TravelerDropdown
                            adults={adults}
                            children={children}
                            infants={infants}
                            travelClass={travelClass}
                            fareType={fareType}
                            onAddAdult={() => {
                                setAdults((a) => Math.min(a + 1, 9));
                                markFieldAsTouched('travelers');
                            }}
                            onRemoveAdult={() => {
                                setAdults((a) => Math.max(a - 1, 1));
                                markFieldAsTouched('travelers');
                            }}
                            onAddChild={() => {
                                setChildren((c) => c + 1);
                                markFieldAsTouched('travelers');
                            }}
                            onRemoveChild={() => {
                                setChildren((c) => Math.max(c - 1, 0));
                                markFieldAsTouched('travelers');
                            }}
                            onAddInfant={() => {
                                setInfants((i) => i + 1);
                                markFieldAsTouched('travelers');
                            }}
                            onRemoveInfant={() => {
                                setInfants((i) => Math.max(i - 1, 0));
                                markFieldAsTouched('travelers');
                            }}
                            onClassChange={setTravelClass}
                            onFareTypeChange={setFareType}
                            onClose={() => setShowTravelerCard(false)}
                            validateTravelerCounts={validateTravelerCounts}
                            maxTravelers={9}
                            minAdults={1}
                        />
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <div className="flex-1 flex flex-col justify-between">
            {/* Trip Type Selector */}
            <div className="flex items-center justify-start lg:justify-center gap-3 lg:gap-6 mb-6 lg:mt-4 lg:w-[1050px] lg:mx-auto w-full px-4 lg:px-0">
                {(['oneway', 'return', 'multicity'] as const).map((t) => (
                    <label
                        key={t}
                        className="flex items-center gap-2 cursor-pointer select-none"
                        onClick={() => {
                            setTripType(t);
                            setValidationErrors([]);
                        }}
                    >
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${tripType === t ? 'border-blue-600' : 'border-gray-400'
                            }`}>
                            {tripType === t && <div className="w-2 h-2 bg-blue-600 rounded-full" />}
                        </div>
                        <span className={`text-[13px] md:text-sm font-medium whitespace-nowrap ${tripType === t ? 'text-blue-600' : 'text-gray-700'
                            }`}>
                            {t === 'oneway' ? 'One Way' : t === 'return' ? 'Round Trip' : 'Multi City'}
                        </span>
                    </label>
                ))}
            </div>

            <div className="space-y-4 lg:w-[1050px] lg:mx-auto w-full">
                {tripType === 'multicity' ? renderMultiCityContent() : renderOneWayReturnContent()}
            </div>

            {/* Footer */}
            <div className={`flex items-end justify-between mt-6 w-full px-2 lg:px-0 ${tripType !== 'multicity' ? 'lg:hidden' : 'lg:w-[1050px] lg:mx-auto'}`}>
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