// import React from 'react';
// import { useState } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import {
//   ChevronLeft,
//   ChevronDown,
//   MapPin,
//   Calendar,
//   Star,
//   Building2,
//   CalendarDays,
// } from 'lucide-react';

// const PackageDetailPage = () => {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const [openDay, setOpenDay] = useState<number | null>(1);

//   // Search Bar State (Matching Search Page)
//   const [destination, setDestination] = useState('Andaman');
//   const [departure, setDeparture] = useState('02 Dec 25');
//   const [pax, setPax] = useState('2 Adults 0 child');

//   const toggleDay = (day: number) => {
//     setOpenDay(openDay === day ? null : day);
//   };

//   // Mock Detail Data from screenshots
//   const packageDetail = {
//     id: id || '1',
//     title: 'Amazing Andaman',
//     durationText: '3 Nights | 4 Days',
//     stayContext: '(3N) In Port Blair',
//     price: '11979',
//     hotel: {
//       name: 'The Pearl Port Blair, Managed by HHI Hotels',
//       stars: 5,
//       location: 'Port Blair, Andaman & Nicobar Islands, India',
//       dates: '22 Dec-2025 - 25 Dec-2025',
//       roomType: 'Standard',
//       mealPlan: 'Breakfast included',
//       roomIncluded: true,
//       image:
//         'https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
//     },
//     images: [
//       '/packages/package_2.png',
//       '/packages/package_2.png',
//       '/packages/package_2.png',
//       '/packages/package_2.png',
//       '/packages/package_2.png',
//       '/packages/package_2.png',
//       '/packages/package_2.png',
//       '/packages/package_2.png',
//     ],
//     itinerary: [
//       {
//         day: 1,
//         date: '22 Dec, 2025',
//         title:
//           "Arrival at Port Blair - Entry Garden - Corbyn's Cellular Jail - Light and Sound Show",
//       },
//       {
//         day: 2,
//         date: '23 Dec, 2025',
//         title: 'Port Blair - Havelock by Island Cruise - Radhanagar Beach',
//       },
//       { day: 3, date: '24 Dec, 2025', title: 'Port Blair - Havelock Island - Port Blair' },
//       { day: 4, date: '25 Dec, 2025', title: 'Departure' },
//     ],
//     exclusions: [
//       'Airfare',
//       'Personal expenses like telephone, laundry, drinks',
//       'Camera fees and additional sightseeing',
//       'Any service not mentioned above',
//     ],
//   };

//   return (
//     <div className="min-h-screen bg-[#F9FBFF] flex flex-col font-[Poppins]">
//       {/* Blue Search Header - Synchronized with Search Page (1280px) */}
//       <div className="bg-[#234977] h-[95px] flex items-center">
//         <div className="max-w-[1280px] mx-auto w-full px-8 text-white">
//           <div className="flex items-end gap-[63px] justify-center w-full">
//             {/* Destination */}
//             <div
//               className="flex flex-col justify-end border-b border-white/50 px-[10px]"
//               style={{ width: '272px', height: '57px' }}
//             >
//               <label className="block text-[10px] text-white/70 uppercase tracking-wider font-medium leading-none mb-1">
//                 Destination
//               </label>
//               <div className="flex items-center gap-[16px]">
//                 <input
//                   type="text"
//                   value={destination}
//                   onChange={(e) => setDestination(e.target.value)}
//                   className="w-full bg-transparent text-white pb-1 focus:outline-none placeholder-white/40 text-sm"
//                   placeholder="Destination"
//                 />
//               </div>
//             </div>

//             {/* Departure */}
//             <div
//               className="flex flex-col justify-end border-b border-white/50 px-[10px]"
//               style={{ width: '229px', height: '57px' }}
//             >
//               <label className="block text-[10px] text-white/70 uppercase tracking-wider font-medium leading-none mb-1">
//                 Departure
//               </label>
//               <div className="flex items-center justify-between pb-1" style={{ gap: '119px' }}>
//                 <input
//                   type="text"
//                   value={departure}
//                   onChange={(e) => setDeparture(e.target.value)}
//                   className="bg-transparent text-white text-sm whitespace-nowrap focus:outline-none w-[120px]"
//                 />
//                 <Calendar className="w-4 h-4 text-white shrink-0" />
//               </div>
//             </div>

