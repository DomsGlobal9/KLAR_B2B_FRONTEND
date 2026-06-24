import React from 'react';
import { 
  ChevronLeft, 
  MoreHorizontal, 
  Star, 
  MapPin, 
  Calendar, 
  Hotel, 
  Car, 
  Utensils, 
  Camera,
  Home,
  Compass,
  Tag,
  User
} from 'lucide-react';
import { Link } from 'react-router-dom';

const PackageDetailSelectedPackagePageMobile: React.FC = () => {
  // Mock data aligned to the structure in the provided UI design image
  const journeyPlan = [
    { day: "Day 1", title: "Arrival in Zurich", desc: "Private transfer to your luxury hotel." },
    { day: "Day 2", title: "Lucerne Exploration", desc: "Explore Zurich Old Town tour." },
    { day: "Day 3", title: "Mount Titlis Excursion", desc: "Cable car ride & glacier panorama views." },
    { day: "Day 4", title: "Interlaken Adventure", desc: "Cruise on lake Brienz views." },
    { day: "Day 5", title: "Jungfraujoch - Top of Europe", desc: "Highest railway station tour explore." }
  ];

  const experiences = [
    { title: "Sunset Cruise", image: "/public/images/tours_selected_page_explore_img_1.png", fallbackColor: "bg-amber-900/40" },
    { title: "Diving", image: "/public/images/tours_selected_page_explore_img_2.jpg", fallbackColor: "bg-blue-950/40" },
    { title: "Spa Rituals", image: "/public/images/tours_selected_page_explore_img_3.jpg", fallbackColor: "bg-stone-900/40" }
  ];

  const hotels = [
    { name: "The Dolder Grand", location: "Zurich", stars: 5, image: "/public/images/tours_selected_hotel_img_1.jpg" },
    { name: "The Dolder Grand", location: "Zurich", stars: 5, image: "/public/images/tours_selected_hotel_img_2.jpg" }
  ];

  const reviews = [
    { author: "Arjun Mehta", rating: 5, text: "A slice of paradise! The service, villas, and views were beyond exceptional. The butler service at Excellence is truly a cut above anything I've experienced before.", image: "/public/images/tours_selected_guest_img.jpg" },
    { author: "Arjun Mehta", rating: 5, text: "A slice of paradise! The service, villas, and views were beyond exceptional. The butler service at Excellence is truly a cut above anything I've experienced before.", image: "/public/images/tours_selected_guest_img.jpg" }
  ];

  return (
    <div className="w-full max-w-md mx-auto min-h-screen bg-[#F4F6F9] font-['Inter',_sans-serif] pb-24 text-gray-800 flex flex-col relative overflow-x-hidden">
      
      {/* Top Banner Hero Image Block */}
      <div className="w-full h-[300px] relative bg-slate-200">
        <img 
          src="/public/images/tours_selected_page_mobile_banner_img.png" 
          alt="Luxury Switzerland Escape" 
          className="w-full h-full object-cover"
        />
        {/* Absolute Gradients over background context */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-transparent" />
        
        {/* Navigation Action Bar Header */}
        <div className="absolute top-4 inset-x-4 flex justify-between items-center z-10">
          <button className="w-9 h-9 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/10 active:scale-95 transition-transform">
            <ChevronLeft size={20} />
          </button>
          <h1 className="text-white font-semibold text-base tracking-wide text-shadow-sm">Tours & Packages</h1>
          <button className="w-9 h-9 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/10 active:scale-95 transition-transform">
            <MoreHorizontal size={20} />
          </button>
        </div>
      </div>

      {/* Floating Dynamic Main Card Component Overlap Layer */}
      <div className="px-4 -mt-10 relative z-20 w-full">
        <div className="w-full bg-white rounded-3xl shadow-xl p-5 border border-gray-100 text-left">
          
          {/* Best Seller Dynamic Badge Row Layout */}
          <div className="mb-2">
            <span className="bg-[#4E2A1D] text-[#EAD8C3] text-[9px] font-extrabold tracking-widest px-3 py-1 rounded-md uppercase inline-block">
              BEST SELLER
            </span>
          </div>

          <h2 className="text-[22px] font-black tracking-tight text-gray-900 leading-tight mb-2 font-serif">
            Luxury Switzerland Escape
          </h2>

          {/* Schedule duration metadata block tags */}
          <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium mb-4">
            <Calendar size={13} className="text-gray-400" />
            <span>10 Days</span>
            <span className="mx-1">•</span>
            <span>9 Nights</span>
          </div>

          {/* Destination location metadata context line parameters */}
          <div className="flex flex-wrap gap-2 mb-4">
            {["Zurich", "Lucerne", "Interlaken"].map((city, index) => (
              <div key={index} className="bg-gray-50 border border-gray-100 rounded-xl px-3 py-1.5 flex items-center gap-1">
                <MapPin size={11} className="text-gray-400" />
                <span className="text-[11px] font-semibold text-gray-600">{city}</span>
              </div>
            ))}
          </div>

          {/* Dynamic Review Aggregation Row Display metric view container */}
          <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Star size={14} className="text-amber-500 fill-amber-500" />
              <span className="text-xs font-black text-gray-900">4.9</span>
              <span className="text-[11px] text-gray-400 font-medium">(245 reviews)</span>
            </div>
            <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-md uppercase tracking-wider">
              Excellent
            </span>
          </div>

        </div>
      </div>

      {/* Main Feature Structural Core Body Blocks Container Viewports */}
      <div className="px-4 mt-6 space-y-6 text-left w-full">
        
        {/* Block Component 1: Package Overview Section Overview layout */}
        <div className="space-y-2">
          <h3 className="text-sm font-black uppercase tracking-wider text-gray-900">Package Overview</h3>
          <p className="text-[11px] text-gray-400 leading-relaxed font-medium">
            Experience the best of Switzerland with luxury stays, scenic train journeys, private transfers and customized excursions. Discover the Alpine style and comfort.
          </p>
        </div>

        {/* Block Component 2: Included Perks Vector Grid Segment */}
        <div className="space-y-3">
          <h3 className="text-sm font-black uppercase tracking-wider text-gray-900">What's Included</h3>
          <div className="grid grid-cols-4 gap-2">
            {[
              { icon: <Hotel size={18} />, label: "Luxury Hotels" },
              { icon: <Car size={18} />, label: "Private Transfers" },
              { icon: <Utensils size={18} />, label: "Daily Breakfast" },
              { icon: <Camera size={18} />, label: "Sightseeing" }
            ].map((item, idx) => (
              <div key={idx} className="flex flex-col items-center text-center p-2 bg-white rounded-xl border border-gray-100/80 shadow-sm">
                <div className="w-10 h-10 bg-[#FBEFF0] text-[#A64B52] rounded-xl flex items-center justify-center mb-1.5">
                  {item.icon}
                </div>
                <span className="text-[9px] font-bold tracking-tight text-gray-500 leading-tight">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Block Component 3: Sequential Journey Timeline Flow Section */}
        <div className="space-y-4">
          <h3 className="text-sm font-black uppercase tracking-wider text-gray-900">Journey Plan</h3>
          <div className="relative pl-4 space-y-5 before:content-[''] before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-[1.5px] before:bg-dashed before:border-l before:border-gray-200">
            {journeyPlan.map((step, idx) => (
              <div key={idx} className="relative flex items-start gap-4">
                {/* Timeline node tracking circle handle point container */}
                <div className="absolute left-[-13.5px] top-1 w-2.5 h-2.5 bg-[#4E2A1D] rounded-full border-2 border-white ring-4 ring-[#4E2A1D]/10 z-10" />
                <div className="flex-1 min-w-0">
                  <span className="block text-[10px] font-black text-amber-800 uppercase tracking-wider">
                    {step.day}
                  </span>
                  <h4 className="text-xs font-bold text-gray-800 mt-0.5 mb-0.5">
                    {step.title}
                  </h4>
                  <p className="text-[10px] text-gray-400 font-medium">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Block Component 4: Experiences Grid Layout Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-center gap-3">
            <div className="h-[1px] bg-gray-200 flex-1" />
            <h3 className="text-xs font-black uppercase tracking-widest text-gray-500">Experiences</h3>
            <div className="h-[1px] bg-gray-200 flex-1" />
          </div>

          {/* Structured staggered box image items display framework row layout matrix */}
          <div className="grid grid-cols-2 gap-3">
            {experiences.slice(0, 2).map((exp, idx) => (
              <div key={idx} className="h-28 rounded-2xl relative overflow-hidden bg-slate-100 shadow-sm">
                {/* Render full image layer inside layout bounds */}
                <img src={exp.image} alt={exp.title} className="absolute inset-0 w-full h-full object-cover z-0" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent z-10" />
                <div className="absolute bottom-2 inset-x-2 text-center text-white text-[11px] font-bold tracking-wide uppercase z-20">
                  {exp.title}
                </div>
              </div>
            ))}
          </div>
          {/* Third wide spanning structural display container block node layout */}
          {experiences[2] && (
            <div className="w-full h-24 rounded-2xl relative overflow-hidden bg-slate-100 shadow-sm mt-3">
              {/* Render full image layer inside layout bounds */}
              <img src={experiences[2].image} alt={experiences[2].title} className="absolute inset-0 w-full h-full object-cover z-0" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent z-10" />
              <div className="absolute bottom-3 inset-x-2 text-center text-white text-[11px] font-bold tracking-wide uppercase z-20">
                {experiences[2].title}
              </div>
            </div>
          )}
        </div>

        {/* Block Component 5: Included Hotels horizontal listings module section */}
        <div className="space-y-3">
          <div className="flex items-center justify-center gap-3">
            <div className="h-[1px] bg-gray-200 flex-1" />
            <h3 className="text-xs font-black uppercase tracking-widest text-gray-500">Hotels Included</h3>
            <div className="h-[1px] bg-gray-200 flex-1" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {hotels.map((hotel, idx) => (
              <div key={idx} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden p-1 pb-2 flex flex-col text-left">
                <div className="w-full h-24 bg-slate-100 rounded-xl overflow-hidden mb-2 relative">
                  {/* Replaced empty block structure with native rendering img hook element */}
                  <img src={hotel.image} alt={hotel.name} className="w-full h-full object-cover" />
                </div>
                <div className="px-1 space-y-0.5">
                  <h4 className="text-[11px] font-black text-gray-800 tracking-tight truncate">
                    {hotel.name}
                  </h4>
                  <p className="text-[9px] text-gray-400 font-medium">
                    {hotel.location}
                  </p>
                  <div className="flex items-center gap-0.5 text-amber-500 pt-0.5">
                    {[...Array(hotel.stars)].map((_, i) => (
                      <Star key={i} size={8} className="fill-current" />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Block Component 6: User Guest Feedbacks Reviews Area layout card items */}
        <div className="space-y-3">
          <div className="flex items-center justify-center gap-3">
            <div className="h-[1px] bg-gray-200 flex-1" />
            <h3 className="text-xs font-black uppercase tracking-widest text-gray-500">Guests Reviews</h3>
            <div className="h-[1px] bg-gray-200 flex-1" />
          </div>

          <div className="space-y-3">
            {reviews.map((rev, idx) => (
              <div key={idx} className="bg-white border border-gray-100/80 rounded-2xl p-4 shadow-sm flex flex-col text-left space-y-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 bg-slate-200 rounded-full flex items-center justify-center text-gray-400 text-xs font-bold overflow-hidden">
                    {/* Fixed mapping parameter key context reference check */}
                    {rev.image ? (
                      <img src={rev.image} alt={rev.author} className="w-full h-full object-cover" />
                    ) : (
                      <User size={14} />
                    )}
                  </div>
                  <div>
                    <h4 className="text-[11px] font-black text-gray-900 tracking-tight leading-none">
                      {rev.author}
                    </h4>
                    <div className="flex items-center gap-0.5 text-amber-500 mt-1">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} size={9} className="fill-current" />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-[10px] text-gray-400 font-medium leading-relaxed italic">
                  "{rev.text}"
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Primary Checkout Navigation Route Trigger Action parameters inline box row */}
        <div className="w-full pt-4 pb-2 flex justify-center items-center">
          <Link to="/tours/booking_screen" className='w-2/3 h-11 flex justify-center items-center'>
            <button 
            className="w-2/3 h-11 bg-[#202E6E] text-white font-bold rounded-xl shadow-lg hover:bg-[#151F4E] tracking-wider text-xs uppercase active:scale-95 transition-transform">
            Continue
          </button>
          </Link>
        </div>

      </div>

      {/* Persistent Sticky Fixed Bottom Mobile App Tab Bar Navigation Matrix Area */}
      <div className="fixed bottom-0 inset-x-0 max-w-md mx-auto bg-white border-t border-gray-100 px-6 py-2.5 flex justify-between items-center z-50 shadow-[0_-4px_16px_rgba(0,0,0,0.04)]">
        {[
          { icon: <Home size={18} />, label: "Home", active: true },
          { icon: <Calendar size={18} />, label: "Bookings", active: false },
          { icon: <Tag size={18} />, label: "Offers", active: false },
          { icon: <Compass size={18} />, label: "Trips", active: false },
          { icon: <User size={18} />, label: "Profile", active: false }
        ].map((tab, idx) => (
          <button 
            key={idx} 
            className={`flex flex-col items-center justify-center space-y-1 bg-transparent border-0 cursor-pointer transition-colors ${tab.active ? 'text-[#412117]' : 'text-gray-400 hover:text-gray-600'}`}
          >
            {tab.icon}
            <span className="text-[9px] font-bold tracking-tight">
              {tab.label}
            </span>
          </button>
        ))}
      </div>

    </div>
  );
};

export default PackageDetailSelectedPackagePageMobile;
