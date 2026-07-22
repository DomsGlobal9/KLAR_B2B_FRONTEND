// import { useState, useRef, useEffect } from 'react';
// import { Calendar, Users, Search, AlertCircle, Loader2, Plane } from 'lucide-react';
// import { useNavigate } from 'react-router-dom'; 
// import LocationAutocomplete from '@/features/flights/components/Common/LocationAutocomplete';
// import TravelerDropdown from '@/features/flights/components/Common/TravelerDropdown';
// import { FlightSearchValidator, ValidationError } from '@/utils/FlightSearchValidator';
// import { MobileToursAndPackagesSearchSection } from '@/pages/Packages/MobileToursAndPackagesSearchSection';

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

//   // Responsive Breakpoint State
//   const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

//   const travelerCardRef = useRef<HTMLDivElement>(null);
//   const travelerButtonRef = useRef<HTMLButtonElement>(null);

//   useEffect(() => {
//     const handleResize = () => setIsMobile(window.innerWidth < 768);
//     window.addEventListener('resize', handleResize);
//     return () => window.removeEventListener('resize', handleResize);
//   }, []);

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

//   // Automatically rerun validation whenever relevant states change to avoid race conditions
//   useEffect(() => {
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
//     const result = FlightSearchValidator.validate(validationParams);
//     setValidationErrors(result.errors);
//   }, [from, to, departureDate, returnDate, adults, children, infants, today]);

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

//     const result = FlightSearchValidator.validate(validationParams);
//     return result.isValid;
//   };

//   const markFieldAsTouched = (field: string) => {
//     setTouchedFields((prev) => new Set(prev).add(field));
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

//       sessionStorage.setItem('toursSearchParams', JSON.stringify(params));

//       if (onToursSearch) onToursSearch(params);

//       // Explicitly pushing 'from' alongside 'location' to avoid fallback overrides in child component headers
//       const queryString = `from=${encodeURIComponent(from || 'Mumbai , India')}&location=${encodeURIComponent(to || 'Goa')}&departure=${departureDate}&return=${returnDate}&guests=${adults + children + infants}&stayType=Hotels`;
//       navigate(`/packages/search?${queryString}`);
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

//   // If mobile viewport is active, return mobile interface and forward execution dependencies
//   if (isMobile) {
//     return (
//       <MobileToursAndPackagesSearchSection
//         from={from}
//         setFrom={setFrom}
//         to={to}
//         setTo={setTo}
//         departureDate={departureDate}
//         setDepartureDate={setDepartureDate}
//         returnDate={returnDate}
//         setReturnDate={setReturnDate}
//         adults={adults}
//         setAdults={setAdults}
//         childrenCount={children}
//         setChildren={setChildren}
//         infants={infants}
//         setInfants={setInfants}
//         travelClass={travelClass}
//         setTravelClass={setTravelClass}
//         fareType={fareType}
//         setFareType={setFareType}
//         totalTravelers={totalTravelers}
//         showTravelerCard={showTravelerCard}
//         setShowTravelerCard={setShowTravelerCard}
//         travelerButtonRef={travelerButtonRef}
//         travelerCardRef={travelerCardRef}
//         validateTravelerCounts={validateTravelerCounts}
//         getFieldError={getFieldError}
//         markFieldAsTouched={markFieldAsTouched}
//         handleToursSearch={handleToursSearch}
//         isSearching={isSearching}
//         today={today}
//       />
//     );
//   }

//   return (
//     <div className="w-full max-w-7xl mx-auto px-4 relative pb-16 pt-6 font-sans">
//       <div className="w-full bg-[#FAF8F6] border border-[#E5D2B3] rounded-[24px] shadow-sm p-4 md:p-6">
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
//           {/* From Column */}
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

//           {/* To Column */}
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

//           {/* Departure Date Column */}
//           <div className="relative flex flex-col w-full col-span-1">
//             <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">Departure</span>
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

//           {/* Return Date Column */}
//           <div className="relative flex flex-col w-full col-span-1">
//             <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">Return</span>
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

//         {/* Travellers Row */}
//         <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
//           <div className="relative flex flex-col w-full col-span-1">
//             <span className="text-xs font-bold text-gray-700 mb-1.5 px-1 tracking-wide">Travellers & Class </span>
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

//       {/* Search Button */}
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

