//             {/* Pax */}
//             <div
//               className="flex flex-col justify-end border-b border-white/50 px-[10px]"
//               style={{ width: '236px', height: '57px' }}
//             >
//               <label className="block text-[10px] text-white/70 uppercase tracking-wider font-medium leading-none mb-1">
//                 Pax
//               </label>
//               <div className="flex items-center justify-between pb-1" style={{ gap: '117px' }}>
//                 <input
//                   type="text"
//                   value={pax}
//                   onChange={(e) => setPax(e.target.value)}
//                   className="bg-transparent text-white text-sm whitespace-nowrap focus:outline-none w-[120px]"
//                 />
//                 <div className="w-4 h-4" />
//               </div>
//             </div>

//             {/* Search Button */}
//             <div className="mb-[-2px]">
//               <button
//                 onClick={() =>
//                   navigate('/packages/search', { state: { destination, departure, pax } })
//                 }
//                 className="bg-white text-[#234977] px-10 py-2.5 rounded-[10px] font-bold hover:bg-white/90 transition-colors h-[48px] flex items-center justify-center"
//               >
//                 Search
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Breadcrumb Segment - White Bar Style */}
//       <div className="bg-white py-6 border-b border-gray-100 mb-6">
//         <div className="max-w-[1280px] mx-auto w-full px-8">
//           <div className="flex items-center gap-2 text-[14px]">
//             <ChevronLeft
//               className="w-4 h-4 cursor-pointer text-black"
//               onClick={() => navigate(-1)}
//             />
//             <span
//               className="cursor-pointer text-[#60a5fa] hover:text-blue-600 font-medium whitespace-nowrap"
//               onClick={() => navigate('/dashboard')}
//             >
//               Home
//             </span>
//             <span className="text-black font-medium">›</span>
//             <span
//               className="cursor-pointer text-[#60a5fa] hover:text-blue-600 font-medium whitespace-nowrap"
//               onClick={() => navigate('/packages/search')}
//             >
//               Tours & Packages
//             </span>
//             <span className="text-black font-medium">›</span>
//             <span className="text-black font-medium">{packageDetail.title}</span>
//           </div>
//         </div>
//       </div>

//       {/* Main Content Area - Calibrated for 1280px Screens */}
//       <div className="max-w-[1280px] mx-auto w-full px-8 pb-12">
//         {/* Body Wrapper with subtle offset to match high-fidelity indent */}
//         <div className="relative" style={{ left: '17px', maxWidth: '1190px' }}>
//           {/* Title Section */}
//           <div className="mb-8">
//             <h1 className="text-[32px] font-bold text-black mb-1">{packageDetail.title}</h1>
//             <div className="flex items-center gap-2">
//               <span className="text-[18px] font-medium text-black">
//                 {packageDetail.durationText}
//               </span>
//               <div className="w-[1.5px] h-6 bg-black mx-2" />
//               <span className="text-[18px] text-[#8E8E8E]">{packageDetail.stayContext}</span>
//             </div>
//           </div>

//           {/* Gallery Grid - Precisely sized for 1280px viewport */}
//           <div
//             className="space-y-2 mb-8 rounded-[8px] overflow-hidden"
//             style={{ width: '100%', height: '547px' }}
//           >
//             {/* Top Row: 3 Images */}
//             <div className="grid grid-cols-3 gap-2 h-[320px]">
//               {packageDetail.images.slice(0, 3).map((img, i) => (
//                 <div key={i} className="overflow-hidden">
//                   <img src={img} className="w-full h-full object-cover" alt={`Gallery ${i + 1}`} />
//                 </div>
//               ))}
//             </div>
//             {/* Bottom Row: 5 Images */}
//             <div className="grid grid-cols-5 gap-2 h-[219px]">
//               {packageDetail.images.slice(3, 7).map((img, i) => (
//                 <div key={i + 3} className="overflow-hidden">
//                   <img src={img} className="w-full h-full object-cover" alt={`Gallery ${i + 4}`} />
//                 </div>
//               ))}
//               <div className="overflow-hidden relative">
//                 <img
//                   src={packageDetail.images[7]}
//                   className="w-full h-full object-cover"
//                   alt="Gallery 8"
//                 />
//                 <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-[16px] font-bold cursor-pointer">
//                   View All
//                 </div>
//               </div>
//             </div>
//           </div>

