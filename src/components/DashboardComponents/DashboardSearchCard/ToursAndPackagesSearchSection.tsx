// import { useState, useRef, useEffect } from 'react';
// import { Calendar, Users, Search, AlertCircle, Loader2, Plane } from 'lucide-react';
// import { useNavigate } from 'react-router-dom'; // React Router navigation
// import LocationAutocomplete from '@/features/flights/components/Common/LocationAutocomplete';
// import TravelerDropdown from '@/features/flights/components/Common/TravelerDropdown';
// import { FlightSearchValidator, ValidationError } from '@/utils/FlightSearchValidator';

// interface ToursAndPackagesSearchSectionProps {
//   onToursSearch: ((params: any) => void) | undefined;
// }

// export default function ToursAndPackagesSearchSection({
//   onToursSearch,
// }: ToursAndPackagesSearchSectionProps) {
//   const navigate = useNavigate();

//   const getTodayDate = () => {
//     const today = new Date();
//     const year = today.getFullYear();
//     const month = String(today.getMonth() + 1).padStart(2, '0');
//     const day = String(today.getDate()).padStart(2, '0');
//     return `${year}-${month}-${day}`;
//   };

//   const today = getTodayDate();

//   // Search Params state
//   const [from, setFrom] = useState('');
//   const [to, setTo] = useState('');
//   const [departureDate, setDepartureDate] = useState(today);
//   const [returnDate, setReturnDate] = useState('');
//   const [adults, setAdults] = useState(1);
//   const [children, setChildren] = useState(0);
//   const [infants, setInfants] = useState(0);
//   const [travelClass, setTravelClass] = useState('');
//   const [fareType, setFareType] = useState('Regular');
//   const [showTravelerCard, setShowTravelerCard] = useState(false);
//   const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
//   const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());
//   const [isSearching, setIsSearching] = useState(false);

//   const travelerCardRef = useRef<HTMLDivElement>(null);
//   const travelerButtonRef = useRef<HTMLButtonElement>(null);

//   useEffect(() => {
//     const handler = (e: MouseEvent) => {
//       if (
//         travelerCardRef.current &&
//         !travelerCardRef.current.contains(e.target as Node) &&
//         travelerButtonRef.current &&
//         !travelerButtonRef.current.contains(e.target as Node)
//       ) {
//         setShowTravelerCard(false);
//       }
//     };
//     document.addEventListener('mousedown', handler);
//     return () => document.removeEventListener('mousedown', handler);
//   }, []);

//   const validateTravelerCounts = () => {
//     if (children > adults || infants > adults) {
//       return { isValid: false, error: 'Children/Infants cannot exceed adults' };
//     }
//     return { isValid: true, error: null };
//   };

//   const runValidation = () => {
//     const validationParams = {
//       tripType: 'return',
//       from,
//       to,
//       departureDate,
//       returnDate,
//       adults,
//       children,
//       infants,
//       today,
//     };

//     // Using the renamed variable for the validator, but still pointing to the existing file
//     const result = FlightSearchValidator.validate(validationParams);
//     setValidationErrors(result.errors);
//     return result.isValid;
//   };

//   const markFieldAsTouched = (field: string) => {
//     setTouchedFields((prev) => new Set(prev).add(field));
//     runValidation();
//   };

//   const getFieldError = (field: string): string | undefined => {
//     if (!touchedFields.has(field)) return undefined;
//     return validationErrors.find((error) => error.field === field)?.message;
//   };

//   const handleToursSearch = async () => {
//     if (isSearching) return;
//     const allFields = new Set<string>(['from', 'to', 'departureDate', 'returnDate', 'travelers']);
//     setTouchedFields(allFields);

//     const isValid = runValidation();
//     if (!isValid) return;

//     setIsSearching(true);
//     try {
//       const extractCode = (loc: string) => {
//         const match = loc.match(/\(([A-Z]{3})\)/);
//         return match ? match[1] : loc.trim();
//       };

//       const segmentsForStorage = [
//         { from, to, date: departureDate },
//         { from: to, to: from, date: returnDate },
//       ];

//       const routeInfos = [
//         {
//           fromCityOrAirport: { code: extractCode(from) },
//           toCityOrAirport: { code: extractCode(to) },
//           travelDate: departureDate,
//         },
//         {
//           fromCityOrAirport: { code: extractCode(to) },
//           toCityOrAirport: { code: extractCode(from) },
//           travelDate: returnDate,
//         },
//       ];

