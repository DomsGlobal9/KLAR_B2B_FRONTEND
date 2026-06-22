// import { useState, useRef, useEffect } from 'react';
// import { Calendar, Users, Search, Plus, Trash2, AlertCircle, Loader2 } from 'lucide-react';
// import LocationAutocomplete from '@/features/flights/components/Common/LocationAutocomplete';
// import TravelerDropdown from '@/features/flights/components/Common/TravelerDropdown';
// import { FlightSearchValidator, ValidationError } from '@/utils/FlightSearchValidator';

// interface ToursAndPackagesSearchSectionProps {
//     onFlightSearch: ((params: any) => void) | undefined;
// }

// interface MultiCitySegment {
//     id: string;
//     from: string;
//     to: string;
//     date: string;
// }

// export default function ToursAndPackagesSearchSection({ onFlightSearch }: ToursAndPackagesSearchSectionProps) {
//     const getTodayDate = () => {
//         const today = new Date();
//         const year = today.getFullYear();
//         const month = String(today.getMonth() + 1).padStart(2, '0');
//         const day = String(today.getDate()).padStart(2, '0');
//         return `${year}-${month}-${day}`;
//     };

//     const today = getTodayDate();

//     const [tripType, setTripType] = useState<'oneway' | 'return' | 'multicity'>('oneway');
//     const [from, setFrom] = useState('');
//     const [to, setTo] = useState('');
//     const [departureDate, setDepartureDate] = useState(today);
//     const [returnDate, setReturnDate] = useState('');
//     const [multiCitySegments, setMultiCitySegments] = useState<MultiCitySegment[]>([
//         { id: '1', from: '', to: '', date: today },
//         { id: '2', from: '', to: '', date: today }
//     ]);
//     const [adults, setAdults] = useState(1);
//     const [children, setChildren] = useState(0);
//     const [infants, setInfants] = useState(0);
//     const [travelClass, setTravelClass] = useState('');
//     const [fareType, setFareType] = useState('Regular');
//     const [showTravelerCard, setShowTravelerCard] = useState(false);
//     const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
//     const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());
//     const [isSearching, setIsSearching] = useState(false);
//     const travelerCardRef = useRef<HTMLDivElement>(null);
//     const travelerButtonRef = useRef<HTMLButtonElement>(null);

//     useEffect(() => {
//         const handler = (e: MouseEvent) => {
//             if (travelerCardRef.current && !travelerCardRef.current.contains(e.target as Node) &&
//                 travelerButtonRef.current && !travelerButtonRef.current.contains(e.target as Node)) {
//                 setShowTravelerCard(false);
//             }
//         };
//         document.addEventListener('mousedown', handler);
//         return () => document.removeEventListener('mousedown', handler);
//     }, []);

//     const validateTravelerCounts = () => {
//         if (children > adults || infants > adults) {
//             return { isValid: false, error: 'Children/Infants cannot exceed adults' };
//         }
//         return { isValid: true, error: null };
//     };

//     const runValidation = () => {
//         const validationParams = {
//             tripType,
//             from,
//             to,
//             departureDate,
//             returnDate,
//             multiCitySegments: tripType === 'multicity' ? multiCitySegments : undefined,
//             adults,
//             children,
//             infants,
//             today
//         };

//         const result = FlightSearchValidator.validate(validationParams);
//         setValidationErrors(result.errors);
//         return result.isValid;
//     };

//     const markFieldAsTouched = (field: string) => {
//         setTouchedFields(prev => new Set(prev).add(field));
//         runValidation();
//     };

//     const getFieldError = (field: string): string | undefined => {
//         if (!touchedFields.has(field)) return undefined;
//         return validationErrors.find(error => error.field === field)?.message;
//     };

//     const handleFlightSearch = async () => {
//         if (isSearching) return;
//         const allFields = new Set<string>();

