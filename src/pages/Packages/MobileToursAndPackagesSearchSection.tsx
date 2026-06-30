// import React from 'react';
// import { 
//   ChevronLeft, 
//   MoreVertical, 
//   MapPin, 
//   Calendar, 
//   Users, 
//   ChevronDown, 
//   Search, 
//   Heart, 
//   Clock, 
//   Star, 
//   Home, 
//   Briefcase, 
//   User,
//   ShieldCheck,
//   Map,
//   Headphones
// } from 'lucide-react';

// export const MobileToursAndPackagesSearchSection: React.FC = () => {
//   // Sample data simulating the repeating cards in your design
//   const packages = [
//     {
//       id: 1,
//       title: 'Luxury Switzerland Escape',
//       image: 'https://via.placeholder.com/400x250?text=Switzerland+Train',
//       tag: 'Best Seller',
//       duration: '10 Days • 9 Nights',
//       rating: '4.8 (120)',
//       price: '$850',
//       description: 'Public + Private transport, Handpicked premium accommodation with product...'
//     },
//     {
//       id: 2,
//       title: 'Santorini Greece',
//       image: 'https://via.placeholder.com/400x250?text=Santorini+Greece',
//       tag: 'Best Seller',
//       duration: '10 Days • 9 Nights',
//       rating: '4.9 (208)',
//       price: '$1850',
//       description: 'Public + Private transport, Handpicked premium accommodation with product...'
//     },
//     {
//       id: 3,
//       title: 'Luxury Switzerland Escape',
//       image: 'https://via.placeholder.com/400x250?text=Switzerland+Train',
//       tag: 'Best Seller',
//       duration: '10 Days • 9 Nights',
//       rating: '4.8 (120)',
//       price: '$850',
//       description: 'Public + Private transport, Handpicked premium accommodation with product...'
//     },
//     {
//       id: 4,
//       title: 'Santorini Greece',
//       image: 'https://via.placeholder.com/400x250?text=Santorini+Greece',
//       tag: 'Best Seller',
//       duration: '10 Days • 9 Nights',
//       rating: '4.9 (208)',
//       price: '$1850',
//       description: 'Public + Private transport, Handpicked premium accommodation with product...'
//     }
//   ];

//   return (
//     <div className="max-w-[430px] mx-auto bg-slate-50 min-h-screen shadow-xl relative pb-24 font-sans overflow-x-hidden">
      
//       {/* --- HERO SECTION --- */}
//       <div 
//         className="relative h-64 bg-cover bg-center text-white px-5 pt-6 flex flex-col justify-between pb-8"
//         style={{ 
//           backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.45)), url('https://via.placeholder.com/430x260?text=Hikers+Background')` 
//         }}
//       >
//         {/* Header Nav */}
//         <div className="flex justify-between items-center">
//           <button className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/10">
//             <ChevronLeft size={20} />
//           </button>
//           <h1 className="text-xl font-serif font-semibold tracking-wide">Tours & Packages</h1>
//           <button className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/10">
//             <MoreVertical size={20} />
//           </button>
//         </div>

//         {/* Hero Title */}
//         <div className="mb-4">
//           <h2 className="text-2xl font-semibold mb-1">Where will your next story begin?</h2>
//           <p className="text-xs text-gray-200 font-light tracking-wide">Handcrafted experiences personalized for you</p>
//         </div>
//       </div>

//       {/* --- SEARCH CARD ENGINE --- */}
//       <div className="px-4 -mt-8 relative z-10">
//         <div className="bg-white rounded-2xl p-4 shadow-md border border-gray-100">
          
//           {/* Destination */}
//           <div className="mb-3">
//             <label className="text-[10px] uppercase font-bold tracking-wider text-gray-400 block mb-1">Destination</label>
//             <div className="flex items-center gap-2 border border-gray-100 rounded-xl p-2.5 bg-gray-50/50">
//               <MapPin size={16} className="text-gray-400" />
//               <span className="text-sm font-semibold text-gray-800">Dubai</span>
//             </div>
//           </div>

