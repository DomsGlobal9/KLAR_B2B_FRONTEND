import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Printer, Calendar, LayoutDashboard, Loader2 } from 'lucide-react';
import { downloadFlightVoucher } from '@/api/flightService.api';

interface BookingActionsProps {
  bookingId?: string;
}

export default function BookingActions({ bookingId }: BookingActionsProps) {
  const navigate = useNavigate();
  const [isDownloading, setIsDownloading] = useState(false);

  const handlePrint = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!bookingId) {
      console.error('❌ No booking ID available for voucher download');
      alert('Booking ID is required to download the voucher. Please try again.');
      return;
    }

    // Set loading state
    setIsDownloading(true);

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
    } finally {
      // Reset loading state
      setIsDownloading(false);
    }
  };

  const handleViewAllBookings = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('📋 View All Bookings button clicked - Navigating to bookings page...');
    navigate('/my-bookings');
  };

  const handleGoToDashboard = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('🏠 Go to Dashboard button clicked - Navigating to dashboard...');
    navigate('/dashboard');
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        {/* <button
          type="button"
          onClick={handlePrint}
          disabled={isDownloading}
          className={`
            flex items-center justify-center gap-2 px-4 py-3 
            rounded-lg text-sm font-medium 
            transition-all duration-200 hover:scale-105 active:scale-95 
            cursor-pointer border 
            ${isDownloading 
              ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed hover:scale-100' 
              : 'bg-blue-50 hover:bg-blue-100 active:bg-blue-200 text-blue-700 border-blue-200'
            }
          `}
        >
          {isDownloading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Downloading...
            </>
          ) : (
            <>
              <Printer className="w-4 h-4" />
              Download PDF
            </>
          )}
        </button> */}
        <button
          type="button"
          onClick={handleViewAllBookings}
          className="flex items-center justify-center gap-2 px-4 py-3 bg-green-50 hover:bg-green-100 active:bg-green-200 rounded-lg text-sm font-medium text-green-700 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer border border-green-200"
        >
          <Calendar className="w-4 h-4" />
          View All Bookings
        </button>
        <button
          type="button"
          onClick={handleGoToDashboard}
          className="flex items-center justify-center gap-2 px-4 py-3 bg-purple-50 hover:bg-purple-100 active:bg-purple-200 rounded-lg text-sm font-medium text-purple-700 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer border border-purple-200"
        >
          <LayoutDashboard className="w-4 h-4" />
          Go to Dashboard
        </button>
      </div>
    </div>
  );
}