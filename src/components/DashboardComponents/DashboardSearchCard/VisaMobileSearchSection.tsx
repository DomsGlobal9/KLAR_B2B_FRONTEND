// import React, { useState } from 'react';
// import { 
//   ChevronLeft, 
//   MoreHorizontal, 
//   MapPin, 
//   FileText, 
//   ChevronDown, 
//   ArrowRight, 
//   ShieldCheck, 
//   Zap, 
//   DollarSign, 
//   Globe,
//   Home as HomeIcon,
//   Calendar,
//   Percent,
//   Compass,
//   User,
//   Award,
//   Clock,
//   CheckCircle2
// } from 'lucide-react';
// import { Link } from 'react-router-dom';

// const VisaMobileSearchSection = () => {
//   const [destination, setDestination] = useState('Dubai');
//   const [visaType, setVisaType] = useState('Tourist Visa');

//   // Popular destination mock data with placeholders
//   const destinations = [
//     {
//       id: 1,
//       name: 'United States of America',
//       visa: 'Tourist Visa',
//       time: '12 to 15 days',
//       image: '/images/popular_visa_dstinations_1.jpg' 
//     },
//     {
//       id: 2,
//       name: 'Canada',
//       visa: 'Visitor Visa',
//       time: '15 to 30 days',
//       image: '/images/popular_visa_dstinations_2.jpg' 
//     },
//     {
//       id: 3,
//       name: 'Australia',
//       visa: 'Tourist Visa',
//       time: '20 to 45 days',
//       image: '/images/popular_visa_dstinations_3.jpg' 
//     }
//   ];

//   return (
//     <div className="block md:hidden min-h-screen bg-[#FAFAFA] text-[#1A1A1A] pb-24 font-sans antialiased selection:bg-[#7A1C1C]/10">
      
//       <div className="relative h-[380px] w-full overflow-hidden bg-slate-900">
//         <img 
//           src="/images/visa_mobile_dashboard_banner_image.jpg" 
//           alt="Venice Bridge Header Background" 
//           className="w-full h-full object-cover opacity-95"
//         />
        
//         <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-white/20 to-transparent" />
        
//         <div className="absolute top-4 left-0 right-0 px-4 flex items-center  z-10">
//             <Link to="/">
//                 <button  className="w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm shadow-md flex items-center justify-center text-[#1E2A6B] active:scale-95 transition-transform">
//             <ChevronLeft size={20} strokeWidth={2.5} />
//           </button>
//             </Link>
          
//           <h1 className="text-[#000C64] font-bold text-xl drop-shadow-sm font-serif ml-25">Visa's</h1>
//         </div>

//         <div className="absolute top-24 left-0 right-0 px-5 z-10">
//           <h2 className="text-2xl font-extrabold tracking-tight leading-tight text-[#000C64] mb-1">
//             Visa's made simple
//           </h2>
//           <p className="text-xs font-semibold text-[#000C64]/90 max-w-[280px] leading-relaxed">
//             Expert guidance . Faster approvals . Seamless travel
//           </p>
//         </div>
//       </div>

//       <div className="px-4 -mt-20 relative z-20">
//         <div className="bg-white rounded-2xl shadow-[0_12px_32px_rgba(0,0,0,0.08)] border border-gray-100 p-4">
          
//           <div className="flex items-center gap-3 py-3 border-b border-gray-100">
//             <div className="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center text-[#7A1C1C]">
//               <MapPin size={18} strokeWidth={2} />
//             </div>
//             <div className="flex-1">
//               <span className="block text-[10px] uppercase font-bold text-gray-400 tracking-wider">Destination</span>
//               <input 
//                 type="text" 
//                 value={destination}
//                 onChange={(e) => setDestination(e.target.value)}
//                 className="w-full text-sm font-semibold text-gray-800 bg-transparent focus:outline-none"
//               />
//             </div>
//           </div>

//           <div className="flex items-center gap-3 py-3 mb-4">
//             <div className="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center text-[#7A1C1C]">
//               <FileText size={18} strokeWidth={2} />
//             </div>
//             <div className="flex-1 flex items-center justify-between">
//               <div>
//                 <span className="block text-[10px] uppercase font-bold text-gray-400 tracking-wider">Visa Type</span>
//                 <span className="text-sm font-semibold text-gray-800">{visaType}</span>
//               </div>
//               <ChevronDown size={16} className="text-gray-400" />
//             </div>
//           </div>

