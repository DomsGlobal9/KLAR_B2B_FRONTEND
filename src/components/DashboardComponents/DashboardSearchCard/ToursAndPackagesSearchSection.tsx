// import { useState, useRef, useEffect } from 'react';
// import { Calendar, Users, Search, AlertCircle, Loader2 } from 'lucide-react';
// import LocationAutocomplete from '@/features/flights/components/Common/LocationAutocomplete';
// import TravelerDropdown from '@/features/flights/components/Common/TravelerDropdown';
// import { FlightSearchValidator, ValidationError } from '@/utils/FlightSearchValidator';

// interface ToursAndPackagesSearchSectionProps {
//     onFlightSearch: ((params: any) => void) | undefined;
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

//     const [from, setFrom] = useState('');
//     const [to, setTo] = useState('');
//     const [departureDate, setDepartureDate] = useState(today);
//     const [returnDate, setReturnDate] = useState('');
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
//             tripType: 'return',
//             from,
//             to,
//             departureDate,
//             returnDate,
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
//         const allFields = new Set<string>(['from', 'to', 'departureDate', 'returnDate', 'travelers']);
//         setTouchedFields(allFields);

//         const isValid = runValidation();
//         if (!isValid) return;

//         setIsSearching(true);
//         try {
//             const extractCode = (loc: string) => {
//                 const match = loc.match(/\(([A-Z]{3})\)/);
//                 return match ? match[1] : loc.trim();
//             };

//             const segmentsForStorage = [
//                 { from, to, date: departureDate },
//                 { from: to, to: from, date: returnDate }
//             ];

//             const routeInfos = [
//                 {
//                     fromCityOrAirport: { code: extractCode(from) },
//                     toCityOrAirport: { code: extractCode(to) },
//                     travelDate: departureDate,
//                 },
//                 {
//                     fromCityOrAirport: { code: extractCode(to) },
//                     toCityOrAirport: { code: extractCode(from) },
//                     travelDate: returnDate,
//                 }
//             ];

//             const cabinClassMap: Record<string, string> = {
//                 'Economy': 'ECONOMY',
//                 'Premium Economy': 'PREMIUM_ECONOMY',
//                 'Business': 'BUSINESS',
//                 'First Class': 'FIRST',
//             };

//             const params = {
//                 tripType: 'return',
//                 from,
//                 to,
//                 departureDate,
//                 returnDate,
//                 segments: segmentsForStorage,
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
//         } finally {
//             setTimeout(() => setIsSearching(false), 1000);
//         }
//     };

//     const totalTravelers = adults + children + infants;
//     const errorTextClass = "text-red-500 text-xs mt-1 absolute bottom-[-20px] left-5 font-sans font-medium";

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

//     return (
//         <div className="w-full max-w-7xl mx-auto px-4 relative pb-20 pt-6 font-sans">
            
//             {/* Unified Search Box Container Component with proper background tint matching Image 2 */}
//             <div className="w-full bg-[#FAF8F6] border border-[#E5D2B3] rounded-[24px] shadow-sm relative p-3 md:p-4">
//                 <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                    
//                     {/* Departure input zone */}
//                     <div className="relative flex flex-col w-full">
//                         <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">From</span>
//                         <div className="bg-white rounded-xl border border-gray-200 shadow-sm h-[52px] flex items-center px-4 relative group hover:border-gray-300 transition-colors">
//                             <LocationAutocomplete
//                                 value={from}
//                                 onChange={(value) => { setFrom(value); markFieldAsTouched('from'); }}
//                                 placeholder="Departure city"
//                                 className="w-full bg-transparent text-sm font-medium text-gray-800 placeholder-gray-400 focus:outline-none border-0 h-full p-0 pr-6"
//                             />
//                             <Search className="w-4 h-4 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
//                         </div>
//                         <span className="text-[11px] text-gray-400 mt-1 px-1 font-medium">City or airport</span>
//                         {renderFieldError('from')}
                        
//                         {/* Center inline swap button */}
//                         <div 
//                             className="hidden md:flex absolute -right-6 top-[38px] -translate-y-1/2 z-10 bg-white border border-gray-200 rounded-full w-7 h-7 items-center justify-center cursor-pointer shadow-sm hover:border-gray-300 hover:text-amber-700 text-gray-400 transition-all"
//                             onClick={() => { const temp = from; setFrom(to); setTo(temp); }}
//                         >
//                             <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
//                                 <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"/>
//                             </svg>
//                         </div>
//                     </div>

//                     {/* Destination input zone */}
//                     <div className="relative flex flex-col w-full">
//                         <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">To</span>
//                         <div className="bg-white rounded-xl border border-gray-200 shadow-sm h-[52px] flex items-center px-4 relative group hover:border-gray-300 transition-colors">
//                             <LocationAutocomplete
//                                 value={to}
//                                 onChange={(value) => { setTo(value); markFieldAsTouched('to'); }}
//                                 placeholder="Destination city"
//                                 className="w-full bg-transparent text-sm font-medium text-gray-800 placeholder-gray-400 focus:outline-none border-0 h-full p-0 pr-6"
//                             />
//                             <Search className="w-4 h-4 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
//                         </div>
//                         <span className="text-[11px] text-gray-400 mt-1 px-1 font-medium">City or airport</span>
//                         {renderFieldError('to')}
//                     </div>

