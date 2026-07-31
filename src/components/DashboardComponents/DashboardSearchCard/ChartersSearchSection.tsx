import React from 'react';
import { PlaneLanding, ShieldCheck, Clock, Crown, Sparkles } from 'lucide-react';

const ChartersSearchSection = () => {
  return (
    <div className="w-full bg-[#FAF5F5] border border-[#D4AF37]/50 rounded-2xl p-6 md:p-8 flex flex-col items-center text-center shadow-xs my-2">
      {/* Icon Badge */}
      <div className="relative mb-4 flex items-center justify-center w-16 h-16 rounded-full bg-white border border-[#D4AF37] shadow-sm">
        <PlaneLanding className="w-8 h-8 text-[#7F0909]" />
        <Sparkles className="w-4 h-4 text-[#D4AF37] absolute -top-1 -right-1 animate-pulse" />
      </div>

      {/* Heading */}
      <h3 className="text-xl md:text-2xl font-serif font-bold text-gray-900 tracking-wide mb-2">
        Private Charters Coming Soon
      </h3>

      {/* Paragraph */}
      <p className="text-sm md:text-base text-gray-600 max-w-lg mb-6 leading-relaxed">
        We are crafting an exclusive private jet charter booking experience tailored to your schedule, privacy, and luxury needs.
      </p>

      {/* Feature Cards Grid (No Buttons) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-3xl">
        {/* Card 1 */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col items-center text-center shadow-xs">
          <div className="w-10 h-10 rounded-full bg-[#7F0909]/10 flex items-center justify-center mb-2">
            <Crown className="w-5 h-5 text-[#7F0909]" />
          </div>
          <h4 className="font-serif font-semibold text-gray-900 text-sm mb-1">Tailored Luxury</h4>
          <p className="text-xs text-gray-500">Bespoke flight options designed around your personal itinerary</p>
        </div>

        {/* Card 2 */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col items-center text-center shadow-xs">
          <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center mb-2">
            <Clock className="w-5 h-5 text-[#D4AF37]" />
          </div>
          <h4 className="font-serif font-semibold text-gray-900 text-sm mb-1">Zero Delays</h4>
          <p className="text-xs text-gray-500">Flexible departure schedules with priority boarding terminals</p>
        </div>

        {/* Card 3 */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col items-center text-center shadow-xs">
          <div className="w-10 h-10 rounded-full bg-[#7F0909]/10 flex items-center justify-center mb-2">
            <ShieldCheck className="w-5 h-5 text-[#7F0909]" />
          </div>
          <h4 className="font-serif font-semibold text-gray-900 text-sm mb-1">Complete Privacy</h4>
          <p className="text-xs text-gray-500">Discreet, secure, and dedicated aviation services</p>
        </div>
      </div>
    </div>
  );
};

export default ChartersSearchSection;