//           <button className="w-full bg-[#7A1C1C] hover:bg-[#631616] text-white font-bold text-sm py-3.5 px-4 rounded-xl shadow-md flex items-center justify-center gap-2 active:scale-[0.99] transition-all">
//             <span>Search Visa Options</span>
//             <ArrowRight size={16} strokeWidth={2.5} />
//           </button>

//           <div className="grid grid-cols-3 gap-1 mt-4 pt-3 border-t border-gray-100 text-[10px] font-bold text-gray-500 text-center">
//             <div className="flex flex-col items-center gap-1">
//               <Award size={14} className="text-[#7A1C1C]" />
//               <span>Best Price Guarantee</span>
//             </div>
//             <div className="flex flex-col items-center gap-1 border-x border-gray-100">
//               <Clock size={14} className="text-[#7A1C1C]" />
//               <span>Flexible Booking</span>
//             </div>
//             <div className="flex flex-col items-center gap-1">
//               <ShieldCheck size={14} className="text-[#7A1C1C]" />
//               <span>Secure Payments</span>
//             </div>
//           </div>

//         </div>
//       </div>

//       <div className="mt-10 px-4 text-center">
//         <h3 className="font-serif font-bold text-[#1E2A6B] text-lg">Your journey begins with right visa</h3>
//         <div className="max-w-[180px] mx-auto my-3">
//           <img src="/public/images/star_line_visa.png" alt="star line" className="w-full object-contain"/>
//         </div> 

//         <div className="grid grid-cols-2 gap-3">
//           <div className="bg-white p-4 rounded-2xl border border-gray-50 shadow-sm flex flex-col items-start text-left">
//             <div className="w-8 h-8 rounded-full bg-red-50 text-[#7A1C1C] flex items-center justify-center mb-3">
//               <CheckCircle2 size={16} />
//             </div>
//             <h4 className="font-bold text-xs text-gray-900 mb-1 leading-tight">Expert Visa Guidance</h4>
//             <p className="text-[10px] text-gray-400 leading-normal">Step-by-step assistance</p>
//           </div>

//           <div className="bg-white p-4 rounded-2xl border border-gray-50 shadow-sm flex flex-col items-start text-left">
//             <div className="w-8 h-8 rounded-full bg-red-50 text-[#7A1C1C] flex items-center justify-center mb-3">
//               <Zap size={16} />
//             </div>
//             <h4 className="font-bold text-xs text-gray-900 mb-1 leading-tight">Fast Processing</h4>
//             <p className="text-[10px] text-gray-400 leading-normal">Quick submissions and timely updates</p>
//           </div>

//           <div className="bg-white p-4 rounded-2xl border border-gray-50 shadow-sm flex flex-col items-start text-left">
//             <div className="w-8 h-8 rounded-full bg-red-50 text-[#7A1C1C] flex items-center justify-center mb-3">
//               <DollarSign size={16} />
//             </div>
//             <h4 className="font-bold text-xs text-gray-900 mb-1 leading-tight">Transparent Pricing</h4>
//             <p className="text-[10px] text-gray-400 leading-normal">No hidden fees</p>
//           </div>

//           <div className="bg-white p-4 rounded-2xl border border-gray-50 shadow-sm flex flex-col items-start text-left">
//             <div className="w-8 h-8 rounded-full bg-red-50 text-[#7A1C1C] flex items-center justify-center mb-3">
//               <Globe size={16} />
//             </div>
//             <h4 className="font-bold text-xs text-gray-900 mb-1 leading-tight">Secure & Reliable</h4>
//             <p className="text-[10px] text-gray-400 leading-normal">Approved items across multiple countries</p>
//           </div>
//         </div>
//       </div>

//       <div className="mt-10 px-4 text-center">
//         <h3 className="font-serif font-bold text-[#1E2A6B] text-lg">Popular Visa Destinations</h3>
//         <div className="max-w-[180px] mx-auto my-3">
//           <img src="/public/images/star_line_visa.png" alt="star line" className="w-full object-contain"/>
//         </div> 