//                     {/* Departure Date input zone */}
//                     <div className="relative flex flex-col w-full">
//                         <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">Departure</span>
//                         <div className="bg-white rounded-xl border border-gray-200 shadow-sm h-[52px] flex items-center px-4 relative group hover:border-gray-300 transition-colors cursor-pointer">
//                             <input
//                                 type="date"
//                                 value={departureDate}
//                                 min={today}
//                                 onChange={(e) => { setDepartureDate(e.target.value); markFieldAsTouched('departureDate'); }}
//                                 className="w-full bg-transparent text-sm font-medium text-gray-800 focus:outline-none cursor-pointer h-full appearance-none pr-6"
//                             />
//                             <Calendar className="w-4 h-4 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
//                         </div>
//                         <span className="text-[11px] text-gray-400 mt-1 px-1 font-medium">Select date</span>
//                         {renderFieldError('departureDate')}
//                     </div>

//                     {/* Return Date input zone */}
//                     <div className="relative flex flex-col w-full">
//                         <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">Return</span>
//                         <div className="bg-white rounded-xl border border-gray-200 shadow-sm h-[52px] flex items-center px-4 relative group hover:border-gray-300 transition-colors cursor-pointer">
//                             <input
//                                 type="date"
//                                 value={returnDate}
//                                 min={departureDate || today}
//                                 onChange={(e) => { setReturnDate(e.target.value); markFieldAsTouched('returnDate'); }}
//                                 className="w-full bg-transparent text-sm font-medium text-gray-800 focus:outline-none cursor-pointer h-full appearance-none pr-6"
//                             />
//                             <Calendar className="w-4 h-4 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
//                         </div>
//                         <span className="text-[11px] text-gray-400 mt-1 px-1 font-medium">Select date</span>
//                         {renderFieldError('returnDate')}
//                     </div>

//                     {/* Travellers & Class input zone */}
//                     <div className="relative flex flex-col w-full">
//                         <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">Travellers & Class</span>
//                         <button
//                             ref={travelerButtonRef}
//                             onClick={() => setShowTravelerCard(!showTravelerCard)}
//                             className="w-full bg-white rounded-xl border border-gray-200 shadow-sm h-[52px] flex items-center px-4 text-left group hover:border-gray-300 transition-colors focus:outline-none relative"
//                         >
//                             <span className="text-sm font-medium text-gray-800 truncate pr-6">
//                                 {totalTravelers} {totalTravelers === 1 ? 'Traveller' : 'Travellers'}
//                                 {travelClass ? ` · ${travelClass}` : ' · Economy'}
//                             </span>
//                             <Users className="w-4 h-4 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
//                         </button>
//                         <span className="text-[11px] text-gray-400 mt-1 px-1 font-medium">Economy</span>
//                         {renderFieldError('travelers')}

//                         {showTravelerCard && (
//                             <div ref={travelerCardRef} className="absolute right-0 bottom-full mb-3 z-50 w-80 shadow-2xl rounded-xl bg-white border border-gray-100 p-1">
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

