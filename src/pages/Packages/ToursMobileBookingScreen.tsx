import React from 'react';
import { 
  ChevronLeft, 
  Calendar, 
  Clock, 
  Users, 
  Briefcase, 
  ShieldCheck, 
  ChevronRight,
  Home,
  Search,
  Compass,
  Tag,
  User 
} from 'lucide-react';

const ToursMobileBookingScreen: React.FC = () => {
  return (
    <div className="w-full max-w-md mx-auto min-h-screen bg-[#FDFDFD] font-['Inter',_sans-serif] pb-28 text-gray-800 flex flex-col relative overflow-x-hidden select-none">
      
      {/* Top Header Navigation */}
      <header className="w-full px-4 py-4 flex items-center bg-white border-b border-gray-50 sticky top-0 z-30">
        <button className="w-8 h-8 flex items-center justify-center text-[#1A2B49] active:scale-95 transition-transform bg-transparent border-0 cursor-pointer">
          <ChevronLeft size={24} />
        </button>
        <h1 className="flex-1 text-center font-serif font-black text-xl text-[#0F1D3A] pr-8">
          Package Details
        </h1>
      </header>

      {/* Main Form Content Scroll Wrapper */}
      <div className="px-5 pt-5 space-y-6 text-left">
        
        {/* Decorative Section Divider Title */}
        <div className="text-center space-y-1">
          <h2 className="text-[15px] font-bold text-[#4B2C1B] tracking-wider uppercase">
            Your Selected Package
          </h2>
          <div className="flex items-center justify-center gap-1.5 text-[#D4AF37]">
            <div className="h-[1px] w-12 bg-[#D4AF37]/40" />
            <span className="text-xs">✦</span>
            <div className="h-[1px] w-12 bg-[#D4AF37]/40" />
          </div>
        </div>

        {/* Selected Package Banner Card */}
        <div className="w-full bg-white rounded-2xl border border-gray-300 overflow-hidden shadow-sm">
          <div className="bg-[#E4A2A5] px-4 py-2 text-left">
            <span className="text-[11px] font-bold text-[#562226] tracking-wide">
              Handpicked Journey
            </span>
          </div>
          <div className="p-4 space-y-3">
            <div className="flex justify-between items-start gap-2">
              <div className="space-y-1">
                <h3 className="text-lg font-black text-[#1A2B49] leading-tight">
                  Luxury Switzerland Escape
                </h3>
                <div className="flex items-center gap-1 text-xs text-gray-400 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                  <span>Switzerland</span>
                </div>
              </div>
              <span className="bg-[#EBF7EE] text-[#2A7E4B] text-[11px] font-bold px-3 py-1 rounded-md whitespace-nowrap">
                3 Nights 2 Days
              </span>
            </div>

            <div className="flex items-start gap-3 pt-1">
              <div className="w-[110px] h-[76px] rounded-xl overflow-hidden shrink-0 bg-slate-100">
                <img 
                  src="/public/images/tours_selected_page_explore_img_1.png" 
                  alt="Scenic mountains" 
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-[11px] text-gray-400 font-medium leading-relaxed">
                Experience the best of Switzerland with breathtaking landscapes, luxury stays & unforgettable experiences.
              </p>
            </div>
          </div>
        </div>

        {/* Package Key Metadata Matrix Row Grid */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-5">
          {/* Metadata Block 1 */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#FBEFF0] text-[#B85C66] rounded-2xl flex items-center justify-center shrink-0">
              <Calendar size={18} />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Travel Dates</span>
              <span className="text-[11px] font-extrabold text-[#1A2B49] truncate mt-0.5">10/06/2026 - 13/06/2026</span>
            </div>
          </div>

          {/* Metadata Block 2 */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#FBEFF0] text-[#B85C66] rounded-2xl flex items-center justify-center shrink-0">
              <Clock size={18} />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Duration</span>
              <span className="text-[11px] font-extrabold text-[#1A2B49] truncate mt-0.5">3 Days / 2 Nights</span>
            </div>
          </div>

          {/* Metadata Block 3 */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#FBEFF0] text-[#B85C66] rounded-2xl flex items-center justify-center shrink-0">
              <Users size={18} />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Travellers</span>
              <span className="text-[11px] font-extrabold text-[#1A2B49] truncate mt-0.5">2 Adults</span>
            </div>
          </div>

          {/* Metadata Block 4 */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#FBEFF0] text-[#B85C66] rounded-2xl flex items-center justify-center shrink-0">
              <Briefcase size={18} />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Trip Type</span>
              <span className="text-[11px] font-extrabold text-[#1A2B49] truncate mt-0.5">Leisure</span>
            </div>
          </div>
        </div>

        {/* Pricing Breakdown Information Card Panel */}
        <div className="w-full bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-black text-[#1A2B49] uppercase tracking-wider pb-1">
            Price Information
          </h3>
          <div className="space-y-2.5">
            <div className="flex justify-between text-xs font-medium text-gray-400">
              <span>Package Rates</span>
              <span className="font-extrabold text-gray-700">INR 10284.72</span>
            </div>
            <div className="flex justify-between text-xs font-medium text-gray-400">
              <span>Taxes & Fees</span>
              <span className="font-extrabold text-gray-700">INR 1503</span>
            </div>
          </div>
          <div className="pt-3 border-t border-dashed border-gray-200 flex justify-between items-center bg-[#F3F6FA] -mx-5 -mb-5 p-4 rounded-b-2xl">
            <span className="text-xs font-black text-[#1A2B49] uppercase tracking-wide">Total Amount</span>
            <span className="text-[17px] font-black text-[#1A2B49]">INR 11787.72</span>
          </div>
        </div>

        {/* Primary Header Segment Title: Guest Details Form Block */}
        <div className="space-y-4 pt-2">
          <div className="space-y-2">
            <h3 className="text-[17px] font-black text-[#0F1D3A] font-serif tracking-tight">
              Guest Details
            </h3>
            <div className="w-full h-4 bg-[#7A1315] rounded-md" />
          </div>

          <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
            {/* Input Field: Title Selector */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-black text-[#4E5C76] uppercase tracking-widest">Title</label>
              <select className="w-full h-12 bg-white border border-gray-300 rounded-xl px-4 text-xs font-semibold text-gray-800 outline-none focus:border-[#1A2B49] appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23707070%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-7.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:10px_auto] bg-[right_16px_center] bg-no-repeat">
                <option value="Mr">Mr.</option>
                <option value="Mrs">Mrs.</option>
                <option value="Ms">Ms.</option>
              </select>
            </div>

            {/* Input Field: First & Middle Name */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-black text-[#4E5C76] uppercase tracking-widest">First & Middle Name</label>
              <input 
                type="text" 
                className="w-full h-12 bg-white border border-gray-300 rounded-xl px-4 text-xs font-semibold text-gray-800 outline-none focus:border-[#1A2B49]" 
              />
            </div>

            {/* Input Field: Last Name */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-black text-[#4E5C76] uppercase tracking-widest">Last Name</label>
              <input 
                type="text" 
                className="w-full h-12 bg-white border border-gray-300 rounded-xl px-4 text-xs font-semibold text-gray-800 outline-none focus:border-[#1A2B49]" 
              />
            </div>

            {/* Input Field: Date of Birth */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-black text-[#4E5C76] uppercase tracking-widest">Date of Birth</label>
              <div className="relative w-full">
                <input 
                  type="text" 
                  placeholder="DD/MM/YY" 
                  className="w-full h-12 bg-white border border-gray-300 rounded-xl px-4 pr-11 text-xs font-semibold text-gray-800 outline-none focus:border-[#1A2B49]" 
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                  <Calendar size={16} />
                </div>
              </div>
            </div>

            {/* Input Field: E-mail */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-black text-[#4E5C76] uppercase tracking-widest">E-mail</label>
              <input 
                type="email" 
                className="w-full h-12 bg-white border border-gray-300 rounded-xl px-4 text-xs font-semibold text-gray-800 outline-none focus:border-[#1A2B49]" 
              />
            </div>

            {/* Joint Phone Mask Row Layout Input Blocks */}
            <div className="grid grid-cols-12 gap-3">
              <div className="col-span-3 space-y-1.5">
                <label className="block text-[10px] font-black text-[#4E5C76] uppercase tracking-widest truncate">Code</label>
                <input 
                  type="text" 
                  defaultValue="+91" 
                  className="w-full h-12 bg-white border border-gray-300 rounded-xl text-center text-xs font-semibold text-gray-800 outline-none focus:border-[#1A2B49]" 
                />
              </div>
              <div className="col-span-9 space-y-1.5">
                <label className="block text-[10px] font-black text-[#4E5C76] uppercase tracking-widest">Mobile Number</label>
                <input 
                  type="tel" 
                  className="w-full h-12 bg-white border border-gray-300 rounded-xl px-4 text-xs font-semibold text-gray-800 outline-none focus:border-[#1A2B49]" 
                />
              </div>
            </div>

            {/* Input Field: Aadhar Number */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-black text-[#4E5C76] uppercase tracking-widest">Aadhar Number</label>
              <input 
                type="text" 
                className="w-full h-12 bg-white border border-gray-300 rounded-xl px-4 text-xs font-semibold text-gray-800 outline-none focus:border-[#1A2B49]" 
              />
            </div>
          </form>
        </div>

        {/* Flexible Cancellation Terms Highlight Shield Module Banner */}
        <div className="w-full bg-[#F4FAF6] border border-[#DCF2E9] rounded-2xl p-4 flex items-center justify-between shadow-sm">
          <div className="flex items-start gap-3 text-left">
            <div className="w-9 h-9 bg-[#DCF2E9] text-[#24794F] rounded-xl flex items-center justify-center shrink-0 mt-0.5">
              <ShieldCheck size={18} />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-black text-[#13492B] uppercase tracking-wider">
                Flexible Booking
              </h4>
              <p className="text-[10px] text-gray-400 font-medium leading-normal max-w-[220px]">
                Free cancellation up to 7 days before departure
              </p>
            </div>
          </div>
          <ChevronRight size={16} className="text-gray-400" />
        </div>

        {/* Bottom Submission Action CTA Route Button Trigger Frame Section */}
        <div className="w-full pt-4 pb-2 flex justify-center">
          <button className="w-2/3 h-11 bg-[#202E6E] text-white font-bold rounded-xl shadow-lg hover:bg-[#151F4E] tracking-wider text-xs uppercase active:scale-95 transition-transform bg-no-repeat">
            Continue
          </button>
        </div>

      </div>

      {/* Persistent App Sticky Bottom Footer Context Tab Stack Menu Panel Bar */}
      <footer className="fixed bottom-0 inset-x-0 max-w-md mx-auto bg-white border-t border-gray-100 px-6 py-2.5 flex justify-between items-center z-50 shadow-[0_-4px_16px_rgba(0,0,0,0.03)]">
        {[
          { icon: <Home size={18} />, label: "Home", active: true },
          { icon: <Search size={18} />, label: "Explore", active: false },
          { icon: <Compass size={18} />, label: "Trips", active: false },
          { icon: <Tag size={18} />, label: "Offers", active: false },
          { icon: <User size={18} />, label: "Profile", active: false }
        ].map((tab, idx) => (
          <button 
            key={idx} 
            className={`flex flex-col items-center justify-center space-y-1 bg-transparent border-0 cursor-pointer transition-colors ${tab.active ? 'text-[#4F1315]' : 'text-gray-400 hover:text-gray-600'}`}
          >
            {tab.icon}
            <span className="text-[9px] font-bold tracking-tight">
              {tab.label}
            </span>
          </button>
        ))}
      </footer>

    </div>
  );
};

export default ToursMobileBookingScreen;