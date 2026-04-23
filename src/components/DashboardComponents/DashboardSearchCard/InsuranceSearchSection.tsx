// import React, { useState, useEffect, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { MapPin, Users, Search, Info, Clock, Minus, Plus, Loader2, X } from 'lucide-react';
// import airportData from "airport-codes/airports.json";

// // --- Types ---
// export interface Airport {
//   city: string;
//   code: string;
//   country: string;
//   name: string;
// }

// type TabType = 'International' | 'Annual Multi Trip' | 'Students' | 'Group';

// interface FormData {
//   destination: string;
//   destinationCode: string;
//   startDate: string;
//   endDate: string;
//   travellers: number;
//   region: string;
//   duration: string;
//   coverageDuration: string;
// }

// const searchAirports = async (query: string): Promise<Airport[]> => {
//   if (!query) return [];
//   const lowerQuery = query.toLowerCase();
//   const results = (airportData as any[])
//     .filter((a) =>
//       a.iata?.toLowerCase().includes(lowerQuery) ||
//       a.city?.toLowerCase().includes(lowerQuery) ||
//       a.name?.toLowerCase().includes(lowerQuery)
//     )
//     .slice(0, 10)
//     .map((a) => ({
//       city: a.city || "",
//       code: a.iata || "",
//       country: a.country || "",
//       name: a.name || "",
//     }));
//   return results;
// };

// // --- Autocomplete Component ---
// const AirportAutocomplete: React.FC<{
//   value: string;
//   onSelect: (airport: Airport) => void;
//   placeholder?: string;
// }> = ({ value, onSelect, placeholder = "Destination" }) => {
//   const [query, setQuery] = useState(value);
//   const [suggestions, setSuggestions] = useState<Airport[]>([]);
//   const [isOpen, setIsOpen] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const wrapperRef = useRef<HTMLDivElement>(null);

//   useEffect(() => setQuery(value), [value]);

//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent) => {
//       if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) setIsOpen(false);
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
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
//     }
//   };

//   return (
//     <div ref={wrapperRef} className="relative w-full">
//       <div className="relative group">
//         <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
//           <MapPin size={20} />
//         </div>
//         <input
//           type="text"
//           placeholder={placeholder}
//           value={query}
//           onChange={(e) => handleSearch(e.target.value)}
//           className="w-full bg-[#F3F5F7] p-4 pl-12 rounded-2xl outline-none text-gray-800 border-2 border-transparent focus:border-blue-500 focus:bg-white transition-all shadow-sm"
//         />
//         <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
//       </div>

