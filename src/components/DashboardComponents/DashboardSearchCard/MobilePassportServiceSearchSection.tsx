import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Sparkles, Globe2, FileCheck, ArrowLeft } from 'lucide-react';

// Custom Passport Filled Icon
const PassportIcon = ({ className = "w-8 h-8 text-[#7F0909]" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M6 2C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V4C20 2.89543 19.1046 2 18 2H6ZM12 7C14.2091 7 16 8.79086 16 11C16 13.2091 14.2091 15 12 15C9.79086 15 8 13.2091 8 11C8 8.79086 9.79086 7 12 7ZM12 8.5C10.6193 8.5 9.5 9.61929 9.5 11C9.5 12.3807 10.6193 13.5 12 13.5C13.3807 13.5 14.5 12.3807 14.5 11C14.5 9.61929 13.3807 8.5 12 8.5ZM10 10H14V12H10V10ZM9 18H15V19.5H9V18Z" />
  </svg>
);

const MobilePassportServiceSearchSection = () => {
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
        <PassportIcon className="w-7 h-7 sm:w-8 sm:h-8 text-[#7F0909]" />
        <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D4AF37] absolute -top-1 -right-1 animate-pulse" />
      </div>

      {/* Heading */}
      <h3 className="text-lg sm:text-xl font-serif font-bold text-gray-900 tracking-wide mb-1.5">
        Passport Services Coming Soon
      </h3>

      {/* Supporting Text */}
      <p className="text-xs sm:text-sm text-gray-600 max-w-xs sm:max-w-md mb-5 leading-relaxed px-2">
        We are building a hassle-free platform to assist you with new passport applications, renewals, and expedited processing assistance.
      </p>

      {/* Feature Cards Grid (Mobile Optimized) */}
      <div className="flex flex-col sm:grid sm:grid-cols-3 gap-3 w-full">
        {/* Card 1 */}
        <div className="bg-white border border-gray-200 rounded-xl p-3.5 flex sm:flex-col items-center sm:text-center text-left gap-3 sm:gap-0 shadow-xs">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#7F0909]/10 flex items-center justify-center shrink-0 sm:mb-2">
            <FileCheck className="w-4 h-4 sm:w-5 sm:h-5 text-[#7F0909]" />
          </div>
          <div>
            <h4 className="font-serif font-semibold text-gray-900 text-sm mb-0.5 sm:mb-1">Easy Renewal</h4>
            <p className="text-[11px] text-gray-500 leading-tight">Step-by-step guidance for quick document updates</p>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white border border-gray-200 rounded-xl p-3.5 flex sm:flex-col items-center sm:text-center text-left gap-3 sm:gap-0 shadow-xs">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-amber-50 flex items-center justify-center shrink-0 sm:mb-2">
            <Globe2 className="w-4 h-4 sm:w-5 sm:h-5 text-[#D4AF37]" />
          </div>
          <div>
            <h4 className="font-serif font-semibold text-gray-900 text-sm mb-0.5 sm:mb-1">Global Services</h4>
            <p className="text-[11px] text-gray-500 leading-tight">Assistance with international passport procedures</p>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white border border-gray-200 rounded-xl p-3.5 flex sm:flex-col items-center sm:text-center text-left gap-3 sm:gap-0 shadow-xs">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#7F0909]/10 flex items-center justify-center shrink-0 sm:mb-2">
            <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-[#7F0909]" />
          </div>
          <div>
            <h4 className="font-serif font-semibold text-gray-900 text-sm mb-0.5 sm:mb-1">Secure & Private</h4>
            <p className="text-[11px] text-gray-500 leading-tight">End-to-end encrypted personal data handling</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobilePassportServiceSearchSection;