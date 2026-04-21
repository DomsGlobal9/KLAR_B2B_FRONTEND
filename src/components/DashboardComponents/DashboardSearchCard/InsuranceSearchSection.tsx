// import React from 'react'

// const InsuranceSearchSection = () => {
//   return (
//     <div>
//       InsuranceSearchSection
//     </div>
//   )
// }

// export default InsuranceSearchSection






















// import React from 'react';
// import { Search, MapPin, Calendar, Users, Info } from 'lucide-react';

// const InsuranceSearchSection = () => {
//   return (
//     <div className="w-full max-w-6xl mx-auto p-4">
//       {/* Search Container - Glassmorphism style from Image 2 */}
//       <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-[2rem] p-6 lg:p-8 shadow-2xl">
        
//         {/* Booking ID Header - Matching Image 1 Logic with Image 2 Style */}
//         <div className="flex flex-col md:flex-row items-center gap-4 mb-8 bg-white/5 p-4 rounded-2xl border border-white/10">
//           <p className="text-white font-medium flex items-center gap-2 text-sm md:text-base">
//             <Info size={18} className="text-orange-400" />
//             Have a Flight Booking?
//           </p>
//           <div className="relative flex-grow w-full">
//             <input
//               type="text"
//               placeholder="Enter Flight Booking ID"
//               className="w-full bg-white/90 rounded-full py-2 px-6 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all text-gray-800 placeholder:text-gray-400"
//             />
//           </div>
//           <button className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-2 rounded-full font-semibold transition-colors w-full md:w-auto cursor-pointer">
//             Get Info
//           </button>
//         </div>

//         {/* Main Search Inputs Grid */}
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
//           {/* Destination Input */}
//           <div className="relative group">
//             <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-orange-500 transition-colors">
//               <MapPin size={20} />
//             </div>
//             <input
//               type="text"
//               placeholder="Where are you travelling?"
//               className="w-full bg-white rounded-full py-4 pl-14 pr-6 text-gray-800 shadow-sm border border-transparent focus:border-orange-500 focus:outline-none transition-all"
//             />
//           </div>

//           {/* Start Date */}
//           <div className="relative group">
//             <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-orange-500 transition-colors">
//               <Calendar size={20} />
//             </div>
//             <input
//               type="date"
//               className="w-full bg-white rounded-full py-4 pl-14 pr-6 text-gray-800 shadow-sm border border-transparent focus:border-orange-500 focus:outline-none transition-all appearance-none"
//             />
//           </div>

//           {/* End Date */}
//           <div className="relative group">
//             <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-orange-500 transition-colors">
//               <Calendar size={20} />
//             </div>
//             <input
//               type="date"
//               className="w-full bg-white rounded-full py-4 pl-14 pr-6 text-gray-800 shadow-sm border border-transparent focus:border-orange-500 focus:outline-none transition-all appearance-none"
//             />
//           </div>

//           {/* Travellers Counter */}
//           <div className="relative flex items-center bg-white rounded-full py-2 pl-6 pr-2 shadow-sm border border-transparent focus-within:border-orange-500 transition-all">
//             <div className="flex items-center gap-3 flex-grow text-gray-500">
//               <Users size={20} />
//               <span className="text-gray-800">0 Travellers</span>
//             </div>
//             <div className="flex items-center gap-1 bg-gray-100 rounded-full p-1">
//               <button className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white text-gray-600 transition-colors">-</button>
//               <span className="w-6 text-center font-bold text-gray-800">0</span>
//               <button className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white text-gray-600 transition-colors">+</button>
//             </div>
//           </div>

//         </div>

//         {/* CTA Button - Style from Image 2 */}
//         <div className="mt-8 flex justify-end">
//           <button className="bg-red-600 hover:bg-red-700 text-white px-10 py-4 rounded-full font-bold text-lg flex items-center gap-3 shadow-lg hover:shadow-red-500/30 transition-all transform hover:-translate-y-1 active:scale-95">
//             <Search size={22} />
//             View Packages
//           </button>
//         </div>

//       </div>
//     </div>
//   );
// };

// export default InsuranceSearchSection;



























// import React, { useState } from 'react';
// import { 
//   Globe, 
//   RotateCcw, 
//   GraduationCap, 
//   Users, 
//   MapPin, 
//   Calendar, 
//   UserPlus, 
//   Search 
// } from 'lucide-react';

// type TabType = 'International' | 'Annual Multi Trip' | 'Student' | 'Group';

// const InsuranceSearchSection: React.FC = () => {
//   const [activeTab, setActiveTab] = useState<TabType>('International');
//   const [formData, setFormData] = useState({
//     destination: '',
//     startDate: '',
//     endDate: '',
//     travellers: 0
//   });

//   const tabs = [
//     { id: 'International', icon: Globe },
//     { id: 'Annual Multi Trip', icon: RotateCcw },
//     { id: 'Student', icon: GraduationCap },
//     { id: 'Group', icon: Users },
//   ];

//   const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({ ...prev, [name]: value }));
//   };

//   return (
//     <div className="w-full max-w-6xl mx-auto p-4 lg:p-8">
//       {/* Tabs Container */}
//       <div className="flex flex-wrap gap-2 mb-6">
//         {tabs.map((tab) => {
//           const Icon = tab.icon;
//           const isActive = activeTab === tab.id;
//           return (
//             <button
//               key={tab.id}
//               onClick={() => setActiveTab(tab.id as TabType)}
//               className={`flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium transition-all duration-200 cursor-pointer
//                 ${isActive 
//                   ? 'bg-white text-blue-600 shadow-md' 
//                   : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-md border border-white/30'
//                 }`}
//             >
//               <Icon size={18} />
//               {tab.id}
//             </button>
//           );
//         })}
//       </div>

//       {/* Main Input Grid */}
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 bg-white/10 backdrop-blur-lg p-2 rounded-2xl lg:rounded-full border border-white/20 shadow-2xl">
        
//         {/* Destination Input */}
//         <div className="relative flex items-center bg-white rounded-full px-5 py-4 focus-within:ring-2 focus-within:ring-blue-400 transition-all">
//           <MapPin className="text-gray-400 mr-3 shrink-0" size={20} />
//           <input
//             type="text"
//             name="destination"
//             placeholder="Where are you travelling?"
//             value={formData.destination}
//             onChange={handleInputChange}
//             className="w-full bg-transparent outline-none text-gray-700 placeholder:text-gray-400"
//           />
//         </div>

//         {/* Date Inputs - Combined for Desktop, Stacked for Mobile */}
//         <div className="relative flex items-center bg-white rounded-full px-5 py-4 focus-within:ring-2 focus-within:ring-blue-400 transition-all">
//           <Calendar className="text-gray-400 mr-3 shrink-0" size={20} />
//           <div className="flex w-full gap-2">
//             <input
//               type="text"
//               name="startDate"
//               placeholder="Start Date"
//               onFocus={(e) => (e.target.type = "date")}
//               onBlur={(e) => (e.target.type = "text")}
//               value={formData.startDate}
//               onChange={handleInputChange}
//               className="w-1/2 bg-transparent outline-none text-gray-700 placeholder:text-gray-400"
//             />
//             <div className="w-[1px] h-6 bg-gray-200" />
//             <input
//               type="text"
//               name="endDate"
//               placeholder="End Date"
//               onFocus={(e) => (e.target.type = "date")}
//               onBlur={(e) => (e.target.type = "text")}
//               value={formData.endDate}
//               onChange={handleInputChange}
//               className="w-1/2 bg-transparent outline-none text-gray-700 placeholder:text-gray-400"
//             />
//           </div>
//         </div>

//         {/* Travellers Input */}
//         <div className="relative flex items-center bg-white rounded-full px-5 py-4 focus-within:ring-2 focus-within:ring-blue-400 transition-all">
//           <UserPlus className="text-gray-400 mr-3 shrink-0" size={20} />
//           <input
//             type="number"
//             name="travellers"
//             placeholder="Travellers"
//             min="0"
//             value={formData.travellers || ''}
//             onChange={handleInputChange}
//             className="w-full bg-transparent outline-none text-gray-700 placeholder:text-gray-400"
//           />
//         </div>

//         {/* Action Button */}
//         <button className="bg-[#EF233C] hover:bg-[#D90429] text-white font-bold rounded-full py-4 px-8 flex items-center justify-center gap-2 transition-transform active:scale-95 cursor-pointer shadow-lg">
//           <Search size={20} />
//           Check Requirements
//         </button>
//       </div>
//     </div>
//   );
// };

// export default InsuranceSearchSection;







import React from 'react'

const InsuranceSearchSection = () => {
  return (
    <div>
      InsuranceSearchSection
    </div>
  )
}

export default InsuranceSearchSection