//         if (tripType === 'multicity') {
//             multiCitySegments.forEach((_, index) => {
//                 allFields.add(`segment_${index}_from`);
//                 allFields.add(`segment_${index}_to`);
//                 allFields.add(`segment_${index}_date`);
//             });
//         } else {
//             allFields.add('from');
//             allFields.add('to');
//             allFields.add('departureDate');
//             if (tripType === 'return') {
//                 allFields.add('returnDate');
//             }
//         }
//         allFields.add('travelers');
//         setTouchedFields(allFields);

//         const isValid = runValidation();
//         if (!isValid) return;

//         setIsSearching(true);
//         try {
//             const extractCode = (loc: string) => {
//                 const match = loc.match(/\(([A-Z]{3})\)/);
//                 return match ? match[1] : loc.trim();
//             };

//             let routeInfos: any[] = [];
//             let segmentsForStorage: any[] = [];

//             if (tripType === 'multicity') {
//                 segmentsForStorage = multiCitySegments.map(segment => ({
//                     from: segment.from,
//                     to: segment.to,
//                     date: segment.date
//                 }));
//                 routeInfos = multiCitySegments.map(segment => ({
//                     fromCityOrAirport: { code: extractCode(segment.from) },
//                     toCityOrAirport: { code: extractCode(segment.to) },
//                     travelDate: segment.date,
//                 }));
//             } else {
//                 segmentsForStorage = [{ from, to, date: departureDate }];
//                 routeInfos = [{
//                     fromCityOrAirport: { code: extractCode(from) },
//                     toCityOrAirport: { code: extractCode(to) },
//                     travelDate: departureDate,
//                 }];

//                 if (tripType === 'return' && returnDate) {
//                     segmentsForStorage.push({ from: to, to: from, date: returnDate });
//                     routeInfos.push({
//                         fromCityOrAirport: { code: extractCode(to) },
//                         toCityOrAirport: { code: extractCode(from) },
//                         travelDate: returnDate,
//                     });
//                 }
//             }

//             const cabinClassMap: Record<string, string> = {
//                 'Economy': 'ECONOMY',
//                 'Premium Economy': 'PREMIUM_ECONOMY',
//                 'Business': 'BUSINESS',
//                 'First Class': 'FIRST',
//             };

//             const params = {
//                 tripType,
//                 from,
//                 to,
//                 departureDate,
//                 returnDate,
//                 segments: segmentsForStorage,
//                 multiCitySegments: tripType === 'multicity' ? multiCitySegments : undefined,
//                 travelers: `${adults + children + infants}`,
//                 class: travelClass ? (cabinClassMap[travelClass] || '') : '',
//                 fareType,
//                 travelerDetails: { adults, children, infants, total: adults + children + infants },
//                 searchQuery: {
//                     cabinClass: travelClass ? (cabinClassMap[travelClass] || '') : '',
//                     paxInfo: { ADULT: adults.toString(), CHILD: children.toString(), INFANT: infants.toString() },
//                     routeInfos,
//                 },
//             };

//             sessionStorage.setItem('flightSearchParams', JSON.stringify(params));
//             if (onFlightSearch) onFlightSearch(params);
//         } catch (error) {
//             console.error('Search error:', error);
//         } {
//             setTimeout(() => setIsSearching(false), 1000);
//         }
//     };

//     const totalTravelers = adults + children + infants;
//     const errorTextClass = "text-red-500 text-xs mt-1 absolute bottom-[-18px] left-4";

//     const renderFieldError = (fieldName: string) => {
//         const error = getFieldError(fieldName);
//         if (!error) return null;
//         return (
//             <div id={`error-${fieldName}`} className={`${errorTextClass} flex items-center gap-1 z-10`}>
//                 <AlertCircle className="w-3 h-3 shrink-0" />
//                 <span className="whitespace-nowrap">{error}</span>
//             </div>
//         );
//     };

//     // Shared style for input layouts matching Image 1
//     const containerStyle = {
//         backgroundColor: '#FFFFFF',
//         border: '1px solid #E6D5B8',
//         borderRadius: '24px',
//         boxShadow: '0px 10px 30px rgba(139, 92, 26, 0.05)',
//     };