//                 {/* Floating Seam Search Button - Completely pulled below the layout container box border edge line */}
//                 <div className="absolute left-1/2 bottom-0 transform -translate-x-1/2 translate-y-1/2 z-20">
//                     <button
//                         onClick={handleFlightSearch}
//                         disabled={isSearching}
//                         className="text-white font-semibold flex items-center justify-center gap-2 px-10 h-12 rounded-full shadow-lg transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed text-sm select-none hover:bg-[#4E0404] active:scale-[0.98]"
//                         style={{ backgroundColor: '#620404' }}
//                     >
//                         {isSearching ? (
//                             <>
//                                 <Loader2 className="w-4 h-4 animate-spin" />
//                                 <span>Searching...</span>
//                             </>
//                         ) : (
//                             <>
//                                 <Search className="w-4 h-4 text-white opacity-90" />
//                                 <span>Search Tours</span>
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
    const errorTextClass = "text-red-500 text-xs mt-1 absolute bottom-[-20px] left-5 font-sans font-medium";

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

    return (
        <div className="w-full max-w-7xl mx-auto px-4 relative pb-16 pt-6 font-sans">
            {/* Main container matching second image layout */}
            <div className="w-full bg-[#FAF8F6] border border-[#E5D2B3] rounded-[24px] shadow-sm relative p-4 md:p-5">
                
                {/* Header row matching second image - From, To, Departure, Return */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                    
                    {/* From Column */}
                    <div className="relative flex flex-col w-full">
                        <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">From</span>
                        <div className="bg-white rounded-xl border border-gray-200 shadow-sm h-[52px] flex items-center px-4 relative group hover:border-gray-300 transition-colors">
                            <LocationAutocomplete
                                value={from}
                                onChange={(value) => { setFrom(value); markFieldAsTouched('from'); }}
                                placeholder="Departure city"
                                className="w-full bg-transparent text-sm font-medium text-gray-800 placeholder-gray-400 focus:outline-none border-0 h-full p-0 pr-6"
                            />
                            <Search className="w-4 h-4 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                        <span className="text-[11px] text-gray-400 mt-1 px-1 font-medium">City or airport</span>
                        {renderFieldError('from')}
                    </div>

                    {/* To Column */}
                    <div className="relative flex flex-col w-full">
                        <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">To</span>
                        <div className="bg-white rounded-xl border border-gray-200 shadow-sm h-[52px] flex items-center px-4 relative group hover:border-gray-300 transition-colors">
                            <LocationAutocomplete
                                value={to}
                                onChange={(value) => { setTo(value); markFieldAsTouched('to'); }}
                                placeholder="Destination city"
                                className="w-full bg-transparent text-sm font-medium text-gray-800 placeholder-gray-400 focus:outline-none border-0 h-full p-0 pr-6"
                            />
                            <Search className="w-4 h-4 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                        <span className="text-[11px] text-gray-400 mt-1 px-1 font-medium">City or airport</span>
                        {renderFieldError('to')}
                    </div>

                    {/* Departure Date Column */}
                    <div className="relative flex flex-col w-full">
                        <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">Departure</span>
                        <div className="bg-white rounded-xl border border-gray-200 shadow-sm h-[52px] flex items-center px-4 relative group hover:border-gray-300 transition-colors cursor-pointer">
                            <input
                                type="date"
                                value={departureDate}
                                min={today}
                                onChange={(e) => { setDepartureDate(e.target.value); markFieldAsTouched('departureDate'); }}
                                className="w-full bg-transparent text-sm font-medium text-gray-800 focus:outline-none cursor-pointer h-full appearance-none pr-6"
                            />
                            <Calendar className="w-4 h-4 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                        <span className="text-[11px] text-gray-400 mt-1 px-1 font-medium">Select date</span>
                        {renderFieldError('departureDate')}
                    </div>

                    {/* Return Date Column */}
                    <div className="relative flex flex-col w-full">
                        <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">Return</span>
                        <div className="bg-white rounded-xl border border-gray-200 shadow-sm h-[52px] flex items-center px-4 relative group hover:border-gray-300 transition-colors cursor-pointer">
                            <input
                                type="date"
                                value={returnDate}
                                min={departureDate || today}
                                onChange={(e) => { setReturnDate(e.target.value); markFieldAsTouched('returnDate'); }}
                                className="w-full bg-transparent text-sm font-medium text-gray-800 focus:outline-none cursor-pointer h-full appearance-none pr-6"
                            />
                            <Calendar className="w-4 h-4 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                        <span className="text-[11px] text-gray-400 mt-1 px-1 font-medium">Select date</span>
                        {renderFieldError('returnDate')}
                    </div>

                    {/* Travellers & Class Column - Matching second image with Economy label below */}
                    <div className="relative flex flex-col w-full">
                        <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">Travellers & Class</span>
                        <button
                            ref={travelerButtonRef}
                            onClick={() => setShowTravelerCard(!showTravelerCard)}
                            className="w-full bg-white rounded-xl border border-gray-200 shadow-sm h-[52px] flex items-center px-4 text-left group hover:border-gray-300 transition-colors focus:outline-none relative"
                        >
                            <span className="text-sm font-medium text-gray-800 truncate pr-6">
                                {totalTravelers} {totalTravelers === 1 ? 'Traveller' : 'Travellers'}
                                {travelClass ? ` · ${travelClass}` : ' · Economy'}
                            </span>
                            <Users className="w-4 h-4 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </button>
                        <span className="text-[11px] text-gray-400 mt-1 px-1 font-medium">Economy</span>
                        {renderFieldError('travelers')}

                        {showTravelerCard && (
                            <div ref={travelerCardRef} className="absolute right-0 bottom-full mb-3 z-50 w-80 shadow-2xl rounded-xl bg-white border border-gray-100 p-1">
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

                {/* Search Button - Positioned below the container as shown in second image */}
                <div className="flex justify-center mt-6 md:mt-8">
                    <button
                        onClick={handleFlightSearch}
                        disabled={isSearching}
                        className="text-white font-semibold flex items-center justify-center gap-2 px-10 h-12 rounded-full shadow-lg transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed text-sm select-none hover:bg-[#4E0404] active:scale-[0.98]"
                        style={{ backgroundColor: '#620404' }}
                    >
                        {isSearching ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Searching...</span>
                            </>
                        ) : (
                            <>
                                <Search className="w-4 h-4 text-white opacity-90" />
                                <span>Search Tours</span>
                            </>
                        )}
                    </button>
                </div>

            </div>
        </div>
    );
}