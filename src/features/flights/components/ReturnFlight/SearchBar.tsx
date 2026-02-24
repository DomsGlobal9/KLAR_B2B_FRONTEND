// import React from "react";
// import { ArrowLeft, Search, Loader2 } from 'lucide-react';
// import LocationAutocomplete from './LocationAutocomplete';

// interface SearchBarProps {
//   tripType: string;
//   setTripType: (type: string) => void;
//   editableFrom: string;
//   setEditableFrom: (from: string) => void;
//   editableTo: string;
//   setEditableTo: (to: string) => void;
//   editableDeparture: string;
//   setEditableDeparture: (date: string) => void;
//   editableReturnDate: string;
//   setEditableReturnDate: (date: string) => void;
//   editableTravelers: string;
//   setEditableTravelers: (travelers: string) => void;
//   handleSearch: () => void;
//   isFetching: boolean;
//   onBack: () => void;
// }

// export default function SearchBar({
//   tripType,
//   setTripType,
//   editableFrom,
//   setEditableFrom,
//   editableTo,
//   setEditableTo,
//   editableDeparture,
//   setEditableDeparture,
//   editableReturnDate,
//   setEditableReturnDate,
//   editableTravelers,
//   setEditableTravelers,
//   handleSearch,
//   isFetching,
//   onBack,
// }: SearchBarProps) {
//   return (
//     <div className="bg-gradient-to-r from-blue-50 to-white border-b border-gray-200 shadow-sm">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
//         <div className="bg-white rounded-xl shadow-md p-4 border border-gray-100">
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//             {/* Trip Type */}
//             <div className="space-y-2">
//               <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide">Trip Type</label>
//               <select
//                 value={tripType}
//                 onChange={(e) => setTripType(e.target.value)}
//                 className="w-full px-3 py-2.5 text-sm font-medium text-gray-900 bg-white border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all hover:border-gray-300"
//               >
//                 <option value="Return">Return Trip</option>
//                 <option value="One Way">One Way</option>
//                 <option value="Multi City">Multi City</option>
//               </select>
//             </div>

//             {/* From */}
//             <div className="space-y-2">
//               <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide">From</label>
//               <div className="relative">
//                 <LocationAutocomplete
//                   value={editableFrom}
//                   onChange={setEditableFrom}
//                   placeholder="City or Airport"
//                   className="w-full px-3 py-2.5 text-sm font-medium text-gray-900 bg-white border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all hover:border-gray-300"
//                 />
//               </div>
//             </div>

//             {/* To */}
//             <div className="space-y-2">
//               <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide">To</label>
//               <LocationAutocomplete
//                 value={editableTo}
//                 onChange={setEditableTo}
//                 placeholder="City or Airport"
//                 className="w-full px-3 py-2.5 text-sm font-medium text-gray-900 bg-white border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all hover:border-gray-300"
//               />
//             </div>

//             {/* Travelers */}
//             <div className="space-y-2">
//               <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide">Travellers</label>
//               <input
//                 type="text"
//                 value={editableTravelers}
//                 onChange={(e) => setEditableTravelers(e.target.value)}
//                 placeholder="1 Traveler, Economy"
//                 className="w-full px-3 py-2.5 text-sm font-medium text-gray-900 bg-white border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all hover:border-gray-300"
//               />
//             </div>

//             {/* Departure Date */}
//             <div className="space-y-2">
//               <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide">Departure Date</label>
//               <input
//                 type="date"
//                 value={editableDeparture}
//                 onChange={(e) => setEditableDeparture(e.target.value)}
//                 className="w-full px-3 py-2.5 text-sm font-medium text-gray-900 bg-white border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all hover:border-gray-300"
//               />
//             </div>

//             {/* Return Date */}
//             <div className="space-y-2">
//               <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide">Return Date</label>
//               <input
//                 type="date"
//                 value={editableReturnDate}
//                 onChange={(e) => setEditableReturnDate(e.target.value)}
//                 className="w-full px-3 py-2.5 text-sm font-medium text-gray-900 bg-white border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all hover:border-gray-300"
//               />
//             </div>

//             {/* Search Button */}
//             <div className="md:col-span-2 flex items-end">
//               <button
//                 onClick={handleSearch}
//                 disabled={isFetching}
//                 className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-3 rounded-lg font-semibold text-sm shadow-lg transition-all transform hover:scale-[1.02] hover:shadow-xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
//               >
//                 {isFetching ? (
//                   <Loader2 className="w-4 h-4 animate-spin" />
//                 ) : (
//                   <Search className="w-4 h-4" />
//                 )}
//                 {isFetching ? 'Searching...' : 'Search Flights'}
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