//     return (
//         <div className="w-full max-w-7xl mx-auto px-4 relative pb-12">
//             {/* Trip Type Selector */}
//             <div className="flex justify-center mb-6">
//                 <div className="flex items-center gap-8 px-6 py-2">
//                     {(['oneway', 'return', 'multicity'] as const).map((t) => (
//                         <label
//                             key={t}
//                             className="flex items-center gap-2.5 cursor-pointer select-none group"
//                             onClick={() => {
//                                 setTripType(t);
//                                 setValidationErrors([]);
//                             }}
//                         >
//                             <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
//                                 tripType === t ? 'border-amber-600' : 'border-gray-300'
//                             }`}>
//                                 {tripType === t && <div className="w-2.5 h-2.5 bg-amber-600 rounded-full" />}
//                             </div>
//                             <span className={`text-sm font-semibold tracking-wide transition-all ${
//                                 tripType === t ? 'text-amber-900 font-bold' : 'text-gray-500 group-hover:text-gray-800'
//                             }`}>
//                                 {t === 'oneway' ? 'One Way' : t === 'return' ? 'Round Trip' : 'Multi City'}
//                             </span>
//                         </label>
//                     ))}
//                 </div>
//             </div>

//             {/* Main Form Area */}
//             <div style={containerStyle} className="w-full relative p-2 md:p-0">
//                 <div className="grid grid-cols-1 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-gray-200">
                    
//                     {/* From Section */}
//                     <div className="p-5 relative flex flex-col justify-center min-h-[95px]">
//                         <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">From</span>
//                         <div className="flex items-center gap-3 relative">
//                             <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-gray-700 shrink-0">
//                                 <svg className="w-4 h-4 transform -rotate-45" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/></svg>
//                             </div>
//                             <div className="flex-1 min-w-0">
//                                 <LocationAutocomplete
//                                     value={from}
//                                     onChange={(value) => { setFrom(value); markFieldAsTouched('from'); }}
//                                     placeholder="Departure city"
//                                     className="w-full bg-transparent font-serif text-lg font-bold text-gray-900 placeholder-gray-400 focus:outline-none border-0 p-0 m-0 leading-tight"
//                                 />
//                                 <div className="text-xs text-gray-400 mt-0.5">Location</div>
//                             </div>
//                         </div>
//                         {renderFieldError('from')}
                        
//                         {/* Swap indicator positioned beautifully over line gap */}
//                         <div className="hidden md:flex absolute -right-3.5 top-1/2 transform -translate-y-1/2 z-10 bg-white border border-gray-200 rounded-md p-1 cursor-pointer hover:bg-gray-50 text-slate-500 shadow-sm"
//                              onClick={() => { const temp = from; setFrom(to); setTo(temp); }}>
//                             <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"/></svg>
//                         </div>
//                     </div>

//                     {/* To Section */}
//                     <div className="p-5 relative flex flex-col justify-center min-h-[95px]">
//                         <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">To</span>
//                         <div className="flex items-center gap-3">
//                             <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-gray-700 shrink-0">
//                                 <svg className="w-4 h-4 transform rotate-45" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/></svg>
//                             </div>
//                             <div className="flex-1 min-w-0">
//                                 <LocationAutocomplete
//                                     value={to}
//                                     onChange={(value) => { setTo(value); markFieldAsTouched('to'); }}
//                                     placeholder="Destination city"
//                                     className="w-full bg-transparent font-serif text-lg font-bold text-gray-900 placeholder-gray-400 focus:outline-none border-0 p-0 m-0 leading-tight"
//                                 />
//                                 <div className="text-xs text-gray-400 mt-0.5">Location</div>
//                             </div>
//                         </div>
//                         {renderFieldError('to')}
//                     </div>

