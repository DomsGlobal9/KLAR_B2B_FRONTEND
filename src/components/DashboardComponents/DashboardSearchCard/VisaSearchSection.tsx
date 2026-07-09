// import React, { useState, useEffect, useRef } from 'react';
// import { MapPin, Search, Calendar, ArrowRightLeft, Globe, X, Loader2 } from 'lucide-react';
// import { useNavigate } from 'react-router-dom';
// import airportData from 'airport-codes/airports.json';

// // ─── ISO Country Setup ──────────────────────────────────────────────────────

// import countries from "i18n-iso-countries";
// import enLocale from "i18n-iso-countries/langs/en.json";
// countries.registerLocale(enLocale);

// // ─── Types ───────────────────────────────────────────────────────────────────

// export interface Airport {
//   city: string;
//   code: string;
//   country: string;
//   countryIso: string;
//   name: string;
// }

// // ─── Airport Search Function ────────────────────────────────────────────────

// const searchAirports = async (query: string): Promise<Airport[]> => {
//   if (!query) return [];
//   const lowerQuery = query.toLowerCase();

//   const results = (airportData as any[])
//     .filter((a) => {
//       const cityName = (a.city || '').toLowerCase();
//       const airportName = (a.name || '').toLowerCase();
//       const iataCode = (a.iata || '').toLowerCase();

//       return (
//         iataCode.includes(lowerQuery) ||
//         cityName.includes(lowerQuery) ||
//         airportName.includes(lowerQuery)
//       );
//     })
//     .slice(0, 10)
//     .map((a) => {
//       let iso2 = 'UN';
//       try {
//         const code = countries.getAlpha2Code(a.country, 'en');
//         if (code) {
//           iso2 = code;
//         }
//       } catch (e) {
//         console.warn('Country not found for:', a.country);
//       }

//       return {
//         city: a.city || '',
//         code: a.iata || '',
//         country: a.country || '',
//         countryIso: iso2,
//         name: a.name || '',
//       };
//     });

//   return results;
// };

// // ─── Country Autocomplete Component ────────────────────────────────────────

// const CountryAutocomplete: React.FC<{
//   value: string;
//   onSelect: (airport: Airport) => void;
//   placeholder?: string;
// }> = ({ value, onSelect, placeholder = 'Search city or airport...' }) => {
//   const [query, setQuery] = useState(value);
//   const [suggestions, setSuggestions] = useState<Airport[]>([]);
//   const [isOpen, setIsOpen] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const wrapperRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     if (value !== query) {
//       setQuery(value);
//     }
//   }, [value]);

//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent) => {
//       if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
//         setIsOpen(false);
//       }
//     };
//     document.addEventListener('mousedown', handleClickOutside);
//     return () => document.removeEventListener('mousedown', handleClickOutside);
//   }, []);

//   const handleSearch = async (text: string) => {
//     setQuery(text);
//     if (text.length > 1) {
//       setLoading(true);
//       const data = await searchAirports(text);
//       setSuggestions(data);
//       setIsOpen(true);
//       setLoading(false);
//     } else {
//       setIsOpen(false);
//       setSuggestions([]);
//     }
//   };

//   const handleSelect = (airport: Airport) => {
//     setQuery(`${airport.city} (${airport.code})`);
//     onSelect(airport);
//     setIsOpen(false);
//   };

//   return (
//     <div ref={wrapperRef} className="relative w-full">
//       <div className="relative">
//         <input
//           type="text"
//           placeholder={placeholder}
//           value={query}
//           onChange={(e) => handleSearch(e.target.value)}
//           className="w-full bg-[#F7F8FA] px-4 py-2.5 rounded-xl outline-none text-gray-800 border border-gray-200 focus:border-[#1F2A6B] focus:ring-2 focus:ring-[#1F2A6B]/20 transition-all text-sm"
//         />
//         {loading && (
//           <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 animate-spin" size={16} />
//         )}
//       </div>

