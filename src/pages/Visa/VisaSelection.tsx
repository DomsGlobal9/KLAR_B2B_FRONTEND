import React from 'react';
import { useNavigate } from 'react-router-dom';
import PackagesFooter from '../../components/Packages/PackagesFooter';
import VisaContent from '../../features/visa/components/VisaContent';
import {
  ChevronRight,
} from 'lucide-react';

// ─── VisaSelection Component ──────────────────────────────────────────────────

const VisaSelection = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F7F8FA] font-sans">
      {/* Header */}
      <div className="w-full bg-[#1F2A6B] h-[72px] flex items-center shadow-sm">
        <div className="max-w-[1400px] mx-auto px-10 w-full">
          <h1 className="text-white font-semibold text-[19px]">Complete Visa Process Guide</h1>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="max-w-[1400px] mx-auto px-10 pt-5 pb-2">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <button onClick={() => navigate('/')} className="hover:text-[#1F2A6B] transition-colors">
            Home
          </button>
          <ChevronRight size={14} className="text-gray-400" />
          <span className="font-semibold text-[#1F2A6B]">Visa</span>
        </div>
      </div>

      <main className="max-w-[1400px] mx-auto px-10 pb-24">
        <VisaContent />
      </main>

      <PackagesFooter />
    </div>
  );
};

export default VisaSelection;