//                     {/* Departure Date Section */}
//                     <div className="p-5 relative flex flex-col justify-center min-h-[95px]">
//                         <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">Departure</span>
//                         <div className="flex items-center gap-3 relative">
//                             <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-gray-500 shrink-0">
//                                 <Calendar className="w-4 h-4 text-gray-700" />
//                             </div>
//                             <div className="flex-1 min-w-0 relative">
//                                 <input
//                                     type="date"
//                                     value={departureDate}
//                                     min={today}
//                                     onChange={(e) => { setDepartureDate(e.target.value); markFieldAsTouched('departureDate'); }}
//                                     className="w-full bg-transparent font-serif text-lg font-bold text-gray-900 focus:outline-none cursor-pointer appearance-none p-0 leading-tight"
//                                 />
//                                 <div className="text-xs text-gray-400 mt-0.5">Select date</div>
//                             </div>
//                         </div>
//                         {renderFieldError('departureDate')}
//                     </div>

//                     {/* Return Date Section */}
//                     <div className={`p-5 relative flex flex-col justify-center min-h-[95px] ${tripType === 'oneway' ? 'opacity-60' : ''}`}>
//                         <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">Return</span>
//                         <div className="flex items-center gap-3">
//                             <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-gray-500 shrink-0">
//                                 <Calendar className="w-4 h-4 text-gray-700" />
//                             </div>
//                             <div className="flex-1 min-w-0">
//                                 <input
//                                     type="date"
//                                     disabled={tripType === 'oneway'}
//                                     value={tripType === 'oneway' ? '' : returnDate}
//                                     placeholder="Optional"
//                                     min={departureDate || today}
//                                     onChange={(e) => { setReturnDate(e.target.value); markFieldAsTouched('returnDate'); }}
//                                     className="w-full bg-transparent font-serif text-lg font-bold text-gray-900 focus:outline-none disabled:cursor-not-allowed cursor-pointer p-0 leading-tight"
//                                 />
//                                 <div className="text-xs text-gray-400 mt-0.5">{tripType === 'oneway' ? 'Optional' : 'Select date'}</div>
//                             </div>
//                         </div>
//                         {tripType !== 'oneway' && renderFieldError('returnDate')}
//                     </div>

//                     {/* No of Travellers Section */}
//                     <div className="p-5 relative flex flex-col justify-center min-h-[95px]">
//                         <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">No of Travellers</span>
//                         <button
//                             ref={travelerButtonRef}
//                             onClick={() => setShowTravelerCard(!showTravelerCard)}
//                             className="w-full text-left flex items-center gap-3 focus:outline-none"
//                         >
//                             <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-gray-500 shrink-0">
//                                 <Users className="w-4 h-4 text-gray-700" />
//                             </div>
//                             <div className="flex-1 min-w-0">
//                                 <div className="font-serif text-lg font-bold text-gray-900 leading-tight">
//                                     {totalTravelers} {totalTravelers === 1 ? 'Traveller' : 'Travellers'}
//                                 </div>
//                                 <div className="text-xs text-gray-400 mt-0.5">{travelClass || 'No of People'}</div>
//                             </div>
//                         </button>
//                         {renderFieldError('travelers')}

//                         {/* Dropdown element popup position adjustments */}
//                         {showTravelerCard && (
//                             <div ref={travelerCardRef} className="absolute right-0 top-full mt-3 z-50 w-80 shadow-2xl rounded-xl bg-white border border-gray-100 p-1">
//                                 <TravelerDropdown
//                                     adults={adults} children={children} infants={infants}
//                                     travelClass={travelClass} fareType={fareType}
//                                     onAddAdult={() => { setAdults((a) => Math.min(a + 1, 9)); markFieldAsTouched('travelers'); }}
//                                     onRemoveAdult={() => { setAdults((a) => Math.max(a - 1, 1)); markFieldAsTouched('travelers'); }}
//                                     onAddChild={() => { setChildren((c) => c + 1); markFieldAsTouched('travelers'); }}
//                                     onRemoveChild={() => { setChildren((c) => Math.max(c - 1, 0)); markFieldAsTouched('travelers'); }}
//                                     onAddInfant={() => { setInfants((i) => i + 1); markFieldAsTouched('travelers'); }}
//                                     onRemoveInfant={() => { setInfants((i) => Math.max(i - 1, 0)); markFieldAsTouched('travelers'); }}
//                                     onClassChange={setTravelClass} onFareTypeChange={setFareType}
//                                     onClose={() => setShowTravelerCard(false)}
//                                     validateTravelerCounts={validateTravelerCounts}
//                                     maxTravelers={9} minAdults={1}
//                                 />
//                             </div>
//                         )}
//                     </div>
//                 </div>