//       {isOpen && suggestions.length > 0 && (
//         <div className="absolute z-[999] w-full mt-1 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden max-h-[200px] overflow-y-auto">
//           {suggestions.map((airport) => (
//             <div
//               key={`${airport.code}-${airport.countryIso}`}
//               onClick={() => handleSelect(airport)}
//               className="px-4 py-2.5 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-0 flex items-center justify-between"
//             >
//               <div className="flex-1 min-w-0">
//                 <div className="flex items-center gap-2">
//                   <span className="font-semibold text-gray-900 text-sm">{airport.city}</span>
//                   <span className="text-xs font-medium text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">{airport.code}</span>
//                 </div>
//                 <div className="text-xs text-gray-400 truncate">{airport.name}</div>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}

//       {isOpen && suggestions.length === 0 && query.length > 1 && !loading && (
//         <div className="absolute z-[999] w-full mt-1 bg-white rounded-xl shadow-xl border border-gray-200 p-4 text-center text-sm text-gray-500">
//           No airports found. Try a different search.
//         </div>
//       )}
//     </div>
//   );
// };

// // ─── Main Visa Search Section ────────────────────────────────────────────────

// interface VisaSearchSectionProps {
//   activeTab?: string;
// }

// export default function VisaSearchSection({ activeTab = 'visas' }: VisaSearchSectionProps) {
//   const navigate = useNavigate();
  
//   const [departureAirport, setDepartureAirport] = useState<Airport | null>(null);
//   const [selectedAirport, setSelectedAirport] = useState<Airport | null>(null);
//   const [departDate, setDepartDate] = useState('');
//   const [returnDate, setReturnDate] = useState('');
//   const [showDepartPicker, setShowDepartPicker] = useState(false);
//   const [showReturnPicker, setShowReturnPicker] = useState(false);
  
//   const [returnError, setReturnError] = useState('');

//   const handleDepartureAirportSelect = (airport: Airport) => {
//     setDepartureAirport(airport);
//   };

//   const handleDestinationAirportSelect = (airport: Airport) => {
//     setSelectedAirport(airport);
//   };

//   const handleSearch = () => {
//     if (!departureAirport) {
//       alert('Please select a departure city/airport');
//       return;
//     }
//     if (!selectedAirport) {
//       alert('Please select a destination city/airport');
//       return;
//     }
    
//     // ✅ Redirect to Visa Plans page
//     const redirectUrl = '/visa-plans';
//     sessionStorage.setItem('redirectAfterLogin', redirectUrl);
//     sessionStorage.setItem('visaRedirectKey', redirectUrl);
//     sessionStorage.setItem('visaCountry', selectedAirport.country);
//     sessionStorage.setItem('departureCountry', departureAirport.country);
    
//     console.log('🔑 Redirect URL saved to sessionStorage:', redirectUrl);
//     console.log('🔑 Departure:', departureAirport.city, departureAirport.country);
//     console.log('🔑 Destination:', selectedAirport.city, selectedAirport.country);
    
//     // ✅ Navigate to Visa Plans page with country data
//     navigate('/visa-plans', { 
//       state: { 
//         departureCity: departureAirport.city,
//         departureCode: departureAirport.code,
//         departureCountry: departureAirport.country,
//         departureCountryIso: departureAirport.countryIso,
//         destinationCountry: selectedAirport.country,
//         destinationCode: selectedAirport.countryIso,
//         destinationCity: selectedAirport.city,
//         destinationAirport: selectedAirport.code,
//         destinationAirportName: selectedAirport.name,
//         departDate: departDate,
//         returnDate: returnDate
//       } 
//     });
//   };

//   const today = new Date().toISOString().split('T')[0];

//   const formatDateForInput = (dateString: string) => {
//     if (!dateString) return '';
//     const parts = dateString.split('-');
//     return `${parts[2]}/${parts[1]}/${parts[0]}`;
//   };