//           <div className="flex gap-8">
//             {/* Left Column: Details */}
//             <div className="flex-grow space-y-8">
//               {/* Hotel Section */}
//               <div
//                 className="bg-white rounded-[10px] border border-[#E5E7EB] overflow-hidden shadow-sm"
//                 style={{ width: '820px', minHeight: '324px', padding: '10px' }}
//               >
//                 <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center gap-3">
//                   <Building2 className="w-6 h-6 text-black" />
//                   <h2 className="text-[20px] font-bold text-black">Hotel</h2>
//                 </div>
//                 <div className="p-4 flex flex-col gap-[10px]">
//                   <p className="text-[14px] font-bold text-black">{packageDetail.hotel.location}</p>
//                   <div className="border border-[#E5E7EB] rounded-[10px] p-4 flex gap-[10px] hover:shadow-md transition-shadow">
//                     <div className="w-[180px] h-[140px] rounded-[8px] overflow-hidden flex-shrink-0">
//                       <img
//                         src={packageDetail.hotel.image}
//                         className="w-full h-full object-cover"
//                         alt="Hotel"
//                       />
//                     </div>
//                     <div className="flex-grow">
//                       <div className="flex items-center gap-1 mb-1">
//                         <h3 className="text-[16px] font-bold text-black">
//                           {packageDetail.hotel.name}
//                         </h3>
//                         <div className="flex text-[#FBBF24]">
//                           {[...Array(packageDetail.hotel.stars)].map((_, i) => (
//                             <Star key={i} className="w-3.5 h-3.5 fill-current" />
//                           ))}
//                         </div>
//                       </div>
//                       <div className="flex items-center gap-2 text-[#8E8E8E] text-[13px] mb-4">
//                         <CalendarDays className="w-4 h-4" />
//                         <span>{packageDetail.hotel.dates}</span>
//                       </div>
//                       <div className="bg-[#F3F4F6] rounded-[8px] p-5 grid grid-cols-2 gap-y-4 gap-x-12">
//                         <div>
//                           <p className="text-[13px] text-black font-bold mb-1">
//                             Room Type:{' '}
//                             <span className="font-normal text-[#4A4A4A]">
//                               {packageDetail.hotel.roomType}
//                             </span>
//                           </p>
//                         </div>
//                         <div className="hidden"></div>
//                         <div>
//                           <p className="text-[13px] text-black font-bold mb-1">
//                             Meal Plan:{' '}
//                             <span className="font-normal text-[#4A4A4A]">
//                               {packageDetail.hotel.mealPlan}
//                             </span>
//                           </p>
//                         </div>
//                         <div className="hidden"></div>
//                         <div>
//                           <p className="text-[13px] text-black font-bold">
//                             Room Included:{' '}
//                             <span className="font-normal text-[#4A4A4A]">
//                               {packageDetail.hotel.roomIncluded ? 'Yes' : 'No'}
//                             </span>
//                           </p>
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               {/* Itinerary Section */}
//               <div
//                 className="bg-white rounded-[10px] border border-[#E5E7EB] overflow-hidden shadow-sm flex flex-col"
//                 style={{ width: '820px', minHeight: '234px', gap: '7.68px' }}
//               >
//                 <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center gap-3">
//                   <MapPin className="w-6 h-6 text-black" />
//                   <h2 className="text-[20px] font-bold text-black">Day Wise Itinerary</h2>
//                 </div>
//                 <div className="px-6 py-8 flex flex-col gap-0 relative">
//                   {/* Vertical Timeline Line */}
//                   <div className="absolute left-[85px] top-[50px] bottom-[50px] w-[2px] bg-[#2B4D7E]"></div>

//                   {packageDetail.itinerary.map((item) => (
//                     <div key={item.day} className="flex items-start gap-8 mb-8 last:mb-0 relative">
//                       <div className="w-[60px] flex flex-col items-end pt-1">
//                         <span className="text-[16px] font-bold text-[#2B4D7E]">Day {item.day}</span>
//                         <span className="text-[11px] text-[#8E8E8E] whitespace-nowrap">
//                           {item.date}
//                         </span>
//                       </div>

//                       {/* Timeline Marker */}
//                       <div className="relative z-10 mt-2">
//                         <div className="w-6 h-6 rounded-full border-2 border-[#2B4D7E] bg-white flex items-center justify-center">
//                           <div className="w-3 h-3 rounded-full bg-[#2B4D7E]"></div>
//                         </div>
//                       </div>

//                       <div className="flex-grow pt-1">
//                         <button
//                           onClick={() => toggleDay(item.day)}
//                           className="w-full flex items-center justify-between group"
//                         >
//                           <span className="text-[14px] font-medium text-black text-left group-hover:text-[#2B4D7E] transition-colors">
//                             {item.title}
//                           </span>
//                           <ChevronDown
//                             className={`w-5 h-5 text-gray-400 transition-transform ${openDay === item.day ? 'rotate-180' : ''}`}
//                           />
//                         </button>
//                         {openDay === item.day && (
//                           <div className="mt-4 text-[13px] text-[#4A4A4A] leading-relaxed bg-[#F9FBFF] p-4 rounded-md">
//                             Detailed description of activities for Day {item.day} goes here.
//                             Visitors will enjoy local attractions and comfortable stays.
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>

