import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PlaneLanding, ShieldCheck, Clock, Crown, Sparkles, ArrowLeft } from 'lucide-react';

const MobileChartersSearchSection = () => {
  const navigate = useNavigate();

  return (
    <div className="w-full max-w-md mx-auto bg-[#FAF5F5] border border-[#D4AF37]/50 rounded-2xl p-4 sm:p-6 flex flex-col items-center text-center shadow-xs my-2">
      {/* Top Navigation Bar with Back Button */}
      <div className="w-full flex items-center justify-start mb-2">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-gray-200 text-gray-700 text-xs font-medium shadow-xs hover:bg-gray-50 active:scale-95 transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#7F0909]" />
          <span>Back</span>
        </button>
      </div>

      {/* Main Icon Badge */}
      <div className="relative my-2 flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white border border-[#D4AF37] shadow-sm">
        <PlaneLanding className="w-7 h-7 sm:w-8 sm:h-8 text-[#7F0909]" />
        <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D4AF37] absolute -top-1 -right-1 animate-pulse" />
      </div>

      {/* Heading */}
      <h3 className="text-lg sm:text-xl font-serif font-bold text-gray-900 tracking-wide mb-1.5">
        Private Charters Coming Soon
      </h3>

      {/* Paragraph */}
      <p className="text-xs sm:text-sm text-gray-600 max-w-xs sm:max-w-md mb-5 leading-relaxed px-2">
        We are crafting an exclusive private jet charter booking experience tailored to your schedule, privacy, and luxury needs.
      </p>

      {/* Feature Cards Grid (Mobile Optimized) */}
      <div className="flex flex-col sm:grid sm:grid-cols-3 gap-3 w-full">
        {/* Card 1 */}
        <div className="bg-white border border-gray-200 rounded-xl p-3.5 flex sm:flex-col items-center sm:text-center text-left gap-3 sm:gap-0 shadow-xs">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#7F0909]/10 flex items-center justify-center shrink-0 sm:mb-2">
            <Crown className="w-4 h-4 sm:w-5 sm:h-5 text-[#7F0909]" />
          </div>
          <div>
            <h4 className="font-serif font-semibold text-gray-900 text-sm mb-0.5 sm:mb-1">Tailored Luxury</h4>
            <p className="text-[11px] text-gray-500 leading-tight">Bespoke flight options designed around your itinerary</p>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white border border-gray-200 rounded-xl p-3.5 flex sm:flex-col items-center sm:text-center text-left gap-3 sm:gap-0 shadow-xs">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-amber-50 flex items-center justify-center shrink-0 sm:mb-2">
            <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-[#D4AF37]" />
          </div>
          <div>
            <h4 className="font-serif font-semibold text-gray-900 text-sm mb-0.5 sm:mb-1">Zero Delays</h4>
            <p className="text-[11px] text-gray-500 leading-tight">Flexible schedules with priority boarding terminals</p>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white border border-gray-200 rounded-xl p-3.5 flex sm:flex-col items-center sm:text-center text-left gap-3 sm:gap-0 shadow-xs">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#7F0909]/10 flex items-center justify-center shrink-0 sm:mb-2">
            <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-[#7F0909]" />
          </div>
          <div>
            <h4 className="font-serif font-semibold text-gray-900 text-sm mb-0.5 sm:mb-1">Complete Privacy</h4>
            <p className="text-[11px] text-gray-500 leading-tight">Discreet, secure, and dedicated aviation services</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileChartersSearchSection;