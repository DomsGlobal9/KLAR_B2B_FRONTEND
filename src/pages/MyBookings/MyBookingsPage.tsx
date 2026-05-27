import React, { useState, useEffect } from 'react';
import { FaHotel, FaPlane, FaCar, FaInfoCircle, FaTimesCircle, FaCheckCircle, FaFileContract, FaKey, FaMoneyBillWave, FaExclamationTriangle, FaPrint, FaDownload } from 'react-icons/fa';
import { formatRateComments, formatHotelImageUrl } from '@/utils/hotelUtils';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';
import Footer from '@/components/layout/Footer';
import { getFlightBookings, getFlightBookingsByBookingId, validateBooking } from '../../api/flightService.api';
import { getBookings, cancelBooking as cancelHotelBookingApi, getHotelBookingDetails, getCancelCharges, confirmBooking } from '../../features/hotels/services/hotelBookingService';
import BookingCard from './bookingComponent/BookingCard';
import BookingDetailsModal from './bookingComponent/BookingDetailsModal';
import HoldConfirmationDetailsModal from './bookingComponent/HoldConfirmationDetailsModal';

import HotelVoucher from './printable/HotelVoucher';

import CancellationInvoice from './printable/CancellationInvoice';

// ============================================
// HOTEL TYPES & HELPER FUNCTIONS
// ============================================
interface HotelBooking {
  _id: string;
  confirmationNumber: string;
  reservationId: string;
  propertyId: string;
  propertyCode: string;
  status: 'CONFIRMED' | 'CANCELLED' | 'PENDING' | 'FAILED';
  checkIn: string;
  checkOut: string;
  totalAmount: number;
  currencyCode: string;
  guestName?: string;
  rooms: any[];
  createdAt: string;
  rateGainRequest?: any;
  rateGainResponse?: any;
}

const formatDate = (dateString: string | number | Date) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
};

