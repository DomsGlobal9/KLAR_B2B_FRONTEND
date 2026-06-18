// components/BookingActions.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Download, Printer, Share2 } from 'lucide-react';

export default function BookingActions() {
  const navigate = useNavigate();

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // Implement download functionality
    alert('Download functionality coming soon!');
  };

  const handleShare = () => {
    // Implement share functionality
    alert('Share functionality coming soon!');
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={handlePrint}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors"
        >
          <Printer className="w-4 h-4" />
          Download Voucher
        </button>
        <button
          onClick={handleDownload}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors"
        >
          <Download className="w-4 h-4" />
          Download GST
        </button>
        <button
          onClick={handleShare}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors"
        >
          <Share2 className="w-4 h-4" />
          Email Confirmation
        </button>
      </div>
    </div>
  );
}