//           {/* Dates Row */}
//           <div className="grid grid-cols-2 gap-3 mb-3">
//             <div>
//               <label className="text-[10px] uppercase font-bold tracking-wider text-gray-400 block mb-1">Departure Date</label>
//               <div className="flex items-center justify-between border border-gray-100 rounded-xl p-2.5 bg-gray-50/50">
//                 <div className="flex items-center gap-2">
//                   <Calendar size={16} className="text-red-500" />
//                   <span className="text-xs font-semibold text-gray-800">Fri, 24 May</span>
//                 </div>
//                 <ChevronDown size={14} className="text-gray-400" />
//               </div>
//             </div>
//             <div>
//               <label className="text-[10px] uppercase font-bold tracking-wider text-gray-400 block mb-1">Return Date</label>
//               <div className="flex items-center justify-between border border-gray-100 rounded-xl p-2.5 bg-gray-50/50">
//                 <div className="flex items-center gap-2">
//                   <Calendar size={16} className="text-red-500" />
//                   <span className="text-xs font-semibold text-gray-800">Fri, 24 May</span>
//                 </div>
//                 <ChevronDown size={14} className="text-gray-400" />
//               </div>
//             </div>
//           </div>

//           {/* Travellers */}
//           <div className="mb-4">
//             <label className="text-[10px] uppercase font-bold tracking-wider text-gray-400 block mb-1">No of Travellers</label>
//             <div className="flex items-center justify-between border border-gray-100 rounded-xl p-2.5 bg-gray-50/50">
//               <div className="flex items-center gap-2">
//                 <Users size={16} className="text-gray-400" />
//                 <span className="text-sm font-semibold text-gray-800">2 Adults</span>
//               </div>
//               <ChevronDown size={14} className="text-gray-400" />
//             </div>
//           </div>

//           {/* Search Button */}
//           <button className="w-full bg-[#800A0A] hover:bg-[#630606] text-white font-medium rounded-xl py-3 flex items-center justify-center gap-2 text-sm shadow-sm transition-colors">
//             <span>Search Packages</span>
//             <Search size={15} />
//           </button>

//           {/* Micro Value Props */}
//           <div className="grid grid-cols-3 gap-1 mt-4 pt-3 border-t border-gray-100 text-center text-[10px] text-gray-500 font-medium">
//             <div className="flex flex-col items-center gap-1">
//               <ShieldCheck size={14} className="text-gray-400" />
//               <span>Verified Assured</span>
//             </div>
//             <div className="flex flex-col items-center gap-1 border-x border-gray-100">
//               <Map size={14} className="text-gray-400" />
//               <span>Flexible Routing</span>
//             </div>
//             <div className="flex flex-col items-center gap-1">
//               <Headphones size={14} className="text-gray-400" />
//               <span>Trusted Support</span>
//             </div>
//           </div>

//         </div>
//       </div>

//       {/* --- TRENDING COLLECTIONS TITLE --- */}
//       <div className="mt-8 mb-4 text-center">
//         <h3 className="text-base font-bold text-gray-800 inline-block relative pb-1">
//           Trending Collections
//           <span className="absolute bottom-0 left-1/4 right-1/4 h-[2px] bg-yellow-500 rounded-full"></span>
//         </h3>
//       </div>

//       {/* --- PACKAGES CARD LIST --- */}
//       <div className="px-4 space-y-5">
//         {packages.map((pkg) => (
//           <div key={pkg.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 p-3">
//             {/* Image Wrap */}
//             <div className="relative rounded-xl overflow-hidden h-44 bg-gray-100">
//               <img 
//                 src={pkg.image} 
//                 alt={pkg.title} 
//                 className="w-full h-full object-cover"
//               />
//               {/* Badge */}
//               <span className="absolute top-2 left-2 bg-[#800A0A] text-white text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md">
//                 {pkg.tag}
//               </span>
//               {/* Wishlist Icon */}
//               <button className="absolute top-2 right-2 w-7 h-7 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm text-gray-600 hover:text-red-500">
//                 <Heart size={14} />
//               </button>
//             </div>