// ============================================
// HOTEL BOOKING CARD COMPONENT
// ============================================
const hotelStatusConfig: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  CONFIRMED: { bg: 'bg-green-50', text: 'text-green-700', dot: 'bg-green-500', label: 'Confirmed' },
  CANCELLED: { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500', label: 'Cancelled' },
  PENDING: { bg: 'bg-yellow-50', text: 'text-yellow-700', dot: 'bg-yellow-500', label: 'Pending' },
  HELD: { bg: 'bg-orange-50', text: 'text-orange-700', dot: 'bg-orange-500', label: 'On Hold' },
  FAILED: { bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400', label: 'Failed' },
};

const getEffectiveHotelStatus = (booking: HotelBooking) => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const checkIn = new Date(booking.checkIn);
  checkIn.setHours(0, 0, 0, 0);

  const checkOut = new Date(booking.checkOut);
  checkOut.setHours(0, 0, 0, 0);

  if (booking.status === 'CONFIRMED') {
    if (now >= checkOut) {
      return { bg: 'bg-gray-100', text: 'text-gray-500', dot: 'bg-gray-400', label: 'Checked Out' };
    }
    if (now >= checkIn) {
      return { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500', label: 'Checked In' };
    }
  }

  return hotelStatusConfig[booking.status] || hotelStatusConfig.PENDING || { bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400', label: 'Unknown' };
};

const HotelBookingCard = ({ booking, onCancel, onViewDetails, onConfirmHold, onPrint }: { booking: HotelBooking; onCancel: (b: HotelBooking) => void; onViewDetails: (b: HotelBooking) => void; onConfirmHold: (b: HotelBooking) => void; onPrint: (b: HotelBooking) => void; }) => {
  const s = getEffectiveHotelStatus(booking);

  const hotelName = (booking as any).hotelName || booking.rateGainResponse?.body?.hotelName || booking.rateGainRequest?.BookReservation?.RoomSelection?.[0]?.Property?.Name || (booking as any).tripJackRequest?.hotelName || `Property ${booking.propertyCode}`;
  const roomType = (booking as any).roomType || booking.rateGainResponse?.body?.roomType || booking.rooms?.[0]?.roomType || 'Standard Room';

  const rawImage = (booking as any).hotelImage || (booking as any).images?.[0] || booking.rateGainResponse?.body?.hotelImage || booking.rateGainResponse?.body?.imageUrl || booking.rateGainResponse?.body?.imageUrlPath || (booking as any).tripJackRequest?.hotelImage;
  const imageUrl = rawImage ? formatHotelImageUrl(rawImage) : 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80';

  // Dynamic Room and Guest Calculation (Fallback for older bookings missing `rooms` array)
  let roomCount = booking.rooms?.length;
  let paxCount = booking.rooms?.reduce((acc, r) => acc + (r.guests || 2), 0);

  // Dynamic Check-in/Check-out Times
  const getHotelTimes = () => {
    let inTime = '2:00 PM';
    let outTime = '12:00 PM';

    try {
      const bAny = booking as any;
      let tjInfo = bAny.tripJackResponse?.itemInfos?.HOTEL ||
        bAny.tripJackResponse?.body?.itemInfos?.HOTEL ||
        bAny.tripJackRequest?.itemInfos?.HOTEL;

      if (!tjInfo && typeof bAny.tripJackResponse === 'string') {
        try { const p = JSON.parse(bAny.tripJackResponse); tjInfo = p?.itemInfos?.HOTEL || p?.body?.itemInfos?.HOTEL; } catch (e) { }
      }

      let rgIn = bAny.rateGainResponse?.body?.checkInTime;
      let rgOut = bAny.rateGainResponse?.body?.checkOutTime;

      if (!rgIn && typeof bAny.rateGainResponse === 'string') {
        try { const p = JSON.parse(bAny.rateGainResponse); rgIn = p?.body?.checkInTime || p?.checkInTime; rgOut = p?.body?.checkOutTime || p?.checkOutTime; } catch (e) { }
      }

      if (tjInfo?.hInfo) {
        if (tjInfo.hInfo.pt) { // TripJack v2
          let pt = tjInfo.hInfo.pt;
          inTime = pt.includes('|') ? pt.split('|')[0] : pt;
          outTime = pt.includes('|') ? pt.split('|')[1] : '12:00 PM';
        } else if (tjInfo.hInfo.checkInTime || tjInfo.hInfo.checkOutTime) { // TripJack v3
          const tjIn = tjInfo.hInfo.checkInTime;
          const tjOut = tjInfo.hInfo.checkOutTime;
          inTime = typeof tjIn === 'object' && tjIn !== null ? (tjIn.beginTime || tjIn.time || '2:00 PM') : tjIn;
          outTime = typeof tjOut === 'object' && tjOut !== null ? (tjOut.beginTime || tjOut.time || '12:00 PM') : (tjOut || '12:00 PM');
        }
      } else if (rgIn || rgOut) { // RateGain
        inTime = typeof rgIn === 'object' && rgIn !== null ? (rgIn.beginTime || rgIn.time || '2:00 PM') : rgIn;
        outTime = typeof rgOut === 'object' && rgOut !== null ? (rgOut.beginTime || rgOut.time || '12:00 PM') : (rgOut || '12:00 PM');
      } else if (bAny.checkInTime || bAny.checkOutTime) { // DB Top-level fallback
        const dbIn = bAny.checkInTime;
        const dbOut = bAny.checkOutTime;
        inTime = typeof dbIn === 'object' && dbIn !== null ? dbIn.beginTime : (dbIn || inTime);
        outTime = typeof dbOut === 'object' && dbOut !== null ? dbOut.beginTime : (dbOut || outTime);
      }
    } catch (e) { }

    const formatTimeStr = (t: string) => {
      const clean = t.trim();
      if (/^\d{1,2}:\d{2}$/.test(clean)) {
        const [h, m] = clean.split(':');
        const hour = parseInt(h, 10);
        return `${hour % 12 || 12}:${m} ${hour >= 12 ? 'PM' : 'AM'}`;
      }
      return clean;
    };

    return { in: formatTimeStr(inTime), out: formatTimeStr(outTime) };
  };
  const times = getHotelTimes();

  if (!roomCount || !paxCount) {
    const tjRooms = (booking as any).tripJackRequest?.roomTravellerInfo;
    const rgRooms = booking.rateGainRequest?.BookReservation?.RoomSelection || booking.rateGainRequest?.RoomSelection;

    if (tjRooms && Array.isArray(tjRooms)) {
      roomCount = tjRooms.length;
      paxCount = tjRooms.reduce((acc: number, r: any) => acc + (r.travellerInfo?.length || 2), 0);
    } else if (rgRooms && Array.isArray(rgRooms)) {
      roomCount = rgRooms.length;
      paxCount = rgRooms.reduce((acc: number, r: any) => acc + (r.Guest?.length || 2), 0);
    } else {
      roomCount = 1;
      paxCount = 2;
    }
  }

  // Extract rooms for dynamic card display
  const displayRooms = React.useMemo(() => {
    if (booking.rooms && booking.rooms.length > 0) {
      return booking.rooms;
    }

    const tjRooms = (booking as any).tripJackRequest?.roomTravellerInfo;
    const rgRooms = booking.rateGainRequest?.BookReservation?.RoomSelection || booking.rateGainRequest?.RoomSelection;

    if (tjRooms && Array.isArray(tjRooms)) {
      return tjRooms.map((room: any) => ({
        roomType: (booking as any).tripJackRequest?.roomName || (booking as any).roomType || 'Standard Room',
        guests: room.travellerInfo?.length || 2,
        price: ((booking.totalAmount || 0) / tjRooms.length)
      }));
    } else if (rgRooms && Array.isArray(rgRooms)) {
      return rgRooms.map((room: any) => ({
        roomType: booking.rateGainRequest?.BookReservation?.roomType || (booking as any).roomType || 'Standard Room',
        guests: room.Guest?.length || 2,
        price: ((booking.totalAmount || 0) / rgRooms.length)
      }));
    }

    return [{
      roomType: 'Standard Room',
      guests: 2,
      price: booking.totalAmount || 0
    }];
  }, [booking]);

  return (
    <div className="bg-white rounded-2xl shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-300 flex flex-col h-full border border-gray-100 overflow-hidden group">
      <div className="relative h-48 overflow-hidden bg-gray-100">
        <img
          src={imageUrl}
          alt={hotelName}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none"></div>

        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-2.5 py-1.5 rounded-full text-xs font-bold text-gray-800 shadow-sm flex items-center gap-1.5 z-10">
          <FaHotel className="text-blue-600" />
          <span>Hotel</span>
        </div>
        <div className="absolute top-3 right-3 z-10">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold shadow-sm backdrop-blur-md ${(s as any).bg.replace('50', 'white/95')} ${(s as any).text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${(s as any).dot}`}></span>
            {(s as any).label}
          </span>
        </div>

        <div className="absolute bottom-0 left-0 w-full p-4 z-10">
          <h3 className="text-xl font-bold text-white mb-1 line-clamp-1 truncate drop-shadow-md">{hotelName}</h3>
          <p className="text-xs text-white/90 font-medium line-clamp-1 drop-shadow-sm flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-blue-400 rounded-full inline-block"></span>
            {roomType}
          </p>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col bg-white overflow-hidden relative">
        <div className="flex justify-between items-start mb-4">
          <div className="space-y-1 w-full">
            <div className="flex justify-between items-center w-full">
              <p className="text-[10px] text-gray-400 font-bold tracking-wider uppercase">Primary Guest</p>
              <p className="text-[10px] text-gray-400 font-bold tracking-wider uppercase">Details</p>
            </div>
            <div className="flex justify-between items-center w-full">
              <p className="text-sm font-bold text-gray-900 capitalize truncate max-w-[140px]">
                {booking.guestName || 'Not Specified'}
              </p>
              <p className="text-sm text-gray-700 font-bold">{roomCount} {roomCount === 1 ? 'Room' : 'Rooms'} • {paxCount} {paxCount === 1 ? 'Guest' : 'Guests'}</p>
            </div>

            {/* Removed dynamic rooms list from card to simplify UI */}
          </div>
        </div>

        <div className="bg-gray-50 rounded-xl p-3 mb-5 border border-gray-100 flex items-center justify-between shadow-inner">
          <div className="text-center w-[45%] flex flex-col items-center">
            <p className="text-[10px] font-bold text-blue-600/70 uppercase tracking-widest mb-1">Check-in</p>
            <p className="font-bold text-gray-900 text-sm whitespace-nowrap">{formatDate(booking.checkIn)}</p>
            <div className="flex items-center gap-1 mt-1 text-[10px] text-gray-500 font-semibold bg-white px-2 py-0.5 rounded-full border border-gray-200 shadow-sm">
              <span>🕒</span> {times.in}
            </div>
          </div>
          <div className="w-[10%] flex justify-center">
            <div className="h-[2px] w-4 bg-gray-300 rounded-full"></div>
          </div>
          <div className="text-center w-[45%] flex flex-col items-center">
            <p className="text-[10px] font-bold text-blue-600/70 uppercase tracking-widest mb-1">Check-out</p>
            <p className="font-bold text-gray-900 text-sm whitespace-nowrap">{formatDate(booking.checkOut)}</p>
            <div className="flex items-center gap-1 mt-1 text-[10px] text-gray-500 font-semibold bg-white px-2 py-0.5 rounded-full border border-gray-200 shadow-sm">
              <span>🕒</span> {times.out}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-auto">
          <div>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">Total Paid</p>
            <p className="text-lg font-black text-gray-900 tracking-tight">
              {booking.currencyCode} {booking.totalAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => onViewDetails(booking)}
              className="flex justify-center items-center p-2.5 text-blue-600 bg-blue-50 hover:bg-blue-600 hover:text-white rounded-xl transition-all font-medium group-hover:shadow-[0_4px_10px_rgba(37,99,235,0.2)]"
              title="View Details"
            >
              <FaInfoCircle size={18} />
            </button>
            {booking.status === 'CONFIRMED' && (
              <button
                onClick={() => onPrint(booking)}
                className="flex justify-center items-center p-2.5 text-emerald-600 bg-emerald-50 hover:bg-emerald-600 hover:text-white rounded-xl transition-all font-medium group-hover:shadow-[0_4px_10px_rgba(16,185,129,0.2)]"
                title="Download Voucher"
              >
                <FaPrint size={18} />
              </button>
            )}
            {booking.status === 'CANCELLED' && (
              <button
                onClick={() => onPrint(booking)}
                className="flex justify-center items-center p-2.5 text-gray-700 bg-gray-100 hover:bg-gray-800 hover:text-white rounded-xl transition-all font-medium group-hover:shadow-[0_4px_10px_rgba(55,65,81,0.2)]"
                title="Download Invoice"
              >
                <FaPrint size={18} />
              </button>
            )}
            {booking.status === 'CONFIRMED' && (
              <button
                onClick={() => onCancel(booking)}
                className="flex justify-center items-center p-2.5 text-red-600 bg-red-50 hover:bg-red-600 hover:text-white rounded-xl transition-all font-medium group-hover:shadow-[0_4px_10px_rgba(220,38,38,0.2)]"
                title="Cancel Booking"
              >
                <FaTimesCircle size={18} />
              </button>
            )}
            {booking.status === 'HELD' && (
              <button
                onClick={() => onConfirmHold(booking)}
                className="flex justify-center items-center p-2.5 text-orange-600 bg-orange-50 hover:bg-orange-600 hover:text-white rounded-xl transition-all font-medium group-hover:shadow-[0_4px_10px_rgba(234,88,12,0.2)]"
                title="Confirm Hold Booking"
              >
                <FaCheckCircle size={18} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================
// HOTEL BOOKING DETAILS MODAL
// ============================================
const HotelBookingDetailsModal = ({ booking, onClose, onCancel, onConfirmHold }: { booking: HotelBooking; onClose: () => void; onCancel: (b: HotelBooking) => void; onConfirmHold: (b: HotelBooking) => void; }) => {
  const s = getEffectiveHotelStatus(booking);

  const hotelName = (booking as any).hotelName || booking.rateGainResponse?.body?.hotelName || booking.rateGainRequest?.BookReservation?.RoomSelection?.[0]?.Property?.Name || (booking as any).tripJackRequest?.hotelName || `Property ${booking.propertyCode}`;
  const rawImage = (booking as any).hotelImage || (booking as any).images?.[0] || booking.rateGainResponse?.body?.hotelImage || booking.rateGainResponse?.body?.imageUrl || booking.rateGainResponse?.body?.imageUrlPath || (booking as any).tripJackRequest?.hotelImage;
  const imageUrl = rawImage ? formatHotelImageUrl(rawImage) : 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80';
  // Dynamic Room Extraction for UI
  const displayRooms = React.useMemo(() => {
    if (booking.rooms && booking.rooms.length > 0) {
      return booking.rooms;
    }

    // Fallback for older bookings
    const tjRooms = (booking as any).tripJackRequest?.roomTravellerInfo;
    const rgRooms = booking.rateGainRequest?.BookReservation?.RoomSelection || booking.rateGainRequest?.RoomSelection;

    if (tjRooms && Array.isArray(tjRooms)) {
      return tjRooms.map((room: any) => ({
        roomType: (booking as any).tripJackRequest?.roomName || (booking as any).roomType || 'Standard Room',
        guests: room.travellerInfo?.length || 2,
        price: ((booking.totalAmount || 0) / tjRooms.length)
      }));
    } else if (rgRooms && Array.isArray(rgRooms)) {
      return rgRooms.map((room: any) => ({
        roomType: booking.rateGainRequest?.BookReservation?.roomType || (booking as any).roomType || 'Standard Room',
        guests: room.Guest?.length || 2,
        price: ((booking.totalAmount || 0) / rgRooms.length)
      }));
    }

    // Ultimate Fallback
    return [{
      roomType: 'Standard Room',
      guests: 2,
      price: booking.totalAmount || 0
    }];
  }, [booking]);

  const roomCount = displayRooms.length;
  const paxCount = displayRooms.reduce((acc: number, r: any) => acc + (r.guests || 2), 0);

  const guestName = booking.guestName || "Primary Guest";

  const travelerInfo = booking.rateGainRequest?.BookReservation?.RoomSelection?.[0]?.Guest?.[0] ||
    booking.rateGainRequest?.RoomSelection?.[0]?.Guest?.[0] ||
    booking.rateGainRequest?.Guest?.[0] ||
    (booking as any).tripJackRequest?.roomTravellerInfo?.[0]?.travellerInfo?.[0] ||
    {};
  const contactEmail = travelerInfo.Email || travelerInfo.email || (booking as any).tripJackRequest?.deliveryInfo?.emails?.[0] || 'N/A';
  const contactPhone = travelerInfo.Phone || travelerInfo.phone || (booking as any).tripJackRequest?.deliveryInfo?.contacts?.[0] || 'N/A';

  const cancelPolicies = React.useMemo(() => {
    const tjPolicy = (booking as any).tripJackResponse?.cancellationPolicy || (booking as any).tripJackResponse?.body?.cancellationPolicy || (booking as any).tripJackResponse?.body?.status?.cancellationPolicy || (booking as any).tripJackRequest?.cancellationPolicy;
    if (tjPolicy?.pd || tjPolicy?.cp) {
      const list = tjPolicy.pd || tjPolicy.cp;
      return list.map((item: any) => ({
        from: item.fdt,
        to: item.tdt,
        amount: Number(item.am) || 0,
        type: 'TJ'
      }));
    }

    const rgPolicy = booking.rateGainResponse?.body?.cancellationPolicy || booking.rateGainResponse?.body?.cancellationPolicies || booking.rateGainRequest?.BookReservation?.cancellationPolicy;
    if (Array.isArray(rgPolicy)) {
      return rgPolicy.map((item: any) => ({
        from: item.fromDate || item.FromDate || item.start || '',
        to: item.toDate || item.ToDate || item.end || '',
        amount: Number(item.amount || item.Amount || item.penalty || 0),
        text: item.description || item.Description || item.policy || '',
        type: 'RG'
      }));
    } else if (typeof rgPolicy === 'string') {
      return [{ text: rgPolicy, type: 'TEXT' }];
    }

    return [];
  }, [booking]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-[#f8f9fc] rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200 flex flex-col">

        <div className="absolute top-4 right-4 z-20 flex gap-2">
          <button onClick={onClose} className="p-2.5 bg-black/40 hover:bg-black/60 backdrop-blur-md rounded-full transition-colors text-white shadow-lg">
            <FaTimesCircle size={20} />
          </button>
        </div>

        <div className="relative h-64 w-full shrink-0 bg-gray-900">
          <img
            src={imageUrl}
            alt={hotelName}
            className="w-full h-full object-cover opacity-90"
            onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80'; }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#f8f9fc] via-black/20 to-transparent"></div>

          <div className="absolute bottom-6 left-6 right-6 z-10">
            <div className="flex items-end justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-blue-600/90 backdrop-blur-sm text-white px-2.5 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase shadow-sm">
                    Hotel Reservation
                  </span>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold shadow-sm backdrop-blur-md ${(s as any).bg.replace('50', 'white/95')} ${(s as any).text}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${(s as any).dot}`}></span>
                    {(s as any).label}
                  </span>
                </div>
                <h2 className="text-3xl font-bold text-gray-900 drop-shadow-sm leading-tight">{hotelName}</h2>
                <p className="text-sm font-medium text-gray-600 mt-1 drop-shadow-sm flex items-center gap-1.5">
                  <FaHotel className="text-gray-400" /> Property Code: {booking.propertyCode}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-y-auto p-6 space-y-6 flex-1 custom-scrollbar">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <span className="text-xl">👤</span>
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Primary Guest</p>
                <p className="font-bold text-gray-900 capitalize">{guestName}</p>
                <p className="text-xs text-gray-500 mt-1">{roomCount} {roomCount === 1 ? 'Room' : 'Rooms'} • {paxCount} {paxCount === 1 ? 'Guest' : 'Guests'}</p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 font-bold text-sm">
                ID
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Confirmation No.</p>
                <p className="font-bold text-gray-900">{booking.confirmationNumber || booking.reservationId || 'Pending'}</p>
                <p className="text-xs text-gray-500 mt-1 uppercase">Booking Ref</p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-start gap-4 col-span-2">
              <div className="w-10 h-10 rounded-full bg-green-50 text-green-600 flex items-center justify-center shrink-0 font-bold text-sm">
                📞
              </div>
              <div className="grid grid-cols-2 gap-4 w-full">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Email Address</p>
                  <p className="font-bold text-gray-900 truncate">{contactEmail}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Phone Number</p>
                  <p className="font-bold text-gray-900">{contactPhone}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="grid grid-cols-2 divide-x divide-gray-100">
              <div className="p-5 text-center bg-gray-50/50">
                <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1">Check-In</p>
                <p className="text-lg font-bold text-gray-900">{formatDate(booking.checkIn)}</p>
                <p className="text-xs text-gray-500 mt-1 font-medium">From 14:00</p>
              </div>
              <div className="p-5 text-center bg-gray-50/50">
                <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1">Check-Out</p>
                <p className="text-lg font-bold text-gray-900">{formatDate(booking.checkOut)}</p>
                <p className="text-xs text-gray-500 mt-1 font-medium">By 11:00</p>
              </div>
            </div>
            <div className="p-5 bg-gradient-to-r from-blue-600 to-indigo-600 flex justify-between items-center text-white">
              <div>
                <p className="text-[10px] font-bold text-blue-100 uppercase tracking-widest mb-1">Total Amount Paid</p>
                <p className="text-sm font-medium text-blue-50">Includes all taxes and fees</p>
              </div>
              <p className="text-2xl font-black tracking-tight drop-shadow-sm">
                {booking.currencyCode} {booking.totalAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <span className="w-4 h-[1px] bg-gray-300"></span> Rooms Overview
            </h4>
            <div className="grid gap-3">
              {displayRooms.map((room: any, idx: number) => (
                <div key={idx} className="p-4 border border-gray-100 rounded-xl bg-white shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400 font-bold text-xs border border-gray-100">
                      {idx + 1}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{room.roomType || 'Standard Room'}</p>
                      <p className="text-xs text-gray-500 font-medium">Guests: {room.guests || 2}</p>
                    </div>
                  </div>
                  <p className="font-bold text-gray-700 text-sm">{booking.currencyCode} {room.price?.toLocaleString() || '---'}</p>
                </div>
              ))}
            </div>
          </div>

          {cancelPolicies.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-red-500 uppercase tracking-widest flex items-center gap-2">
                <span className="w-4 h-[1px] bg-red-300"></span> Cancellation & Amendment Policy
              </h4>
              <div className="grid gap-2.5">
                {cancelPolicies.map((policy: any, idx: number) => {
                  const amt = policy.amount || 0;
                  const refundEst = Math.max((booking.totalAmount || 0) - amt, 0);
                  return (
                    <div key={idx} className="p-3.5 border border-red-100 rounded-xl bg-red-50/40 flex flex-col gap-1.5">
                      {policy.from && policy.to ? (
                        <p className="text-xs text-gray-700 font-medium">
                          From <span className="font-bold text-gray-900">{new Date(policy.from).toLocaleString()}</span> to <span className="font-bold text-gray-900">{new Date(policy.to).toLocaleString()}</span>
                        </p>
                      ) : (
                        policy.text && <p className="text-xs text-gray-700 font-medium">{policy.text}</p>
                      )}
                      <div className="flex items-center justify-between border-t border-red-100/60 pt-2 mt-0.5">
                        <span className="text-xs font-bold text-red-700">
                          Penalty Fee: {booking.currencyCode} {amt.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                        <span className="text-xs font-bold text-green-700">
                          Est. Refund: {booking.currencyCode} {refundEst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TripJack Specific Detailed Breakdown */}
          {(() => {
            try {
              const findTjDetails = (obj: any): any => {
                if (!obj || typeof obj !== 'object') return null;
                if (obj.itemInfos?.HOTEL) return obj.itemInfos.HOTEL;
                if (obj.HOTEL?.hInfo) return obj.HOTEL;

                // standard paths first
                if (obj.tripJackResponse?.itemInfos?.HOTEL) return obj.tripJackResponse.itemInfos.HOTEL;
                if (obj.tripJackResponse?.body?.itemInfos?.HOTEL) return obj.tripJackResponse.body.itemInfos.HOTEL;
                if (obj.tripJackRequest?.itemInfos?.HOTEL) return obj.tripJackRequest.itemInfos.HOTEL;

                // try parsing strings
                if (typeof obj.tripJackResponse === 'string') {
                  try { const p = JSON.parse(obj.tripJackResponse); if (p?.itemInfos?.HOTEL) return p.itemInfos.HOTEL; if (p?.body?.itemInfos?.HOTEL) return p.body.itemInfos.HOTEL; } catch (e) { }
                }

                // deep search limited levels to avoid infinite loops
                for (const key of Object.keys(obj)) {
                  const val = obj[key];
                  if (typeof val === 'object' && val !== null) {
                    if (val.itemInfos?.HOTEL) return val.itemInfos.HOTEL;
                    if (val.HOTEL?.hInfo) return val.HOTEL;
                  }
                }
                return null;
              };

              const tjItemInfo = findTjDetails(booking);

              if (!tjItemInfo) return null;

              const rawInst = tjItemInfo.inst || tjItemInfo.hInfo?.inst;
              const inst = Array.isArray(rawInst) ? rawInst : [];

              const rawOps = tjItemInfo.ops || tjItemInfo.hInfo?.ops;
              const ops = Array.isArray(rawOps) ? rawOps : [];

              const firstRoomRis = ops?.[0]?.ris?.[0] || tjItemInfo.ops?.[0]?.ris?.[0];

              if (!firstRoomRis && inst.length === 0) return null;

              const rawBenefits = firstRoomRis?.rexb?.BENEFIT?.[0]?.values;
              const benefits = Array.isArray(rawBenefits) ? rawBenefits : [];
              const ddt = firstRoomRis?.ddt;
              const rawPis = firstRoomRis?.pis;
              const pis = Array.isArray(rawPis) ? rawPis : [];
              const tfcs = firstRoomRis?.tfcs || firstRoomRis?.fc || {};
              const tafcs = firstRoomRis?.tafcs || firstRoomRis?.afc || {};

              return (
                <div className="space-y-6 mt-6 border-t border-gray-100 pt-6">
                  <h4 className="text-sm font-black text-gray-900 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-4 h-[2px] bg-blue-600"></span> Detailed Booking Breakdown
                  </h4>

                  {/* Deadlines & Timings */}
                  {Boolean(ddt) && (
                    <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                        🕒
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-amber-700 uppercase tracking-widest mb-0.5">Cancellation Deadline (DDT)</p>
                        <p className="font-bold text-gray-900">{typeof ddt === 'string' || typeof ddt === 'number' ? new Date(ddt).toLocaleString() : String(ddt)}</p>
                      </div>
                    </div>
                  )}

                  {/* Taxes & Fares (TFCS/TAFCS) */}
                  {Object.keys(tfcs).length > 0 && (
                    <div className="bg-gray-50 border border-gray-100 p-5 rounded-xl">
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">Fare Breakdown</p>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="flex justify-between border-b border-gray-200 pb-1">
                          <span className="text-gray-600">Base Fare (BF)</span>
                          <span className="font-bold">{Number(tfcs.BF || 0).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between border-b border-gray-200 pb-1">
                          <span className="text-gray-600">Net Fare (NF)</span>
                          <span className="font-bold">{Number(tfcs.NF || 0).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between border-b border-gray-200 pb-1">
                          <span className="text-gray-600">Taxes & Fees (TAF)</span>
                          <span className="font-bold">{Number(tfcs.TAF || 0).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between border-b border-gray-200 pb-1 text-blue-700">
                          <span className="font-bold">Total Fare (TF)</span>
                          <span className="font-black">{Number(tfcs.TF || 0).toLocaleString()}</span>
                        </div>
                      </div>
                      {tafcs?.TAF && typeof tafcs.TAF === 'object' && (
                        <div className="mt-3 pt-3 border-t border-dashed border-gray-200">
                          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-2">Tax Details</p>
                          <div className="flex flex-wrap gap-2 text-[10px] text-gray-600">
                            {Object.entries(tafcs.TAF).map(([k, v]) => (
                              <span key={k} className="bg-white border border-gray-200 px-2 py-0.5 rounded">{String(k)}: {Number(v).toLocaleString()}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Daily Price Information (PIS) */}
                  {pis.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Daily Pricing (PIS)</p>
                      <div className="max-h-40 overflow-y-auto custom-scrollbar border border-gray-100 rounded-xl bg-white divide-y divide-gray-50">
                        {pis.map((dayObj: any, i: number) => (
                          <div key={i} className="flex justify-between p-3 text-xs">
                            <span className="font-medium text-gray-600">Day {typeof dayObj?.day === 'object' ? JSON.stringify(dayObj?.day) : String(dayObj?.day || (i + 1))}</span>
                            <div className="flex gap-4">
                              <span className="text-gray-500">BF: <strong className="text-gray-800">{Number(dayObj?.fc?.BF || 0).toLocaleString()}</strong></span>
                              <span className="text-gray-500">TF: <strong className="text-blue-600">{Number(dayObj?.fc?.TF || 0).toLocaleString()}</strong></span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Benefits */}
                  {benefits.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Included Benefits</p>
                      <div className="flex flex-wrap gap-2">
                        {benefits.slice(0, 15).map((ben: any, i: number) => (
                          <span key={i} className="inline-flex items-center gap-1 bg-green-50 text-green-700 text-[10px] px-2 py-1 rounded-md border border-green-100 font-medium">
                            <FaCheckCircle size={10} /> {typeof ben === 'object' ? JSON.stringify(ben) : String(ben)}
                          </span>
                        ))}
                        {benefits.length > 15 && (
                          <span className="inline-flex items-center gap-1 bg-gray-50 text-gray-500 text-[10px] px-2 py-1 rounded-md border border-gray-100 font-medium">
                            +{benefits.length - 15} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Hotel Instructions (INST) */}
                  {inst.length > 0 && (
                    <div className="space-y-4">
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Hotel Policies & Instructions</p>
                      {inst.map((instruction: any, i: number) => {
                        if (!instruction) return null;
                        try {
                          const parsedMsg = typeof instruction.msg === 'string' ? JSON.parse(instruction.msg) : instruction.msg;
                          if (!parsedMsg || typeof parsedMsg !== 'object') throw new Error("Not an object");

                          const instType = typeof instruction.type === 'string' ? instruction.type.toUpperCase() : 'INFO';
                          const displayType = instType.replace(/_/g, ' ');

                          let Icon = FaInfoCircle;
                          let bgClass = "bg-gray-50 border-gray-100";
                          let iconColor = "text-gray-500";

                          if (instType === 'POLICIES') { Icon = FaFileContract; bgClass = "bg-purple-50 border-purple-100"; iconColor = "text-purple-600"; }
                          else if (instType === 'CHECKIN_INSTRUCTIONS') { Icon = FaKey; bgClass = "bg-blue-50 border-blue-100"; iconColor = "text-blue-600"; }
                          else if (instType === 'FEES') { Icon = FaMoneyBillWave; bgClass = "bg-amber-50 border-amber-100"; iconColor = "text-amber-600"; }

                          return (
                            <div key={i} className={`p-4 rounded-xl border ${bgClass}`}>
                              <h5 className={`font-bold ${iconColor} mb-3 flex items-center gap-2 text-sm`}>
                                <Icon size={14} /> {displayType}
                              </h5>
                              <div className="space-y-3">
                                {Object.entries(parsedMsg).map(([key, val]) => {
                                  const displayKey = typeof key === 'string' ? key.replace(/_/g, ' ') : String(key);
                                  const strVal = typeof val === 'object' ? JSON.stringify(val) : String(val);

                                  // Break long walls of text into bullet points for readability
                                  const sentences = strVal.length > 150 && strVal.includes('. ')
                                    ? strVal.split(/(?<=[a-zA-Z])\.\s+/).filter(Boolean).map(s => s.trim() + (s.trim().endsWith('.') ? '' : '.'))
                                    : [strVal];

                                  return (
                                    <div key={key} className="text-xs">
                                      <span className="font-bold text-gray-800 capitalize block mb-1">{displayKey}:</span>
                                      {sentences.length > 1 ? (
                                        <ul className="list-disc pl-4 space-y-1 text-gray-700">
                                          {sentences.map((s, sIdx) => <li key={sIdx}>{s}</li>)}
                                        </ul>
                                      ) : (
                                        <span className="text-gray-700">{strVal}</span>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        } catch (e) {
                          return (
                            <div key={i} className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-xs text-gray-600 flex gap-2 items-start">
                              <FaExclamationTriangle className="text-amber-500 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-bold text-gray-800">{typeof instruction.type === 'string' ? instruction.type : String(instruction.type || 'Info')}:</span>
                                <p className="mt-1">{typeof instruction.msg === 'object' ? JSON.stringify(instruction.msg) : String(instruction.msg || '')}</p>
                              </div>
                            </div>
                          );
                        }
                      })}
                    </div>
                  )}
                </div>
              );
            } catch (fatalErr) {
              console.error("Fatal error rendering TJ details:", fatalErr);
              return null;
            }
          })()}
        </div>

        <div className="p-5 border-t border-gray-100 bg-white flex flex-wrap gap-3">
          <button onClick={onClose} className="flex-1 py-3.5 px-4 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold rounded-xl transition-all shadow-sm whitespace-nowrap">Close Dashboard</button>

          {(booking.status === 'CONFIRMED' || booking.status === 'HELD') && (
            <button onClick={() => onCancel(booking)} className="flex-1 py-3.5 px-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg shadow-red-600/20 flex items-center justify-center gap-2 whitespace-nowrap">
              <FaTimesCircle /> Cancel {booking.status === 'HELD' ? 'Hold' : 'Reservation'}
            </button>
          )}

          {booking.status === 'HELD' && (
            <button onClick={() => onConfirmHold(booking)} className="flex-1 py-3.5 px-4 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg shadow-orange-600/20 flex items-center justify-center gap-2 whitespace-nowrap">
              <FaCheckCircle /> Confirm Hold Booking
            </button>
          )}

          {booking.status === 'CONFIRMED' && (
            <button onClick={() => window.print()} className="flex-1 py-3.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 whitespace-nowrap">
              Download Voucher
            </button>
          )}

          {booking.status === 'CANCELLED' && (
            <button onClick={() => window.print()} className="flex-1 py-3.5 px-4 bg-gray-800 hover:bg-gray-900 text-white font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 whitespace-nowrap">
              Download Invoice
            </button>
          )}
        </div>

        {/* Hidden Printable Components */}
        <HotelVoucher booking={booking} />
        {booking.status === 'CANCELLED' && <CancellationInvoice booking={booking} />}
      </div>
    </div>
  );
};

// ============================================
// MAIN PAGE COMPONENT
// ============================================
const MyBookingsPage = () => {
  // State
  const [mainTab, setMainTab] = useState('flight');
  const [subTab, setSubTab] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<any>(null);
  const [showConfirmationDetails, setShowConfirmationDetails] = useState(false);
  const [confirmationData, setConfirmationData] = useState<any>(null);
  const [hotelBookings, setHotelBookings] = useState<HotelBooking[]>([]);
  const [showHotelCancelDialog, setShowHotelCancelDialog] = useState(false);
  const [isHotelCancelling, setIsHotelCancelling] = useState(false);
  const [hotelCancelCharges, setHotelCancelCharges] = useState<any>(null);
  const [isLoadingHotelCancelCharges, setIsLoadingHotelCancelCharges] = useState(false);
  const [hotelCancelError, setHotelCancelError] = useState<string | null>(null);

  const [isConfirmingHold, setIsConfirmingHold] = useState(false);
  const [printingBooking, setPrintingBooking] = useState<any>(null);

  const handleDirectPrint = (booking: any) => {
    setPrintingBooking(booking);
    setTimeout(() => {
      window.print();
      // Keep it rendered until print dialog closes, but we can't reliably know when it closes.
      // So we just leave it in state, it's hidden anyway on screen.
    }, 150);
  };

  // Main tabs
  const mainTabs = [
    { id: 'hotel', label: 'Hotel Bookings', icon: '🏨' },
    { id: 'flight', label: 'Flight Bookings', icon: '✈️' },
    { id: 'cab', label: 'Cab Bookings', icon: '🚕' }
  ];

  const subTabs = [
    { id: 'all', label: 'All Bookings' },
    { id: 'initiated', label: 'Initiated' },
    { id: 'hold', label: 'Hold' },
    { id: 'upcoming', label: 'Upcoming' },
    { id: 'past', label: 'Past' },
    { id: 'cancelled', label: 'Cancelled' },
  ];

  // Fetch flight bookings
  useEffect(() => {
    const fetchFlightBookings = async () => {
      if (mainTab !== 'flight') return;

      setLoading(true);
      setError(null);

      try {
        const response = await getFlightBookings();
        console.log("The booking response", response);

        if (response.success === true) {
          setBookings(response.data);
        }
      } catch (err) {
        console.error('Error fetching flight bookings:', err);
        setBookings([]);
      } finally {
        setLoading(false);
      }
    };

    // Fetch hotel bookings
    const fetchHotelBookings = async () => {
      if (mainTab !== 'hotel') return;

      setLoading(true);
      setError(null);

      try {
        const response = await getBookings();
        if (response && response.body && Array.isArray(response.body.bookings)) {
          setHotelBookings(response.body.bookings);
        } else if (Array.isArray(response)) {
          setHotelBookings(response);
        } else {
          setHotelBookings([]);
        }
      } catch (err: any) {
        console.error('Error fetching hotel bookings:', err);
        setError(err.message || 'Failed to load hotel bookings');
        setHotelBookings([]);
      } finally {
        setLoading(false);
      }
    };

    if (mainTab === 'flight') {
      fetchFlightBookings();
    } else if (mainTab === 'hotel') {
      fetchHotelBookings();
    } else if (mainTab === 'cab') {
      setLoading(false);
    }
  }, [mainTab]);

  // Handlers
  const handleCancelSuccess = (cancelledBookingId: any) => {
    setBookings(prevBookings =>
      prevBookings.map(booking => {
        const bookingId = booking?.order?.bookingId || booking?.bookingId;
        if (bookingId === cancelledBookingId) {
          if (booking.order) {
            return { ...booking, order: { ...booking.order, status: 'cancelled' } };
          } else {
            return { ...booking, status: 'cancelled' };
          }
        }
        return booking;
      })
    );
  };

  const handleConfirmBooking = async (booking: any, validationResponse: any) => {
    try {
      const bookingId = booking?.bookingId || booking?.order?.bookingId;

      if (!bookingId) {
        console.error("Booking ID not found");
        alert("Booking ID not found");
        return;
      }

      const response = await validateBooking({ bookingId });

      if (response.status?.success === true) {
        setConfirmationData({
          booking: booking,
          validationResponse: response,
          price: response.totalPrice || response.amount || booking?.amount || booking?.totalPrice,
          bookingId: bookingId,
          flightDetails: response.flightDetails || booking,
          passengers: response.passengers || booking?.travellers || booking?.passengers
        });
        setShowConfirmationDetails(true);
      } else {
        alert(response.message || response.status?.message || "Validation failed");
      }
    } catch (error) {
      console.error("Validation failed:", error);
      alert(error?.response?.data?.message || "Failed to validate booking");
    }
  };

  const handleFinalConfirmation = async (data: any) => {
    try {
      setShowConfirmationDetails(false);
      console.log("Final confirmation data:", data);

      setBookings(prevBookings =>
        prevBookings.map((booking: any) => {
          const bookingId = booking?.order?.bookingId || booking?.bookingId;
          if (bookingId === data.bookingId) {
            if (booking.order) {
              return {
                ...booking,
                order: {
                  ...booking.order,
                  status: 'success'
                }
              };
            } else {
              return {
                ...booking,
                status: 'success'
              };
            }
          }
          return booking;
        })
      );

      alert("Booking confirmed successfully!");
    } catch (error) {
      console.error("Final confirmation failed:", error);
      alert("Failed to confirm booking");
    }
  };

  const handleViewDetails = async (booking: any) => {
    setIsModalOpen(true);
    setSelectedBooking(null);

    if (mainTab === 'flight') {
      try {
        const bookingId = booking?.order?.bookingId || booking?.bookingId;
        const detailedBooking = await getFlightBookingsByBookingId(bookingId);
        setSelectedBooking(detailedBooking.data);
      } catch (error) {
        console.error('Error fetching booking details:', error);
        setIsModalOpen(false);
      }
    } else if (mainTab === 'hotel') {
      try {
        const detailedBooking = await getHotelBookingDetails(booking._id);
        setSelectedBooking(detailedBooking);
      } catch (error) {
        console.error('Error fetching hotel details:', error);
        setIsModalOpen(false);
      }
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedBooking(null);
  };

  const handleHotelCancel = async (booking: HotelBooking) => {
    setSelectedBooking(booking);
    setShowHotelCancelDialog(true);
    setHotelCancelCharges(null);
    setHotelCancelError(null);
    setIsLoadingHotelCancelCharges(true);

    try {
      const charges = await getCancelCharges(booking._id);
      setHotelCancelCharges(charges);
    } catch (err: any) {
      setHotelCancelError(err.message || "Failed to fetch cancellation charges");
    } finally {
      setIsLoadingHotelCancelCharges(false);
    }
  };

  const handleHotelCancelConfirm = async () => {
    if (!selectedBooking) return;
    setIsHotelCancelling(true);
    try {
      const cancelData = {
        ConfirmationNumber: selectedBooking.confirmationNumber,
        ReservationId: selectedBooking.reservationId
      };
      const res: any = await cancelHotelBookingApi(cancelData);

      if (res && res.isFullyCancelled === false) {
        alert(`Cancellation initiated successfully. Current status at supplier: ${res.tjStatus || 'Pending'}. Final status will update once confirmed by TripJack.`);
        setHotelBookings(prev => prev.map(b =>
          b._id === selectedBooking._id ? { ...b, status: 'PENDING' } : b
        ));
      } else {
        setHotelBookings(prev => prev.map(b =>
          b._id === selectedBooking._id ? { 
            ...b, 
            status: 'CANCELLED',
            cancelCharge: res.applicableCharge !== undefined ? res.applicableCharge : (hotelCancelCharges?.applicableCharge !== undefined ? hotelCancelCharges.applicableCharge : b.cancelCharge)
          } : b
        ));
        alert("Hotel booking cancelled successfully!");
      }
    } catch (err: any) {
      console.error('Error cancelling hotel:', err);
      alert(err.message || 'Failed to cancel hotel booking');
    } finally {
      setIsHotelCancelling(false);
      setShowHotelCancelDialog(false);
    }
  };

  const handleHotelConfirmHold = async (booking: HotelBooking) => {
    try {
      setIsConfirmingHold(true);
      const confirmData = {
        bookingId: booking.confirmationNumber || booking.reservationId,
        paymentInfos: [{ amount: booking.totalAmount }] // The exact netAmount is handled securely in the backend, but we provide this structure for TripJack
      };

      const res: any = await confirmBooking(confirmData);

      if (res && res.status === true) {
        setHotelBookings(prev => prev.map(b =>
          b._id === booking._id ? { ...b, status: 'CONFIRMED' } : b
        ));
        alert("Hold booking confirmed successfully!");
      } else {
        alert(res.description || "Failed to confirm hold booking.");
      }
    } catch (err: any) {
      console.error('Error confirming hold booking:', err);
      alert(err.message || 'Failed to confirm hold booking');
    } finally {
      setIsConfirmingHold(false);
    }
  };

  // Filter functions
  const getFilteredBookings = () => {
    if (mainTab === 'hotel') return hotelBookings;
    if (mainTab === 'cab') return [];
    if (!bookings.length) return [];

    const getStatus = (b: any) => {
      const status = b?.order?.status || b?.status;
      return typeof status === 'string' ? status.toLowerCase() : '';
    };

    switch (subTab) {
      case 'all':
        return bookings;
      case 'initiated':
        return bookings.filter(b => getStatus(b) === 'initiated');
      case 'hold':
        return bookings.filter(b => getStatus(b) === 'on_hold');
      case 'upcoming':
        return bookings.filter(b => getStatus(b) === 'success');
      case 'past':
        return bookings.filter(b => getStatus(b) === 'completed');
      case 'cancelled':
        return bookings.filter(b => getStatus(b) === 'cancelled');
      default:
        return bookings;
    }
  };

  const getCounts = () => {
    if (mainTab === 'hotel') {
      return {
        all: hotelBookings.length || 0,
        initiated: 0,
        hold: 0,
        upcoming: hotelBookings.filter(b => b.status === 'CONFIRMED').length || 0,
        past: 0,
        cancelled: hotelBookings.filter(b => b.status === 'CANCELLED').length || 0,
      };
    }
    if (mainTab === 'cab') return { all: 0, initiated: 0, hold: 0, upcoming: 0, past: 0, cancelled: 0 };

    const getStatus = (b: any) => {
      const status = b?.order?.status || b?.status;
      return typeof status === 'string' ? status.toLowerCase() : '';
    };

    return {
      all: bookings.length || 0,
      initiated: bookings.filter(b => getStatus(b) === 'initiated').length || 0,
      hold: bookings.filter(b => getStatus(b) === 'on_hold').length || 0,
      upcoming: bookings.filter(b => getStatus(b) === 'success').length || 0,
      past: bookings.filter(b => getStatus(b) === 'completed').length || 0,
      cancelled: bookings.filter(b => getStatus(b) === 'cancelled').length || 0,
    };
  };

  const filteredBookings = getFilteredBookings();
  const counts = getCounts();

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <PackagesHeader activeService="flights" />

      <div className="flex-1 container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mt-30">My Bookings</h1>
          <p className="text-sm text-gray-500 mt-1">Manage and track all your flight bookings</p>
        </div>

        {/* Main Tabs */}
        <div className="flex gap-1 bg-white rounded-xl p-1 shadow-sm border border-gray-200 mb-6 overflow-x-auto">
          {mainTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setMainTab(tab.id);
                setSubTab('all');
              }}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-sm transition-all ${mainTab === tab.id
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-100'
                }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Sub Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200 flex-1">
            <nav className="flex space-x-6">
              {subTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSubTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors relative ${subTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                >
                  {tab.label}
                  {counts[tab.id as keyof typeof counts] > 0 && (
                    <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${subTab === tab.id
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-gray-100 text-gray-600'
                      }`}>
                      {counts[tab.id as keyof typeof counts]}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Loading States */}
        {loading && (mainTab === 'flight' || mainTab === 'hotel') && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600">Loading your {mainTab === 'flight' ? 'flight' : 'hotel'} bookings...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-12 bg-white rounded-lg">
            <div className="text-6xl mb-4">⚠️</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Oops! Something went wrong</h3>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Bookings Display */}
        {!loading && !error && (
          <>
            {filteredBookings.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {mainTab === 'flight' && filteredBookings.map((booking) => (
                  <BookingCard
                    key={booking._id || booking.bookingId}
                    booking={booking}
                    onViewDetails={handleViewDetails}
                    onCancelSuccess={handleCancelSuccess}
                    onConfirmBooking={handleConfirmBooking}
                  />
                ))}
                {mainTab === 'hotel' && filteredBookings.map((booking) => (
                  <HotelBookingCard
                    key={booking._id}
                    booking={booking}
                    onViewDetails={handleViewDetails}
                    onCancel={handleHotelCancel}
                    onConfirmHold={handleHotelConfirmHold}
                    onPrint={handleDirectPrint}
                  />
                ))}
                {mainTab === 'cab' && (
                  <div className="col-span-full text-center py-12 bg-white rounded-lg">
                    <div className="text-6xl mb-4">🚕</div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Cab Bookings Coming Soon</h3>
                    <p className="text-gray-600">Cab booking management will be available shortly.</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-lg">
                <div className="text-6xl mb-4">📅</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No bookings found</h3>
                <p className="text-gray-600 mb-6">
                  {mainTab === 'hotel'
                    ? "You don't have any hotel bookings yet."
                    : mainTab === 'cab'
                      ? "You don't have any cab bookings yet."
                      : subTab === 'all'
                        ? "You don't have any flight bookings yet. Start planning your next trip!"
                        : subTab === 'upcoming'
                          ? "You don't have any upcoming flight bookings."
                          : subTab === 'past'
                            ? "You don't have any past flight bookings."
                            : "You don't have any cancelled flight bookings."
                  }
                </p>
                <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  Browse {mainTab === 'hotel' ? 'Hotels' : mainTab === 'cab' ? 'Cabs' : 'Flights'}
                </button>
              </div>
            )}
          </>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="mt-8 flex justify-center">
            <nav className="flex items-center gap-2">
              <button
                disabled={!pagination.hasPrevPage}
                className={`px-3 py-2 rounded-lg border ${pagination.hasPrevPage
                  ? 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  : 'border-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
              >
                Previous
              </button>
              <span className="px-4 py-2 bg-blue-600 text-white rounded-lg">
                {pagination.currentPage}
              </span>
              <button
                disabled={!pagination.hasNextPage}
                className={`px-3 py-2 rounded-lg border ${pagination.hasNextPage
                  ? 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  : 'border-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
              >
                Next
              </button>
            </nav>
          </div>
        )}
      </div>

      {/* Modals */}
      {showConfirmationDetails && confirmationData && (
        <HoldConfirmationDetailsModal
          data={confirmationData}
          onClose={() => setShowConfirmationDetails(false)}
          onConfirm={handleFinalConfirmation}
        />
      )}

      {isModalOpen && selectedBooking && mainTab === 'flight' && (
        <BookingDetailsModal
          booking={selectedBooking}
          onClose={handleCloseModal}
          onCancelSuccess={handleCancelSuccess}
        />
      )}

      {isModalOpen && selectedBooking && mainTab === 'hotel' && (
        <HotelBookingDetailsModal
          booking={selectedBooking}
          onClose={handleCloseModal}
          onCancel={handleHotelCancel}
          onConfirmHold={handleHotelConfirmHold}
        />
      )}

      {/* Hotel Cancel Dialog */}
      {showHotelCancelDialog && selectedBooking && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowHotelCancelDialog(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
                <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Cancel Hotel Booking?</h3>
              <p className="text-gray-500 mb-4 text-sm">You are about to cancel your hotel booking</p>

              {isLoadingHotelCancelCharges ? (
                <div className="my-4 p-4 bg-gray-50 rounded-lg">
                  <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-red-600 mb-2"></div>
                  <p className="text-sm text-gray-600">Calculating cancellation charges...</p>
                </div>
              ) : hotelCancelError ? (
                <div className="my-4 p-4 bg-red-50 border border-red-100 rounded-lg">
                  <p className="text-sm text-red-600">{hotelCancelError}</p>
                </div>
              ) : hotelCancelCharges && hotelCancelCharges.applicableCharge !== undefined ? (
                <div className="my-4 p-4 bg-orange-50 border border-orange-200 rounded-lg text-left">
                  <h4 className="text-sm font-bold text-orange-800 mb-2">Cancellation Summary</h4>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-gray-600">Total Paid:</span>
                    <span className="text-sm font-semibold">{selectedBooking.currencyCode} {selectedBooking.totalAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-red-600 font-medium">Cancellation Fee:</span>
                    <span className="text-sm text-red-600 font-bold">{hotelCancelCharges.currency || selectedBooking.currencyCode} {hotelCancelCharges.applicableCharge?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="border-t border-orange-200 my-2 pt-2 flex justify-between items-center">
                    <span className="text-sm font-bold text-gray-900">Estimated Refund:</span>
                    <span className="text-sm font-bold text-green-600">
                      {selectedBooking.currencyCode} {Math.max((selectedBooking.totalAmount || 0) - (hotelCancelCharges.applicableCharge || 0), 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              ) : null}

              <p className="text-xs text-red-500 mb-6 font-medium">⚠️ This action cannot be undone.</p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={handleHotelCancelConfirm}
                  disabled={isHotelCancelling || isLoadingHotelCancelCharges}
                  className={`px-6 py-2.5 rounded-lg font-semibold text-sm transition-all ${isHotelCancelling || isLoadingHotelCancelCharges ? 'bg-red-300 text-white cursor-not-allowed' : 'bg-red-600 text-white hover:bg-red-700'}`}
                >
                  {isHotelCancelling ? 'Cancelling...' : 'Yes, Cancel Booking'}
                </button>
                <button onClick={() => setShowHotelCancelDialog(false)} className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-semibold text-sm hover:bg-gray-50">
                  Keep Booking
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden Printable Components for Direct Card Downloads */}
      {printingBooking && (
        <>
          {printingBooking.status === 'CONFIRMED' && mainTab === 'hotel' && <HotelVoucher booking={printingBooking} />}
          {printingBooking.status === 'CONFIRMED' && mainTab === 'cab' && <CabVoucher booking={printingBooking} />}
          {printingBooking.status === 'CANCELLED' && <CancellationInvoice booking={printingBooking} />}
        </>
      )}

      <PackagesFooter />
      <Footer />
    </div>
  );
};

export default MyBookingsPage;
















// import React, { useState, useEffect } from 'react';
// import PackagesHeader from '../../components/Packages/PackagesHeader';
// import PackagesFooter from '../../components/Packages/PackagesFooter';
// import { getFlightBookings, getFlightBookingsByBookingId, validateBooking } from '../../api/flightService.api';
// import BookingCard from './bookingComponent/BookingCard';
// import BookingDetailsModal from './bookingComponent/BookingDetailsModal';
// import HoldConfirmationDetailsModal from './bookingComponent/HoldConfirmationDetailsModal';

// const MyBookingsPage = () => {
//   const [mainTab, setMainTab] = useState('flight');
//   const [subTab, setSubTab] = useState('all');
//   const [selectedBooking, setSelectedBooking] = useState(null);
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [bookings, setBookings] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [pagination, setPagination] = useState(null);
//   const [showConfirmationDetails, setShowConfirmationDetails] = useState(false);
//   const [confirmationData, setConfirmationData] = useState(null);

//   const mainTabs = [
//     { id: 'hotel', label: 'Hotel Bookings', icon: '🏨' },
//     { id: 'flight', label: 'Flight Bookings', icon: '✈️' }
//   ];

//   const subTabs = [
//     { id: 'all', label: 'All Bookings' },
//     { id: 'initiated', label: 'Initiated' },
//     { id: 'hold', label: 'Hold' },
//     { id: 'upcoming', label: 'Upcoming' },
//     { id: 'past', label: 'Past' },
//     { id: 'cancelled', label: 'Cancelled' },
//   ];

//   useEffect(() => {
//     const fetchFlightBookings = async () => {
//       if (mainTab !== 'flight') return;

//       setLoading(true);
//       setError(null);

//       try {
//         const token = localStorage.getItem('authToken');
//         const bookingDetailsResponse = sessionStorage.getItem('bookingDetailsResponse');
//         let userId = '';

//         if (bookingDetailsResponse) {
//           try {
//             const parsedData = JSON.parse(bookingDetailsResponse);
//             userId = parsedData?.userId || parsedData?.data?.userId || parsedData?.user?.id || '';
//           } catch (parseError) {
//             console.error('Error parsing bookingDetailsResponse:', parseError);
//           }
//         }

//         const response = await getFlightBookings();
//         console.log("The booking response", response);

//         if (response.success === true) {
//           setBookings(response.data);
//         }
//       } catch (err) {
//         console.error('Error fetching flight bookings:', err);
//         setBookings([]);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchFlightBookings();
//   }, [mainTab]);

//   const hotelBookings = [];

//   const handleCancelSuccess = (cancelledBookingId: any) => {
//     setBookings(prevBookings =>
//       prevBookings.map(booking => {
//         const bookingId = booking?.order?.bookingId || booking?.bookingId;
//         if (bookingId === cancelledBookingId) {
//           if (booking.order) {
//             return { ...booking, order: { ...booking.order, status: 'cancelled' } };
//           } else {
//             return { ...booking, status: 'cancelled' };
//           }
//         }
//         return booking;
//       })
//     );
//   };

//   const handleConfirmBooking = async (booking, validationResponse) => {
//     try {
//       const bookingId = booking?.bookingId || booking?.order?.bookingId;

//       if (!bookingId) {
//         console.error("Booking ID not found");
//         alert("Booking ID not found");
//         return;
//       }

//       // Call validate API
//       const response = await validateBooking({ bookingId });

//       // Fix: Check response.status.success instead of response.success
//       if (response.status?.success === true) {
//         // Store the validation response data
//         setConfirmationData({
//           booking: booking,
//           validationResponse: response,
//           price: response.totalPrice || response.amount || booking?.amount || booking?.totalPrice,
//           bookingId: bookingId,
//           flightDetails: response.flightDetails || booking,
//           passengers: response.passengers || booking?.travellers || booking?.passengers
//         });

//         // Show the confirmation details modal
//         setShowConfirmationDetails(true);
//       } else {
//         alert(response.message || response.status?.message || "Validation failed");
//       }
//     } catch (error) {
//       console.error("Validation failed:", error);
//       alert(error?.response?.data?.message || "Failed to validate booking");
//     }
//   };

//   const handleFinalConfirmation = async (data: any) => {
//     try {
//       setShowConfirmationDetails(false);

//       // The data parameter now contains the updated booking with CONFIRMED status
//       console.log("Final confirmation data:", data);

//       // Update the booking in the local state with the new status
//       setBookings(prevBookings =>
//         prevBookings.map((booking: any) => {
//           const bookingId = booking?.order?.bookingId || booking?.bookingId;
//           if (bookingId === data.bookingId) {
//             // Update the booking status to CONFIRMED/Success
//             if (booking.order) {
//               return {
//                 ...booking,
//                 order: {
//                   ...booking.order,
//                   status: 'success'
//                 }
//               };
//             } else {
//               return {
//                 ...booking,
//                 status: 'success'
//               };
//             }
//           }
//           return booking;
//         })
//       );

//       // Show success message
//       alert("Booking confirmed successfully!");

//       // Optional: Refresh the bookings list from API to ensure sync
//       // Uncomment if you want to fetch fresh data from server
//       /*
//       const response = await getFlightBookings();
//       if (response.success === true) {
//         setBookings(response.data);
//       }
//       */

//     } catch (error) {
//       console.error("Final confirmation failed:", error);
//       alert("Failed to confirm booking");
//     }
//   };

//   const getFilteredBookings = () => {
//     if (mainTab === 'hotel') return hotelBookings;
//     if (!bookings.length) return [];

//     const getStatus = (b: any) => {
//       const status = b?.order?.status || b?.status;
//       return typeof status === 'string' ? status.toLowerCase() : '';
//     };

//     switch (subTab) {
//       case 'all':
//         return bookings;
//       case 'initiated':
//         return bookings.filter(b => getStatus(b) === 'initiated');
//       case 'hold':
//         return bookings.filter(b => getStatus(b) === 'on_hold');
//       case 'upcoming':
//         return bookings.filter(b => getStatus(b) === 'success');
//       case 'past':
//         return bookings.filter(b => getStatus(b) === 'completed');
//       case 'cancelled':
//         return bookings.filter(b => getStatus(b) === 'cancelled');
//       default:
//         return bookings;
//     }
//   };

//   const getCounts = () => {
//     if (mainTab === 'hotel') return {};

//     const getStatus = (b: any) => {
//       const status = b?.order?.status || b?.status;
//       return typeof status === 'string' ? status.toLowerCase() : '';
//     };

//     return {
//       all: bookings.length || 0,
//       initiated: bookings.filter(b => getStatus(b) === 'initiated').length || 0,
//       hold: bookings.filter(b => getStatus(b) === 'on_hold').length || 0,
//       upcoming: bookings.filter(b => getStatus(b) === 'success').length || 0,
//       past: bookings.filter(b => getStatus(b) === 'completed').length || 0,
//       cancelled: bookings.filter(b => getStatus(b) === 'cancelled').length || 0,
//     };
//   };

//   const filteredBookings = getFilteredBookings();
//   const counts = getCounts();

//   const handleViewDetails = async (booking: any) => {
//     setIsModalOpen(true);
//     setSelectedBooking(null);

//     try {
//       const bookingId = booking?.order?.bookingId || booking?.bookingId;
//       const detailedBooking = await getFlightBookingsByBookingId(bookingId);
//       setSelectedBooking(detailedBooking.data);
//     } catch (error) {
//       console.error('Error fetching booking details:', error);
//       setIsModalOpen(false);
//     }
//   };

//   const handleCloseModal = () => {
//     setIsModalOpen(false);
//     setSelectedBooking(null);
//   };

//   return (
//     <div className="min-h-screen flex flex-col bg-gray-50">
//       <PackagesHeader activeService="flights" />

//       <div className="flex-1 container mx-auto px-4 py-8 max-w-5xl">
//         <div className="mb-6">
//           <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mt-30">My Bookings</h1>
//           <p className="text-sm text-gray-500 mt-1">Manage and track all your flight bookings</p>
//         </div>

//         <div className="flex gap-1 bg-white rounded-xl p-1 shadow-sm border border-gray-200 mb-6 overflow-x-auto">
//           {mainTabs.map((tab) => (
//             <button
//               key={tab.id}
//               onClick={() => {
//                 setMainTab(tab.id);
//                 setSubTab('all');
//               }}
//               className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-sm transition-all ${mainTab === tab.id
//                 ? 'bg-blue-600 text-white shadow-md'
//                 : 'text-gray-600 hover:bg-gray-100'
//                 }`}
//             >
//               <span>{tab.icon}</span>
//               {tab.label}
//             </button>
//           ))}
//         </div>

//         <div className="mb-6">
//           <div className="border-b border-gray-200 flex-1">
//             <nav className="flex space-x-6">
//               {subTabs.map((tab) => (
//                 <button
//                   key={tab.id}
//                   onClick={() => setSubTab(tab.id)}
//                   className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors relative ${subTab === tab.id
//                     ? 'border-blue-600 text-blue-600'
//                     : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                     }`}
//                 >
//                   {tab.label}
//                   {counts[tab.id] > 0 && (
//                     <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${subTab === tab.id
//                       ? 'bg-blue-100 text-blue-600'
//                       : 'bg-gray-100 text-gray-600'
//                       }`}>
//                       {counts[tab.id]}
//                     </span>
//                   )}
//                 </button>
//               ))}
//             </nav>
//           </div>
//         </div>

//         {loading && mainTab === 'flight' && (
//           <div className="text-center py-12">
//             <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
//             <p className="text-gray-600">Loading your flight bookings...</p>
//           </div>
//         )}

//         {error && mainTab === 'flight' && (
//           <div className="text-center py-12 bg-white rounded-lg">
//             <div className="text-6xl mb-4">⚠️</div>
//             <h3 className="text-xl font-semibold text-gray-900 mb-2">Oops! Something went wrong</h3>
//             <p className="text-gray-600 mb-6">{error}</p>
//             <button
//               onClick={() => window.location.reload()}
//               className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
//             >
//               Try Again
//             </button>
//           </div>
//         )}

//         {!loading && !error && (
//           <>
//             {filteredBookings.length > 0 ? (
//               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
//                 {filteredBookings.map((booking) => (
//                   <BookingCard
//                     key={booking._id || booking.bookingId}
//                     booking={booking}
//                     onViewDetails={handleViewDetails}
//                     onCancelSuccess={handleCancelSuccess}
//                     onConfirmBooking={handleConfirmBooking}
//                   />
//                 ))}
//               </div>
//             ) : (
//               <div className="text-center py-12 bg-white rounded-lg">
//                 <div className="text-6xl mb-4">📅</div>
//                 <h3 className="text-xl font-semibold text-gray-900 mb-2">No bookings found</h3>
//                 <p className="text-gray-600 mb-6">
//                   {mainTab === 'hotel'
//                     ? "You don't have any hotel bookings yet."
//                     : subTab === 'all' ? "You don't have any flight bookings yet. Start planning your next trip!" :
//                       subTab === 'upcoming' ? "You don't have any upcoming flight bookings." :
//                         subTab === 'past' ? "You don't have any past flight bookings." :
//                           "You don't have any cancelled flight bookings."
//                   }
//                 </p>
//                 <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
//                   Browse {mainTab === 'hotel' ? 'Hotels' : 'Flights'}
//                 </button>
//               </div>
//             )}
//           </>
//         )}

//         {pagination && pagination.totalPages > 1 && (
//           <div className="mt-8 flex justify-center">
//             <nav className="flex items-center gap-2">
//               <button
//                 disabled={!pagination.hasPrevPage}
//                 className={`px-3 py-2 rounded-lg border ${pagination.hasPrevPage
//                   ? 'border-gray-300 text-gray-700 hover:bg-gray-50'
//                   : 'border-gray-200 text-gray-400 cursor-not-allowed'
//                   }`}
//               >
//                 Previous
//               </button>
//               <span className="px-4 py-2 bg-blue-600 text-white rounded-lg">
//                 {pagination.currentPage}
//               </span>
//               <button
//                 disabled={!pagination.hasNextPage}
//                 className={`px-3 py-2 rounded-lg border ${pagination.hasNextPage
//                   ? 'border-gray-300 text-gray-700 hover:bg-gray-50'
//                   : 'border-gray-200 text-gray-400 cursor-not-allowed'
//                   }`}
//               >
//                 Next
//               </button>
//             </nav>
//           </div>
//         )}
//       </div>
//       {showConfirmationDetails && confirmationData && (
//         <HoldConfirmationDetailsModal
//           data={confirmationData}
//           onClose={() => setShowConfirmationDetails(false)}
//           onConfirm={handleFinalConfirmation}
//         />
//       )}

//       {isModalOpen && (
//         <BookingDetailsModal
//           booking={selectedBooking}
//           onClose={handleCloseModal}
//           onCancelSuccess={handleCancelSuccess}
//         />
//       )}

//       <PackagesFooter />
//     </div>
//   );
// };

// export default MyBookingsPage;