//   const handleDepartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const value = e.target.value;
//     setDepartDate(value);
//     setReturnError('');
//     if (returnDate && value >= returnDate) {
//       setReturnDate('');
//     }
//     setShowDepartPicker(false);
//   };

//   const handleReturnDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const value = e.target.value;
//     if (departDate && value > departDate) {
//       setReturnDate(value);
//       setReturnError('');
//     } else if (!departDate) {
//       setReturnDate(value);
//       setReturnError('');
//     } else {
//       setReturnError('Return date must be after departure date');
//       setReturnDate('');
//     }
//     setShowReturnPicker(false);
//   };

//   const handleReturnFocus = () => {
//     if (departDate) {
//       setShowReturnPicker(true);
//       setReturnError('');
//     } else {
//       setReturnError('Please select a departure date first');
//       setShowReturnPicker(false);
//       const departInput = document.querySelector('input[type="date"]') as HTMLInputElement;
//       if (departInput) {
//         departInput.focus();
//         setShowDepartPicker(true);
//       }
//     }
//   };

//   return (
//     <div className="w-full max-w-6xl mx-auto px-3 sm:px-4">
//       <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        
//         {/* ─── DESKTOP LAYOUT (md+) ─── */}
//         <div className="hidden md:block">
//           <div className="grid grid-cols-4 divide-x divide-gray-100">
            
//             {/* From */}
//             <div className="p-4">
//               <div className="flex items-start gap-3">
//                 <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center shrink-0 mt-0.5">
//                   <MapPin className="w-4.5 h-4.5 text-blue-600" />
//                 </div>
//                 <div className="flex-1 min-w-0">
//                   <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">From</label>
//                   <span className="text-[9px] text-gray-400 block">Departure city</span>
//                   <CountryAutocomplete 
//                     value={departureAirport ? `${departureAirport.city} (${departureAirport.code})` : ''}
//                     onSelect={handleDepartureAirportSelect}
//                     placeholder="Search city or airport..."
//                   />
//                   {departureAirport && (
//                     <div className="flex items-center gap-1.5 mt-1">
//                       <span className="text-[10px] font-medium text-green-600 truncate max-w-[120px]">
//                         ✓ {departureAirport.country}
//                       </span>
//                       <span className="text-[8px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-bold flex-shrink-0">
//                         {departureAirport.countryIso}
//                       </span>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>

//             {/* To */}
//             <div className="p-4">
//               <div className="flex items-start gap-3">
//                 <div className="w-9 h-9 rounded-full bg-orange-50 flex items-center justify-center shrink-0 mt-0.5">
//                   <Globe className="w-4.5 h-4.5 text-orange-600" />
//                 </div>
//                 <div className="flex-1 min-w-0">
//                   <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">To</label>
//                   <span className="text-[9px] text-gray-400 block">Destination</span>
//                   <CountryAutocomplete 
//                     value={selectedAirport ? `${selectedAirport.city} (${selectedAirport.code})` : ''}
//                     onSelect={handleDestinationAirportSelect}
//                     placeholder="Search city or airport..."
//                   />
//                   {selectedAirport && (
//                     <div className="flex items-center gap-1.5 mt-1">
//                       <span className="text-[10px] font-medium text-green-600 truncate max-w-[120px]">
//                         ✓ {selectedAirport.country}
//                       </span>
//                       <span className="text-[8px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-bold flex-shrink-0">
//                         {selectedAirport.countryIso}
//                       </span>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>