//         {/* Dynamic Card Iterations */}
//         <div className="space-y-4">
//           {destinations.map((item) => (
//             <div key={item.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 flex flex-col text-left">
//               <div className="h-[180px] w-full bg-slate-100 overflow-hidden relative">
//                 <img 
//                   src={item.image} 
//                   alt={item.name} 
//                   className="w-full h-full object-cover" 
//                 />
//               </div>
//               <div className="p-4">
//                 <h4 className="font-serif font-bold text-base text-[#1E2A6B] mb-0.5">{item.name}</h4>
//                 <p className="text-xs font-semibold text-gray-500 mb-1">{item.visa}</p>
//                 <div className="flex items-center gap-1.5 text-[11px] text-gray-400 mt-2 pt-2 border-t border-gray-50">
//                   <Clock size={12} className="text-gray-400" />
//                   <span>Processing Time - <strong>{item.time}</strong></span>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       </div>

//       <div className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-gray-100 shadow-[0_-4px_16px_rgba(0,0,0,0.04)] px-4 flex items-center justify-between z-50">
//         <button className="flex flex-col items-center justify-center flex-1 gap-0.5 text-[#7A1C1C]">
//           <HomeIcon size={18} strokeWidth={2.5} />
//           <span className="text-[10px] font-bold">Home</span>
//         </button>
//         <button className="flex flex-col items-center justify-center flex-1 gap-0.5 text-gray-400 active:text-gray-600">
//           <Calendar size={18} />
//           <span className="text-[10px] font-medium">Bookings</span>
//         </button>
//         <button className="flex flex-col items-center justify-center flex-1 gap-0.5 text-gray-400 active:text-gray-600">
//           <Percent size={18} />
//           <span className="text-[10px] font-medium">Offers</span>
//         </button>
//         <button className="flex flex-col items-center justify-center flex-1 gap-0.5 text-gray-400 active:text-gray-600">
//           <Compass size={18} />
//           <span className="text-[10px] font-medium">Trips</span>
//         </button>
//         <button className="flex flex-col items-center justify-center flex-1 gap-0.5 text-gray-400 active:text-gray-600">
//           <User size={18} />
//           <span className="text-[10px] font-medium">Profile</span>
//         </button>
//       </div>

//     </div>
//   );
// };

// export default VisaMobileSearchSection;

















































import React, { useState, useEffect, useRef } from 'react';
import { 
  ChevronLeft, 
  MapPin, 
  FileText, 
  ChevronDown, 
  ArrowRight, 
  ShieldCheck, 
  Zap, 
  DollarSign, 
  Globe,
  Home as HomeIcon,
  Calendar,
  Percent,
  Compass,
  User,
  Award,
  Clock,
  CheckCircle2,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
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
        (a.country || '').toLowerCase().includes(lowerQuery)
      );
    })
    .slice(0, 5) // Kept slightly shorter for clean mobile view space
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

