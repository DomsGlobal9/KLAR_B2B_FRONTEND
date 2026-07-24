import React, { useState, useRef, useEffect } from 'react';
import CancellationModal from '../CancellationModal';
import CancellationChargesDisplayModal from '../CancellationChargesDisplayModal';
import { validateBooking } from '@/api/flightService.api';

console.log('validateBooking import:', validateBooking);

const getStatusColor = (status: any) => {
  const statusString = typeof status === 'string' ? status : '';
  const colors = {
    confirmed: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-blue-100 text-blue-800',
    cancelled: 'bg-red-100 text-red-800',
    success: 'bg-green-100 text-green-800',
    initiated: 'bg-yellow-100 text-yellow-800',
    on_hold: 'bg-orange-100 text-orange-800',
  };
  return colors[statusString?.toLowerCase()] || 'bg-gray-100 text-gray-800';
};

const BookingCard = ({ booking, index, onViewDetails, onCancelSuccess, onConfirmBooking }) => {
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancellationData, setCancellationData] = useState(null);
  const [cancellationRemarks, setCancellationRemarks] = useState('');
  const [showCancellationCharges, setShowCancellationCharges] = useState(false);
  const [cancellationPayload, setCancellationPayload] = useState(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const travellerInfos =
    booking?.travellers ||
    booking?.travellerInfo ||
    booking?.passengers ||
    booking?.userInfo?.passengers ||
    [];

  let totalAmount = 0;
  if (booking?.amount) {
    totalAmount = booking.amount;
  } else if (booking?.order?.amount) {
    totalAmount = booking.order.amount;
  } else if (booking?.totalPrice) {
    totalAmount = booking.totalPrice;
  } else {
    totalAmount =
      booking?.paymentInfos?.reduce((sum: any, p: { amount: any }) => sum + (p.amount || 0), 0) ||
      0;
  }

  const status =
    typeof (booking?.status || booking?.order?.status) === 'string'
      ? booking?.status || booking?.order?.status
      : 'Unknown';

  const bookingStatus = typeof status === 'string' ? status.toLowerCase() : '';

  const canShowCancelButton = ['initiated', 'confirmed', 'pending', 'success'].includes(
    bookingStatus,
  );
  const canShowConfirmButton = bookingStatus === 'on_hold';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOpenCancelModal = () => {
    setIsDropdownOpen(false);
    setShowCancelModal(true);
  };

  const handleProceedToCharges = (data) => {
    setCancellationData(data.charges);
    setCancellationRemarks(data.remarks);
    setCancellationPayload(data.cancellationPayload);
    setShowCancelModal(false);
    setShowCancellationCharges(true);
  };

  const handleConfirmBooking = async () => {
    if (!onConfirmBooking || isConfirming) return;

    setIsConfirming(true);

    try {
      const bookingId = booking?.bookingId || booking?.order?.bookingId;
      if (!bookingId) {
        console.error('Booking ID not found', { booking });
        alert('Booking ID not found');
        return;
      }

      await onConfirmBooking(booking);
    } catch (error: any) {
      console.error('Failed to validate booking:', error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to validate booking. Please try again.';
      alert(errorMessage);
    } finally {
      setIsConfirming(false);
    }
  };

  const handleBookingIdClick = () => {
    onViewDetails(booking);
  };

  const handleViewDetailsClick = () => {
    setIsDropdownOpen(false);
    onViewDetails(booking);
  };

  const formatBookingDate = (createdAt: string) => {
    if (!createdAt) return 'N/A';
    const date = new Date(createdAt);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatBookingTime = (createdAt: string) => {
    if (!createdAt) return '';
    const date = new Date(createdAt);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <>
      <tr className="hover:bg-gray-50 transition-colors duration-150 border-b border-gray-200">
        {/* Column 1: Serial Number */}
        <td className="px-4 py-4 whitespace-nowrap">
          <span className="text-sm font-medium text-gray-700">{index || '-'}</span>
        </td>

        {/* Column 2: Booking Date & Time */}
        <td className="px-4 py-4">
          <div className="flex flex-col">
            <span className="text-xs font-medium text-gray-700">
              {formatBookingDate(booking.createdAt)}
            </span>
            <span className="text-xs text-gray-500">
              {formatBookingTime(booking.createdAt)}
            </span>
          </div>
        </td>

        {/* Column 3: Booking ID (PNR - Clickable) */}
        <td className="px-4 py-4">
          <button
            onClick={handleBookingIdClick}
            className="text-blue-600 hover:text-blue-800 hover:underline font-semibold text-sm cursor-pointer transition-colors duration-200"
            title={booking?.bookingId || booking?.order?.bookingId}
          >
            {booking?.bookingId || booking?.order?.bookingId || 'N/A'}
          </button>
        </td>

        {/* Column 4: Passengers (Count Only - No Names) */}
        <td className="px-4 py-4 whitespace-nowrap">
          <span className="text-sm text-gray-700">
            {travellerInfos?.length || 0} {travellerInfos?.length === 1 ? 'passenger' : 'passengers'}
          </span>
        </td>

        {/* Column 5: Total Amount */}
        <td className="px-4 py-4 whitespace-nowrap">
          <span className="text-sm font-bold text-green-600">
            ₹ {totalAmount.toLocaleString('en-IN', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </span>
        </td>

        {/* Column 6: Status */}
        <td className="px-4 py-4 whitespace-nowrap">
          <span
            className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(status)}`}
          >
            {status}
          </span>
        </td>

        {/* Column 7: Actions - Kebab Menu */}
        <td className="px-4 py-4 whitespace-nowrap">
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors duration-200 focus:outline-none"
              aria-label="Actions menu"
            >
              <svg
                className="w-5 h-5 text-gray-600"
                fill="currentColor"
                viewBox="0 0 20 20"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50 min-w-[160px]">
                <button
                  onClick={handleViewDetailsClick}
                  className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-150 flex items-center gap-3"
                >
                  <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  View Details
                </button>

                {canShowConfirmButton && (
                  <button
                    onClick={handleConfirmBooking}
                    disabled={isConfirming}
                    className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 transition-colors duration-150 ${
                      isConfirming
                        ? 'text-gray-400 cursor-not-allowed'
                        : 'text-green-600 hover:bg-gray-50'
                    }`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                    {isConfirming ? 'Confirming...' : 'Confirm Booking'}
                  </button>
                )}

                {canShowCancelButton && (
                  <button
                    onClick={handleOpenCancelModal}
                    className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 transition-colors duration-150 flex items-center gap-3 border-t border-gray-100"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Cancel Booking
                  </button>
                )}
              </div>
            )}
          </div>
        </td>
      </tr>

      {showCancelModal && (
        <CancellationModal
          booking={booking}
          isOpen={showCancelModal}
          onClose={() => setShowCancelModal(false)}
          onProceed={handleProceedToCharges}
        />
      )}

      {showCancellationCharges && cancellationData && (
        <CancellationChargesDisplayModal
          isOpen={showCancellationCharges}
          onClose={() => setShowCancellationCharges(false)}
          cancellationData={cancellationData}
          bookingDetails={booking}
          onCancelSuccess={onCancelSuccess}
          remarks={cancellationRemarks}
          bookingId={booking?.bookingId || booking?.order?.bookingId}
          cancellationPayload={cancellationPayload}
        />
      )}
    </>
  );
};

export default BookingCard;