//             {/* Departure */}
//             <div className="p-4">
//               <div className="flex items-start gap-3">
//                 <div className="w-9 h-9 rounded-full bg-purple-50 flex items-center justify-center shrink-0 mt-0.5">
//                   <Calendar className="w-4.5 h-4.5 text-purple-600" />
//                 </div>
//                 <div className="flex-1 min-w-0 relative">
//                   <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Departure</label>
//                   <span className="text-[9px] text-gray-400 block">dd/mm/yyyy</span>
//                   <input
//                     id="departure-date-input"
//                     type="text"
//                     value={formatDateForInput(departDate)}
//                     onFocus={() => setShowDepartPicker(true)}
//                     placeholder="dd/mm/yyyy"
//                     className="w-full bg-transparent text-sm font-medium text-gray-800 outline-none placeholder:text-gray-300 mt-0.5 cursor-pointer"
//                     readOnly
//                   />
//                   {showDepartPicker && (
//                     <div className="absolute z-10 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-2">
//                       <input
//                         type="date"
//                         value={departDate}
//                         onChange={handleDepartDateChange}
//                         min={today}
//                         className="p-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                         autoFocus
//                       />
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>

//             {/* Return */}
//             <div className="p-4">
//               <div className="flex items-start gap-3">
//                 <div className="w-9 h-9 rounded-full bg-green-50 flex items-center justify-center shrink-0 mt-0.5">
//                   <ArrowRightLeft className="w-4.5 h-4.5 text-green-600" />
//                 </div>
//                 <div className="flex-1 min-w-0 relative">
//                   <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Return</label>
//                   <span className="text-[9px] text-gray-400 block">dd/mm/yyyy</span>
//                   <input
//                     type="text"
//                     value={formatDateForInput(returnDate)}
//                     onFocus={handleReturnFocus}
//                     placeholder="dd/mm/yyyy"
//                     className={`w-full bg-transparent text-sm font-medium outline-none mt-0.5 cursor-pointer ${
//                       returnError ? 'text-red-600' : 'text-gray-800'
//                     } placeholder:text-gray-300`}
//                     readOnly
//                   />
//                   {returnError && (
//                     <div className="text-xs text-red-500 mt-0.5 flex items-center gap-1">
//                       <span className="text-red-400">⚠</span> {returnError}
//                     </div>
//                   )}
//                   {showReturnPicker && (
//                     <div className="absolute z-10 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-2">
//                       <input
//                         type="date"
//                         value={returnDate}
//                         onChange={handleReturnDateChange}
//                         min={departDate || today}
//                         className="p-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                         autoFocus
//                       />
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>

//           </div>
//         </div>

//         {/* ─── MOBILE LAYOUT (sm) ─── */}
//         <div className="md:hidden p-4 space-y-4">
          
//           {/* From */}
//           <div>
//             <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">From</label>
//             <span className="text-[10px] text-gray-400 block">Departure city</span>
//             <div className="flex items-center gap-2 mt-1">
//               <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
//                 <MapPin className="w-4 h-4 text-blue-600" />
//               </div>
//               <div className="flex-1">
//                 <CountryAutocomplete 
//                   value={departureAirport ? `${departureAirport.city} (${departureAirport.code})` : ''}
//                   onSelect={handleDepartureAirportSelect}
//                   placeholder="Search city or airport..."
//                 />
//               </div>
//             </div>
//             {departureAirport && (
//               <div className="flex items-center gap-1.5 mt-1 ml-10">
//                 <span className="text-[10px] font-medium text-green-600">✓ {departureAirport.country}</span>
//                 <span className="text-[8px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-bold">{departureAirport.countryIso}</span>
//               </div>
//             )}
//           </div>

//           {/* To */}
//           <div>
//             <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">To</label>
//             <span className="text-[10px] text-gray-400 block">Destination</span>
//             <div className="flex items-center gap-2 mt-1">
//               <div className="w-8 h-8 rounded-full bg-orange-50 flex items-center justify-center shrink-0">
//                 <Globe className="w-4 h-4 text-orange-600" />
//               </div>
//               <div className="flex-1">
//                 <CountryAutocomplete 
//                   value={selectedAirport ? `${selectedAirport.city} (${selectedAirport.code})` : ''}
//                   onSelect={handleDestinationAirportSelect}
//                   placeholder="Search city or airport..."
//                 />
//               </div>
//             </div>
//             {selectedAirport && (
//               <div className="flex items-center gap-1.5 mt-1 ml-10">
//                 <span className="text-[10px] font-medium text-green-600">✓ {selectedAirport.country}</span>
//                 <span className="text-[8px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-bold">{selectedAirport.countryIso}</span>
//               </div>
//             )}
//           </div>