//       {isOpen && (
//         <div className="absolute z-[100] w-full mt-2 bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
//           <div className="bg-[#1A2B3D] text-white px-5 py-2 flex justify-between items-center text-xs font-medium">
//             <span>Search for cities, airports, or IATA codes</span>
//             <X size={14} className="cursor-pointer opacity-70 hover:opacity-100" onClick={() => setIsOpen(false)} />
//           </div>
//           <div className="max-h-[400px] overflow-y-auto">
//             {loading ? (
//               <div className="p-10 flex justify-center"><Loader2 className="animate-spin text-blue-500" /></div>
//             ) : suggestions.length > 0 ? (
//               suggestions.map((airport) => (
//                 <div
//                   key={airport.code}
//                   onClick={() => {
//                     onSelect(airport);
//                     setIsOpen(false);
//                   }}
//                   className="px-5 py-4 hover:bg-blue-50 cursor-pointer flex items-start gap-4 border-b border-gray-50 last:border-0"
//                 >
//                   <div className="mt-1 bg-blue-100 p-2 rounded-full text-blue-600">
//                     <MapPin size={16} fill="currentColor" fillOpacity={0.2} />
//                   </div>
//                   <div className="flex-1">
//                     <div className="flex items-center gap-2">
//                       <span className="font-bold text-gray-900">{airport.city}</span>
//                       <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase">{airport.code}</span>
//                     </div>
//                     <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{airport.name}</p>
//                   </div>
//                 </div>
//               ))
//             ) : (
//               <div className="p-8 text-center text-gray-400 text-sm italic">No matching airports found</div>
//             )}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// // --- Main Component ---
// const InsuranceSearchSection: React.FC = () => {
//   const navigate = useNavigate();
//   const [activeTab, setActiveTab] = useState<TabType>('International');
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [formData, setFormData] = useState<FormData>({
//     destination: '',
//     destinationCode: '',
//     startDate: '',
//     endDate: '',
//     travellers: 1,
//     region: 'Worldwide excl US & Canada',
//     duration: '45 Days',
//     coverageDuration: '',
//   });

//   const handleInputChange = (field: keyof FormData, value: string | number) => {
//     setFormData((prev) => ({ ...prev, [field]: value }));
//   };

//   const handleAirportSelect = (airport: Airport) => {
//     setFormData(prev => ({
//       ...prev,
//       destination: airport.city,
//       destinationCode: airport.code
//     }));
//   };

//   const handleSearch = async () => {
//     setIsSubmitting(true);
    
//     // Construct payload based on the specific requirements of the active tab
//     const payload = {
//       category: activeTab,
//       ...formData
//     };

//     try {
//       const response = await fetch('{{protocol}}://{{host}}/{{middle-point}}/search', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(payload),
//       });

//       if (response.ok) {
//         // Redirect to success/results page upon successful API call
//         navigate('/packages'); 
//       } else {
//         console.error("Submission failed");
//         alert("Something went wrong. Please try again.");
//       }
//     } catch (error) {
//       console.error("API Error:", error);
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const renderForm = () => {
//     switch (activeTab) {
//       case 'Annual Multi Trip':
//         return (
//           <div className="space-y-6 animate-in fade-in duration-300">
//             <div>
//               <p className="text-white text-lg mb-2 font-medium">Where are you travelling?</p>
//               <CustomRadioGroup options={['Worldwide', 'Worldwide excl US & Canada']} active={formData.region} onChange={(val: string) => handleInputChange('region', val)} />
//             </div>
//             <div>
//               <p className="text-white text-lg mb-2 flex items-center gap-2 font-medium">Max trip duration <Info size={16}/></p>
//               <CustomRadioGroup options={['30 Days', '45 Days', '60 Days', '90 Days']} active={formData.duration} onChange={(val: string) => handleInputChange('duration', val)} />
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <input type="date" value={formData.startDate} onChange={(e) => handleInputChange('startDate', e.target.value)} className="bg-[#F3F5F7] p-4 rounded-2xl outline-none w-full" />
//               <input type="date" value={formData.endDate} onChange={(e) => handleInputChange('endDate', e.target.value)} className="bg-[#F3F5F7] p-4 rounded-2xl outline-none w-full" />
//               <CounterInput label="No. of Travelers" value={formData.travellers} onUpdate={(val) => handleInputChange('travellers', val)} />
//             </div>
//           </div>
//         );

//       case 'Students':
//         return (
//           <div className="space-y-6 animate-in fade-in duration-300">
//             <AirportAutocomplete value={formData.destination} onSelect={handleAirportSelect} />
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <input type="date" value={formData.startDate} onChange={(e) => handleInputChange('startDate', e.target.value)} className="bg-[#F3F5F7] p-4 rounded-2xl outline-none w-full" />
//               <div className="relative">
//                 <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
//                 <select value={formData.coverageDuration} onChange={(e) => handleInputChange('coverageDuration', e.target.value)} className="w-full bg-[#F3F5F7] p-4 pl-12 rounded-2xl outline-none appearance-none">
//                   <option value="">Coverage Duration</option>
//                   <option value="1 month">1 Month</option>
//                   <option value="6 months">6 Months</option>
//                   <option value="1 year">1 Year</option>
//                 </select>
//               </div>
//               <CounterInput label="No. of Students" value={formData.travellers} onUpdate={(val) => handleInputChange('travellers', val)} />
//             </div>
//           </div>
//         );

//       default: // International & Group
//         return (
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in duration-300">
//             <div className="md:col-span-2">
//               <AirportAutocomplete value={formData.destination} onSelect={handleAirportSelect} />
//             </div>
//             <input type="date" value={formData.startDate} onChange={(e) => handleInputChange('startDate', e.target.value)} className="bg-[#F3F5F7] p-4 rounded-2xl outline-none" />
//             <input type="date" value={formData.endDate} onChange={(e) => handleInputChange('endDate', e.target.value)} className="bg-[#F3F5F7] p-4 rounded-2xl outline-none" />
//             <div className="md:col-span-2">
//                 <CounterInput label={activeTab === 'Group' ? "No. of Members" : "No. of Travelers"} value={formData.travellers} onUpdate={(val) => handleInputChange('travellers', val)} />
//             </div>
//           </div>
//         );
//     }
//   };

//   return (
//     <div className="w-full max-w-5xl mx-auto p-6 bg-transparent">
//       <div className="flex flex-wrap items-center gap-8 mb-10">
//         {(['International', 'Annual Multi Trip', 'Students', 'Group'] as TabType[]).map((tab) => (
//           <label key={tab} className="flex items-center gap-3 cursor-pointer group">
//             <input type="radio" className="hidden peer" checked={activeTab === tab} onChange={() => setActiveTab(tab)} />
//             <div className="w-6 h-6 border-2 border-white/40 rounded-full flex items-center justify-center peer-checked:border-red-500 transition-all group-hover:border-white">
//               <div className={`w-3 h-3 bg-red-600 rounded-full transition-transform ${activeTab === tab ? 'scale-100' : 'scale-0'}`} />
//             </div>
//             <span className={`text-lg transition-colors ${activeTab === tab ? 'text-white font-bold' : 'text-white/60 font-medium'}`}>{tab}</span>
//           </label>
//         ))}
//       </div>

//       {renderForm()}

//       <div className="flex flex-col md:flex-row items-center justify-between mt-12 gap-4 border-t border-white/10 pt-8">
//         <div className="flex items-center gap-2 text-white/80 text-sm">
//           <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
//           Live prices • Best deals guaranteed
//         </div>
//         <button 
//           onClick={handleSearch} 
//           disabled={isSubmitting}
//           className="bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-bold py-4 px-12 rounded-2xl flex items-center gap-3 shadow-2xl transition-all active:scale-95"
//         >
//           {isSubmitting ? <Loader2 className="animate-spin" /> : <Search size={20} />} 
//           View Packages
//         </button>
//       </div>
//     </div>
//   );
// };

// const CustomRadioGroup = ({ options, active, onChange }: any) => (
//   <div className="flex flex-wrap gap-8 mt-3 mb-6">
//     {options.map((opt: string) => (
//       <label key={opt} className="flex items-center gap-3 cursor-pointer group">
//         <div className="w-6 h-6 border-2 border-white/40 rounded-full flex items-center justify-center transition-all group-hover:border-white">
//           <div className={`w-3 h-3 bg-red-600 rounded-full transition-transform ${active === opt ? 'scale-100' : 'scale-0'}`} />
//         </div>
//         <span className="text-white text-base font-medium">{opt}</span>
//         <input type="radio" className="hidden" checked={active === opt} onChange={() => onChange(opt)} />
//       </label>
//     ))}
//   </div>
// );

// const CounterInput = ({ label, value, onUpdate }: { label: string, value: number, onUpdate: (v: number) => void }) => (
//   <div className="relative w-full">
//     <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 flex items-center gap-2 pointer-events-none font-medium">
//       <Users size={20} /> <span className="text-sm">{label}</span>
//     </div>
//     <div className="w-full bg-[#F3F5F7] py-4 pl-44 pr-4 rounded-2xl flex justify-end items-center">
//       <div className="flex items-center gap-4 border rounded-xl px-3 py-1 bg-white/80 shadow-inner">
//         <button type="button" onClick={() => onUpdate(Math.max(1, value - 1))} className="hover:text-red-600 transition-colors"><Minus size={18}/></button>
//         <span className="font-bold text-gray-800 text-lg min-w-[20px] text-center">{value}</span>
//         <button type="button" onClick={() => onUpdate(value + 1)} className="hover:text-red-600 transition-colors"><Plus size={18}/></button>
//       </div>
//     </div>
//   </div>
// );

// export default InsuranceSearchSection;























// import React, { useState, useEffect, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { MapPin, Users, Search, Info, Clock, Minus, Plus, Loader2, X } from 'lucide-react';
// import airportData from "airport-codes/airports.json";
// import { searchInsurancePackages } from './insurance.service'; // Import the new function

// // --- Types ---
// export interface Airport {
//   city: string;
//   code: string;
//   country: string;
//   name: string;
// }

// type TabType = 'International' | 'Annual Multi Trip' | 'Students' | 'Group';

// interface FormData {
//   destination: string;
//   destinationCode: string;
//   startDate: string;
//   endDate: string;
//   travellers: number;
//   region: string;
//   duration: string;
//   coverageDuration: string;
// }

// // ... (searchAirports and AirportAutocomplete remain the same as your code)

// const InsuranceSearchSection: React.FC = () => {
//   const navigate = useNavigate();
//   const [activeTab, setActiveTab] = useState<TabType>('International');
//   const [isSubmitting, setIsSubmitting] = useState(false);
  
//   const [formData, setFormData] = useState<FormData>({
//     destination: '',
//     destinationCode: '',
//     startDate: '',
//     endDate: '',
//     travellers: 1,
//     region: 'Worldwide excl US & Canada',
//     duration: '45 Days',
//     coverageDuration: '180', // Defaulting to 180 to match your payload example
//   });

//   const handleInputChange = (field: keyof FormData, value: string | number) => {
//     setFormData((prev) => ({ ...prev, [field]: value }));
//   };

//   const handleAirportSelect = (airport: Airport) => {
//     setFormData(prev => ({
//       ...prev,
//       destination: airport.city,
//       destinationCode: airport.code
//     }));
//   };

//   const handleSearch = async () => {
//     setIsSubmitting(true);

//     // Map the UI state to your specific Backend Payload Structure
//     const constructPayload = () => {
//       const commonIsq = {
//         sd: formData.startDate,
//         cd: formData.coverageDuration || "180",
//         // Map UI Tab names to Backend Category names
//         ict: activeTab === 'Students' ? 'STUDENT' : activeTab,
//         isc: { 
//           iri: [{ rkey: formData.destinationCode || "AU", rt: "COUNTRY" }] 
//         },
//         // Generating traveler array based on count (using 20 as default age per your example)
//         iti: Array.from({ length: formData.travellers }).map(() => ({ age: 20 }))
//       };

//       if (activeTab === 'Students') {
//         return { isq: commonIsq };
//       }

//       // International and Annual Multi Trip require "ed" (End Date)
//       return {
//         isq: {
//           ...commonIsq,
//           ed: formData.endDate
//         }
//       };
//     };

//     try {
//       const payload = constructPayload();
//       const data = await searchInsurancePackages(payload);
      
//       if (data) {
//         navigate('/packages');
//       }
//     } catch (error) {
//       alert("Search failed. Please check your inputs.");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const renderForm = () => {
//     switch (activeTab) {
//       case 'Annual Multi Trip':
//         return (
//           <div className="space-y-6 animate-in fade-in duration-300">
//             <div>
//               <p className="text-white text-lg mb-2 font-medium">Where are you travelling?</p>
//               <CustomRadioGroup 
//                 options={['Worldwide', 'Worldwide excl US & Canada']} 
//                 active={formData.region} 
//                 onChange={(val: string) => handleInputChange('region', val)} 
//               />
//             </div>
//             <div>
//               <p className="text-white text-lg mb-2 flex items-center gap-2 font-medium">Max trip duration <Info size={16}/></p>
//               <CustomRadioGroup 
//                 options={['30 Days', '45 Days', '60 Days', '90 Days']} 
//                 active={formData.duration} 
//                 onChange={(val: string) => handleInputChange('duration', val)} 
//               />
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <input type="date" value={formData.startDate} onChange={(e) => handleInputChange('startDate', e.target.value)} className="bg-[#F3F5F7] p-4 rounded-2xl outline-none w-full" />
//               <input type="date" value={formData.endDate} onChange={(e) => handleInputChange('endDate', e.target.value)} className="bg-[#F3F5F7] p-4 rounded-2xl outline-none w-full" />
//               <CounterInput label="No. of Travelers" value={formData.travellers} onUpdate={(val) => handleInputChange('travellers', val)} />
//             </div>
//           </div>
//         );

//       case 'Students':
//         return (
//           <div className="space-y-6 animate-in fade-in duration-300">
//             <AirportAutocomplete value={formData.destination} onSelect={handleAirportSelect} />
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <input type="date" value={formData.startDate} onChange={(e) => handleInputChange('startDate', e.target.value)} className="bg-[#F3F5F7] p-4 rounded-2xl outline-none w-full" />
//               <div className="relative">
//                 <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
//                 <select 
//                   value={formData.coverageDuration} 
//                   onChange={(e) => handleInputChange('coverageDuration', e.target.value)} 
//                   className="w-full bg-[#F3F5F7] p-4 pl-12 rounded-2xl outline-none appearance-none"
//                 >
//                   <option value="30">1 Month (30 Days)</option>
//                   <option value="180">6 Months (180 Days)</option>
//                   <option value="365">1 Year (365 Days)</option>
//                 </select>
//               </div>
//               <CounterInput label="No. of Students" value={formData.travellers} onUpdate={(val) => handleInputChange('travellers', val)} />
//             </div>
//           </div>
//         );

//       default: // International & Group (Fallback)
//         return (
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in duration-300">
//             <div className="md:col-span-2">
//               <AirportAutocomplete value={formData.destination} onSelect={handleAirportSelect} />
//             </div>
//             <input type="date" value={formData.startDate} onChange={(e) => handleInputChange('startDate', e.target.value)} className="bg-[#F3F5F7] p-4 rounded-2xl outline-none" />
//             <input type="date" value={formData.endDate} onChange={(e) => handleInputChange('endDate', e.target.value)} className="bg-[#F3F5F7] p-4 rounded-2xl outline-none" />
//             <div className="md:col-span-2">
//               <CounterInput label="No. of Travelers" value={formData.travellers} onUpdate={(val) => handleInputChange('travellers', val)} />
//             </div>
//           </div>
//         );
//     }
//   };

//   return (
//     <div className="w-full max-w-5xl mx-auto p-6 bg-transparent">
//       {/* Tab Selection */}
//       <div className="flex flex-wrap items-center gap-8 mb-10">
//         {['International', 'Annual Multi Trip', 'Students', 'Group'].map((tab) => (
//           <label key={tab} className="flex items-center gap-3 cursor-pointer group">
//             <input 
//               type="radio" 
//               className="hidden peer" 
//               checked={activeTab === tab} 
//               onChange={() => setActiveTab(tab as TabType)} 
//             />
//             <div className="w-6 h-6 border-2 border-white/40 rounded-full flex items-center justify-center peer-checked:border-red-500 transition-all group-hover:border-white">
//               <div className={`w-3 h-3 bg-red-600 rounded-full transition-transform ${activeTab === tab ? 'scale-100' : 'scale-0'}`} />
//             </div>
//             <span className={`text-lg transition-colors ${activeTab === tab ? 'text-white font-bold' : 'text-white/60 font-medium'}`}>
//               {tab}
//             </span>
//           </label>
//         ))}
//       </div>

//       {renderForm()}

//       <div className="flex flex-col md:flex-row items-center justify-between mt-12 gap-4 border-t border-white/10 pt-8">
//         <div className="flex items-center gap-2 text-white/80 text-sm">
//           <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
//           Live prices • Best deals guaranteed
//         </div>
//         <button 
//           onClick={handleSearch} 
//           disabled={isSubmitting}
//           className="bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-bold py-4 px-12 rounded-2xl flex items-center gap-3 shadow-2xl transition-all active:scale-95"
//         >
//           {isSubmitting ? <Loader2 className="animate-spin" /> : <Search size={20} />} 
//           View Packages
//         </button>
//       </div>
//     </div>
//   );
// };

// const CustomRadioGroup = ({ options, active, onChange }: any) => (
//   <div className="flex flex-wrap gap-8 mt-3 mb-6">
//     {options.map((opt: string) => (
//       <label key={opt} className="flex items-center gap-3 cursor-pointer group">
//         <div className="w-6 h-6 border-2 border-white/40 rounded-full flex items-center justify-center transition-all group-hover:border-white">
//           <div className={`w-3 h-3 bg-red-600 rounded-full transition-transform ${active === opt ? 'scale-100' : 'scale-0'}`} />
//         </div>
//         <span className="text-white text-base font-medium">{opt}</span>
//         <input type="radio" className="hidden" checked={active === opt} onChange={() => onChange(opt)} />
//       </label>
//     ))}
//   </div>
// );

// const CounterInput = ({ label, value, onUpdate }: { label: string, value: number, onUpdate: (v: number) => void }) => (
//   <div className="relative w-full">
//     <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 flex items-center gap-2 pointer-events-none font-medium">
//       <Users size={20} /> <span className="text-sm">{label}</span>
//     </div>
//     <div className="w-full bg-[#F3F5F7] py-4 pl-44 pr-4 rounded-2xl flex justify-end items-center">
//       <div className="flex items-center gap-4 border rounded-xl px-3 py-1 bg-white/80 shadow-inner">
//         <button type="button" onClick={() => onUpdate(Math.max(1, value - 1))} className="hover:text-red-600 transition-colors"><Minus size={18}/></button>
//         <span className="font-bold text-gray-800 text-lg min-w-[20px] text-center">{value}</span>
//         <button type="button" onClick={() => onUpdate(value + 1)} className="hover:text-red-600 transition-colors"><Plus size={18}/></button>
//       </div>
//     </div>
//   </div>
// );
// export default InsuranceSearchSection;

























import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Users, Search, Info, Clock, Minus, Plus, Loader2, X } from 'lucide-react';
import airportData from "airport-codes/airports.json";
import { searchInsurancePackages } from '@/api/insuranceService.api';


// --- Types ---
export interface Airport {
  city: string;
  code: string;
  country: string;
  name: string;
}

type TabType = 'International' | 'Annual Multi Trip' | 'Students' | 'Group';

interface FormData {
  destination: string;
  destinationCode: string;
  startDate: string;
  endDate: string;
  travellers: number;
  region: string;
  duration: string;
  coverageDuration: string;
}

const searchAirports = async (query: string): Promise<Airport[]> => {
  if (!query) return [];
  const lowerQuery = query.toLowerCase();
  const results = (airportData as any[])
    .filter((a) =>
      a.iata?.toLowerCase().includes(lowerQuery) ||
      a.city?.toLowerCase().includes(lowerQuery) ||
      a.name?.toLowerCase().includes(lowerQuery)
    )
    .slice(0, 10)
    .map((a) => ({
      city: a.city || "",
      code: a.iata || "",
      country: a.country || "",
      name: a.name || "",
    }));
  return results;
};

// --- Autocomplete Component ---
const AirportAutocomplete: React.FC<{
  value: string;
  onSelect: (airport: Airport) => void;
  placeholder?: string;
}> = ({ value, onSelect, placeholder = "Destination" }) => {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<Airport[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => setQuery(value), [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = async (text: string) => {
    setQuery(text);
    if (text.length > 1) {
      setLoading(true);
      const data = await searchAirports(text);
      setSuggestions(data);
      setIsOpen(true);
      setLoading(false);
    } else {
      setIsOpen(false);
    }
  };

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div className="relative group">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
          <MapPin size={20} />
        </div>
        <input
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          className="w-full bg-[#F3F5F7] p-4 pl-12 rounded-2xl outline-none text-gray-800 border-2 border-transparent focus:border-blue-500 focus:bg-white transition-all shadow-sm"
        />
        <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
      </div>

      {isOpen && (
        <div className="absolute z-[100] w-full mt-2 bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 animate-in slide-in-from-top-2 duration-200">
          <div className="bg-[#1A2B3D] text-white px-5 py-2 flex justify-between items-center text-xs font-medium">
            <span>Search for cities, airports, or IATA codes</span>
            <X size={14} className="cursor-pointer opacity-70 hover:opacity-100" onClick={() => setIsOpen(false)} />
          </div>

          <div className="max-h-[400px] overflow-y-auto">
            {loading ? (
              <div className="p-10 flex justify-center"><Loader2 className="animate-spin text-blue-500" /></div>
            ) : suggestions.length > 0 ? (
              suggestions.map((airport) => (
                <div
                  key={airport.code}
                  onClick={() => {
                    onSelect(airport);
                    setIsOpen(false);
                  }}
                  className="px-5 py-4 hover:bg-blue-50 cursor-pointer flex items-start gap-4 transition-colors group border-b border-gray-50 last:border-0"
                >
                  <div className="mt-1 bg-blue-100 p-2 rounded-full text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <MapPin size={16} fill="currentColor" fillOpacity={0.2} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-900">{airport.city}</span>
                      <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
                        {airport.code}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{airport.name}</p>
                    <p className="text-[10px] text-gray-400 font-medium uppercase tracking-tight mt-1">{airport.country}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-400 text-sm italic">No matching airports found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// --- Main Form Component ---
const InsuranceSearchSection: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('International');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState<FormData>({
    destination: '',
    destinationCode: '',
    startDate: '',
    endDate: '',
    travellers: 1,
    region: 'Worldwide excl US & Canada',
    duration: '45 Days',
    coverageDuration: '180',
  });

  const handleInputChange = (field: keyof FormData, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAirportSelect = (airport: Airport) => {
    setFormData(prev => ({
      ...prev,
      destination: airport.city,
      destinationCode: airport.code
    }));
  };

  const handleSearch = async () => {
    if (!formData.startDate || (!formData.destinationCode && activeTab !== 'Annual Multi Trip')) {
        alert("Please fill in the required fields.");
        return;
    }

    setIsSubmitting(true);

    // Payload Logic Mapping
    const buildIsqPayload = () => {
        const baseIsq = {
            sd: formData.startDate,
            cd: formData.coverageDuration || "180",
            ict: activeTab === 'Students' ? 'STUDENT' : activeTab,
            isc: { 
                iri: [{ rkey: formData.destinationCode || "AU", rt: "COUNTRY" }] 
            },
            iti: Array.from({ length: formData.travellers }).map(() => ({ age: 20 }))
        };

        // STUDENT does not require "ed" in the example provided
        if (activeTab === 'Students') {
            return { isq: baseIsq };
        }

        // International and Annual Multi Trip require "ed"
        return {
            isq: {
                ...baseIsq,
                ed: formData.endDate
            }
        };
    };

    try {
      const payload = buildIsqPayload();
      const response = await searchInsurancePackages(payload);
      
      if (response) {
        // Redirection on success
        navigate('/search-results'); 
      }
    } catch (error) {
        console.log("InsuranceSearchSecton error:", error);
      alert("Search failed. Please check your connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderForm = () => {
    switch (activeTab) {
      case 'Annual Multi Trip':
        return (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div>
              <p className="text-white text-lg mb-2 flex items-center gap-2 font-medium">Where are you travelling?</p>
              <CustomRadioGroup 
                options={['Worldwide', 'Worldwide excl US & Canada']} 
                active={formData.region} 
                onChange={(val: string) => handleInputChange('region', val)} 
              />
            </div>
            <div>
              <p className="text-white text-lg mb-2 flex items-center gap-2 font-medium">Max trip duration <Info size={16}/></p>
              <CustomRadioGroup 
                options={['30 Days', '45 Days', '60 Days', '90 Days']} 
                active={formData.duration} 
                onChange={(val: string) => handleInputChange('duration', val)} 
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="date" value={formData.startDate} onChange={(e) => handleInputChange('startDate', e.target.value)} className="bg-[#F3F5F7] p-4 rounded-2xl outline-none w-full" />
              <input type="date" value={formData.endDate} onChange={(e) => handleInputChange('endDate', e.target.value)} className="bg-[#F3F5F7] p-4 rounded-2xl outline-none w-full" />
              <CounterInput label="No. of Travelers" value={formData.travellers} onUpdate={(val) => handleInputChange('travellers', val)} />
            </div>
          </div>
        );

      case 'Students':
        return (
          <div className="space-y-6 animate-in fade-in duration-300">
            <AirportAutocomplete value={formData.destination} onSelect={handleAirportSelect} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="date" value={formData.startDate} onChange={(e) => handleInputChange('startDate', e.target.value)} className="bg-[#F3F5F7] p-4 rounded-2xl outline-none w-full" />
              <div className="relative">
                <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <select 
                    value={formData.coverageDuration} 
                    onChange={(e) => handleInputChange('coverageDuration', e.target.value)} 
                    className="w-full bg-[#F3F5F7] p-4 pl-12 rounded-2xl outline-none appearance-none"
                >
                  <option value="30">1 Month</option>
                  <option value="180">6 Months</option>
                  <option value="365">1 Year</option>
                </select>
              </div>
              <CounterInput label="No. of Students" value={formData.travellers} onUpdate={(val) => handleInputChange('travellers', val)} />
            </div>
          </div>
        );

      default: 
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in duration-300">
            <div className="md:col-span-2">
              <AirportAutocomplete value={formData.destination} onSelect={handleAirportSelect} />
            </div>
            <input type="date" value={formData.startDate} onChange={(e) => handleInputChange('startDate', e.target.value)} className="bg-[#F3F5F7] p-4 rounded-2xl outline-none" />
            <input type="date" value={formData.endDate} onChange={(e) => handleInputChange('endDate', e.target.value)} className="bg-[#F3F5F7] p-4 rounded-2xl outline-none" />
            <div className="md:col-span-2">
                <CounterInput 
                    label={activeTab === 'Group' ? "No. of Members" : "No. of Travelers"} 
                    value={formData.travellers} 
                    onUpdate={(val) => handleInputChange('travellers', val)} 
                />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-6 bg-transparent">
      <div className="flex flex-wrap items-center gap-8 mb-10">
        {(['International', 'Annual Multi Trip', 'Students', 'Group'] as TabType[]).map((tab) => (
          <label key={tab} className="flex items-center gap-3 cursor-pointer group">
            <input type="radio" className="hidden peer" checked={activeTab === tab} onChange={() => setActiveTab(tab)} />
            <div className="w-6 h-6 border-2 border-white/40 rounded-full flex items-center justify-center peer-checked:border-red-500 transition-all group-hover:border-white">
              <div className={`w-3 h-3 bg-red-600 rounded-full transition-transform ${activeTab === tab ? 'scale-100' : 'scale-0'}`} />
            </div>
            <span className={`text-lg transition-colors ${activeTab === tab ? 'text-white font-bold' : 'text-white/60 font-medium'}`}>{tab}</span>
          </label>
        ))}
      </div>

      {renderForm()}

      <div className="flex flex-col md:flex-row items-center justify-between mt-12 gap-4 border-t border-white/10 pt-8">
        <div className="flex items-center gap-2 text-white/80 text-sm">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Live prices • Best deals guaranteed
        </div>
        <button 
            onClick={handleSearch} 
            disabled={isSubmitting}
            className="bg-red-600 hover:bg-red-700 disabled:opacity-70 text-white font-bold py-4 px-12 rounded-2xl flex items-center gap-3 shadow-2xl transition-all active:scale-95"
        >
          {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Search size={20} />} 
          View Packages
        </button>
      </div>
    </div>
  );
};

// --- UI Sub-components ---

const CustomRadioGroup = ({ options, active, onChange }: any) => (
  <div className="flex flex-wrap gap-8 mt-3 mb-6">
    {options.map((opt: string) => (
      <label key={opt} className="flex items-center gap-3 cursor-pointer group">
        <div className="w-6 h-6 border-2 border-white/40 rounded-full flex items-center justify-center transition-all group-hover:border-white">
          <div className={`w-3 h-3 bg-red-600 rounded-full transition-transform ${active === opt ? 'scale-100' : 'scale-0'}`} />
        </div>
        <span className="text-white text-base font-medium">{opt}</span>
        <input type="radio" className="hidden" checked={active === opt} onChange={() => onChange(opt)} />
      </label>
    ))}
  </div>
);

const CounterInput = ({ label, value, onUpdate }: { label: string, value: number, onUpdate: (v: number) => void }) => (
  <div className="relative w-full">
    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 flex items-center gap-2 pointer-events-none font-medium">
      <Users size={20} /> <span className="text-sm">{label}</span>
    </div>
    <div className="w-full bg-[#F3F5F7] py-4 pl-44 pr-4 rounded-2xl flex justify-end items-center">
      <div className="flex items-center gap-4 border rounded-xl px-3 py-1 bg-white/80 shadow-inner">
        <button type="button" onClick={() => onUpdate(Math.max(1, value - 1))} className="hover:text-red-600 transition-colors"><Minus size={18}/></button>
        <span className="font-bold text-gray-800 text-lg min-w-[20px] text-center">{value}</span>
        <button type="button" onClick={() => onUpdate(value + 1)} className="hover:text-red-600 transition-colors"><Plus size={18}/></button>
      </div>
    </div>
  </div>
);

export default InsuranceSearchSection;