//               {/* Exclusions Section */}
//               <div
//                 className="bg-white rounded-[8px] border-[1px] border-[#E0E0E0] overflow-hidden shadow-[0px_0px_8px_0px_#00000040]"
//                 style={{ width: '820px', height: '187px', padding: '10px' }}
//               >
//                 <div className="px-6 py-4 border-b border-[#E5E7EB]">
//                   <h2 className="text-[16px] font-bold text-black">Exclusions</h2>
//                 </div>
//                 <div className="p-6 flex flex-col gap-[10px]">
//                   <ul className="space-y-4">
//                     {packageDetail.exclusions.map((item, i) => (
//                       <li key={i} className="flex items-start gap-3 text-[14px] text-black">
//                         <span className="text-[#FF0000] font-bold mt-0.5">✕</span>
//                         {item}
//                       </li>
//                     ))}
//                   </ul>
//                 </div>
//               </div>
//             </div>

//             {/* Right Column: Sidebar */}
//             <div
//               className="flex flex-col flex-shrink-0"
//               style={{ width: '330px', minHeight: '436px', gap: '9px' }}
//             >
//               <div className="bg-white rounded-[12px] border border-[#E5E7EB] shadow-[0px_4px_16px_rgba(0,0,0,0.06)] overflow-hidden flex flex-col h-full">
//                 <div className="p-7 flex flex-col gap-6 flex-grow">
//                   <h2 className="text-[24px] font-bold text-[#1A2B48]">Booking Details</h2>

//                   <div className="space-y-3">
//                     {/* Date Selector */}
//                     <div className="bg-[#F7F8FA] border-[1px] border-[#1B2B4833] rounded-[10px] p-5 relative">
//                       <p className="text-[#1A2B48] text-[20px] font-medium mb-4">Select Date</p>
//                       <div className="flex justify-between items-center">
//                         <span className="text-[#1A2B48] text-[18px]">22 Dec-2025</span>
//                         <Calendar className="w-5 h-5 text-[#1A2B48]" />
//                       </div>
//                     </div>

//                     {/* PAX Selector */}
//                     <div className="bg-[#F7F8FA] border-[1px] border-[#1B2B4833] rounded-[10px] p-5">
//                       <p className="text-[#1A2B48] text-[20px] font-medium mb-4">Pay</p>
//                       <div className="flex justify-between items-center">
//                         <span className="text-[#1A2B48] text-[18px]">2 Adults , 0 Child</span>
//                         <button className="text-[#1A2B48] text-[18px] font-medium hover:underline">
//                           Edit
//                         </button>
//                       </div>
//                     </div>
//                   </div>

//                   <div className="flex justify-between items-end pt-4">
//                     <div>
//                       <p className="text-[#1A2B48] text-[20px] font-medium">Total Amount:</p>
//                     </div>
//                     <div className="text-right">
//                       <p className="text-[#1A2B48] text-[24px] font-bold leading-none mb-1">
//                         {packageDetail.price}
//                       </p>
//                       <p className="text-[#B5B5B5] text-[14px]">Per person</p>
//                     </div>
//                   </div>
//                 </div>

//                 <div className="px-2 pb-2">
//                   <button
//                     className="w-full bg-[#234977] text-white py-4 text-[22px] font-semibold hover:bg-[#1E3A5F] transition-colors rounded-[8px] flex items-center justify-center"
//                     style={{ height: '59px' }}
//                   >
//                     Submit Your Inquiry
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default PackageDetailPage;

import { useState } from 'react';
import ToursAndPackagesNavbar from './ToursAndPackagesNavbar';
import ToursSearchPageHeader from './ToursSearchPageHeader';
import { Waves, Heart, Mountain, Leaf, Hotel, Calendar, Star, Check, Circle } from 'lucide-react';

interface TimelineStep {
  dayNum: string;
  title: string;
  subtitle: string;
  description: string;
  thumbnail: string;
}

interface ActivityCard {
  title: string;
  bgImage: string;
  icon: string;
}

interface ReviewItem {
  id: number;
  name: string;
  rating: number;
  text: string;
  avatarUrl?: string;
}