//       const cabinClassMap: Record<string, string> = {
//         Economy: 'ECONOMY',
//         'Premium Economy': 'PREMIUM_ECONOMY',
//         Business: 'BUSINESS',
//         'First Class': 'FIRST',
//       };

//       const params = {
//         tripType: 'round-trip',
//         from,
//         to,
//         departureDate,
//         returnDate,
//         segments: segmentsForStorage,
//         travelers: `${adults + children + infants}`,
//         class: travelClass ? cabinClassMap[travelClass] || '' : '',
//         fareType,
//         travelerDetails: { adults, children, infants, total: adults + children + infants },
//         searchQuery: {
//           cabinClass: travelClass ? cabinClassMap[travelClass] || '' : '',
//           paxInfo: {
//             ADULT: adults.toString(),
//             CHILD: children.toString(),
//             INFANT: infants.toString(),
//           },
//           routeInfos,
//         },
//       };

//       sessionStorage.setItem('toursSearchParams', JSON.stringify(params)); // Saved with Tours key

//       if (onToursSearch) onToursSearch(params);

//       // Redirects to your desired route
//       navigate('/packages/search');
//     } catch (error) {
//       console.error('Search error:', error);
//     } finally {
//       setTimeout(() => setIsSearching(false), 1000);
//     }
//   };

//   const totalTravelers = adults + children + infants;
//   const errorTextClass =
//     'text-red-500 text-xs mt-1 absolute bottom-[-20px] left-5 font-sans font-medium';

//   const renderFieldError = (fieldName: string) => {
//     const error = getFieldError(fieldName);
//     if (!error) return null;
//     return (
//       <div id={`error-${fieldName}`} className={`${errorTextClass} flex items-center gap-1 z-10`}>
//         <AlertCircle className="w-3 h-3 shrink-0" />
//         <span className="whitespace-nowrap">{error}</span>
//       </div>
//     );
//   };

//   return (
//     <div className="w-full max-w-7xl mx-auto px-4 relative pb-16 pt-6 font-sans">
//       {/* Main container */}
//       <div className="w-full bg-[#FAF8F6] border border-[#E5D2B3] rounded-[24px] shadow-sm p-4 md:p-6">
//         {/* Grid layout - Expanded to 4 columns */}
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
//           {/* From Column - Expanded */}
//           <div className="relative flex flex-col w-full col-span-1">
//             <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">From</span>
//             <div className="relative bg-white rounded-xl border border-gray-200 shadow-sm h-[52px] flex items-center px-3 gap-3 hover:border-gray-300 transition-colors">
//               <Plane className="w-5 h-5 text-gray-400 shrink-0" />
//               <LocationAutocomplete
//                 value={from}
//                 onChange={(value) => {
//                   setFrom(value);
//                   markFieldAsTouched('from');
//                 }}
//                 placeholder="City or airport"
//                 className="w-full bg-transparent text-sm font-medium text-gray-800 placeholder-gray-400 focus:outline-none border-0 h-full p-0"
//                 popupClassName="min-w-[320px] sm:min-w-[400px] shadow-xl"
//               />
//             </div>
//             {renderFieldError('from')}
//           </div>

//           {/* To Column - Expanded */}
//           <div className="relative flex flex-col w-full col-span-1">
//             <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">To</span>
//             <div className="relative bg-white rounded-xl border border-gray-200 shadow-sm h-[52px] flex items-center px-3 gap-3 hover:border-gray-300 transition-colors">
//               <Plane className="w-5 h-5 text-gray-400 shrink-0" />
//               <LocationAutocomplete
//                 value={to}
//                 onChange={(value) => {
//                   setTo(value);
//                   markFieldAsTouched('to');
//                 }}
//                 placeholder="City or airport"
//                 className="w-full bg-transparent text-sm font-medium text-gray-800 placeholder-gray-400 focus:outline-none border-0 h-full p-0"
//                 popupClassName="min-w-[320px] sm:min-w-[400px] shadow-xl"
//               />
//             </div>
//             {renderFieldError('to')}
//           </div>

//           {/* Departure Date Column - Expanded */}
//           <div className="relative flex flex-col w-full col-span-1">
//             <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">
//               Departure
//             </span>
//             <div className="relative bg-white rounded-xl border border-gray-200 shadow-sm h-[52px] flex items-center px-3 gap-3 hover:border-gray-300 transition-colors cursor-pointer">
//               <Calendar className="w-5 h-5 text-gray-400 shrink-0" />
//               <input
//                 type="date"
//                 value={departureDate}
//                 min={today}
//                 onChange={(e) => {
//                   setDepartureDate(e.target.value);
//                   markFieldAsTouched('departureDate');
//                 }}
//                 className="w-full bg-transparent text-sm font-medium text-gray-800 focus:outline-none cursor-pointer h-full appearance-none"
//               />
//             </div>
//             {renderFieldError('departureDate')}
//           </div>