//           {/* Departure */}
//           <div>
//             <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">Departure</label>
//             <span className="text-[10px] text-gray-400 block">dd/mm/yyyy</span>
//             <div className="flex items-center gap-2 mt-1">
//               <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center shrink-0">
//                 <Calendar className="w-4 h-4 text-purple-600" />
//               </div>
//               <div className="flex-1 relative">
//                 <input
//                   id="departure-date-input-mobile"
//                   type="text"
//                   value={formatDateForInput(departDate)}
//                   onFocus={() => setShowDepartPicker(true)}
//                   placeholder="dd/mm/yyyy"
//                   className="w-full bg-[#F7F8FA] px-3 py-2 rounded-xl outline-none border border-gray-200 focus:border-[#1F2A6B] text-sm cursor-pointer"
//                   readOnly
//                 />
//                 {showDepartPicker && (
//                   <div className="absolute z-10 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-2">
//                     <input
//                       type="date"
//                       value={departDate}
//                       onChange={handleDepartDateChange}
//                       min={today}
//                       className="p-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                       autoFocus
//                     />
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>

//           {/* Return */}
//           <div>
//             <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">Return</label>
//             <span className="text-[10px] text-gray-400 block">dd/mm/yyyy</span>
//             <div className="flex items-center gap-2 mt-1">
//               <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center shrink-0">
//                 <ArrowRightLeft className="w-4 h-4 text-green-600" />
//               </div>
//               <div className="flex-1 relative">
//                 <input
//                   type="text"
//                   value={formatDateForInput(returnDate)}
//                   onFocus={handleReturnFocus}
//                   placeholder="dd/mm/yyyy"
//                   className={`w-full bg-[#F7F8FA] px-3 py-2 rounded-xl outline-none border ${
//                     returnError ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-[#1F2A6B]'
//                   } text-sm cursor-pointer ${
//                     returnError ? 'text-red-600' : 'text-gray-800'
//                   }`}
//                   readOnly
//                 />
//                 {returnError && (
//                   <div className="text-xs text-red-500 mt-0.5 flex items-center gap-1">
//                     <span className="text-red-400">⚠</span> {returnError}
//                   </div>
//                 )}
//                 {showReturnPicker && (
//                   <div className="absolute z-10 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-2">
//                     <input
//                       type="date"
//                       value={returnDate}
//                       onChange={handleReturnDateChange}
//                       min={departDate || today}
//                       className="p-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                       autoFocus
//                     />
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>

//         </div>

//         {/* ─── SEARCH BUTTON ─── */}
//         <div className="flex justify-center py-4 border-t border-gray-100 bg-gray-50/50">
//           <button
//             onClick={handleSearch}
//             className="bg-[#7A1315] hover:bg-[#5a0e10] text-white font-semibold flex items-center justify-center gap-2 px-8 py-2.5 rounded-xl shadow-lg transition-all duration-200 active:scale-95 min-w-[160px] text-sm"
//           >
//             <Search className="w-4 h-4" />
//             <span>Check Requirements</span>
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }




