const VisaMobileSearchSection = () => {
  const navigate = useNavigate();

  // Search Engine Parameter States
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Airport[]>([]);
  const [isAirportOpen, setIsAirportOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedAirport, setSelectedAirport] = useState<Airport | null>(null);

  // Visa Dropdown States
  const [selectedVisaType, setSelectedVisaType] = useState('');
  const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);

  // Validation errors
  const [error, setError] = useState('');

  // DOM Layout Element Tracking References
  const airportRef = useRef<HTMLDivElement>(null);
  const visaTypeRef = useRef<HTMLDivElement>(null);

  // Dismiss dropdown containers cleanly when touching outside the active viewport bounds
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (airportRef.current && !airportRef.current.contains(event.target as Node)) {
        setIsAirportOpen(false);
      }
      if (visaTypeRef.current && !visaTypeRef.current.contains(event.target as Node)) {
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
      setIsAirportOpen(true);
      setLoading(false);
    } else {
      setIsAirportOpen(false);
      setSuggestions([]);
    }
  };

  const handleSelectCountry = (airport: Airport) => {
    setQuery(`${airport.country} — ${airport.city} (${airport.code})`);
    setSelectedAirport(airport);
    setError('');
    setIsAirportOpen(false);
  };

  const handleSelectVisaType = (type: string) => {
    setSelectedVisaType(type);
    setError('');
    setIsTypeDropdownOpen(false);
  };

  const handleSearchSubmit = () => {
    if (!selectedAirport) {
      setError('Please select a valid country or airport from suggestions.');
      return;
    }
    if (!selectedVisaType) {
      setError('Please select a valid Visa Type layout option.');
      return;
    }
    
    const redirectUrl = '/visa-plans';
    sessionStorage.setItem('redirectAfterLogin', redirectUrl);
    sessionStorage.setItem('visaRedirectKey', redirectUrl);
    sessionStorage.setItem('visaCountry', selectedAirport.country);
    sessionStorage.setItem('selectedVisaType', selectedVisaType);
    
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

  // Popular destination mock data with placeholders
  const destinations = [
    {
      id: 1,
      name: 'United States of America',
      visa: 'Tourist Visa',
      time: '12 to 15 days',
      image: '/images/popular_visa_dstinations_1.jpg' 
    },
    {
      id: 2,
      name: 'Canada',
      visa: 'Visitor Visa',
      time: '15 to 30 days',
      image: '/images/popular_visa_dstinations_2.jpg' 
    },
    {
      id: 3,
      name: 'Australia',
      visa: 'Tourist Visa',
      time: '20 to 45 days',
      image: '/images/popular_visa_dstinations_3.jpg' 
    }
  ];

  return (
    <div className="block md:hidden min-h-screen bg-[#FAFAFA] text-[#1A1A1A] pb-24 font-sans antialiased selection:bg-[#7A1C1C]/10">
      
      {/* ─── HERO BACKGROUND BANNER & SUB-HEADER ─── */}
      <div className="relative h-[380px] w-full overflow-hidden bg-slate-900">
        <img 
          src="/images/visa_mobile_dashboard_banner_image.jpg" 
          alt="Venice Bridge Header Background" 
          className="w-full h-full object-cover opacity-95"
        />
        
        <div className="absolute inset-0 bg-gradient-to-b from-white/60 via-white/30 to-transparent" />
        
        <div className="absolute top-4 left-0 right-0 px-4 flex items-center z-10">
          <Link to="/">
            <button className="w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm shadow-md flex items-center justify-center text-[#1E2A6B] active:scale-95 transition-transform">
              <ChevronLeft size={20} strokeWidth={2.5} />
            </button>
          </Link>
          <h1 className="text-[#000C64] font-bold text-xl drop-shadow-sm font-serif ml-25">Visa's</h1>
        </div>

        <div className="absolute top-24 left-0 right-0 px-5 z-10">
          <h2 className="text-2xl font-extrabold tracking-tight leading-tight text-[#000C64] mb-1">
            Visa's made simple
          </h2>
          <p className="text-xs font-semibold text-[#000C64]/90 max-w-[280px] leading-relaxed">
            Expert guidance . Faster approvals . Seamless travel
          </p>
        </div>
      </div>

      {/* ─── FLOATING ENGINE FORM ─── */}
      <div className="px-4 -mt-20 relative z-20">
        <div className="bg-white rounded-2xl shadow-[0_12px_32px_rgba(0,0,0,0.08)] border border-gray-100 p-4 space-y-2">
          
          {/* Destination Field Panel */}
          <div className="relative" ref={airportRef}>
            <div className="flex items-center gap-3 py-3 border-b border-gray-100">
              <div className="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center text-[#7A1C1C] shrink-0">
                <MapPin size={18} strokeWidth={2} />
              </div>
              <div className="flex-1 relative flex items-center">
                <div className="w-full">
                  <span className="block text-[10px] uppercase font-bold text-gray-400 tracking-wider">Destination</span>
                  <input 
                    type="text" 
                    placeholder="Visa required country"
                    value={query}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="w-full text-sm font-semibold text-gray-800 bg-transparent focus:outline-none placeholder:text-gray-400 placeholder:font-normal mt-0.5"
                  />
                </div>
                {loading && (
                  <div className="absolute right-0">
                    <Loader2 className="text-gray-400 animate-spin" size={16} />
                  </div>
                )}
              </div>
            </div>

            {/* Airport Location Search Drawer Dropdown Overlay */}
            {isAirportOpen && suggestions.length > 0 && (
              <div className="absolute z-[999] w-full mt-1 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden max-h-[180px] overflow-y-auto">
                {suggestions.map((airport) => (
                  <div
                    key={`${airport.code}-${airport.countryIso}`}
                    onClick={() => handleSelectCountry(airport)}
                    className="px-4 py-2.5 hover:bg-blue-50/70 cursor-pointer border-b border-gray-100 last:border-0 flex items-center justify-between transition-colors text-left"
                  >
                    <div className="flex-1 min-w-0 pr-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-gray-900 text-xs truncate">
                          {airport.country}
                        </span>
                        <span className="text-[10px] text-gray-500 truncate">— {airport.city}</span>
                      </div>
                      <div className="text-[10px] text-gray-400 truncate mt-0.5">{airport.name}</div>
                    </div>
                    <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded shrink-0">
                      {airport.code}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {isAirportOpen && suggestions.length === 0 && query.length > 1 && !loading && (
              <div className="absolute z-[999] w-full mt-1 bg-white rounded-xl shadow-2xl border border-gray-200 p-3 text-center text-xs text-gray-500">
                No regions found matching "{query}".
              </div>
            )}
          </div>

          {/* Visa Type Selector Panel */}
          <div className="relative" ref={visaTypeRef}>
            <div 
              onClick={() => setIsTypeDropdownOpen(!isTypeDropdownOpen)}
              className="flex items-center gap-3 py-3 border-b border-gray-50 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center text-[#7A1C1C] shrink-0">
                <FileText size={18} strokeWidth={2} />
              </div>
              <div className="flex-1 flex items-center justify-between">
                <div>
                  <span className="block text-[10px] uppercase font-bold text-gray-400 tracking-wider">Visa Type</span>
                  <span className={`text-sm font-semibold mt-0.5 block ${selectedVisaType ? 'text-gray-800' : 'text-gray-400 font-normal'}`}>
                    {selectedVisaType || 'Select visa layout type...'}
                  </span>
                </div>
                <ChevronDown size={16} className={`text-gray-400 transition-transform duration-200 ${isTypeDropdownOpen ? 'rotate-180' : ''}`} />
              </div>
            </div>

            {/* Visa Types Standard Dropdown Overlay */}
            {isTypeDropdownOpen && (
              <div className="absolute z-[999] w-full mt-1 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden max-h-[180px] overflow-y-auto">
                {VISA_TYPES.map((type) => (
                  <div
                    key={type}
                    onClick={() => handleSelectVisaType(type)}
                    className={`px-4 py-3 hover:bg-blue-50/70 cursor-pointer border-b border-gray-100 last:border-0 text-xs font-medium text-gray-700 text-left transition-colors ${
                      selectedVisaType === type ? 'bg-blue-50/40 text-[#1F2A6B] font-bold' : ''
                    }`}
                  >
                    {type}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Inline Form Error Handler Message */}
          {error && (
            <div className="flex items-center gap-1.5 text-xs text-red-600 font-medium pt-1 animate-fadeIn text-left">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Action Search Submission Trigger Button */}
          <button 
            onClick={handleSearchSubmit}
            className="w-full bg-[#7A1C1C] hover:bg-[#631616] text-white font-bold text-sm py-3.5 px-4 rounded-xl shadow-md flex items-center justify-center gap-2 active:scale-[0.99] transition-all mt-3"
          >
            <span>Search Visa Options</span>
            <ArrowRight size={16} strokeWidth={2.5} />
          </button>

          {/* Sub-form Badges Info */}
          <div className="grid grid-cols-3 gap-1 mt-4 pt-3 border-t border-gray-100 text-[10px] font-bold text-gray-500 text-center">
            <div className="flex flex-col items-center gap-1">
              <Award size={14} className="text-[#7A1C1C]" />
              <span>Best Price Guarantee</span>
            </div>
            <div className="flex flex-col items-center gap-1 border-x border-gray-100">
              <Clock size={14} className="text-[#7A1C1C]" />
              <span>Flexible Booking</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <ShieldCheck size={14} className="text-[#7A1C1C]" />
              <span>Secure Payments</span>
            </div>
          </div>

        </div>
      </div>

      {/* ─── BENEFITS GRID ─── */}
      <div className="mt-10 px-4 text-center">
        <h3 className="font-serif font-bold text-[#1E2A6B] text-lg">Your journey begins with right visa</h3>
        <div className="max-w-[180px] mx-auto my-3">
          <img src="/public/images/star_line_visa.png" alt="star line" className="w-full object-contain"/>
        </div> 

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white p-4 rounded-2xl border border-gray-50 shadow-sm flex flex-col items-start text-left">
            <div className="w-8 h-8 rounded-full bg-red-50 text-[#7A1C1C] flex items-center justify-center mb-3">
              <CheckCircle2 size={16} />
            </div>
            <h4 className="font-bold text-xs text-gray-900 mb-1 leading-tight">Expert Visa Guidance</h4>
            <p className="text-[10px] text-gray-400 leading-normal">Step-by-step assistance</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-gray-50 shadow-sm flex flex-col items-start text-left">
            <div className="w-8 h-8 rounded-full bg-red-50 text-[#7A1C1C] flex items-center justify-center mb-3">
              <Zap size={16} />
            </div>
            <h4 className="font-bold text-xs text-gray-900 mb-1 leading-tight">Fast Processing</h4>
            <p className="text-[10px] text-gray-400 leading-normal">Quick submissions and timely updates</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-gray-50 shadow-sm flex flex-col items-start text-left">
            <div className="w-8 h-8 rounded-full bg-red-50 text-[#7A1C1C] flex items-center justify-center mb-3">
              <DollarSign size={16} />
            </div>
            <h4 className="font-bold text-xs text-gray-900 mb-1 leading-tight">Transparent Pricing</h4>
            <p className="text-[10px] text-gray-400 leading-normal">No hidden fees</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-gray-50 shadow-sm flex flex-col items-start text-left">
            <div className="w-8 h-8 rounded-full bg-red-50 text-[#7A1C1C] flex items-center justify-center mb-3">
              <Globe size={16} />
            </div>
            <h4 className="font-bold text-xs text-gray-900 mb-1 leading-tight">Secure & Reliable</h4>
            <p className="text-[10px] text-gray-400 leading-normal">Approved items across multiple countries</p>
          </div>
        </div>
      </div>

      {/* ─── POPULAR VISA DESTINATIONS ─── */}
      <div className="mt-10 px-4 text-center">
        <h3 className="font-serif font-bold text-[#1E2A6B] text-lg">Popular Visa Destinations</h3>
        <div className="max-w-[180px] mx-auto my-3">
          <img src="/public/images/star_line_visa.png" alt="star line" className="w-full object-contain"/>
        </div> 

        {/* Dynamic Card Iterations */}
        <div className="space-y-4">
          {destinations.map((item) => (
            <div key={item.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 flex flex-col text-left">
              <div className="h-[180px] w-full bg-slate-100 overflow-hidden relative">
                <img 
                  src={item.image} 
                  alt={item.name} 
                  className="w-full h-full object-cover" 
                />
              </div>
              <div className="p-4">
                <h4 className="font-serif font-bold text-base text-[#1E2A6B] mb-0.5">{item.name}</h4>
                <p className="text-xs font-semibold text-gray-500 mb-1">{item.visa}</p>
                <div className="flex items-center gap-1.5 text-[11px] text-gray-400 mt-2 pt-2 border-t border-gray-50">
                  <Clock size={12} className="text-gray-400" />
                  <span>Processing Time - <strong>{item.time}</strong></span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ─── MOBILE BOTTOM STICKY NAVIGATION BAR ─── */}
      <div className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-gray-100 shadow-[0_-4px_16px_rgba(0,0,0,0.04)] px-4 flex items-center justify-between z-50">
        <button className="flex flex-col items-center justify-center flex-1 gap-0.5 text-[#7A1C1C]">
          <HomeIcon size={18} strokeWidth={2.5} />
          <span className="text-[10px] font-bold">Home</span>
        </button>
        <button className="flex flex-col items-center justify-center flex-1 gap-0.5 text-gray-400 active:text-gray-600">
          <Calendar size={18} />
          <span className="text-[10px] font-medium">Bookings</span>
        </button>
        <button className="flex flex-col items-center justify-center flex-1 gap-0.5 text-gray-400 active:text-gray-600">
          <Percent size={18} />
          <span className="text-[10px] font-medium">Offers</span>
        </button>
        <button className="flex flex-col items-center justify-center flex-1 gap-0.5 text-gray-400 active:text-gray-600">
          <Compass size={18} />
          <span className="text-[10px] font-medium">Trips</span>
        </button>
        <button className="flex flex-col items-center justify-center flex-1 gap-0.5 text-gray-400 active:text-gray-600">
          <User size={18} />
          <span className="text-[10px] font-medium">Profile</span>
        </button>
      </div>

    </div>
  );
};

export default VisaMobileSearchSection;