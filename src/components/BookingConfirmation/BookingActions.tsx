import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Download, Printer, Share2 } from 'lucide-react';
import { downloadFlightVoucher } from '@/api/flightService.api';

interface BookingActionsProps {
  bookingId?: string;
}

export default function BookingActions({ bookingId }: BookingActionsProps) {
  const navigate = useNavigate();

  const handlePrint = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!bookingId) {
      console.error('❌ No booking ID available for voucher download');
      alert('Booking ID is required to download the voucher. Please try again.');
      return;
    }

    try {
      console.log('📥 Downloading voucher for booking ID:', bookingId);

      const response = await downloadFlightVoucher(bookingId);

      // Create a blob URL for the PDF
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);

      // Create a temporary link element and trigger download
      const link = document.createElement('a');
      link.href = url;
      link.download = `Voucher_${bookingId}.pdf`;
      document.body.appendChild(link);
      link.click();

      // Clean up
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      console.log('✅ Voucher downloaded successfully');
    } catch (error: any) {
      console.error('❌ Voucher download failed:', error);
      alert(error?.response?.data?.message || 'Failed to download voucher. Please try again.');
    }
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