//             {/* Content info */}
//             <div className="pt-3 px-1">
//               <div className="flex justify-between items-start gap-2 mb-1">
//                 <h4 className="text-sm font-bold text-gray-800 leading-snug">{pkg.title}</h4>
//                 <div className="text-right flex-shrink-0">
//                   <span className="text-base font-extrabold text-[#800A0A] block leading-none">{pkg.price}</span>
//                   <span className="text-[9px] text-gray-400 font-medium">/ person</span>
//                 </div>
//               </div>

//               {/* Specs row */}
//               <div className="flex items-center gap-3 text-[11px] text-gray-500 mb-2 font-medium">
//                 <div className="flex items-center gap-1">
//                   <Clock size={12} className="text-gray-400" />
//                   <span>{pkg.duration}</span>
//                 </div>
//                 <div className="flex items-center gap-0.5">
//                   <Star size={12} className="text-yellow-500 fill-yellow-500" />
//                   <span className="text-gray-700 font-semibold">{pkg.rating}</span>
//                 </div>
//               </div>

//               {/* Description Snippet */}
//               <p className="text-[11px] text-gray-400 font-normal line-clamp-2 leading-relaxed mb-4">
//                 {pkg.description}
//               </p>

//               {/* Action Button */}
//               <button className="w-full bg-[#0E1E45] hover:bg-[#071129] text-white text-xs font-semibold py-2.5 rounded-xl tracking-wide transition-colors">
//                 Explore Itinerary
//               </button>
//             </div>
//           </div>
//         ))}
//       </div>

//       {/* --- FIXED BOTTOM NAVIGATION BAR --- */}
//       <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white border-t border-gray-100 py-2.5 px-6 flex justify-between items-center z-50 shadow-[0_-4px_12px_rgba(0,0,0,0.03)]">
//         <button className="flex flex-col items-center gap-0.5 text-[#800A0A]">
//           <Home size={18} className="stroke-[2.5]" />
//           <span className="text-[10px] font-bold">Home</span>
//         </button>
//         <button className="flex flex-col items-center gap-0.5 text-gray-400 hover:text-gray-600">
//           <Briefcase size={18} />
//           <span className="text-[10px] font-medium">Bookings</span>
//         </button>
//         <button className="flex flex-col items-center gap-0.5 text-gray-400 hover:text-gray-600">
//           <User size={18} />
//           <span className="text-[10px] font-medium">Profile</span>
//         </button>
//       </div>

//     </div>
//   );
// };





















































import React from 'react';
import { 
  ChevronLeft, 
  MoreVertical, 
  MapPin, 
  Calendar, 
  Users, 
  ChevronDown, 
  Search, 
  Heart, 
  Clock, 
  Star, 
  Home, 
  Briefcase, 
  User,
  ShieldCheck,
  Map,
  Headphones,
  AlertCircle,
  Loader2
} from 'lucide-react';
import LocationAutocomplete from '@/features/flights/components/Common/LocationAutocomplete';
import TravelerDropdown from '@/features/flights/components/Common/TravelerDropdown';

interface MobileSearchProps {
  from: string;
  setFrom: (val: string) => void;
  to: string;
  setTo: (val: string) => void;
  departureDate: string;
  setDepartureDate: (val: string) => void;
  returnDate: string;
  setReturnDate: (val: string) => void;
  adults: number;
  setAdults: React.Dispatch<React.SetStateAction<number>>;
  childrenCount: number;
  setChildren: React.Dispatch<React.SetStateAction<number>>;
  infants: number;
  setInfants: React.Dispatch<React.SetStateAction<number>>;
  travelClass: string;
  setTravelClass: (val: string) => void;
  fareType: string;
  setFareType: (val: string) => void;
  totalTravelers: number;
  showTravelerCard: boolean;
  setShowTravelerCard: (val: boolean) => void;
  travelerButtonRef: React.RefObject<HTMLButtonElement>;
  travelerCardRef: React.RefObject<HTMLDivElement>;
  validateTravelerCounts: () => { isValid: boolean; error: string | null };
  getFieldError: (field: string) => string | undefined;
  markFieldAsTouched: (field: string) => void;
  handleToursSearch: () => Promise<void>;
  isSearching: boolean;
  today: string;
}

