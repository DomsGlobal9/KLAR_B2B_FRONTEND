    import { useState, useRef, useEffect } from 'react';
    import { Plane, Calendar, Users, Search, Plus, Trash2, AlertCircle, Loader2, Menu, Home, Clock, TrendingUp, DollarSign, Star, User } from 'lucide-react';
    import LocationAutocomplete from '@/features/flights/components/Common/LocationAutocomplete';
    import TravelerDropdown from '@/features/flights/components/Common/TravelerDropdown';
    import { FlightSearchValidator, ValidationError } from '@/utils/FlightSearchValidator';
    // import Header from '@/components/MobileResponsive/FlightSearchSection/Header';
    // import Hero from '@/components/MobileResponsive/DashboardPage/Hero';
    // import SearchForm from '@/components/MobileResponsive/FlightSearchSection/SearchForm';
    // import QuickLinks from '@/components/MobileResponsive/FlightSearchSection/QuickLinks';
    // import PopularDestinations from '@/components/MobileResponsive/FlightSearchSection/PopularDestinations';
    // import BottomNav from '@/components/MobileResponsive/DashboardPage/BottomNav';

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

        const [tripType, setTripType] = useState<'oneway' | 'return' | 'multicity'>('oneway');
        const [from, setFrom] = useState('');
        const [to, setTo] = useState('');
        const [departureDate, setDepartureDate] = useState(today);
        const [returnDate, setReturnDate] = useState('');
        const [multiCitySegments, setMultiCitySegments] = useState<MultiCitySegment[]>([
            { id: '1', from: '', to: '', date: today },
            { id: '2', from: '', to: '', date: today }
        ]);
        const [adults, setAdults] = useState(1);
        const [children, setChildren] = useState(0);
        const [infants, setInfants] = useState(0);
        const [travelClass, setTravelClass] = useState('');
        const [fareType, setFareType] = useState('Regular');
        const [showTravelerCard, setShowTravelerCard] = useState(false);
        const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
        const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());
        const [isSearching, setIsSearching] = useState(false);
        const travelerCardRef = useRef<HTMLDivElement>(null);
        const travelerButtonRef = useRef<HTMLButtonElement>(null);
        const [isMobile, setIsMobile] = useState(window.innerWidth <= 640);
        console.log('Initial isMobile:', isMobile, 'Window width:', window.innerWidth);

        useEffect(() => {
            const handleResize = () => {
                setIsMobile(window.innerWidth <= 640);
            };
            window.addEventListener('resize', handleResize);
            return () => window.removeEventListener('resize', handleResize);
        }, []);

        useEffect(() => {
            const handler = (e: MouseEvent) => {
                if (travelerCardRef.current && !travelerCardRef.current.contains(e.target as Node) &&
                    travelerButtonRef.current && !travelerButtonRef.current.contains(e.target as Node)) {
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
            setValidationErrors(prev => prev.filter(error => error.field !== 'travelers'));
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

        const handleFlightSearch = async () => {
            // Prevent multiple submissions
            if (isSearching) return;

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

            // Set loading state
            setIsSearching(true);

            try {
                const extractCode = (loc: string) => {
                    const match = loc.match(/\(([A-Z]{3})\)/);
                    return match ? match[1] : loc.trim();
                };

                let routeInfos: any[] = [];
                let segmentsForStorage: any[] = [];

                if (tripType === 'multicity') {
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
                    segments: segmentsForStorage,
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
            } catch (error) {
                console.error('Search error:', error);
            } finally {
                setTimeout(() => {
                    setIsSearching(false);
                }, 1000);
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

        // ============= ONE WAY SCREEN =============
        const renderOneWayContent = () => {
            return (
                <div
                    className="w-full rounded-2xl p-6"
                    style={{
                        backgroundColor: '#FAF5F5',
                        border: '1px solid #D4AF37',
                        borderRadius: '16px',
                        boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
                    }}
                >
                    {/* Labels row - 4 columns: From, To, Departure, Travellers */}
                    <div className="hidden md:grid md:grid-cols-4 gap-4 mb-2">
                        <div>
                            <span className="text-sm font-semibold text-gray-700">From</span>
                        </div>
                        <div>
                            <span className="text-sm font-semibold text-gray-700">To</span>
                        </div>
                        <div>
                            <span className="text-sm font-semibold text-gray-700">Departure</span>
                        </div>
                        <div>
                            <span className="text-sm font-semibold text-gray-700">Travellers & Class</span>
                        </div>
                    </div>

                    {/* Inputs row - 4 columns: From, To, Departure, Travellers */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
                        {/* From */}
                        <div>
                            <div className={`bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full border border-gray-200 hover:border-blue-400 transition-colors duration-200 ${getFieldError('from') && touchedFields.has('from') ? errorInputClass : ''
                                }`}>
                                <LocationAutocomplete
                                    value={from}
                                    onChange={(value) => {
                                        setFrom(value);
                                        markFieldAsTouched('from');
                                    }}
                                    placeholder="Departure city"
                                    className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full !px-4 !pl-11 rounded-xl"
                                />
                                <Plane className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-600 pointer-events-none" />
                            </div>
                            <div className="text-xs text-gray-400 mt-1">City or airport</div>
                            {renderFieldError('from')}
                        </div>

                        {/* To */}
                        <div>
                            <div className={`bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full border border-gray-200 hover:border-blue-400 transition-colors duration-200 ${getFieldError('to') && touchedFields.has('to') ? errorInputClass : ''
                                }`}>
                                <LocationAutocomplete
                                    value={to}
                                    onChange={(value) => {
                                        setTo(value);
                                        markFieldAsTouched('to');
                                    }}
                                    placeholder="Destination city"
                                    className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full !px-4 !pl-11 rounded-xl"
                                />
                                <Plane className="absolute left-4 top-1/2 transform -translate-y-1/2 rotate-90 w-5 h-5 text-gray-600 pointer-events-none" />
                            </div>
                            <div className="text-xs text-gray-400 mt-1">City or airport</div>
                            {renderFieldError('to')}
                        </div>

                        {/* Departure Date */}
                        <div>
                            <div className={`${inputWrapperClass} hover:border-blue-400 transition-colors duration-200 ${getFieldError('departureDate') && touchedFields.has('departureDate') ? errorInputClass : ''
                                }`}>
                                <Calendar className="w-5 h-5 text-gray-600 shrink-0 mr-3" />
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
                            <div className="text-xs text-gray-400 mt-1">Select date</div>
                            {renderFieldError('departureDate')}
                        </div>

                        {/* Travellers & Class - In same row for One Way */}
                        <div className="relative">
                            <div className={`${inputWrapperClass} hover:border-blue-400 transition-colors duration-200 ${getFieldError('travelers') && touchedFields.has('travelers') ? errorInputClass : ''
                                }`}>
                                <button
                                    ref={travelerButtonRef}
                                    onClick={() => setShowTravelerCard(!showTravelerCard)}
                                    className="w-full text-left flex items-center"
                                >
                                    <Users className="w-5 h-5 text-gray-600 shrink-0 mr-3" />
                                    <span className="text-sm font-medium text-gray-700">
                                        {totalTravelers} Traveller · {classPretty || 'Economy'}
                                    </span>
                                </button>
                            </div>
                            <div className="text-xs text-gray-400 mt-1">Economy</div>
                            {renderFieldError('travelers')}

                            {showTravelerCard && (
                                <div
                                    ref={travelerCardRef}
                                    className="absolute bottom-full left-0 mb-24 z-50 w-80"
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
                </div>
            );
        };

        // ============= RETURN SCREEN =============
        const renderReturnContent = () => {
            return (
                <div
                    className="w-full rounded-2xl p-6"
                    style={{
                        backgroundColor: '#FAF5F5',
                        border: '1px solid #D4AF37',
                        borderRadius: '16px',
                        boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
                    }}
                >
                    {/* Labels row - 4 columns: From, To, Departure, Return */}
                    <div className="hidden md:grid md:grid-cols-4 gap-4 mb-2">
                        <div>
                            <span className="text-sm font-semibold text-gray-700">From</span>
                        </div>
                        <div>
                            <span className="text-sm font-semibold text-gray-700">To</span>
                        </div>
                        <div>
                            <span className="text-sm font-semibold text-gray-700">Departure</span>
                        </div>
                        <div>
                            <span className="text-sm font-semibold text-gray-700">Return</span>
                        </div>
                    </div>

                    {/* Inputs row - 4 columns: From, To, Departure, Return */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
                        {/* From */}
                        <div>
                            <div className={`bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full border border-gray-200 hover:border-blue-400 transition-colors duration-200 ${getFieldError('from') && touchedFields.has('from') ? errorInputClass : ''
                                }`}>
                                <LocationAutocomplete
                                    value={from}
                                    onChange={(value) => {
                                        setFrom(value);
                                        markFieldAsTouched('from');
                                    }}
                                    placeholder="Departure city"
                                    className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full !px-4 !pl-11 rounded-xl"
                                />
                                <Plane className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-600 pointer-events-none" />
                            </div>
                            <div className="text-xs text-gray-400 mt-1">City or airport</div>
                            {renderFieldError('from')}
                        </div>

                        {/* To */}
                        <div>
                            <div className={`bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full border border-gray-200 hover:border-blue-400 transition-colors duration-200 ${getFieldError('to') && touchedFields.has('to') ? errorInputClass : ''
                                }`}>
                                <LocationAutocomplete
                                    value={to}
                                    onChange={(value) => {
                                        setTo(value);
                                        markFieldAsTouched('to');
                                    }}
                                    placeholder="Destination city"
                                    className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full !px-4 !pl-11 rounded-xl"
                                />
                                <Plane className="absolute left-4 top-1/2 transform -translate-y-1/2 rotate-90 w-5 h-5 text-gray-600 pointer-events-none" />
                            </div>
                            <div className="text-xs text-gray-400 mt-1">City or airport</div>
                            {renderFieldError('to')}
                        </div>

                        {/* Departure Date */}
                        <div>
                            <div className={`${inputWrapperClass} hover:border-blue-400 transition-colors duration-200 ${getFieldError('departureDate') && touchedFields.has('departureDate') ? errorInputClass : ''
                                }`}>
                                <Calendar className="w-5 h-5 text-gray-600 shrink-0 mr-3" />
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
                            <div className="text-xs text-gray-400 mt-1">Select date</div>
                            {renderFieldError('departureDate')}
                        </div>

                        {/* Return Date */}
                        <div>
                            <div className={`${inputWrapperClass} hover:border-blue-400 transition-colors duration-200 ${getFieldError('returnDate') && touchedFields.has('returnDate') ? errorInputClass : ''
                                }`}>
                                <Calendar className="w-5 h-5 text-gray-600 shrink-0 mr-3" />
                                <input
                                    type="date"
                                    value={returnDate}
                                    min={departureDate || today}
                                    onChange={(e) => {
                                        const newReturnDate = e.target.value;
                                        setReturnDate(newReturnDate);

                                        const validationParams = {
                                            tripType,
                                            from,
                                            to,
                                            departureDate,
                                            returnDate: newReturnDate,
                                            adults,
                                            children,
                                            infants,
                                            today
                                        };

                                        const result = FlightSearchValidator.validate(validationParams);
                                        setValidationErrors(result.errors);

                                        setTouchedFields(prev => new Set(prev).add('returnDate'));
                                    }}
                                    onBlur={() => markFieldAsTouched('returnDate')}
                                    className="w-full text-sm font-medium text-gray-700 bg-transparent focus:outline-none cursor-pointer"
                                    placeholder="Return"
                                />
                            </div>
                            <div className="text-xs text-gray-400 mt-1">Select date</div>
                            {renderFieldError('returnDate')}
                        </div>
                    </div>

                    {/* Travellers & Class - Separate Row (only for Return) */}
                    <div className="mt-4">
                        <div className="mb-1">
                            <span className="text-sm font-semibold text-gray-700">Travellers & Class</span>
                        </div>
                        <div className="relative">
                            <div className={`${inputWrapperClass} hover:border-blue-400 transition-colors duration-200 md:w-[300px] ${getFieldError('travelers') && touchedFields.has('travelers') ? errorInputClass : ''
                                }`}>
                                <button
                                    ref={travelerButtonRef}
                                    onClick={() => setShowTravelerCard(!showTravelerCard)}
                                    className="w-full text-left flex items-center"
                                >
                                    <Users className="w-5 h-5 text-gray-600 shrink-0 mr-3" />
                                    <span className="text-sm font-medium text-gray-700">
                                        {totalTravelers} Traveller · {classPretty || 'Economy'}
                                    </span>
                                </button>
                            </div>
                            <div className="text-xs text-gray-400 mt-1">Economy</div>
                            {renderFieldError('travelers')}

                            {showTravelerCard && (
                                <div
                                    ref={travelerCardRef}
                                    className="absolute bottom-full left-0 mb-24 z-50 w-80"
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
                </div>
            );
        };

        // ============= MULTI-CITY SCREEN =============
        const renderMultiCityContent = () => (
            <div
                className="w-full rounded-2xl p-6"
                style={{
                    backgroundColor: '#FAF5F5',
                    border: '1px solid #D4AF37',
                    borderRadius: '16px',
                    boxShadow: '0px 4px 12px rgba(3, 0, 0, 0.1)',
                }}
            >
                {/* Header labels for multi-city */}
                <div className="hidden md:grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_auto] gap-4 mb-1 px-1">
                    <div>
                        <span className="text-sm font-semibold text-gray-700">From</span>
                    </div>
                    <div>
                        <span className="text-sm font-semibold text-gray-700">To</span>
                    </div>
                    <div>
                        <span className="text-sm font-semibold text-gray-700">Departure</span>
                    </div>
                    <div></div>
                </div>

                <div className="space-y-0">
                    {multiCitySegments.map((segment, index) => (
                        <div key={segment.id}>
                            <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_auto] gap-4 items-start">
                                {/* From */}
                                <div>
                                    <div className={`bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full border border-gray-200 hover:border-blue-400 transition-colors duration-200 ${getFieldError(`segment_${index}_from`) && touchedFields.has(`segment_${index}_from`) ? errorInputClass : ''
                                        }`}>
                                        <LocationAutocomplete
                                            value={segment.from}
                                            onChange={(value) => updateMultiCitySegment(segment.id, 'from', value)}
                                            placeholder="Departure city"
                                            className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full !px-4 !pl-11 rounded-xl"
                                        />
                                        <Plane className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-600 pointer-events-none" />
                                    </div>
                                    <div className="text-xs text-gray-400 mt-1">City or airport</div>
                                    {renderFieldError(`segment_${index}_from`)}
                                </div>

                                {/* To */}
                                <div>
                                    <div className={`bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full border border-gray-200 hover:border-blue-400 transition-colors duration-200 ${getFieldError(`segment_${index}_to`) && touchedFields.has(`segment_${index}_to`) ? errorInputClass : ''
                                        }`}>
                                        <LocationAutocomplete
                                            value={segment.to}
                                            onChange={(value) => updateMultiCitySegment(segment.id, 'to', value)}
                                            placeholder="Destination city"
                                            className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full !px-4 !pl-11 rounded-xl"
                                        />
                                        <Plane className="absolute left-4 top-1/2 transform -translate-y-1/2 rotate-90 w-5 h-5 text-gray-600 pointer-events-none" />
                                    </div>
                                    <div className="text-xs text-gray-400 mt-1">City or airport</div>
                                    {renderFieldError(`segment_${index}_to`)}
                                </div>

                                {/* Date */}
                                <div>
                                    <div className={`${inputWrapperClass} hover:border-blue-400 transition-colors duration-200 ${getFieldError(`segment_${index}_date`) && touchedFields.has(`segment_${index}_date`) ? errorInputClass : ''
                                        }`}>
                                        <Calendar className="w-5 h-5 text-gray-600 shrink-0 mr-3" />
                                        <input
                                            type="date"
                                            value={segment.date}
                                            min={index === 0 ? today : multiCitySegments[index - 1]?.date}
                                            onChange={(e) => updateMultiCitySegment(segment.id, 'date', e.target.value)}
                                            onBlur={() => markFieldAsTouched(`segment_${index}_date`)}
                                            className="w-full text-sm font-medium text-gray-700 bg-transparent focus:outline-none cursor-pointer"
                                            placeholder="Depart"
                                        />
                                    </div>
                                    <div className="text-xs text-gray-400 mt-1">Select date</div>
                                    {renderFieldError(`segment_${index}_date`)}
                                </div>

                                {/* Actions */}
                                <div className="flex gap-2">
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

                            {/* Small arrow indicator between segments - minimal spacing */}
                            {index < multiCitySegments.length - 1 && (
                                <div className="flex justify-center my-0.5">
                                    <div className="text-gray-400 text-xs">↓</div>
                                </div>
                            )}
                        </div>
                    ))}
                    {renderFieldError('multiCity')}
                </div>

                {/* Traveller & Class section for multi-city */}
                <div className="mt-4">
                    <div className="mb-1">
                        <span className="text-sm font-semibold text-gray-700">Travellers & Class</span>
                    </div>
                    <div className="relative">
                        <div className={`${inputWrapperClass} hover:border-blue-400 transition-colors duration-200 md:w-[300px] ${getFieldError('travelers') && touchedFields.has('travelers') ? errorInputClass : ''
                            }`}>
                            <button
                                ref={travelerButtonRef}
                                onClick={() => setShowTravelerCard(!showTravelerCard)}
                                className="w-full text-left flex items-center"
                            >
                                <Users className="w-5 h-5 text-gray-600 shrink-0 mr-3" />
                                <span className="text-sm font-medium text-gray-700">
                                    {totalTravelers} Traveller · {classPretty || 'Economy'}
                                </span>
                            </button>
                        </div>
                        <div className="text-xs text-gray-400 mt-1">Economy</div>
                        {renderFieldError('travelers')}

                        {/* Traveler Card - positioned above the button */}
                        {showTravelerCard && (
                            <div
                                ref={travelerCardRef}
                                className="absolute bottom-full left-0 mb-24 z-50 w-80"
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
            </div>
        );

        // ============= MOBILE RENDER =============
        const renderMobileHeader = () => (
            <header className="flex justify-between items-center py-4">
                <div className="flex items-center gap-3">
                    <button className="p-1">
                        <Menu size={24} className="text-gray-700" />
                    </button>
                    <div className="flex items-center gap-1">
                        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                            <span className="text-white font-bold text-sm">F</span>
                        </div>
                        <span className="font-semibold text-gray-800 text-lg">Flights</span>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button className="p-1">
                        <Search size={22} className="text-gray-700" />
                    </button>
                    <button className="p-1">
                        <User size={22} className="text-gray-700" />
                    </button>
                </div>
            </header>
        );

        const renderMobileHero = () => (
            <section className="mt-2 mb-6">
                <h1 className="text-3xl font-bold text-gray-800 leading-tight">
                    Where to<br />
                    <span className="text-blue-600">next?</span>
                </h1>
                <p className="text-gray-500 mt-2 text-sm">
                    Let's make your journey comfortable and memorable.
                </p>
            </section>
        );

        const renderMobileSearchForm = () => (
            <div className="bg-white rounded-2xl shadow-lg p-5 mb-6 border border-gray-100">
                {/* Trip Type Tabs */}
                <div className="flex gap-1 bg-gray-50 rounded-xl p-1 mb-5">
                    {(['oneway', 'return', 'multicity'] as const).map((type) => (
                        <button
                            key={type}
                            onClick={() => setTripType(type)}
                            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${tripType === type
                                ? 'bg-blue-600 text-white shadow-md'
                                : 'text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            {type === 'oneway' ? 'One Way' : type === 'return' ? 'Round Trip' : 'Multi City'}
                        </button>
                    ))}
                </div>

                {/* Show different content based on trip type */}
                {tripType === 'multicity' ? (
                    // Multi City View for Mobile
                    <div className="space-y-4">
                        {multiCitySegments.map((segment, index) => (
                            <div key={segment.id} className="relative">
                                {index > 0 && <div className="border-t border-gray-200 pt-4 mt-4"></div>}
                                <div className="space-y-3">
                                    {/* From */}
                                    <div>
                                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">From</label>
                                        <div className={`bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full border border-gray-200 hover:border-blue-400 transition-colors duration-200 ${getFieldError(`segment_${index}_from`) && touchedFields.has(`segment_${index}_from`) ? errorInputClass : ''}`}>
                                            <LocationAutocomplete
                                                value={segment.from}
                                                onChange={(value) => updateMultiCitySegment(segment.id, 'from', value)}
                                                placeholder="Departure city"
                                                className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full !px-4 !pl-11 rounded-xl"
                                            />
                                            <Plane className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-600 pointer-events-none" />
                                        </div>
                                        <div className="text-xs text-gray-400 mt-1">City or airport</div>
                                        {renderFieldError(`segment_${index}_from`)}
                                    </div>

                                    {/* To */}
                                    <div>
                                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">To</label>
                                        <div className={`bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full border border-gray-200 hover:border-blue-400 transition-colors duration-200 ${getFieldError(`segment_${index}_to`) && touchedFields.has(`segment_${index}_to`) ? errorInputClass : ''}`}>
                                            <LocationAutocomplete
                                                value={segment.to}
                                                onChange={(value) => updateMultiCitySegment(segment.id, 'to', value)}
                                                placeholder="Destination city"
                                                className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full !px-4 !pl-11 rounded-xl"
                                            />
                                            <Plane className="absolute left-4 top-1/2 transform -translate-y-1/2 rotate-90 w-5 h-5 text-gray-600 pointer-events-none" />
                                        </div>
                                        <div className="text-xs text-gray-400 mt-1">City or airport</div>
                                        {renderFieldError(`segment_${index}_to`)}
                                    </div>

                                    {/* Date */}
                                    <div>
                                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Departure Date</label>
                                        <div className={`${inputWrapperClass} hover:border-blue-400 transition-colors duration-200 ${getFieldError(`segment_${index}_date`) && touchedFields.has(`segment_${index}_date`) ? errorInputClass : ''}`}>
                                            <Calendar className="w-5 h-5 text-gray-600 shrink-0 mr-3" />
                                            <input
                                                type="date"
                                                value={segment.date}
                                                min={index === 0 ? today : multiCitySegments[index - 1]?.date}
                                                onChange={(e) => updateMultiCitySegment(segment.id, 'date', e.target.value)}
                                                onBlur={() => markFieldAsTouched(`segment_${index}_date`)}
                                                className="w-full text-sm font-medium text-gray-700 bg-transparent focus:outline-none cursor-pointer"
                                                placeholder="Depart"
                                            />
                                        </div>
                                        <div className="text-xs text-gray-400 mt-1">Select date</div>
                                        {renderFieldError(`segment_${index}_date`)}
                                    </div>

                                    {multiCitySegments.length > 1 && (
                                        <button
                                            onClick={() => removeMultiCitySegment(segment.id)}
                                            className="text-red-500 text-sm font-medium hover:text-red-700 transition-colors"
                                        >
                                            Remove Segment
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}

                        <button
                            onClick={addMultiCitySegment}
                            className="flex items-center gap-2 text-blue-600 text-sm font-medium hover:text-blue-700 transition-colors"
                        >
                            <Plus size={18} />
                            Add Another City
                        </button>
                    </div>
                ) : (
                    // One Way / Round Trip View for Mobile
                    <div className="space-y-3">
                        {/* From */}
                        <div className="relative">
                            <div className={`bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full border border-gray-200 hover:border-blue-400 transition-colors duration-200 ${getFieldError('from') && touchedFields.has('from') ? errorInputClass : ''}`}>
                                <LocationAutocomplete
                                    value={from}
                                    onChange={(value) => {
                                        setFrom(value);
                                        markFieldAsTouched('from');
                                    }}
                                    placeholder="Departure city"
                                    className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full !px-4 !pl-11 rounded-xl"
                                />
                                <Plane className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-600 pointer-events-none" />
                            </div>
                            <div className="text-xs text-gray-400 mt-1">City or airport</div>
                            {renderFieldError('from')}
                        </div>

                        {/* To */}
                        <div className="relative">
                            <div className={`bg-white rounded-xl shadow-sm h-[52px] flex items-center relative w-full border border-gray-200 hover:border-blue-400 transition-colors duration-200 ${getFieldError('to') && touchedFields.has('to') ? errorInputClass : ''}`}>
                                <LocationAutocomplete
                                    value={to}
                                    onChange={(value) => {
                                        setTo(value);
                                        markFieldAsTouched('to');
                                    }}
                                    placeholder="Destination city"
                                    className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none border-0 h-full !px-4 !pl-11 rounded-xl"
                                />
                                <Plane className="absolute left-4 top-1/2 transform -translate-y-1/2 rotate-90 w-5 h-5 text-gray-600 pointer-events-none" />
                            </div>
                            <div className="text-xs text-gray-400 mt-1">City or airport</div>
                            {renderFieldError('to')}
                        </div>

                        {/* Dates */}
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <div className={`${inputWrapperClass} hover:border-blue-400 transition-colors duration-200 ${getFieldError('departureDate') && touchedFields.has('departureDate') ? errorInputClass : ''}`}>
                                    <Calendar className="w-5 h-5 text-gray-600 shrink-0 mr-3" />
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
                                <div className="text-xs text-gray-400 mt-1">Select date</div>
                                {renderFieldError('departureDate')}
                            </div>
                            {tripType === 'return' && (
                                <div>
                                    <div className={`${inputWrapperClass} hover:border-blue-400 transition-colors duration-200 ${getFieldError('returnDate') && touchedFields.has('returnDate') ? errorInputClass : ''}`}>
                                        <Calendar className="w-5 h-5 text-gray-600 shrink-0 mr-3" />
                                        <input
                                            type="date"
                                            value={returnDate}
                                            min={departureDate || today}
                                            onChange={(e) => {
                                                const newReturnDate = e.target.value;
                                                setReturnDate(newReturnDate);

                                                const validationParams = {
                                                    tripType,
                                                    from,
                                                    to,
                                                    departureDate,
                                                    returnDate: newReturnDate,
                                                    adults,
                                                    children,
                                                    infants,
                                                    today
                                                };

                                                const result = FlightSearchValidator.validate(validationParams);
                                                setValidationErrors(result.errors);

                                                setTouchedFields(prev => new Set(prev).add('returnDate'));
                                            }}
                                            onBlur={() => markFieldAsTouched('returnDate')}
                                            className="w-full text-sm font-medium text-gray-700 bg-transparent focus:outline-none cursor-pointer"
                                            placeholder="Return"
                                        />
                                    </div>
                                    <div className="text-xs text-gray-400 mt-1">Select date</div>
                                    {renderFieldError('returnDate')}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Travellers & Class - Common for all trip types */}
                <div className="relative mt-4">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Travellers & Class</label>
                    <div className={`${inputWrapperClass} hover:border-blue-400 transition-colors duration-200 mt-1 ${getFieldError('travelers') && touchedFields.has('travelers') ? errorInputClass : ''}`}>
                        <button
                            ref={travelerButtonRef}
                            onClick={() => setShowTravelerCard(!showTravelerCard)}
                            className="w-full text-left flex items-center"
                        >
                            <Users className="w-5 h-5 text-gray-600 shrink-0 mr-3" />
                            <span className="text-sm font-medium text-gray-700">
                                {totalTravelers} Traveller · {classPretty || 'Economy'}
                            </span>
                        </button>
                    </div>
                    <div className="text-xs text-gray-400 mt-1">Economy</div>
                    {renderFieldError('travelers')}

                    {showTravelerCard && (
                        <div
                            ref={travelerCardRef}
                            className="fixed bottom-0 left-0 right-0 top-auto rounded-t-2xl z-50 w-full"
                            style={{
                                backgroundColor: 'white',
                                boxShadow: '0 -10px 30px rgba(0,0,0,0.2)',
                                maxHeight: '80vh',
                                overflow: 'auto',
                                padding: '1rem'
                            }}
                        >
                            <div className="flex justify-center mb-4">
                                <div className="w-12 h-1 bg-gray-300 rounded-full"></div>
                            </div>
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
                            <button
                                onClick={() => setShowTravelerCard(false)}
                                className="w-full mt-3 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    )}
                </div>

                {/* Search Button */}
                <button
                    onClick={handleFlightSearch}
                    disabled={isSearching}
                    className="w-full mt-5 bg-blue-600 text-white py-3.5 rounded-xl font-semibold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-colors duration-200 disabled:opacity-70"
                >
                    {isSearching ? 'Searching...' : 'Search Flights'}
                </button>
            </div>
        );

        const renderMobileQuickLinks = () => {
            const quickOptions = [
                { icon: Clock, label: 'Best Deals', color: 'text-green-600' },
                { icon: TrendingUp, label: 'Trending', color: 'text-purple-600' },
                { icon: DollarSign, label: 'Cheapest', color: 'text-orange-600' },
                { icon: Star, label: 'Top Rated', color: 'text-yellow-600' },
            ];

            return (
                <div className="mb-6">
                    <h2 className="text-sm font-semibold text-gray-600 mb-3">Quick Options</h2>
                    <div className="grid grid-cols-4 gap-2">
                        {quickOptions.map((option, index) => (
                            <button
                                key={index}
                                className="flex flex-col items-center gap-2 py-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors duration-200"
                            >
                                <option.icon size={22} className={option.color} />
                                <span className="text-xs text-gray-700">{option.label}</span>
                            </button>
                        ))}
                    </div>
                </div>
            );
        };

        const renderMobilePopularDestinations = () => {
            const destinations = [
                { city: 'Paris', country: 'France', price: '$450', image: '🇫🇷' },
                { city: 'Tokyo', country: 'Japan', price: '$680', image: '🇯🇵' },
                { city: 'New York', country: 'USA', price: '$520', image: '🇺🇸' },
                { city: 'Dubai', country: 'UAE', price: '$380', image: '🇦🇪' },
            ];

            return (
                <div>
                    <div className="flex justify-between items-center mb-3">
                        <h2 className="text-sm font-semibold text-gray-600">Popular Destinations</h2>
                        <button className="text-xs text-blue-600 font-medium">See All</button>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        {destinations.map((dest, index) => (
                            <div
                                key={index}
                                className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
                            >
                                <div className="text-3xl mb-2">{dest.image}</div>
                                <h3 className="font-semibold text-gray-800 text-sm">{dest.city}</h3>
                                <p className="text-xs text-gray-500">{dest.country}</p>
                                <div className="flex items-center justify-between mt-2">
                                    <span className="text-sm font-bold text-blue-600">{dest.price}</span>
                                    <Plane size={14} className="text-gray-400" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            );
        };

        const renderMobileFooter = () => {
            const navItems = [
                { icon: Home, label: 'Home', active: true },
                { icon: Plane, label: 'Flights', active: false },
                { icon: Calendar, label: 'Trips', active: false },
                { icon: User, label: 'Profile', active: false },
            ];

            return (
                <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-2">
                    <div className="flex justify-between items-center">
                        {navItems.map((item, index) => (
                            <button
                                key={index}
                                className={`flex flex-col items-center gap-0.5 py-1 px-3 ${item.active ? 'text-blue-600' : 'text-gray-400'
                                    }`}
                            >
                                <item.icon size={22} strokeWidth={item.active ? 2.5 : 2} />
                                <span className="text-[10px] font-medium">{item.label}</span>
                            </button>
                        ))}
                    </div>
                </footer>
            );
        };

        if (isMobile) {
            return (
                <div key="mobile-container" className="w-full max-w-md mx-auto min-h-screen bg-white relative overflow-y-auto pb-20">
                    <div className="px-4">
                        {renderMobileHeader()}
                        {renderMobileHero()}
                        {renderMobileSearchForm()}
                        {renderMobileQuickLinks()}
                        {renderMobilePopularDestinations()}
                    </div>
                    {renderMobileFooter()}
                </div>
            );
        }

        return (
            <div className="flex-1 flex flex-col">
                {/* Trip Type Selector - Centered */}
                <div className="flex justify-start mb-2">
                    <div className="flex items-center gap-6 backdrop-blur-sm px-6 py-2">
                        {(['oneway', 'return', 'multicity'] as const).map((t) => (
                            <label
                                key={t}
                                className="flex items-center gap-2 cursor-pointer select-none py-1"
                                onClick={() => {
                                    setTripType(t);
                                    setValidationErrors([]);
                                }}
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
                </div>

                {/* Content - Separate functions for each trip type */}
                <div>
                    {tripType === 'multicity' && renderMultiCityContent()}
                    {tripType === 'oneway' && renderOneWayContent()}
                    {tripType === 'return' && renderReturnContent()}
                </div>

                {/* Footer - Reduced margin top */}
                <div className="mt-2 flex justify-center">
                    <button
                        onClick={handleFlightSearch}
                        disabled={isSearching}
                        className="text-white font-semibold flex items-center gap-2 px-8 py-3 rounded-xl shadow-lg transition-all duration-200 whitespace-nowrap disabled:opacity-70 disabled:cursor-not-allowed"
                        style={{
                            backgroundColor: '#600505',
                        }}
                    >
                        {isSearching ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Searching...
                            </>
                        ) : (
                            <>
                                <Search className="w-4 h-4" />
                                Search Flights
                            </>
                        )}
                    </button>
                </div>
            </div>
        );
    }