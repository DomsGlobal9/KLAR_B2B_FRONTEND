import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaHotel, FaUser, FaInfoCircle, FaMapMarkerAlt, FaTimesCircle } from 'react-icons/fa';
import { formatRateComments } from '@/utils/hotelUtils';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import { getBookings, cancelBooking } from '../../features/hotels/services/hotelBookingService';

// ─── Types ──────────────────────────────────────────
interface Booking {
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

type TabFilter = 'ALL' | 'CONFIRMED' | 'CANCELLED';

// ─── Helpers ────────────────────────────────────────
const formatDate = (dateStr: string) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const getNights = (checkIn: string, checkOut: string) => {
  if (!checkIn || !checkOut) return 0;
  const diff = new Date(checkOut).getTime() - new Date(checkIn).getTime();
  return Math.max(Math.ceil(diff / 86400000), 1);
};

const statusConfig: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  CONFIRMED: { bg: 'bg-green-50', text: 'text-green-700', dot: 'bg-green-500', label: 'Confirmed' },
  CANCELLED: { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500', label: 'Cancelled' },
  PENDING: { bg: 'bg-yellow-50', text: 'text-yellow-700', dot: 'bg-yellow-500', label: 'Pending' },
  FAILED: { bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400', label: 'Failed' },
};

// ─── Cancel Confirmation Dialog ─────────────────────
const CancelDialog = ({
  booking,
  onConfirm,
  onClose,
  isLoading,
}: {
  booking: Booking;
  onConfirm: () => void;
  onClose: () => void;
  isLoading: boolean;
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={!isLoading ? onClose : undefined} />
    <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-fade-in-up">
      {/* Close */}
      {!isLoading && (
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}

      <div className="text-center">
        {/* Warning icon */}
        <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
          <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>

        <h3 className="text-xl font-bold text-gray-900 mb-2">Cancel Booking?</h3>
        <p className="text-gray-500 mb-1 text-sm">You are about to cancel your hotel booking:</p>

        {/* Booking summary */}
        <div className="bg-gray-50 rounded-lg p-4 my-4 text-left text-sm space-y-1">
          <p><span className="text-gray-500">Confirmation #:</span> <span className="font-semibold">{booking.confirmationNumber}</span></p>
          {booking.guestName && <p><span className="text-gray-500">Guest:</span> <span className="font-semibold">{booking.guestName}</span></p>}
          <p><span className="text-gray-500">Stay:</span> <span className="font-semibold">{formatDate(booking.checkIn)} → {formatDate(booking.checkOut)}</span></p>
          <p><span className="text-gray-500">Amount:</span> <span className="font-semibold">{booking.currencyCode} {booking.totalAmount?.toLocaleString()}</span></p>
        </div>

        <p className="text-xs text-red-500 mb-6">This action cannot be undone. Cancellation charges may apply.</p>

        {/* Buttons */}
        <div className="flex gap-3 justify-center">
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={`px-6 py-2.5 rounded-lg font-semibold text-sm transition-all ${isLoading
              ? 'bg-red-300 text-white cursor-not-allowed'
              : 'bg-red-600 text-white hover:bg-red-700 active:scale-95'
              }`}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Cancelling...
              </span>
            ) : (
              'Yes, Cancel Booking'
            )}
          </button>
          {!isLoading && (
            <button
              onClick={onClose}
              className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-semibold text-sm hover:bg-gray-50 transition-colors active:scale-95"
            >
              Keep Booking
            </button>
          )}
        </div>
      </div>
    </div>
  </div>
);

// ─── Success Dialog ─────────────────────────────────
const SuccessDialog = ({
  result,
  onClose,
}: {
  result: any;
  onClose: () => void;
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
    <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-fade-in-up">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
          <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Booking Cancelled</h3>
        <p className="text-gray-500 text-sm mb-4">Your hotel booking has been successfully cancelled.</p>

        {result?.body?.cancellationNumber && (
          <div className="bg-gray-50 rounded-lg p-3 mb-4 text-sm">
            <span className="text-gray-500">Cancellation #: </span>
            <span className="font-bold text-gray-900">{result.body.cancellationNumber}</span>
          </div>
        )}

        <button
          onClick={onClose}
          className="px-6 py-2.5 bg-[#2c3e91] text-white rounded-lg font-semibold text-sm hover:bg-[#1e1e6e] transition-colors active:scale-95"
        >
          Done
        </button>
      </div>
    </div>
  </div>
);

// ─── Booking Card ───────────────────────────────────
const BookingCard = ({
  booking,
  onCancel,
  onViewDetails,
}: {
  booking: Booking;
  onCancel: (b: Booking) => void;
  onViewDetails: (b: Booking) => void;
}) => {
  const s = statusConfig[booking.status] || statusConfig.PENDING;
  const nights = getNights(booking.checkIn, booking.checkOut);
  const hotelName = booking.rateGainResponse?.body?.hotelName || `Property ${booking.propertyCode}`;
  const roomType = booking.rateGainResponse?.body?.roomType || booking.rooms?.[0]?.roomType || '—';

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      <div className="p-5 md:p-6">
        {/* Header row */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-gray-900 truncate">{hotelName}</h3>
            <p className="text-xs text-gray-400 mt-0.5 font-mono">Conf# {booking.confirmationNumber}</p>
          </div>
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${s?.bg || 'bg-gray-50'} ${s?.text || 'text-gray-600'}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${s?.dot || 'bg-gray-400'}`} />
            {s?.label || 'Unknown'}
          </span>
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div>
            <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Check-in</p>
            <p className="text-sm font-semibold text-gray-900">{formatDate(booking.checkIn)}</p>
          </div>
          <div>
            <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Check-out</p>
            <p className="text-sm font-semibold text-gray-900">{formatDate(booking.checkOut)}</p>
          </div>
          <div>
            <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Duration</p>
            <p className="text-sm font-semibold text-gray-900">{nights} Night{nights !== 1 ? 's' : ''}</p>
          </div>
          <div>
            <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Total</p>
            <p className="text-sm font-bold text-blue-700">{booking.currencyCode} {booking.totalAmount?.toLocaleString()}</p>
          </div>
        </div>

        {/* Tags + Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-100">
          <div className="flex flex-wrap gap-2">
            {booking.guestName && (
              <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-md">👤 {booking.guestName}</span>
            )}
            <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-md">🏨 {roomType}</span>
            <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-md">
              📅 Booked {formatDate(booking.createdAt)}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <button
              onClick={() => onViewDetails(booking)}
              className="px-4 py-2 text-xs font-bold text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <FaInfoCircle size={12} /> View Details
            </button>
            {booking.status === 'CONFIRMED' && (
              <button
                onClick={() => onCancel(booking)}
                className="px-4 py-2 text-xs font-bold border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors active:scale-95"
              >
                Cancel Booking
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Main Page ──────────────────────────────────────
const MyBookingsPage = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<TabFilter>('ALL');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  // Cancel flow state
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelResult, setCancelResult] = useState<any>(null);

  // Fetch bookings
  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getBookings();
      setBookings(data?.body?.bookings || []);
    } catch (err: any) {
      console.error('Failed to fetch bookings:', err);
      setError(err.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // Filter by tab
  const filtered = tab === 'ALL' ? bookings : bookings.filter((b) => b.status === tab);

  const counts = {
    ALL: bookings.length,
    CONFIRMED: bookings.filter((b) => b.status === 'CONFIRMED').length,
    CANCELLED: bookings.filter((b) => b.status === 'CANCELLED').length,
  };

  // Cancel handler
  const handleCancelConfirm = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const result = await cancelBooking({
        ConfirmationNumber: cancelTarget.confirmationNumber,
        ReservationId: cancelTarget.reservationId,
        PropertyCode: cancelTarget.propertyCode,
        BrandCode: cancelTarget.rateGainRequest?.BookReservation?.BrandCode
          || cancelTarget.rateGainResponse?.body?.brandCode
          || cancelTarget.rateGainResponse?.body?.BrandCode
          || cancelTarget.propertyCode
          || "N/A",
      });
      setCancelResult(result);
      // Update local state
      setBookings((prev) =>
        prev.map((b) => (b._id === cancelTarget._id ? { ...b, status: 'CANCELLED' as const } : b))
      );
    } catch (err: any) {
      alert(err.message || 'Cancellation failed. Please try again.');
    } finally {
      setCancelling(false);
      setCancelTarget(null);
    }
  };

  // Tab buttons
  const tabs: { key: TabFilter; label: string }[] = [
    { key: 'ALL', label: 'All Bookings' },
    { key: 'CONFIRMED', label: 'Confirmed' },
    { key: 'CANCELLED', label: 'Cancelled' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 pt-20">
      <PackagesHeader activeService="hotels" />

      <div className="flex-1 container mx-auto px-4 py-8 max-w-5xl">
        {/* Page Title */}
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">My Bookings</h1>
          <p className="text-sm text-gray-500 mt-1">Manage and track all your hotel bookings</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-xl p-1 shadow-sm border border-gray-200 mb-6 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 min-w-[120px] px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${tab === t.key
                ? 'bg-[#2c3e91] text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-100'
                }`}
            >
              {t.label}
              <span
                className={`ml-2 px-2 py-0.5 rounded-full text-xs ${tab === t.key ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
                  }`}
              >
                {counts[t.key]}
              </span>
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <svg className="w-10 h-10 text-[#2c3e91] animate-spin mb-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <p className="text-gray-500 text-sm">Loading bookings...</p>
          </div>
        ) : error ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <div className="text-5xl mb-4">⚠️</div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Something went wrong</h3>
            <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">{error}</p>
            <button
              onClick={fetchBookings}
              className="px-6 py-2.5 bg-[#2c3e91] text-white rounded-lg font-semibold text-sm hover:bg-[#1e1e6e] transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <div className="text-5xl mb-4">📅</div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              {tab === 'ALL' ? 'No bookings yet' : `No ${tab.toLowerCase()} bookings`}
            </h3>
            <p className="text-gray-500 text-sm mb-6">
              {tab === 'ALL'
                ? "You haven't made any bookings yet. Start planning your next trip!"
                : `You don't have any ${tab.toLowerCase()} bookings at the moment.`}
            </p>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-6 py-2.5 bg-[#2c3e91] text-white rounded-lg font-semibold text-sm hover:bg-[#1e1e6e] transition-colors"
            >
              Browse Hotels
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((b) => (
              <BookingCard key={b._id} booking={b} onCancel={setCancelTarget} onViewDetails={setSelectedBooking} />
            ))}
          </div>
        )}
      </div>