export const MobileToursAndPackagesSearchSection: React.FC<MobileSearchProps> = ({
  from, setFrom, to, setTo, departureDate, setDepartureDate, returnDate, setReturnDate,
  adults, setAdults, childrenCount, setChildren, infants, setInfants, travelClass, setTravelClass,
  fareType, setFareType, totalTravelers, showTravelerCard, setShowTravelerCard,
  travelerButtonRef, travelerCardRef, validateTravelerCounts, getFieldError, markFieldAsTouched,
  handleToursSearch, isSearching, today
}) => {

  const packages = [
    {
      id: 1,
      title: 'Luxury Switzerland Escape',
      image: 'https://via.placeholder.com/400x250?text=Switzerland+Train',
      tag: 'Best Seller',
      duration: '10 Days • 9 Nights',
      rating: '4.8 (120)',
      price: '$850',
      description: 'Public + Private transport, Handpicked premium accommodation with product...'
    },
    {
      id: 2,
      title: 'Santorini Greece',
      image: 'https://via.placeholder.com/400x250?text=Santorini+Greece',
      tag: 'Best Seller',
      duration: '10 Days • 9 Nights',
      rating: '4.9 (208)',
      price: '$1850',
      description: 'Public + Private transport, Handpicked premium accommodation with product...'
    }
  ];

  const inlineError = (field: string) => {
    const error = getFieldError(field);
    if (!error) return null;
    return (
      <div className="flex items-center gap-1 text-red-500 text-[11px] mt-1 font-medium">
        <AlertCircle size={12} />
        <span>{error}</span>
      </div>
    );
  };

  return (
    <div className="max-w-[430px] mx-auto bg-slate-50 min-h-screen shadow-xl relative pb-24 font-sans overflow-x-hidden">
      
      {/* HERO SECTION */}
      <div 
        className="relative h-64 bg-cover bg-center text-white px-5 pt-6 flex flex-col justify-between pb-8"
        style={{ 
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.45)), url('https://via.placeholder.com/430x260?text=Hikers+Background')` 
        }}
      >
        <div className="flex justify-between items-center">
          <button className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/10">
            <ChevronLeft size={20} />
          </button>
          <h1 className="text-xl font-serif font-semibold tracking-wide">Tours & Packages</h1>
          <button className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/10">
            <MoreVertical size={20} />
          </button>
        </div>

        <div className="mb-4">
          <h2 className="text-2xl font-semibold mb-1">Where will your next story begin?</h2>
          <p className="text-xs text-gray-200 font-light tracking-wide">Handcrafted experiences personalized for you</p>
        </div>
      </div>

      {/* SEARCH CARD ENGINE */}
      <div className="px-4 -mt-8 relative z-10">
        <div className="bg-white rounded-2xl p-4 shadow-md border border-gray-100">
          
          {/* From Input */}
          <div className="mb-3">
            <label className="text-[10px] uppercase font-bold tracking-wider text-gray-400 block mb-1">From</label>
            <div className="flex items-center gap-2 border border-gray-100 rounded-xl p-1 bg-gray-50/50 pl-3">
              <MapPin size={16} className="text-gray-400 shrink-0" />
              <LocationAutocomplete
                value={from}
                onChange={(value) => {
                  setFrom(value);
                  markFieldAsTouched('from');
                }}
                placeholder="City or airport"
                className="w-full bg-transparent text-sm font-semibold text-gray-800 focus:outline-none border-0 p-0 h-9"
                popupClassName="w-[280px] shadow-xl"
              />
            </div>
            {inlineError('from')}
          </div>

          {/* To Input */}
          <div className="mb-3">
            <label className="text-[10px] uppercase font-bold tracking-wider text-gray-400 block mb-1">To (Destination)</label>
            <div className="flex items-center gap-2 border border-gray-100 rounded-xl p-1 bg-gray-50/50 pl-3">
              <MapPin size={16} className="text-gray-400 shrink-0" />
              <LocationAutocomplete
                value={to}
                onChange={(value) => {
                  setTo(value);
                  markFieldAsTouched('to');
                }}
                placeholder="City or airport"
                className="w-full bg-transparent text-sm font-semibold text-gray-800 focus:outline-none border-0 p-0 h-9"
                popupClassName="w-[280px] shadow-xl"
              />
            </div>
            {inlineError('to')}
          </div>

          {/* Dates Row */}
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="text-[10px] uppercase font-bold tracking-wider text-gray-400 block mb-1">Departure Date</label>
              <div className="flex items-center border border-gray-100 rounded-xl p-2.5 bg-gray-50/50 relative">
                <Calendar size={16} className="text-red-500 mr-2 shrink-0" />
                <input
                  type="date"
                  value={departureDate}
                  min={today}
                  onChange={(e) => {
                    setDepartureDate(e.target.value);
                    markFieldAsTouched('departureDate');
                  }}
                  className="w-full bg-transparent text-xs font-semibold text-gray-800 focus:outline-none appearance-none cursor-pointer"
                />
              </div>
              {inlineError('departureDate')}
            </div>
            <div>
              <label className="text-[10px] uppercase font-bold tracking-wider text-gray-400 block mb-1">Return Date</label>
              <div className="flex items-center border border-gray-100 rounded-xl p-2.5 bg-gray-50/50 relative">
                <Calendar size={16} className="text-red-500 mr-2 shrink-0" />
                <input
                  type="date"
                  value={returnDate}
                  min={departureDate || today}
                  onChange={(e) => {
                    setReturnDate(e.target.value);
                    markFieldAsTouched('returnDate');
                  }}
                  className="w-full bg-transparent text-xs font-semibold text-gray-800 focus:outline-none appearance-none cursor-pointer"
                />
              </div>
              {inlineError('returnDate')}
            </div>
          </div>

          {/* Travellers */}
          <div className="mb-4 relative">
            <label className="text-[10px] uppercase font-bold tracking-wider text-gray-400 block mb-1">No of Travellers</label>
            <button
              ref={travelerButtonRef}
              onClick={() => setShowTravelerCard(!showTravelerCard)}
              className="w-full flex items-center justify-between border border-gray-100 rounded-xl p-2.5 bg-gray-50/50 text-left focus:outline-none"
            >
              <div className="flex items-center gap-2">
                <Users size={16} className="text-gray-400" />
                <span className="text-sm font-semibold text-gray-800">
                  {totalTravelers} {totalTravelers === 1 ? 'Traveller' : 'Travellers'} {travelClass && `(${travelClass})`}
                </span>
              </div>
              <ChevronDown size={14} className="text-gray-400" />
            </button>
            {inlineError('travelers')}

            {showTravelerCard && (
              <div
                ref={travelerCardRef}
                className="absolute left-0 right-0 bottom-full mb-2 z-50 shadow-2xl rounded-xl bg-white border border-gray-100 p-1"
              >
                <TravelerDropdown
                  adults={adults}
                  children={childrenCount}
                  infants={infants}
                  travelClass={travelClass}
                  fareType={fareType}
                  onAddAdult={() => { setAdults((a) => Math.min(a + 1, 9)); markFieldAsTouched('travelers'); }}
                  onRemoveAdult={() => { setAdults((a) => Math.max(a - 1, 1)); markFieldAsTouched('travelers'); }}
                  onAddChild={() => { setChildren((c) => c + 1); markFieldAsTouched('travelers'); }}
                  onRemoveChild={() => { setChildren((c) => Math.max(c - 1, 0)); markFieldAsTouched('travelers'); }}
                  onAddInfant={() => { setInfants((i) => i + 1); markFieldAsTouched('travelers'); }}
                  onRemoveInfant={() => { setInfants((i) => Math.max(i - 1, 0)); markFieldAsTouched('travelers'); }}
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

          {/* Connected Search Button */}
          <button
            onClick={handleToursSearch}
            disabled={isSearching}
            className="w-full bg-[#800A0A] hover:bg-[#630606] text-white font-medium rounded-xl py-3 flex items-center justify-center gap-2 text-sm shadow-sm transition-colors disabled:opacity-70"
          >
            {isSearching ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                <span>Searching...</span>
              </>
            ) : (
              <>
                <span>Search Packages</span>
                <Search size={15} />
              </>
            )}
          </button>

          {/* Micro Value Props */}
          <div className="grid grid-cols-3 gap-1 mt-4 pt-3 border-t border-gray-100 text-center text-[10px] text-gray-500 font-medium">
            <div className="flex flex-col items-center gap-1">
              <ShieldCheck size={14} className="text-gray-400" />
              <span>Verified Assured</span>
            </div>
            <div className="flex flex-col items-center gap-1 border-x border-gray-100">
              <Map size={14} className="text-gray-400" />
              <span>Flexible Routing</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Headphones size={14} className="text-gray-400" />
              <span>Trusted Support</span>
            </div>
          </div>

        </div>
      </div>

      {/* TRENDING COLLECTIONS TITLE */}
      <div className="mt-8 mb-4 text-center">
        <h3 className="text-base font-bold text-gray-800 inline-block relative pb-1">
          Trending Collections
          <span className="absolute bottom-0 left-1/4 right-1/4 h-[2px] bg-yellow-500 rounded-full"></span>
        </h3>
      </div>

      {/* PACKAGES CARD LIST */}
      <div className="px-4 space-y-5">
        {packages.map((pkg) => (
          <div key={pkg.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 p-3">
            <div className="relative rounded-xl overflow-hidden h-44 bg-gray-100">
              <img src={pkg.image} alt={pkg.title} className="w-full h-full object-cover" />
              <span className="absolute top-2 left-2 bg-[#800A0A] text-white text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md">
                {pkg.tag}
              </span>
              <button className="absolute top-2 right-2 w-7 h-7 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm text-gray-600 hover:text-red-500">
                <Heart size={14} />
              </button>
            </div>

            <div className="pt-3 px-1">
              <div className="flex justify-between items-start gap-2 mb-1">
                <h4 className="text-sm font-bold text-gray-800 leading-snug">{pkg.title}</h4>
                <div className="text-right flex-shrink-0">
                  <span className="text-base font-extrabold text-[#800A0A] block leading-none">{pkg.price}</span>
                  <span className="text-[9px] text-gray-400 font-medium">/ person</span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-[11px] text-gray-500 mb-2 font-medium">
                <div className="flex items-center gap-1">
                  <Clock size={12} className="text-gray-400" />
                  <span>{pkg.duration}</span>
                </div>
                <div className="flex items-center gap-0.5">
                  <Star size={12} className="text-yellow-500 fill-yellow-500" />
                  <span className="text-gray-700 font-semibold">{pkg.rating}</span>
                </div>
              </div>

              <p className="text-[11px] text-gray-400 font-normal line-clamp-2 leading-relaxed mb-4">
                {pkg.description}
              </p>

              <button className="w-full bg-[#0E1E45] hover:bg-[#071129] text-white text-xs font-semibold py-2.5 rounded-xl tracking-wide transition-colors">
                Explore Itinerary
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* FIXED BOTTOM NAVIGATION BAR */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white border-t border-gray-100 py-2.5 px-6 flex justify-between items-center z-50 shadow-[0_-4px_12px_rgba(0,0,0,0.03)]">
        <button className="flex flex-col items-center gap-0.5 text-[#800A0A]">
          <Home size={18} className="stroke-[2.5]" />
          <span className="text-[10px] font-bold">Home</span>
        </button>
        <button className="flex flex-col items-center gap-0.5 text-gray-400 hover:text-gray-600">
          <Briefcase size={18} />
          <span className="text-[10px] font-medium">Bookings</span>
        </button>
        <button className="flex flex-col items-center gap-0.5 text-gray-400 hover:text-gray-600">
          <User size={18} />
          <span className="text-[10px] font-medium">Profile</span>
        </button>
      </div>

    </div>
  );
};