//                 {/* Centered Overlapping Search Button matching Image 2 */}
//                 <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 z-20">
//                     <button
//                         onClick={handleFlightSearch}
//                         disabled={isSearching}
//                         className="text-white font-medium flex items-center gap-2.5 px-10 py-3.5 rounded-full shadow-lg transition-all duration-200 whitespace-nowrap disabled:opacity-70 disabled:cursor-not-allowed text-sm uppercase tracking-wider hover:scale-[1.02] active:scale-[0.98]"
//                         style={{ backgroundColor: '#4A0000' }}
//                     >
//                         {isSearching ? (
//                             <>
//                                 <Loader2 className="w-4 h-4 animate-spin" />
//                                 Searching...
//                             </>
//                         ) : (
//                             <>
//                                 <Search className="w-4 h-4 text-gray-300" />
//                                 Search Tours
//                             </>
//                         )}
//                     </button>
//                 </div>
//             </div>
//         </div>
//     );
// }







































import { useState, useRef, useEffect } from 'react';
import { Calendar, Users, Search, AlertCircle, Loader2 } from 'lucide-react';
import LocationAutocomplete from '@/features/flights/components/Common/LocationAutocomplete';
import TravelerDropdown from '@/features/flights/components/Common/TravelerDropdown';
import { FlightSearchValidator, ValidationError } from '@/utils/FlightSearchValidator';

interface ToursAndPackagesSearchSectionProps {
    onFlightSearch: ((params: any) => void) | undefined;
}

