import React from 'react';
import { Ship, Anchor, Compass, Sparkles } from 'lucide-react';

const CruiseSearchSection = () => {
  return (
    <div className="w-full bg-[#FAF5F5] border border-[#D4AF37]/50 rounded-2xl p-6 md:p-8 flex flex-col items-center text-center shadow-xs my-2">
      {/* Icon Badge */}
      <div className="relative mb-4 flex items-center justify-center w-16 h-16 rounded-full bg-white border border-[#D4AF37] shadow-sm">
        <Ship className="w-8 h-8 text-[#7F0909]" />
        <Sparkles className="w-4 h-4 text-[#D4AF37] absolute -top-1 -right-1 animate-pulse" />
      </div>

      {/* Heading */}
      <h3 className="text-xl md:text-2xl font-serif font-bold text-gray-900 tracking-wide mb-2">
        Where would you like to sail?
      </h3>

      {/* Subheading / Paragraph */}
      <p className="text-sm md:text-base text-gray-600 max-w-lg mb-6 leading-relaxed">
        Our luxury cruise bookings are launching soon! Select your preferred voyage style to get notified first.
      </p>

      {/* Feature / Selection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl mb-8">
        {/* Card 1: Ocean Cruises */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-4 text-left shadow-xs hover:border-[#D4AF37] transition-all cursor-pointer">
          <div className="w-12 h-12 rounded-full bg-[#7F0909]/10 flex items-center justify-center shrink-0">
            <Anchor className="w-6 h-6 text-[#7F0909]" />
          </div>
          <div>
            <h4 className="font-serif font-bold text-gray-900 text-base">Ocean Cruises</h4>
            <p className="text-xs text-gray-500 leading-snug">Explore grand ocean liners and international waters</p>
          </div>
        </div>

        {/* Card 2: River Cruises */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-4 text-left shadow-xs hover:border-[#D4AF37] transition-all cursor-pointer">
          <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
            <Compass className="w-6 h-6 text-blue-900" />
          </div>
          <div>
            <h4 className="font-serif font-bold text-gray-900 text-base">River Cruises</h4>
            <p className="text-xs text-gray-500 leading-snug">Discover historic cities along iconic scenic waterways</p>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <button 
        type="button" 
        onClick={() => alert("We'll notify you when cruise bookings are live!")}
        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#7F0909] text-white text-sm font-semibold hover:bg-[#630707] transition-all shadow-md active:scale-95"
      >
        <Sparkles className="w-4 h-4 text-[#D4AF37]" />
        Notify Me When Ready
      </button>
    </div>
  );
};

export default CruiseSearchSection;