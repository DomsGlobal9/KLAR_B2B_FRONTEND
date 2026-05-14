import React, { useState, useEffect } from 'react';
import { FaHotel, FaPlane, FaCar, FaInfoCircle, FaTimesCircle } from 'react-icons/fa';
import { formatRateComments, formatHotelImageUrl } from '@/utils/hotelUtils';
import { FaHotel, FaPlane, FaCar, FaInfoCircle, FaTimesCircle } from 'react-icons/fa';
import { formatRateComments, formatHotelImageUrl } from '@/utils/hotelUtils';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';
import Footer from '@/components/layout/Footer';
import Footer from '@/components/layout/Footer';
import { getFlightBookings, getFlightBookingsByBookingId, validateBooking } from '../../api/flightService.api';
import { getMyFlightBookings, getTripJackBooking, submitCancellation } from '../../api/flights.api';
import { getBookings, cancelBooking as cancelHotelBookingApi, getHotelBookingDetails } from '../../features/hotels/services/hotelBookingService';
import BookingCard from './bookingComponent/BookingCard';
import BookingDetailsModal from './bookingComponent/BookingDetailsModal';
import HoldConfirmationDetailsModal from './bookingComponent/HoldConfirmationDetailsModal';

// ============================================
// HOTEL TYPES & HELPER FUNCTIONS (from Part-2)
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
// HOTEL BOOKING CARD COMPONENT (from Part-2)
// ============================================
const hotelStatusConfig: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  CONFIRMED: { bg: 'bg-green-50', text: 'text-green-700', dot: 'bg-green-500', label: 'Confirmed' },
  CANCELLED: { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500', label: 'Cancelled' },
  PENDING: { bg: 'bg-yellow-50', text: 'text-yellow-700', dot: 'bg-yellow-500', label: 'Pending' },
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

const HotelBookingCard = ({ booking, onCancel, onViewDetails }: { booking: HotelBooking; onCancel: (b: HotelBooking) => void; onViewDetails: (b: HotelBooking) => void }) => {
  const s = getEffectiveHotelStatus(booking);

  const hotelName = booking.rateGainResponse?.body?.hotelName || booking.rateGainRequest?.BookReservation?.RoomSelection?.[0]?.Property?.Name || `Property ${booking.propertyCode}`;
  const roomType = booking.rateGainResponse?.body?.roomType || booking.rooms?.[0]?.roomType || 'Standard Room';

  const rateGainImage = booking.rateGainResponse?.body?.hotelImage || booking.rateGainResponse?.body?.imageUrl || booking.rateGainResponse?.body?.imageUrlPath;
  const imageUrl = rateGainImage ? formatHotelImageUrl(rateGainImage) : 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80';

  const paxCount = booking.rooms?.reduce((acc, r) => acc + (r.guests || 2), 0) || 2;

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
          <div className="space-y-1">
            <p className="text-[10px] text-gray-400 font-bold tracking-wider uppercase">Primary Guest</p>
            <p className="text-sm font-bold text-gray-900 capitalize truncate max-w-[140px]">
              {booking.guestName || 'Not Specified'}
            </p>
          </div>
          <div className="text-right space-y-1">
            <p className="text-[10px] text-gray-400 font-bold tracking-wider uppercase">Details</p>
            <p className="text-sm text-gray-700 font-bold">{booking.rooms?.length || 1} Room • {paxCount} {paxCount === 1 ? 'Guest' : 'Guests'}</p>
          </div>
        </div>

        <div className="bg-gray-50 rounded-xl p-3 mb-5 border border-gray-100 flex items-center justify-between shadow-inner">
          <div className="text-center w-[45%]">
            <p className="text-[10px] font-bold text-blue-600/70 uppercase tracking-widest mb-1">Check-in</p>
            <p className="font-bold text-gray-900 text-sm whitespace-nowrap">{formatDate(booking.checkIn)}</p>
          </div>
          <div className="w-[10%] flex justify-center">
            <div className="h-[2px] w-4 bg-gray-300 rounded-full"></div>
          </div>
          <div className="text-center w-[45%]">
            <p className="text-[10px] font-bold text-blue-600/70 uppercase tracking-widest mb-1">Check-out</p>
            <p className="font-bold text-gray-900 text-sm whitespace-nowrap">{formatDate(booking.checkOut)}</p>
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
                onClick={() => onCancel(booking)}
                className="flex justify-center items-center p-2.5 text-red-600 bg-red-50 hover:bg-red-600 hover:text-white rounded-xl transition-all font-medium group-hover:shadow-[0_4px_10px_rgba(220,38,38,0.2)]"
                title="Cancel Booking"
              >
                <FaTimesCircle size={18} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================
// HOTEL BOOKING DETAILS MODAL (from Part-2)
// ============================================
const HotelBookingDetailsModal = ({ booking, onClose, onCancel }: { booking: HotelBooking; onClose: () => void; onCancel: (b: HotelBooking) => void }) => {
  const s = getEffectiveHotelStatus(booking);

  const hotelName = booking.rateGainResponse?.body?.hotelName || booking.rateGainRequest?.BookReservation?.RoomSelection?.[0]?.Property?.Name || `Property ${booking.propertyCode}`;
  const rateGainImage = booking.rateGainResponse?.body?.hotelImage || booking.rateGainResponse?.body?.imageUrl || booking.rateGainResponse?.body?.imageUrlPath;
  const imageUrl = rateGainImage ? formatHotelImageUrl(rateGainImage) : 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80';
  const paxCount = booking.rooms?.reduce((acc, r) => acc + (r.guests || 2), 0) || 2;
  const guestName = booking.guestName || "Primary Guest";

  const travelerInfo = booking.rateGainRequest?.BookReservation?.RoomSelection?.[0]?.Guest?.[0] ||
    booking.rateGainRequest?.RoomSelection?.[0]?.Guest?.[0] ||
    booking.rateGainRequest?.Guest?.[0] ||
    {};
  const contactEmail = travelerInfo.Email || travelerInfo.email || 'N/A';
  const contactPhone = travelerInfo.Phone || travelerInfo.phone || 'N/A';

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
                <p className="text-xs text-gray-500 mt-1">{booking.rooms?.length || 1} Room • {paxCount} {paxCount === 1 ? 'Guest' : 'Guests'}</p>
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
              {booking.rooms?.map((room: any, idx: number) => (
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
        </div>

        <div className="p-5 border-t border-gray-100 bg-white flex gap-3">
          <button onClick={onClose} className="flex-1 py-3.5 px-4 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold rounded-xl transition-all shadow-sm">Close Dashboard</button>
          {booking.status === 'CONFIRMED' && (
            <button onClick={() => onCancel(booking)} className="flex-1 py-3.5 px-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg shadow-red-600/20 flex items-center justify-center gap-2">
              <FaTimesCircle /> Cancel Reservation
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================
// MAIN PAGE COMPONENT (Part-1 Flight UI preserved)
// ============================================
const MyBookingsPage = () => {
  // State from Part-1 (flight)
  // State from Part-1 (flight)
  const [mainTab, setMainTab] = useState('flight');
  const [subTab, setSubTab] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [showConfirmationDetails, setShowConfirmationDetails] = useState(false);
  const [confirmationData, setConfirmationData] = useState(null);

  // Additional state for Hotel & Cab (from Part-2)
  const [hotelBookings, setHotelBookings] = useState<HotelBooking[]>([]);
  const [showHotelCancelDialog, setShowHotelCancelDialog] = useState(false);
  const [isHotelCancelling, setIsHotelCancelling] = useState(false);

  // Main tabs (Flight + Hotel + Cab)
  // Additional state for Hotel & Cab (from Part-2)
  const [hotelBookings, setHotelBookings] = useState<HotelBooking[]>([]);
  const [showHotelCancelDialog, setShowHotelCancelDialog] = useState(false);
  const [isHotelCancelling, setIsHotelCancelling] = useState(false);

  // Main tabs (Flight + Hotel + Cab)
  const mainTabs = [
    { id: 'hotel', label: 'Hotel Bookings', icon: '🏨' },
    { id: 'flight', label: 'Flight Bookings', icon: '✈️' },
    { id: 'cab', label: 'Cab Bookings', icon: '🚕' }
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

  // Fetch flight bookings (from Part-1 - EXACT same logic)
  // Fetch flight bookings (from Part-1 - EXACT same logic)
  useEffect(() => {
    const fetchFlightBookings = async () => {
      if (mainTab !== 'flight') return;

      setLoading(true);
      setError(null);

      try {
        const token = localStorage.getItem('authToken');
        const bookingDetailsResponse = sessionStorage.getItem('bookingDetailsResponse');
        let userId = '';

        if (bookingDetailsResponse) {
          try {
            const parsedData = JSON.parse(bookingDetailsResponse);
            userId = parsedData?.userId || parsedData?.data?.userId || parsedData?.user?.id || '';
          } catch (parseError) {
            console.error('Error parsing bookingDetailsResponse:', parseError);
          }
        }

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
      // Cab bookings - placeholder
      setLoading(false);
    }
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
      // Cab bookings - placeholder
      setLoading(false);
    }
  }, [mainTab]);

  // Hotel bookings array (from Part-1 pattern)
  const hotelBookingsList = hotelBookings;
  // Hotel bookings array (from Part-1 pattern)
  const hotelBookingsList = hotelBookings;

  // Handlers from Part-1 (EXACT same)
  // Handlers from Part-1 (EXACT same)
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

  const handleConfirmBooking = async (booking, validationResponse) => {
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

  // Filter functions from Part-1 (adapted for multiple tabs)
  // Filter functions from Part-1 (adapted for multiple tabs)
  const getFilteredBookings = () => {
    if (mainTab === 'hotel') return hotelBookingsList;
    if (mainTab === 'cab') return []; // Cab placeholder
    if (mainTab === 'hotel') return hotelBookingsList;
    if (mainTab === 'cab') return []; // Cab placeholder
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
        all: hotelBookingsList.length || 0,
        initiated: 0,
        hold: 0,
        upcoming: hotelBookingsList.filter(b => b.status === 'CONFIRMED').length || 0,
        past: 0,
        cancelled: hotelBookingsList.filter(b => b.status === 'CANCELLED').length || 0,
      };
    }
    if (mainTab === 'cab') return { all: 0, initiated: 0, hold: 0, upcoming: 0, past: 0, cancelled: 0 };
    if (mainTab === 'hotel') {
      return {
        all: hotelBookingsList.length || 0,
        initiated: 0,
        hold: 0,
        upcoming: hotelBookingsList.filter(b => b.status === 'CONFIRMED').length || 0,
        past: 0,
        cancelled: hotelBookingsList.filter(b => b.status === 'CANCELLED').length || 0,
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

  // View details handler (from Part-1 for flight, adapted for hotel)
  // View details handler (from Part-1 for flight, adapted for hotel)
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

  // Hotel cancel handler
  const handleHotelCancel = (booking: HotelBooking) => {
    setSelectedBooking(booking);
    setShowHotelCancelDialog(true);
  };

  const handleHotelCancelConfirm = async () => {
    if (!selectedBooking) return;
    setIsHotelCancelling(true);
    try {
      const cancelData = {
        ConfirmationNumber: selectedBooking.confirmationNumber,
        ReservationId: selectedBooking.reservationId
      };
      await cancelHotelBookingApi(cancelData);
      setHotelBookings(prev => prev.map(b =>
        b._id === selectedBooking._id ? { ...b, status: 'CANCELLED' } : b
      ));
      alert("Hotel booking cancelled successfully!");
    } catch (err: any) {
      console.error('Error cancelling hotel:', err);
      alert(err.message || 'Failed to cancel hotel booking');
    } finally {
      setIsHotelCancelling(false);
      setShowHotelCancelDialog(false);
    }
  };

  // Hotel cancel handler
  const handleHotelCancel = (booking: HotelBooking) => {
    setSelectedBooking(booking);
    setShowHotelCancelDialog(true);
  };

  const handleHotelCancelConfirm = async () => {
    if (!selectedBooking) return;
    setIsHotelCancelling(true);
    try {
      const cancelData = {
        ConfirmationNumber: selectedBooking.confirmationNumber,
        ReservationId: selectedBooking.reservationId
      };
      await cancelHotelBookingApi(cancelData);
      setHotelBookings(prev => prev.map(b =>
        b._id === selectedBooking._id ? { ...b, status: 'CANCELLED' } : b
      ));
      alert("Hotel booking cancelled successfully!");
    } catch (err: any) {
      console.error('Error cancelling hotel:', err);
      alert(err.message || 'Failed to cancel hotel booking');
    } finally {
      setIsHotelCancelling(false);
      setShowHotelCancelDialog(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <PackagesHeader activeService="flights" />

      <div className="flex-1 container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mt-30">My Bookings</h1>
          <p className="text-sm text-gray-500 mt-1">Manage and track all your flight bookings</p>
        </div>

        {/* Main Tabs - EXACT UI from Part-1 with Cab added */}
        {/* Main Tabs - EXACT UI from Part-1 with Cab added */}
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

        {/* Sub Tabs - EXACT UI from Part-1 */}
        {/* Sub Tabs - EXACT UI from Part-1 */}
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
                  {counts[tab.id] > 0 && (
                    <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${subTab === tab.id
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-gray-100 text-gray-600'
                      }`}>
                      {counts[tab.id]}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Loading State - EXACT from Part-1 */}
        {/* Loading State - EXACT from Part-1 */}
        {loading && mainTab === 'flight' && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600">Loading your flight bookings...</p>
          </div>
        )}

        {loading && mainTab === 'hotel' && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600">Loading your hotel bookings...</p>
          </div>
        )}

        {/* Error State - EXACT from Part-1 */}
        {loading && mainTab === 'hotel' && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600">Loading your hotel bookings...</p>
          </div>
        )}

        {/* Error State - EXACT from Part-1 */}
        {error && mainTab === 'flight' && (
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

        {/* Bookings Display - Flight uses Part-1 components, Hotel uses Part-2 components */}
        {/* Bookings Display - Flight uses Part-1 components, Hotel uses Part-2 components */}
        {!loading && !error && (
          <>
            {filteredBookings.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {mainTab === 'flight' && filteredBookings.map((booking) => (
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
                  />
                ))}
                {mainTab === 'cab' && (
                  <div className="col-span-full text-center py-12 bg-white rounded-lg">
                    <div className="text-6xl mb-4">🚕</div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Cab Bookings Coming Soon</h3>
                    <p className="text-gray-600">Cab booking management will be available shortly.</p>
                  </div>
                )}
                {mainTab === 'hotel' && filteredBookings.map((booking) => (
                  <HotelBookingCard
                    key={booking._id}
                    booking={booking}
                    onViewDetails={handleViewDetails}
                    onCancel={handleHotelCancel}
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
                      : subTab === 'all' ? "You don't have any flight bookings yet. Start planning your next trip!" :
                        subTab === 'upcoming' ? "You don't have any upcoming flight bookings." :
                          subTab === 'past' ? "You don't have any past flight bookings." :
                            "You don't have any cancelled flight bookings."
                    : mainTab === 'cab'
                      ? "You don't have any cab bookings yet."
                      : subTab === 'all' ? "You don't have any flight bookings yet. Start planning your next trip!" :
                        subTab === 'upcoming' ? "You don't have any upcoming flight bookings." :
                          subTab === 'past' ? "You don't have any past flight bookings." :
                            "You don't have any cancelled flight bookings."
                  }
                </p>
                <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  Browse {mainTab === 'hotel' ? 'Hotels' : mainTab === 'cab' ? 'Cabs' : 'Flights'}
                  Browse {mainTab === 'hotel' ? 'Hotels' : mainTab === 'cab' ? 'Cabs' : 'Flights'}
                </button>
              </div>
            )}
          </>
        )}

        {/* Pagination - EXACT from Part-1 */}
        {/* Pagination - EXACT from Part-1 */}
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

      {/* Modals - Flight uses Part-1 components */}

      {/* Modals - Flight uses Part-1 components */}
      {showConfirmationDetails && confirmationData && (
        <HoldConfirmationDetailsModal
          data={confirmationData}
          onClose={() => setShowConfirmationDetails(false)}
          onConfirm={handleFinalConfirmation}
        />
      )}

      {isModalOpen && selectedBooking && mainTab === 'flight' && (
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
              <p className="text-gray-500 mb-1 text-sm">You are about to cancel your hotel booking</p>
              <p className="text-xs text-red-500 mb-6 font-medium">⚠️ This action cannot be undone and may incur charges.</p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={handleHotelCancelConfirm}
                  disabled={isHotelCancelling}
                  className={`px-6 py-2.5 rounded-lg font-semibold text-sm transition-all ${isHotelCancelling ? 'bg-red-300 text-white cursor-not-allowed' : 'bg-red-600 text-white hover:bg-red-700'}`}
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

      {isModalOpen && selectedBooking && mainTab === 'hotel' && (
        <HotelBookingDetailsModal
          booking={selectedBooking}
          onClose={handleCloseModal}
          onCancel={handleHotelCancel}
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
              <p className="text-gray-500 mb-1 text-sm">You are about to cancel your hotel booking</p>
              <p className="text-xs text-red-500 mb-6 font-medium">⚠️ This action cannot be undone and may incur charges.</p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={handleHotelCancelConfirm}
                  disabled={isHotelCancelling}
                  className={`px-6 py-2.5 rounded-lg font-semibold text-sm transition-all ${isHotelCancelling ? 'bg-red-300 text-white cursor-not-allowed' : 'bg-red-600 text-white hover:bg-red-700'}`}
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

      <PackagesFooter />
      <Footer />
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