      {/* Cancel confirmation dialog */}
      {cancelTarget && (
        <CancelDialog
          booking={cancelTarget}
          onConfirm={handleCancelConfirm}
          onClose={() => setCancelTarget(null)}
          isLoading={cancelling}
        />
      )}

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedBooking(null)}></div>
          <div className="relative bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b flex justify-between items-center bg-gray-50">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <FaInfoCircle className="text-blue-600" /> Booking Details
              </h2>
              <button
                onClick={() => setSelectedBooking(null)}
                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
              >
                <FaTimesCircle className="text-gray-400" size={20} />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-8">
              {/* Hotel Header */}
              <div className="bg-blue-50/50 p-4 rounded-2xl flex items-center gap-4 border border-blue-100/50">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                  <FaHotel className="text-blue-600 text-xl" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">{selectedBooking.propertyCode}</h3>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <FaMapMarkerAlt size={10} /> Property ID: {selectedBooking.propertyId}
                  </div>
                </div>
                <div className="ml-auto">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${statusConfig[selectedBooking.status]?.bg || 'bg-gray-100'} ${statusConfig[selectedBooking.status]?.text || 'text-gray-600'}`}>
                    {statusConfig[selectedBooking.status]?.label || selectedBooking.status}
                  </span>
                </div>
              </div>

              {/* Timing Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Check-In</p>
                  <p className="text-lg font-bold">{formatDate(selectedBooking.checkIn)}</p>
                  <p className="text-xs text-gray-500">Standard Check-in Time</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Check-Out</p>
                  <p className="text-lg font-bold">{formatDate(selectedBooking.checkOut)}</p>
                  <p className="text-xs text-gray-500">Standard Check-out Time</p>
                </div>
              </div>

              {/* Room Details */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-gray-900 border-l-4 border-blue-600 pl-3">Room Information</h4>
                <div className="grid gap-3">
                  {selectedBooking.rooms?.map((room: any, idx: number) => (
                    <div key={idx} className="p-4 border border-gray-100 rounded-2xl bg-white shadow-sm flex items-center justify-between">
                      <div>
                        <p className="font-bold text-gray-900">{room.roomType || 'Standard Room'}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-2 mt-1">
                          <FaUser size={10} /> {room.guests || 2} Adults
                        </p>
                      </div>
                      <p className="font-bold text-blue-600">
                        {selectedBooking.currencyCode} {room.price?.toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pricing Breakdown */}
              <div className="p-6 bg-gray-900 text-white rounded-3xl shadow-lg">
                <h4 className="text-xs font-bold text-gray-400 uppercase mb-4 trekking-wider">Pricing Summary</h4>
                <div className="space-y-2 pb-4 border-b border-gray-800">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Room Total</span>
                    <span>{selectedBooking.currencyCode} {selectedBooking.totalAmount?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-start text-sm">
                    <span className="text-gray-400">Taxes & Fees</span>
                    <div className="text-right flex flex-col items-end">
                      {(() => {
                        const taxes = selectedBooking.rateGainResponse?.body?.taxesInfo?.taxes || [];
                        const excludedTaxes = taxes.filter((t: any) => t.included === false || t.included === 'false' || t.included === 0);
                        
                        if (excludedTaxes.length > 0) {
                          return (
                            <>
                              <span className="text-green-400 uppercase text-[10px] font-bold">Paid on Website</span>
                              {excludedTaxes.map((t: any, idx: number) => (
                                <p key={idx} className="text-[9px] text-gray-500">
                                  {t.description || 'Tax'}: {selectedBooking.currencyCode} {t.amount?.toLocaleString()}
                                </p>
                              ))}
                            </>
                          );
                        }
                        return <span className="text-green-400 uppercase text-[10px] font-bold">Included</span>;
                      })()}
                    </div>
                  </div>
                </div>
                <div className="flex justify-between items-center pt-4">
                  <span className="font-bold text-lg">Total Paid</span>
                  <span className="text-2xl font-bold text-blue-400">
                    {selectedBooking.currencyCode} {selectedBooking.totalAmount?.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Standard Procedures & Policies */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-gray-900 border-l-4 border-[#2c3e91] pl-3 uppercase tracking-wider">Standard Procedures</h4>
                
                {/* Rate Details & Policies from API */}
                {selectedBooking.rooms?.some((r: any) => r.rateComments) && (
                  <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl text-[13px] text-amber-900 whitespace-pre-line leading-relaxed shadow-sm">
                    <p className="text-[10px] font-black text-amber-800 uppercase mb-2 tracking-widest flex items-center gap-1.5">
                      <FaInfoCircle size={10} className="text-amber-600" /> Important Rate Policies & Taxes
                    </p>
                    {selectedBooking.rooms.map((room: any, idx: number) => room.rateComments && (
                      <div key={idx} className={selectedBooking.rooms.length > 1 ? "mb-4 last:mb-0 pb-4 last:pb-0 border-b last:border-0 border-amber-200" : ""}>
                        {selectedBooking.rooms.length > 1 && (
                          <p className="text-[9px] font-bold text-amber-800 uppercase mb-1">Room {idx + 1}: {room.roomType}</p>
                        )}
                        <ul className="space-y-1 ml-4 list-disc">
                          {formatRateComments(room.rateComments).map((comment: string, i: number) => (
                            <li key={i}>{comment}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}

                <ul className="space-y-2 text-xs text-gray-600 pl-4 list-disc">
                  <li>Carry a valid government-issued ID for check-in.</li>
                  <li>Incidental charges must be settled directly with the hotel.</li>
                  <li>Check-in: {selectedBooking.checkIn} | Check-out: {selectedBooking.checkOut}</li>
                </ul>
              </div>

              {/* RateGain Meta */}
              <div className="text-[10px] text-gray-400 text-center space-y-1 bg-gray-50/50 py-3 rounded-2xl border border-dashed border-gray-200">
                <p>Confirmation: {selectedBooking.confirmationNumber}</p>
                <p>RateGain ResID: {selectedBooking.reservationId}</p>
                <p>Booking Created: {new Date(selectedBooking.createdAt).toLocaleString()}</p>
              </div>
            </div>

            <div className="p-6 border-t flex gap-3">
              <button
                onClick={() => setSelectedBooking(null)}
                className="flex-grow py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors"
              >
                Close
              </button>
              {selectedBooking.status?.toUpperCase() === 'CONFIRMED' && (
                <button
                  onClick={() => {
                    setCancelTarget(selectedBooking);
                    setSelectedBooking(null);
                  }}
                  className="flex-grow py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors shadow-lg shadow-red-200"
                >
                  Cancel Reservation
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Success dialog */}
      {cancelResult && (
        <SuccessDialog result={cancelResult} onClose={() => setCancelResult(null)} />
      )}

      {/* Inline CSS for animation */}
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.3s ease-out;
        }
      `}</style>


    </div>
  );
};

export default MyBookingsPage;