import { useState } from 'react';
import { Search, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ToursAndPackagesSearchSectionProps {
  onToursSearch?: (params: any) => void;
}

export default function ToursAndPackagesSearchSection({
  onToursSearch,
}: ToursAndPackagesSearchSectionProps) {
  const navigate = useNavigate();

  // Selected Type State ('Domestic' | 'International' | null)
  const [selectedType, setSelectedType] = useState<'Domestic' | 'International' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSelect = (type: 'Domestic' | 'International') => {
    setSelectedType(type);
    setError(null); // Clear validation error when user selects
  };

  const handleSearch = () => {
    if (!selectedType) {
      setError('Please select a destination type to proceed.');
      return;
    }

    const searchParams = {
      destinationType: selectedType,
    };

    // Store parameters in session storage if needed across application views
    sessionStorage.setItem('toursSearchParams', JSON.stringify(searchParams));

    if (onToursSearch) {
      onToursSearch(searchParams);
    }

    // Navigate to packages form step with the selected destination type query param
    navigate(`/packages/plan-journey?destinationType=${encodeURIComponent(selectedType)}`);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8 font-sans">
      {/* Outer Card Container */}
      <div className="w-full bg-[#FAF8F6] border border-[#E5D2B3] rounded-[28px] shadow-sm p-6 sm:p-10 md:p-12 text-center transition-all duration-200">
        
        {/* Title & Subtitle */}
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#0F172A] tracking-tight">
          Where would you like to go?
        </h2>
        <p className="text-sm sm:text-base text-gray-500 mt-2 mb-8 sm:mb-10 font-normal">
          Select your destination type to explore the best packages
        </p>

        {/* Option Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 max-w-4xl mx-auto text-left">
          
          {/* Domestic Card Option */}
          <div
            onClick={() => handleSelect('Domestic')}
            className={`relative flex items-center gap-4 sm:gap-5 p-4 sm:p-6 rounded-2xl cursor-pointer transition-all duration-200 border bg-white ${
              selectedType === 'Domestic'
                ? 'border-[#8B1D1D] ring-1 ring-[#8B1D1D] shadow-sm'
                : 'border-gray-200 hover:border-gray-300 shadow-xs'
            }`}
          >
            {/* Custom Radio Button Indicator */}
            <div className="absolute top-4 left-4 sm:top-5 sm:left-5">
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                  selectedType === 'Domestic'
                    ? 'border-[#8B1D1D]'
                    : 'border-gray-300'
                }`}
              >
                {selectedType === 'Domestic' && (
                  <div className="w-2.5 h-2.5 rounded-full bg-[#8B1D1D]" />
                )}
              </div>
            </div>

            {/* Icon Wrapper (Light Pink Background: #FEF2F2) */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#FEF2F2] flex items-center justify-center shrink-0 ml-7 sm:ml-8">
              <img
                src="/public/logo/tours_tajmahal_icon.png"
                alt="Domestic Travel"
                className="w-8 h-8 sm:w-10 sm:h-10 object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>

            {/* Text Details */}
            <div className="flex flex-col justify-center">
              <h3 className="text-lg sm:text-xl font-bold text-[#0F172A]">
                Domestic
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 mt-1 leading-snug">
                Explore beautiful destinations across India
              </p>
            </div>
          </div>

          {/* International Card Option */}
          <div
            onClick={() => handleSelect('International')}
            className={`relative flex items-center gap-4 sm:gap-5 p-4 sm:p-6 rounded-2xl cursor-pointer transition-all duration-200 border bg-white ${
              selectedType === 'International'
                ? 'border-[#1E293B] ring-1 ring-[#1E293B] shadow-sm'
                : 'border-gray-200 hover:border-gray-300 shadow-xs'
            }`}
          >
            {/* Custom Radio Button Indicator (Navy Blue for International) */}
            <div className="absolute top-4 left-4 sm:top-5 sm:left-5">
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                  selectedType === 'International'
                    ? 'border-[#1E293B]'
                    : 'border-gray-300'
                }`}
              >
                {selectedType === 'International' && (
                  <div className="w-2.5 h-2.5 rounded-full bg-[#1E293B]" />
                )}
              </div>
            </div>

            {/* Icon Wrapper (Light Blue Background: #EFF6FF) */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#EFF6FF] flex items-center justify-center shrink-0 ml-7 sm:ml-8">
              <img
                src="/public/logo/tours_global_icon.png"
                alt="International Travel"
                className="w-8 h-8 sm:w-10 sm:h-10 object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>

            {/* Text Details */}
            <div className="flex flex-col justify-center">
              <h3 className="text-lg sm:text-xl font-bold text-[#0F172A]">
                International
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 mt-1 leading-snug">
                Discover amazing places around the world
              </p>
            </div>
          </div>

        </div>

        {/* Inline Error Message (Non-popup) */}
        {error && (
          <div className="mt-4 flex items-center justify-center gap-1.5 text-red-600 text-sm font-medium animate-fade-in">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Action Button */}
        <div className="mt-8 sm:mt-10 flex justify-center">
          <button
            onClick={handleSearch}
            className="bg-[#7A0C0C] hover:bg-[#600808] text-white font-semibold flex items-center justify-center gap-2 px-8 sm:px-10 h-12 sm:h-13 rounded-xl shadow-md transition-all duration-200 active:scale-[0.98] text-sm sm:text-base select-none cursor-pointer min-w-[200px]"
          >
            <Search className="w-4 h-4 text-white opacity-95" />
            <span>Search Packages</span>
          </button>
        </div>

      </div>
    </div>
  );
}