//           {/* Return Date Column - Expanded */}
//           <div className="relative flex flex-col w-full col-span-1">
//             <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">
//               Return
//             </span>
//             <div className="relative bg-white rounded-xl border border-gray-200 shadow-sm h-[52px] flex items-center px-3 gap-3 hover:border-gray-300 transition-colors cursor-pointer">
//               <Calendar className="w-5 h-5 text-gray-400 shrink-0" />
//               <input
//                 type="date"
//                 value={returnDate}
//                 min={departureDate || today}
//                 onChange={(e) => {
//                   setReturnDate(e.target.value);
//                   markFieldAsTouched('returnDate');
//                 }}
//                 className="w-full bg-transparent text-sm font-medium text-gray-800 focus:outline-none cursor-pointer h-full appearance-none"
//               />
//             </div>
//             {renderFieldError('returnDate')}
//           </div>
//         </div>

//         {/* Travellers Row - Placed outside the 4-col grid to give it full width */}
//         <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
//           <div className="relative flex flex-col w-full col-span-1 lg:col-span-1">
//             <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">
//               Travellers & Class
//             </span>
//             <button
//               ref={travelerButtonRef}
//               onClick={() => setShowTravelerCard(!showTravelerCard)}
//               className="w-full bg-white rounded-xl border border-gray-200 shadow-sm h-[52px] flex items-center px-3 text-left group hover:border-gray-300 transition-colors focus:outline-none relative"
//             >
//               <Users className="w-5 h-5 text-gray-400 shrink-0" />
//               <span className="text-sm font-medium text-gray-800 truncate pl-2">
//                 {totalTravelers} {totalTravelers === 1 ? 'Traveller' : 'Travellers'}
//                 {travelClass ? ` · ${travelClass}` : ' · Economy'}
//               </span>
//             </button>
//             {renderFieldError('travelers')}

//             {showTravelerCard && (
//               <div
//                 ref={travelerCardRef}
//                 className="absolute right-0 bottom-full mb-3 z-50 w-80 shadow-2xl rounded-xl bg-white border border-gray-100 p-1"
//               >
//                 <TravelerDropdown
//                   adults={adults}
//                   children={children}
//                   infants={infants}
//                   travelClass={travelClass}
//                   fareType={fareType}
//                   onAddAdult={() => {
//                     setAdults((a) => Math.min(a + 1, 9));
//                     markFieldAsTouched('travelers');
//                   }}
//                   onRemoveAdult={() => {
//                     setAdults((a) => Math.max(a - 1, 1));
//                     markFieldAsTouched('travelers');
//                   }}
//                   onAddChild={() => {
//                     setChildren((c) => c + 1);
//                     markFieldAsTouched('travelers');
//                   }}
//                   onRemoveChild={() => {
//                     setChildren((c) => Math.max(c - 1, 0));
//                     markFieldAsTouched('travelers');
//                   }}
//                   onAddInfant={() => {
//                     setInfants((i) => i + 1);
//                     markFieldAsTouched('travelers');
//                   }}
//                   onRemoveInfant={() => {
//                     setInfants((i) => Math.max(i - 1, 0));
//                     markFieldAsTouched('travelers');
//                   }}
//                   onClassChange={setTravelClass}
//                   onFareTypeChange={setFareType}
//                   onClose={() => setShowTravelerCard(false)}
//                   validateTravelerCounts={validateTravelerCounts}
//                   maxTravelers={9}
//                   minAdults={1}
//                 />
//               </div>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* Search Button - Centered below */}
//       <div className="flex justify-center mt-6">
//         <button
//           onClick={handleToursSearch}
//           disabled={isSearching}
//           className="text-white font-semibold flex items-center justify-center gap-2 px-8 sm:px-10 h-12 rounded-2xl shadow-lg transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed text-sm select-none hover:bg-[#4E0404] active:scale-[0.98] min-w-[160px]"
//           style={{ backgroundColor: '#620404' }}
//         >
//           {isSearching ? (
//             <>
//               <Loader2 className="w-4 h-4 animate-spin" />
//               <span>Searching...</span>
//             </>
//           ) : (
//             <>
//               <Search className="w-4 h-4 text-white opacity-90" />
//               <span>Search Tours</span>
//             </>
//           )}
//         </button>
//       </div>
//     </div>
//   );
// }































































import { useState, useRef, useEffect } from 'react';
import { Calendar, Users, Search, AlertCircle, Loader2, Plane } from 'lucide-react';
import { useNavigate } from 'react-router-dom'; 
import LocationAutocomplete from '@/features/flights/components/Common/LocationAutocomplete';
import TravelerDropdown from '@/features/flights/components/Common/TravelerDropdown';
import { FlightSearchValidator, ValidationError } from '@/utils/FlightSearchValidator';
import { MobileToursAndPackagesSearchSection } from '@/pages/Packages/MobileToursAndPackagesSearchSection';
// import { MobileToursAndPackagesSearchSection } from './MobileToursAndPackagesSearchSection';

interface ToursAndPackagesSearchSectionProps {
  onToursSearch: ((params: any) => void) | undefined;
}

export default function ToursAndPackagesSearchSection({
  onToursSearch,
}: ToursAndPackagesSearchSectionProps) {
  const navigate = useNavigate();

  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const today = getTodayDate();

  // Search Params state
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

  // Responsive Breakpoint State
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const travelerCardRef = useRef<HTMLDivElement>(null);
  const travelerButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        travelerCardRef.current &&
        !travelerCardRef.current.contains(e.target as Node) &&
        travelerButtonRef.current &&
        !travelerButtonRef.current.contains(e.target as Node)
      ) {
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
      today,
    };

    const result = FlightSearchValidator.validate(validationParams);
    setValidationErrors(result.errors);
    return result.isValid;
  };

  const markFieldAsTouched = (field: string) => {
    setTouchedFields((prev) => new Set(prev).add(field));
    runValidation();
  };

  const getFieldError = (field: string): string | undefined => {
    if (!touchedFields.has(field)) return undefined;
    return validationErrors.find((error) => error.field === field)?.message;
  };

  const handleToursSearch = async () => {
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
        { from: to, to: from, date: returnDate },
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
        },
      ];

      const cabinClassMap: Record<string, string> = {
        Economy: 'ECONOMY',
        'Premium Economy': 'PREMIUM_ECONOMY',
        Business: 'BUSINESS',
        'First Class': 'FIRST',
      };

      const params = {
        tripType: 'round-trip',
        from,
        to,
        departureDate,
        returnDate,
        segments: segmentsForStorage,
        travelers: `${adults + children + infants}`,
        class: travelClass ? cabinClassMap[travelClass] || '' : '',
        fareType,
        travelerDetails: { adults, children, infants, total: adults + children + infants },
        searchQuery: {
          cabinClass: travelClass ? cabinClassMap[travelClass] || '' : '',
          paxInfo: {
            ADULT: adults.toString(),
            CHILD: children.toString(),
            INFANT: infants.toString(),
          },
          routeInfos,
        },
      };

      sessionStorage.setItem('toursSearchParams', JSON.stringify(params));

      if (onToursSearch) onToursSearch(params);

      // Redirect route updated to match specification
      navigate('/packages/search');
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setTimeout(() => setIsSearching(false), 1000);
    }
  };

  const totalTravelers = adults + children + infants;
  const errorTextClass =
    'text-red-500 text-xs mt-1 absolute bottom-[-20px] left-5 font-sans font-medium';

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

  // If mobile viewport is active, return mobile interface and forward execution dependencies
  if (isMobile) {
    return (
      <MobileToursAndPackagesSearchSection
        from={from}
        setFrom={setFrom}
        to={to}
        setTo={setTo}
        departureDate={departureDate}
        setDepartureDate={setDepartureDate}
        returnDate={returnDate}
        setReturnDate={setReturnDate}
        adults={adults}
        setAdults={setAdults}
        childrenCount={children}
        setChildren={setChildren}
        infants={infants}
        setInfants={setInfants}
        travelClass={travelClass}
        setTravelClass={setTravelClass}
        fareType={fareType}
        setFareType={setFareType}
        totalTravelers={totalTravelers}
        showTravelerCard={showTravelerCard}
        setShowTravelerCard={setShowTravelerCard}
        travelerButtonRef={travelerButtonRef}
        travelerCardRef={travelerCardRef}
        validateTravelerCounts={validateTravelerCounts}
        getFieldError={getFieldError}
        markFieldAsTouched={markFieldAsTouched}
        handleToursSearch={handleToursSearch}
        isSearching={isSearching}
        today={today}
      />
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 relative pb-16 pt-6 font-sans">
      <div className="w-full bg-[#FAF8F6] border border-[#E5D2B3] rounded-[24px] shadow-sm p-4 md:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* From Column */}
          <div className="relative flex flex-col w-full col-span-1">
            <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">From</span>
            <div className="relative bg-white rounded-xl border border-gray-200 shadow-sm h-[52px] flex items-center px-3 gap-3 hover:border-gray-300 transition-colors">
              <Plane className="w-5 h-5 text-gray-400 shrink-0" />
              <LocationAutocomplete
                value={from}
                onChange={(value) => {
                  setFrom(value);
                  markFieldAsTouched('from');
                }}
                placeholder="City or airport"
                className="w-full bg-transparent text-sm font-medium text-gray-800 placeholder-gray-400 focus:outline-none border-0 h-full p-0"
                popupClassName="min-w-[320px] sm:min-w-[400px] shadow-xl"
              />
            </div>
            {renderFieldError('from')}
          </div>

          {/* To Column */}
          <div className="relative flex flex-col w-full col-span-1">
            <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">To</span>
            <div className="relative bg-white rounded-xl border border-gray-200 shadow-sm h-[52px] flex items-center px-3 gap-3 hover:border-gray-300 transition-colors">
              <Plane className="w-5 h-5 text-gray-400 shrink-0" />
              <LocationAutocomplete
                value={to}
                onChange={(value) => {
                  setTo(value);
                  markFieldAsTouched('to');
                }}
                placeholder="City or airport"
                className="w-full bg-transparent text-sm font-medium text-gray-800 placeholder-gray-400 focus:outline-none border-0 h-full p-0"
                popupClassName="min-w-[320px] sm:min-w-[400px] shadow-xl"
              />
            </div>
            {renderFieldError('to')}
          </div>

          {/* Departure Date Column */}
          <div className="relative flex flex-col w-full col-span-1">
            <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">Departure</span>
            <div className="relative bg-white rounded-xl border border-gray-200 shadow-sm h-[52px] flex items-center px-3 gap-3 hover:border-gray-300 transition-colors cursor-pointer">
              <Calendar className="w-5 h-5 text-gray-400 shrink-0" />
              <input
                type="date"
                value={departureDate}
                min={today}
                onChange={(e) => {
                  setDepartureDate(e.target.value);
                  markFieldAsTouched('departureDate');
                }}
                className="w-full bg-transparent text-sm font-medium text-gray-800 focus:outline-none cursor-pointer h-full appearance-none"
              />
            </div>
            {renderFieldError('departureDate')}
          </div>

          {/* Return Date Column */}
          <div className="relative flex flex-col w-full col-span-1">
            <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">Return</span>
            <div className="relative bg-white rounded-xl border border-gray-200 shadow-sm h-[52px] flex items-center px-3 gap-3 hover:border-gray-300 transition-colors cursor-pointer">
              <Calendar className="w-5 h-5 text-gray-400 shrink-0" />
              <input
                type="date"
                value={returnDate}
                min={departureDate || today}
                onChange={(e) => {
                  setReturnDate(e.target.value);
                  markFieldAsTouched('returnDate');
                }}
                className="w-full bg-transparent text-sm font-medium text-gray-800 focus:outline-none cursor-pointer h-full appearance-none"
              />
            </div>
            {renderFieldError('returnDate')}
          </div>
        </div>

        {/* Travellers Row */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="relative flex flex-col w-full col-span-1">
            <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">Travellers & Class</span>
            <button
              ref={travelerButtonRef}
              onClick={() => setShowTravelerCard(!showTravelerCard)}
              className="w-full bg-white rounded-xl border border-gray-200 shadow-sm h-[52px] flex items-center px-3 text-left group hover:border-gray-300 transition-colors focus:outline-none relative"
            >
              <Users className="w-5 h-5 text-gray-400 shrink-0" />
              <span className="text-sm font-medium text-gray-800 truncate pl-2">
                {totalTravelers} {totalTravelers === 1 ? 'Traveller' : 'Travellers'}
                {travelClass ? ` · ${travelClass}` : ' · Economy'}
              </span>
            </button>
            {renderFieldError('travelers')}

            {showTravelerCard && (
              <div
                ref={travelerCardRef}
                className="absolute right-0 bottom-full mb-3 z-50 w-80 shadow-2xl rounded-xl bg-white border border-gray-100 p-1"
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

      {/* Search Button */}
      <div className="flex justify-center mt-6">
        <button
          onClick={handleToursSearch}
          disabled={isSearching}
          className="text-white font-semibold flex items-center justify-center gap-2 px-8 sm:px-10 h-12 rounded-2xl shadow-lg transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed text-sm select-none hover:bg-[#4E0404] active:scale-[0.98] min-w-[160px]"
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
  );
}