import React, { useState, useEffect, useRef } from 'react';
import { Search, Globe, Loader2, AlertCircle, ChevronDown, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import airportData from 'airport-codes/airports.json';

// ─── ISO Country Setup ──────────────────────────────────────────────────────

import countries from "i18n-iso-countries";
import enLocale from "i18n-iso-countries/langs/en.json";
countries.registerLocale(enLocale);

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Airport {
  city: string;
  code: string;
  country: string;
  countryIso: string;
  name: string;
}

const VISA_TYPES = [
  'Tourist Visa',
  'Business Visa',
  'Student Visa',
  'Work Visa',
  'Dependent Visa',
  'Transit Visa'
];

// ─── Airport Search Function ────────────────────────────────────────────────

const searchAirports = async (query: string): Promise<Airport[]> => {
  if (!query) return [];
  const lowerQuery = query.toLowerCase();

  const results = (airportData as any[])
    .filter((a) => {
      const cityName = (a.city || '').toLowerCase();
      const airportName = (a.name || '').toLowerCase();
      const iataCode = (a.iata || '').toLowerCase();

      return (
        iataCode.includes(lowerQuery) ||
        cityName.includes(lowerQuery) ||
        borderCountryMatch(a.country, lowerQuery)
      );
    })
    .slice(0, 10)
    .map((a) => {
      let iso2 = 'UN';
      try {
        const code = countries.getAlpha2Code(a.country, 'en');
        if (code) {
          iso2 = code;
        }
      } catch (e) {
        console.warn('Country not found for:', a.country);
      }

      return {
        city: a.city || '',
        code: a.iata || '',
        country: a.country || '',
        countryIso: iso2,
        name: a.name || '',
      };
    });

  return results;
};

const borderCountryMatch = (country: string, query: string): boolean => {
  return (country || '').toLowerCase().includes(query);
};

// ─── Main Visa Search Section ────────────────────────────────────────────────

interface VisaSearchSectionProps {
  activeTab?: string;
}

export default function VisaSearchSection({ activeTab = 'visas' }: VisaSearchSectionProps) {
  const navigate = useNavigate();
  
  // Search state parameters
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Airport[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedAirport, setSelectedAirport] = useState<Airport | null>(null);
  
  // Visa type dropdown states
  const [selectedVisaType, setSelectedVisaType] = useState('');
  const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);
  
  // Validation errors
  const [error, setError] = useState('');
  
  const wrapperRef = useRef<HTMLDivElement>(null);
  const typeDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
      if (typeDropdownRef.current && !typeDropdownRef.current.contains(event.target as Node)) {
        setIsTypeDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = async (text: string) => {
    setQuery(text);
    setSelectedAirport(null); 
    setError('');             
    
    if (text.length > 1) {
      setLoading(true);
      const data = await searchAirports(text);
      setSuggestions(data);
      setIsOpen(true);
      setLoading(false);
    } else {
      setIsOpen(false);
      setSuggestions([]);
    }
  };

  const handleSelectCountry = (airport: Airport) => {
    setQuery(`${airport.country} — ${airport.city} (${airport.code})`);
    setSelectedAirport(airport);
    setError('');
    setIsOpen(false);
  };

  const handleSelectVisaType = (type: string) => {
    setSelectedVisaType(type);
    setError('');
    setIsTypeDropdownOpen(false);
  };

  const handleSearchSubmit = () => {
    if (!selectedAirport) {
      setError('Please select a valid country or airport from the suggestions list.');
      return;
    }
    if (!selectedVisaType) {
      setError('Please select a valid Visa Type from the dropdown list.');
      return;
    }
    
    const redirectUrl = '/visa-plans';
    sessionStorage.setItem('redirectAfterLogin', redirectUrl);
    sessionStorage.setItem('visaRedirectKey', redirectUrl);
    sessionStorage.setItem('visaCountry', selectedAirport.country);
    sessionStorage.setItem('selectedVisaType', selectedVisaType);
    
    console.log('🔑 Inputs saved. Destination:', selectedAirport.country, '| Type:', selectedVisaType);
    
    navigate('/visa-plans', { 
      state: { 
        destinationCountry: selectedAirport.country,
        destinationCode: selectedAirport.countryIso,
        destinationCity: selectedAirport.city,
        destinationAirport: selectedAirport.code,
        destinationAirportName: selectedAirport.name,
        visaType: selectedVisaType
      } 
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-4">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 sm:p-8 space-y-6">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          
          <div className="relative" ref={wrapperRef}>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">
              Destination
            </label>
            
            <div className="relative flex items-center">
              <div className="absolute left-4 text-gray-400">
                <Globe className="w-5 h-5" />
              </div>
              
              <input
                type="text"
                placeholder="visa required country"
                value={query}
                onChange={(e) => handleSearchChange(e.target.value)}
                className={`w-full bg-[#F7F8FA] pl-12 pr-12 py-3.5 rounded-xl outline-none text-gray-800 border transition-all font-medium text-sm placeholder:text-gray-400 ${
                  error && !selectedAirport ? 'border-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10' : 'border-gray-200 focus:border-[#1F2A6B] focus:ring-4 focus:ring-[#1F2A6B]/10'
                }`}
              />
              
              {loading && (
                <div className="absolute right-4">
                  <Loader2 className="text-gray-400 animate-spin" size={18} />
                </div>
              )}
            </div>

            {isOpen && suggestions.length > 0 && (
              <div className="absolute z-[999] w-full mt-2 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden max-h-[200px] overflow-y-auto">
                {suggestions.map((airport) => (
                  <div
                    key={`${airport.code}-${airport.countryIso}`}
                    onClick={() => handleSelectCountry(airport)}
                    className="px-5 py-3 hover:bg-blue-50/70 cursor-pointer border-b border-gray-100 last:border-0 flex items-center justify-between transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-bold text-gray-900 text-sm">
                          {airport.country}
                        </span>
                        <span className="text-xs text-gray-500">— {airport.city}</span>
                      </div>
                      <div className="text-xs text-gray-400 truncate">{airport.name}</div>
                    </div>
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded shrink-0">
                      {airport.code}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {isOpen && suggestions.length === 0 && query.length > 1 && !loading && (
              <div className="absolute z-[999] w-full mt-2 bg-white rounded-xl shadow-2xl border border-gray-200 p-4 text-center text-sm text-gray-500">
                No regions or airports found matching "{query}".
              </div>
            )}
          </div>

          <div className="relative" ref={typeDropdownRef}>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">
              Visa Type
            </label>
            
            <button
              type="button"
              onClick={() => setIsTypeDropdownOpen(!isTypeDropdownOpen)}
              className={`w-full bg-[#F7F8FA] px-4 py-3.5 rounded-xl outline-none text-left flex items-center justify-between border transition-all text-sm font-medium ${
                error && !selectedVisaType ? 'border-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10' : 'border-gray-200 focus:border-[#1F2A6B] focus:ring-4 focus:ring-[#1F2A6B]/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-gray-400 shrink-0" />
                <span className={selectedVisaType ? 'text-gray-800' : 'text-gray-400'}>
                  {selectedVisaType || 'Select visa layout type...'}
                </span>
              </div>
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isTypeDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {isTypeDropdownOpen && (
              <div className="absolute z-[999] w-full mt-2 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden max-h-[240px] overflow-y-auto">
                {VISA_TYPES.map((type) => (
                  <div
                    key={type}
                    onClick={() => handleSelectVisaType(type)}
                    className={`px-5 py-3 hover:bg-blue-50/70 cursor-pointer border-b border-gray-100 last:border-0 text-sm font-medium text-gray-700 transition-colors ${
                      selectedVisaType === type ? 'bg-blue-50/40 text-[#1F2A6B] font-semibold' : ''
                    }`}
                  >
                    {type}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {error && (
          <div className="flex items-center gap-1.5 text-sm text-red-600 font-medium animate-fadeIn">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex justify-center pt-2">
          <button
            onClick={handleSearchSubmit}
            className="w-full sm:w-auto bg-[#7A1315] hover:bg-[#5a0e10] text-white font-bold flex items-center justify-center gap-2 px-12 py-3.5 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 active:scale-[0.98] text-sm"
          >
            <Search className="w-4 h-4" />
            <span>Check Requirements</span>
          </button>
        </div>
        
      </div>
    </div>
  );
}