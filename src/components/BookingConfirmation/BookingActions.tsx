// components/BookingActions.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Download, Printer, Share2 } from 'lucide-react';

export default function BookingActions() {
  const navigate = useNavigate();

  const handlePrint = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('🖨️ Download Voucher button clicked - Printing voucher...');
    window.print();
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('📥 Download GST button clicked - Preparing GST invoice download...');
    alert('Download functionality coming soon!');
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('📧 Email Confirmation button clicked - Sending email confirmation...');
    alert('Share functionality coming soon!');
  };

  const handleHome = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('🏠 Home button clicked - Navigating to home page...');
    navigate('/');
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={handlePrint}
          className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-50 hover:bg-blue-100 active:bg-blue-200 rounded-lg text-sm font-medium text-blue-700 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer border border-blue-200"
        >
          <Printer className="w-4 h-4" />
          Download Voucher
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="flex items-center justify-center gap-2 px-4 py-3 bg-green-50 hover:bg-green-100 active:bg-green-200 rounded-lg text-sm font-medium text-green-700 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer border border-green-200"
        >
          <Download className="w-4 h-4" />
          Download GST
        </button>
        <button
          type="button"
          onClick={handleShare}
          className="flex items-center justify-center gap-2 px-4 py-3 bg-purple-50 hover:bg-purple-100 active:bg-purple-200 rounded-lg text-sm font-medium text-purple-700 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer border border-purple-200"
        >
          <Share2 className="w-4 h-4" />
          Email Confirmation
        </button>
      </div>
    </div>
  );
}