export default function ToursAndPackagesSearchSection({ onFlightSearch }: ToursAndPackagesSearchSectionProps) {
    const getTodayDate = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const today = getTodayDate();

    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [departureDate, setDepartureDate] = useState(today);
    const [returnDate, setReturnDate] = useState('');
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
        return { isValid: true, error: null };
    };

    const runValidation = () => {
        const validationParams = {
            tripType: 'return',
            from,
            to,
            departureDate,
            returnDate,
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

    const handleFlightSearch = async () => {
        if (isSearching) return;
        const allFields = new Set<string>(['from', 'to', 'departureDate', 'returnDate', 'travelers']);
        setTouchedFields(allFields);

        const isValid = runValidation();
        if (!isValid) return;

        setIsSearching(true);
        try {
            const extractCode = (loc: string) => {
                const match = loc.match(/\(([A-Z]{3})\)/);
                return match ? match[1] : loc.trim();
            };

            const segmentsForStorage = [
                { from, to, date: departureDate },
                { from: to, to: from, date: returnDate }
            ];

            const routeInfos = [
                {
                    fromCityOrAirport: { code: extractCode(from) },
                    toCityOrAirport: { code: extractCode(to) },
                    travelDate: departureDate,
                },
                {
                    fromCityOrAirport: { code: extractCode(to) },
                    toCityOrAirport: { code: extractCode(from) },
                    travelDate: returnDate,
                }
            ];

            const cabinClassMap: Record<string, string> = {
                'Economy': 'ECONOMY',
                'Premium Economy': 'PREMIUM_ECONOMY',
                'Business': 'BUSINESS',
                'First Class': 'FIRST',
            };

            const params = {
                tripType: 'return',
                from,
                to,
                departureDate,
                returnDate,
                segments: segmentsForStorage,
                travelers: `${adults + children + infants}`,
                class: travelClass ? (cabinClassMap[travelClass] || '') : '',
                fareType,
                travelerDetails: { adults, children, infants, total: adults + children + infants },
                searchQuery: {
                    cabinClass: travelClass ? (cabinClassMap[travelClass] || '') : '',
                    paxInfo: { ADULT: adults.toString(), CHILD: children.toString(), INFANT: infants.toString() },
                    routeInfos,
                },
            };

            sessionStorage.setItem('flightSearchParams', JSON.stringify(params));
            if (onFlightSearch) onFlightSearch(params);
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setTimeout(() => setIsSearching(false), 1000);
        }
    };

    const totalTravelers = adults + children + infants;
    const errorTextClass = "text-red-500 text-xs mt-1 absolute bottom-[-18px] left-4";

    const renderFieldError = (fieldName: string) => {
        const error = getFieldError(fieldName);
        if (!error) return null;
        return (
            <div id={`error-${fieldName}`} className={`${errorTextClass} flex items-center gap-1 z-10`}>
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span className="whitespace-nowrap">{error}</span>
            </div>
        );
    };

    const containerStyle = {
        backgroundColor: '#FFFFFF',
        border: '1px solid #E6D5B8',
        borderRadius: '24px',
        boxShadow: '0px 10px 30px rgba(139, 92, 26, 0.05)',
    };

    return (
        <div className="w-full max-w-7xl mx-auto px-4 relative pb-16 pt-6">
            
            {/* Main Form Area */}
            <div style={containerStyle} className="w-full relative p-2 md:p-0">
                <div className="grid grid-cols-1 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-gray-200">
                    
                    {/* From Section */}
                    <div className="p-5 relative flex flex-col justify-center min-h-[95px]">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">From</span>
                        <div className="flex items-center gap-3 relative">
                            <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-gray-700 shrink-0">
                                <svg className="w-4 h-4 transform -rotate-45" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/></svg>
                            </div>
                            <div className="flex-1 min-w-0">
                                <LocationAutocomplete
                                    value={from}
                                    onChange={(value) => { setFrom(value); markFieldAsTouched('from'); }}
                                    placeholder="Departure city"
                                    className="w-full bg-transparent font-serif text-lg font-bold text-gray-900 placeholder-gray-400 focus:outline-none border-0 p-0 m-0 leading-tight"
                                />
                                <div className="text-xs text-gray-400 mt-0.5">Location</div>
                            </div>
                        </div>
                        {renderFieldError('from')}
                        
                        {/* Swap indicator positioned over line gap */}
                        <div className="hidden md:flex absolute -right-3.5 top-1/2 transform -translate-y-1/2 z-10 bg-white border border-gray-200 rounded-md p-1 cursor-pointer hover:bg-gray-50 text-slate-500 shadow-sm"
                             onClick={() => { const temp = from; setFrom(to); setTo(temp); }}>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"/></svg>
                        </div>
                    </div>

                    {/* To Section */}
                    <div className="p-5 relative flex flex-col justify-center min-h-[95px]">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">To</span>
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-gray-700 shrink-0">
                                <svg className="w-4 h-4 transform rotate-45" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/></svg>
                            </div>
                            <div className="flex-1 min-w-0">
                                <LocationAutocomplete
                                    value={to}
                                    onChange={(value) => { setTo(value); markFieldAsTouched('to'); }}
                                    placeholder="Destination city"
                                    className="w-full bg-transparent font-serif text-lg font-bold text-gray-900 placeholder-gray-400 focus:outline-none border-0 p-0 m-0 leading-tight"
                                />
                                <div className="text-xs text-gray-400 mt-0.5">Location</div>
                            </div>
                        </div>
                        {renderFieldError('to')}
                    </div>

                    {/* Departure Date Section */}
                    <div className="p-5 relative flex flex-col justify-center min-h-[95px]">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">Departure</span>
                        <div className="flex items-center gap-3 relative">
                            <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-gray-500 shrink-0">
                                <Calendar className="w-4 h-4 text-gray-700" />
                            </div>
                            <div className="flex-1 min-w-0 relative">
                                <input
                                    type="date"
                                    value={departureDate}
                                    min={today}
                                    onChange={(e) => { setDepartureDate(e.target.value); markFieldAsTouched('departureDate'); }}
                                    className="w-full bg-transparent font-serif text-lg font-bold text-gray-900 focus:outline-none cursor-pointer appearance-none p-0 leading-tight"
                                />
                                <div className="text-xs text-gray-400 mt-0.5">Select date</div>
                            </div>
                        </div>
                        {renderFieldError('departureDate')}
                    </div>

                    {/* Return Date Section */}
                    <div className="p-5 relative flex flex-col justify-center min-h-[95px]">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">Return</span>
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-gray-500 shrink-0">
                                <Calendar className="w-4 h-4 text-gray-700" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <input
                                    type="date"
                                    value={returnDate}
                                    min={departureDate || today}
                                    onChange={(e) => { setReturnDate(e.target.value); markFieldAsTouched('returnDate'); }}
                                    className="w-full bg-transparent font-serif text-lg font-bold text-gray-900 focus:outline-none cursor-pointer p-0 leading-tight"
                                />
                                <div className="text-xs text-gray-400 mt-0.5">Optional</div>
                            </div>
                        </div>
                        {renderFieldError('returnDate')}
                    </div>

                    {/* No of Travellers Section */}
                    <div className="p-5 relative flex flex-col justify-center min-h-[95px]">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">No of Travellers</span>
                        <button
                            ref={travelerButtonRef}
                            onClick={() => setShowTravelerCard(!showTravelerCard)}
                            className="w-full text-left flex items-center gap-3 focus:outline-none"
                        >
                            <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-gray-500 shrink-0">
                                <Users className="w-4 h-4 text-gray-700" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="font-serif text-lg font-bold text-gray-900 leading-tight">
                                    {totalTravelers} {totalTravelers === 1 ? 'Traveller' : 'Travellers'}
                                </div>
                                <div className="text-xs text-gray-400 mt-0.5">{travelClass || 'No of People'}</div>
                            </div>
                        </button>
                        {renderFieldError('travelers')}

                        {showTravelerCard && (
                            <div ref={travelerCardRef} className="absolute right-0 top-full mt-3 z-50 w-80 shadow-2xl rounded-xl bg-white border border-gray-100 p-1">
                                <TravelerDropdown
                                    adults={adults} children={children} infants={infants}
                                    travelClass={travelClass} fareType={fareType}
                                    onAddAdult={() => { setAdults((a) => Math.min(a + 1, 9)); markFieldAsTouched('travelers'); }}
                                    onRemoveAdult={() => { setAdults((a) => Math.max(a - 1, 1)); markFieldAsTouched('travelers'); }}
                                    onAddChild={() => { setChildren((c) => c + 1); markFieldAsTouched('travelers'); }}
                                    onRemoveChild={() => { setChildren((c) => Math.max(c - 1, 0)); markFieldAsTouched('travelers'); }}
                                    onAddInfant={() => { setInfants((i) => i + 1); markFieldAsTouched('travelers'); }}
                                    onRemoveInfant={() => { setInfants((i) => Math.max(i - 1, 0)); markFieldAsTouched('travelers'); }}
                                    onClassChange={setTravelClass} onFareTypeChange={setFareType}
                                    onClose={() => setShowTravelerCard(false)}
                                    validateTravelerCounts={validateTravelerCounts}
                                    maxTravelers={9} minAdults={1}
                                />
                            </div>
                        )}
                    </div>
                </div>

                {/* Overlapping Seam Button Realignment (Exactly halfway intersected on border line like Image 2) */}
                <div className="absolute left-1/2 bottom-0 transform -translate-x-1/2 translate-y-1/2 z-20">
                    <button
                        onClick={handleFlightSearch}
                        disabled={isSearching}
                        className="text-white font-medium flex items-center gap-2.5 px-10 py-3.5 rounded-full shadow-xl transition-all duration-200 whitespace-nowrap disabled:opacity-70 disabled:cursor-not-allowed text-sm uppercase tracking-wider hover:scale-[1.02] active:scale-[0.98]"
                        style={{ backgroundColor: '#4A0000' }}
                    >
                        {isSearching ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Searching...
                            </>
                        ) : (
                            <>
                                <Search className="w-4 h-4 text-gray-300" />
                                Search Tours
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}