const PackageDetailPage = () => {
  const [activeTab, setActiveTab] = useState('Overview');

  const tabs = ['Overview', 'Journey Plan', 'Stay', 'Reviews'];
  const bestForItems = [
    { id: 1, label: 'OCEAN LOVERS', icon: <Waves className="w-5 h-5 text-sky-500" /> },
    { id: 2, label: 'COUPLES', icon: <Heart className="w-5 h-5 text-rose-400" /> },
    { id: 3, label: 'ADVENTURE', icon: <Mountain className="w-5 h-5 text-amber-600" /> },
    { id: 4, label: 'SLOW TRAVEL', icon: <Leaf className="w-5 h-5 text-emerald-500" /> },
  ];
  const timelineData: TimelineStep[] = [
    {
      dayNum: '01',
      title: 'DAY 1',
      subtitle: 'Arrival & Beach Relaxation',
      description: 'Arrive in Port Blair and unwind at Radhanagar Beach with local treats.',
      thumbnail: '/public/images/tours_journey_plan_img_small_1.jpg',
    },
    {
      dayNum: '02',
      title: 'DAY 2',
      subtitle: 'Temple & Culture Discovery',
      description: "Explore local temples and immerse in the island's culture.",
      thumbnail: '/public/images/tours_journey_plan_img_small_2.jpg',
    },
    {
      dayNum: '03',
      title: 'DAY 3',
      subtitle: 'Terraces & Volcano Trek',
      description: 'Discover mud volcanoes and explore limestone caves.',
      thumbnail: '/public/images/tours_journey_plan_img_small_3.jpg',
    },
    {
      dayNum: '04',
      title: 'DAY 4',
      subtitle: 'Marine Life & Water Sports',
      description: 'Snorkel in vibrant coral reefs and enjoy thrilling water activities.',
      thumbnail: '/public/images/tours_journey_plan_img_small_4.jpg',
    },
  ];

  const activityCards: ActivityCard[] = [
    {
      title: 'SUNSET AT RADHANAGAR BEACH',
      bgImage: '/public/images/tours_journey_plan_img_1.jpg',
      icon: '☀️',
    },
    {
      title: 'SNORKELING IN CRYSTAL WATERS',
      bgImage: '/public/images/tours_journey_plan_img_2.jpg',
      icon: '🤿',
    },
    {
      title: 'EXPLORE LIMESTONE CAVES',
      bgImage: '/public/images/tours_journey_plan_img_3.jpg',
      icon: '⛰️',
    },
    {
      title: 'DINNER BY THE SEA',
      bgImage: '/public/images/tours_journey_plan_img_4.jpg',
      icon: '🌅',
    },
  ];

  const reviews: ReviewItem[] = [
    {
      id: 1,
      name: 'Sarah Johnson',
      rating: 5,
      text: 'Absolutely amazing experience! The tour was well-organized, and our guide was incredibly knowledgeable. The sunrise at Mount Batur was breathtaking. Highly recommend!',
    },
    {
      id: 2,
      name: 'Michael Chen',
      rating: 5,
      text: 'Best trip of my life! Every day was filled with amazing activities. The snorkeling was fantastic, and the temples were stunning. Great value for money.',
    },
    {
      id: 3,
      name: 'Emma Williams',
      rating: 4,
      text: 'Great tour overall. The accommodations were comfortable and the food was delicious. Would have loved one more beach day, but still had an incredible time!',
    },
  ];

  const whatsIncluded = [
    'Professional English-speaking guide',
    '4 nights accommodation',
    'Daily breakfast and 3 lunches',
    'All entrance fees',
    'Air-conditioned transportation',
    'Snorkeling equipment',
  ];

  const notIncluded = [
    'International flights',
    'Personal expenses',
    'Dinners (except as specified)',
    'Alcoholic beverages',
    'Tips and gratuities',
    'Optional activities',
  ];

  const packageInclusions = [
    'Airport transfers',
    '3 nights accommodation',
    'Daily breakfast',
    'City tour',
    'All taxes included',
    'Travel insurance',
  ];

  return (
    <div className="min-h-screen bg-gray-50 text-[#111111] font-sans">
      <ToursAndPackagesNavbar />
      <ToursSearchPageHeader />

      {/* Hero Banner Section */}
      <section className="relative w-full overflow-hidden bg-[#1c2e3d]">
        {/* Background Image Container with Gradient Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="/public/images/tours_detailed_search_img.jpg"
            alt="Amazing Andaman"
            className="w-full h-full object-cover object-center"
          />
          {/* Exact overlay blending matching image 1 */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent"></div>
        </div>

        {/* Content Wrapper */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 sm:pt-20 sm:pb-32 lg:pt-28 lg:pb-36">
          <div className="flex flex-col sm:flex-row items-start justify-between gap-8 md:gap-12">
            {/* Left Content Column */}
            <div className="text-white max-w-xl md:max-w-2xl mt-4 sm:mt-8">
              <style>
                {`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;700&display=swap');`}
              </style>
              <h1
                className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-tight tracking-tight"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Amazing Andaman
              </h1>
              <p className="mt-4 text-base sm:text-lg lg:text-xl text-white/90 font-medium leading-relaxed max-w-md md:max-w-xl">
                Tropical coastlines, hidden lagoons and slower island moments
              </p>
            </div>

            {/* Right Pricing Float Card Column */}
            <div className="w-full sm:w-[280px] md:w-[300px] shrink-0 sm:mt-4">
              <div className="bg-white rounded-[24px] p-6 text-center shadow-xl border border-gray-100 flex flex-col items-center justify-center min-h-[250px]">
                <span className="text-gray-500 text-[14px] font-medium tracking-wide">From</span>

                <h2 className="text-[#111111] font-extrabold text-[32px] md:text-[36px] tracking-tight mt-0.5 mb-0.5">
                  ₹25,000
                </h2>

                <span className="text-gray-400 text-[13px] font-medium font-serif italic">
                  / per person
                </span>

                <hr className="w-full max-w-[140px] my-4 border-gray-100" />

                <button className="w-full max-w-[180px] bg-[#1a1f43] hover:bg-[#121633] text-white font-semibold text-sm tracking-wide py-3 px-6 rounded-xl shadow-md transition-all duration-200 active:scale-[0.98]">
                  Reserve Now
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Absolute Positioned Navigation Tab Bar */}
        <div className="absolute bottom-6 left-0 right-0 z-20 px-4 sm:px-6 lg:px-8 hidden sm:block">
          <div className="max-w-7xl mx-auto">
            <div className="inline-flex items-center bg-white/20 backdrop-blur-md border border-white/20 rounded-xl p-1 shadow-md">
              {tabs.map((tab, idx) => (
                <div key={tab} className="flex items-center">
                  <button
                    onClick={() => setActiveTab(tab)}
                    className={`px-5 py-2 rounded-lg text-[14px] font-bold tracking-wide transition-all ${
                      activeTab === tab
                        ? 'bg-white/20 text-[#1a1f43] backdrop-blur-sm'
                        : 'text-[#1a1f43] hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {tab}
                  </button>
                  {idx < tabs.length - 1 && (
                    <span className="text-[#1a1f43]/40 font-light select-none px-1">|</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Mobile-Only Secondary Sticky Navigation Tab Bar */}
      <div className="sm:hidden sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-gray-200 overflow-x-auto flex flex-row items-center whitespace-nowrap px-4 py-3 scrollbar-none gap-6 shadow-sm">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`text-xs font-bold tracking-wider uppercase pb-1 border-b-2 transition-all ${
              activeTab === tab
                ? 'text-[#1a1f43] border-[#1a1f43]'
                : 'text-gray-400 border-transparent'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 bg-white">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-16 items-start">
          {/* Left Side: Overview Text Content */}
          <div className="md:col-span-8 lg:col-span-8">
            <h2 className="text-[#0f1e36] font-bold text-[24px] tracking-tight mb-5 md:mb-6">
              Overview
            </h2>
            <p className="text-[#4b5c72] font-normal text-[15px] sm:text-[16px] leading-[1.75] tracking-wide">
              Embark on an unforgettable journey through the stunning landscapes of the Andamans.
              From pristine beaches to ancient temples, this carefully curated tour blends
              relaxation, adventure and culture in perfect harmony. Every detail is handled by our
              experts so you can focus on making memories.
            </p>
          </div>

          {/* Right Side: Best For Highlight Grid */}
          <div className="md:col-span-4 lg:col-span-4 w-full md:max-w-[280px] lg:max-w-[320px]">
            <h3 className="text-[#3c4b66] font-bold text-[14px] tracking-[0.1em] uppercase mb-4 md:mb-6 pb-2 border-b border-gray-100">
              BEST FOR
            </h3>

            <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:gap-y-10 pt-2">
              {bestForItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col items-center justify-center text-center p-2 rounded-xl transition-all hover:bg-gray-50/50"
                >
                  {/* Icon Wrapper Context Container */}
                  <div className="flex items-center justify-center mb-3">{item.icon}</div>

                  {/* Badge Label Block */}
                  <span className="text-[#1e2a44] font-bold text-[11px] tracking-wider leading-tight">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-white font-sans selection:bg-blue-100">
        {/* Section Header */}
        <h2 className="text-[#0f1e36] font-bold text-[26px] md:text-[30px] tracking-tight mb-10">
          Journey Plan
        </h2>

        {/* Main Container Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Side: Timeline (Spans 5 of 12 columns on large viewports) */}
          <div className="lg:col-span-5 flex flex-col relative">
            {timelineData.map((step, index) => (
              <div key={step.dayNum} className="flex gap-4 md:gap-6 group relative pb-8 last:pb-0">
                {/* Vertical Timeline Thread Line and Connector Dots */}
                {index !== timelineData.length - 1 && (
                  <div className="absolute left-[13px] top-8 bottom-0 w-[1.5px] bg-gray-100 group-hover:bg-amber-400 transition-colors duration-300 z-0">
                    {/* Subtle intermediate dash decoration */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-gray-200"></div>
                  </div>
                )}

                {/* Number and Floating Indicator */}
                <div className="flex flex-col items-center z-10 shrink-0 select-none">
                  <span className="text-[#e4b231] font-bold text-[18px] md:text-[20px] leading-none mb-2">
                    {step.dayNum}
                  </span>
                  <div className="w-2 h-2 rounded-full bg-[#9da8b6] group-hover:bg-[#e4b231] transition-all duration-300 ring-4 ring-white"></div>
                </div>

                {/* Thumbnail Image Box */}
                <div className="w-[76px] h-[76px] sm:w-[84px] sm:h-[84px] rounded-[18px] overflow-hidden bg-gray-100 shrink-0 shadow-sm border border-gray-100 z-10">
                  <img
                    src={step.thumbnail}
                    alt={step.subtitle}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                {/* Day Description Text block */}
                <div className="flex flex-col pt-0.5 max-w-md">
                  <span className="text-[#8897ae] font-bold text-[11px] md:text-[12px] tracking-wider uppercase mb-1">
                    {step.title}
                  </span>
                  <h4 className="text-[#1c2a44] font-bold text-[15px] sm:text-[16px] tracking-tight leading-snug mb-2 group-hover:text-blue-700 transition-colors">
                    {step.subtitle}
                  </h4>
                  <p className="text-[#5b6c85] text-[13px] sm:text-[14px] leading-relaxed font-normal">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Right Side: Media Highlight Feature Card Grid (Spans 7 of 12 columns) */}
          <div className="md:col-span-1 lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
            {activityCards.map((card) => (
              <div
                key={card.title}
                className="group/card relative rounded-[32px] overflow-hidden aspect-square w-full shadow-md bg-neutral-900 border border-neutral-100 transition-all duration-500 hover:scale-[1.015] hover:shadow-xl"
              >
                {/* Background Cover image */}
                <img
                  src={card.bgImage}
                  alt={card.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-105"
                />

                {/* Bottom Heavy Dark Gradient Backdrop Layer for text legibility */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10 transition-opacity duration-300 group-hover/card:from-black/90"></div>

                {/* Card Inner Overlay Content */}
                <div className="absolute inset-0 p-6 sm:p-7 flex flex-col justify-between z-10">
                  {/* Top Floating Glass Icon Tag */}
                  <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md border border-white/20 flex items-center justify-center text-sm shadow-inner self-start">
                    <span>{card.icon}</span>
                  </div>

                  {/* Bottom Bold Activity Heading */}
                  <h3 className="text-white font-extrabold text-[16px] sm:text-[18px] tracking-wider leading-snug max-w-[200px] font-sans drop-shadow-sm">
                    {card.title}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans">
        {/* Main Bordered Card Container */}
        <div className="w-full bg-white border border-gray-200 rounded-[12px] p-4 md:p-6 shadow-sm">
          {/* Header Icon + Title */}
          <div className="flex items-center gap-2 border-l-[3px] border-[#111111] pl-3 mb-4">
            <Hotel className="w-6 h-6 text-[#111111]" strokeWidth={2.5} />
            <h2 className="text-[#111111] font-extrabold text-[22px] md:text-[24px] tracking-tight">
              Hotel
            </h2>
          </div>

          {/* Location Banner strip */}
          <div className="w-full bg-[#FFF4E5] rounded-[6px] px-4 py-2.5 mb-6">
            <p className="text-[#111111] font-semibold text-[14px] sm:text-[15px]">
              Port Blair, Andaman & Nicobar Islands, India
            </p>
          </div>

          {/* Info Body Layout Block */}
          <div className="flex flex-col sm:flex-row items-start gap-5 md:gap-6">
            {/* Hotel Image Container Box */}
            <div className="w-full sm:w-[220px] md:w-[240px] aspect-[4/3] sm:aspect-square md:aspect-[4/3] rounded-[8px] overflow-hidden bg-gray-100 shrink-0 border border-gray-100">
              <img
                src="/public/images/tours_hotel_img.jpg"
                alt="The Pearl Port Blair"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Details Content Context Column */}
            <div className="flex flex-col flex-grow pt-1 w-full">
              {/* Title & Star Ratings Row */}
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <h3 className="text-[#111111] font-bold text-[18px] md:text-[20px] tracking-tight leading-snug">
                  The Pearl Port Blair, Managed by HHI Hotels
                </h3>
                <div className="flex items-center gap-0.5 text-[#FFB200]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
              </div>

              {/* Date Range Block */}
              <div className="flex items-center gap-2 text-gray-400 font-semibold text-[13px] md:text-[14px] mb-5">
                <Calendar className="w-4 h-4" />
                <span>22 Dec-2025 - 25 Dec-2025</span>
              </div>

              {/* Gray Metadata Specifications Card */}
              <div className="bg-[#F8F9FA] rounded-[8px] p-4 flex flex-col gap-2.5 border border-gray-50/50 w-full sm:max-w-md">
                <div className="flex text-[14px]">
                  <span className="text-[#4b5c72] font-medium w-28 shrink-0">Room Type:</span>
                  <span className="text-[#111111] font-semibold">Standard</span>
                </div>
                <div className="flex text-[14px]">
                  <span className="text-[#4b5c72] font-medium w-28 shrink-0">Meal Plan:</span>
                  <span className="text-[#111111] font-semibold">Breakfast Included</span>
                </div>
                <div className="flex text-[14px]">
                  <span className="text-[#4b5c72] font-medium w-28 shrink-0">Room Included:</span>
                  <span className="text-[#111111] font-semibold"></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 bg-white font-sans">
        {/* Section Title */}
        <h2 className="text-[#0f1e36] font-bold text-[24px] tracking-tight mb-8">Reviews</h2>

        {/* Reviews List Wrapper */}
        <div className="flex flex-col w-full">
          {reviews.map((review, index) => (
            <div
              key={review.id}
              className={`w-full py-6 flex flex-col items-start ${
                index !== reviews.length - 1 ? 'border-b border-gray-100' : ''
              }`}
            >
              {/* User Profile Header Meta Block */}
              <div className="flex items-center gap-3.5 mb-3">
                {/* Avatar Placeholder Circle */}
                <div className="w-11 h-11 rounded-full bg-[#a3a3a3] shrink-0 overflow-hidden">
                  {review.avatarUrl && (
                    <img
                      src={review.avatarUrl}
                      alt={review.name}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                {/* Name & Star Ratings Column */}
                <div className="flex flex-col">
                  <h4 className="text-[#111111] font-bold text-[16px] tracking-tight leading-snug">
                    {review.name}
                  </h4>

                  {/* Dynamic Star Ratings Matrix Layout */}
                  <div className="flex items-center gap-0.5 mt-0.5 text-[#FFB200]">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${i < review.rating ? 'fill-current' : 'text-gray-200'}`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Review Commentary Body Content */}
              <div className="w-full pl-0 sm:pl-[58px]">
                <p className="text-[#4b5c72] font-normal text-[15px] sm:text-[16px] leading-[1.65] tracking-wide">
                  {review.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 bg-white font-sans text-[#111111] selection:bg-emerald-50">
      
      {/* 1. What's Included Block */}
      <div className="mb-12">
        <h2 className="text-[#0f1e36] font-bold text-[24px] tracking-tight mb-6">
          What's Included
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
          {whatsIncluded.map((item, index) => (
            <div key={index} className="flex items-start gap-3">
              <Check className="w-[18px] h-[18px] text-[#10b981] shrink-0 mt-0.5" strokeWidth={2.5} />
              <span className="text-[#4b5c72] text-[15px] sm:text-[16px] font-medium leading-normal">
                {item}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Not Included Block */}
      <div className="mb-12">
        <h2 className="text-[#0f1e36] font-bold text-[24px] tracking-tight mb-6">
          Not Included
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
          {notIncluded.map((item, index) => (
            <div key={index} className="flex items-start gap-3">
              <Circle className="w-[16px] h-[16px] text-[#ff4d4d] shrink-0 mt-1" strokeWidth={3} />
              <span className="text-[#4b5c72] text-[15px] sm:text-[16px] font-medium leading-normal">
                {item}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Package Inclusions Block */}
      <div>
        <h2 className="text-[#0f1e36] font-bold text-[24px] tracking-tight mb-6">
          Package Inclusions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
          {packageInclusions.map((item, index) => (
            <div key={index} className="flex items-start gap-3.5">
              {/* Circular green icon accent matching image row 3 */}
              <div className="w-[22px] h-[22px] rounded-full bg-[#e6f9f0] flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-3.5 h-3.5 text-[#10b981]" strokeWidth={3} />
              </div>
              <span className="text-[#4b5c72] text-[15px] sm:text-[16px] font-medium leading-normal pt-0.5">
                {item}
              </span>
            </div>
          ))}
        </div>
      </div>

    </div>
    </div>
  );
};

export default PackageDetailPage;
