import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/authentication/hooks/useAuth';
import { ROUTES } from '@/routes/routes.config';
import { FaHotel, FaInfoCircle, FaTimesCircle, FaCar, FaClock, FaMapMarkerAlt, FaUser, FaPhoneAlt, FaEnvelope, FaPlane } from 'react-icons/fa';
import { formatRateComments, formatHotelImageUrl } from '@/utils/hotelUtils';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import Footer from '@/components/layout/Footer';
import { getMyFlightBookings, getTripJackBooking, submitCancellation } from '../../api/flights.api';
import { getBookings, cancelBooking as cancelHotelBookingApi, getHotelBookingDetails, getModificationPolicy, commitBooking as confirmHotelBookingApi } from '../../features/hotels/services/hotelBookingService';

import { getMyCabBookings, cancelCabBooking as cancelCabBookingApi, getCabAmendmentCharges } from '@/api/cabs.api';

// ─── Hotel Types ─────────────────────────────────────
interface HotelBooking {
  _id: string;
  confirmationNumber: string;
  reservationId: string;
  propertyId: string;
  propertyCode: string;
  status: 'CONFIRMED' | 'CANCELLED' | 'PENDING' | 'FAILED' | 'HELD';
  checkIn: string;
  checkOut: string;
  totalAmount: number;
  currencyCode: string;
  guestName?: string;
  hotelName?: string;
  roomType?: string;
  images?: string[];
  rooms: any[];
  createdAt: string;
  rateGainRequest?: any;
  rateGainResponse?: any;
  tripJackRequest?: any;
  tripJackResponse?: any;
}

// Helper function to get status color
const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    confirmed: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-blue-100 text-blue-800',
    cancelled: 'bg-red-100 text-red-800',
    success: 'bg-green-100 text-green-800'
  };
  return colors[status?.toLowerCase() || ''] || 'bg-gray-100 text-gray-800';
};

const getTypeIcon = () => {
  return '✈️';
};

const formatDate = (dateString: string | number | Date) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
};

const formatDateTime = (dateTimeString: string) => {
  if (!dateTimeString) return 'N/A';
  return new Date(dateTimeString).toLocaleString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const getPassengerNames = (travellerInfo: any[]) => {
  if (!travellerInfo || travellerInfo.length === 0) return 'N/A';
  return travellerInfo.map((t: any) => `${t.ti || ''} ${t.fN || ''} ${t.lN || ''}`.trim()).join(', ');
};

const getContactInfo = (deliveryInfo: any) => {
  if (!deliveryInfo) return { email: 'N/A', phone: 'N/A' };
  return {
    email: deliveryInfo.emails?.[0] || 'N/A',
    phone: deliveryInfo.contacts?.[0] || 'N/A'
  };
};

const formatDuration = (minutes: number) => {
  if (!minutes) return 'N/A';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
};

// ─── Flight Booking Details Modal Component ─────────
const FlightBookingDetailsModal = ({ booking, onClose, onCancelSuccess }: { booking: any; onClose: () => void; onCancelSuccess: (id: string) => void }) => {
  const [loadingDetails] = useState(false);
  const [showCancellationModal, setShowCancellationModal] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancellationError, setCancellationError] = useState(null);

  if (!booking) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-4xl w-full p-12 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">Loading booking details...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          {/* Modal Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Flight Booking Details</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Modal Content */}
          <div className="p-6">
            {loadingDetails ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-gray-600">Loading booking details...</p>
              </div>
            ) : (
              <>
                {/* Image */}
                <div className="relative h-64 rounded-lg overflow-hidden mb-6">
                  <img
                    src={'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=500'}
                    alt="Flight"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-sm font-semibold shadow-md flex items-center gap-1">
                    <span>{getTypeIcon()}</span>
                    <span className="text-gray-800">Flight</span>
                  </div>
                  <div className="absolute top-3 right-3">
                    <span className={`inline-block px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm ${getStatusColor(order?.status || booking?.status)}`}>
                      {order?.status || booking?.status || 'Unknown'}
                    </span>
                  </div>
                </div>

                {/* Basic Info */}
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Flight Booking</h3>
                  <p className="text-gray-600 mb-1">Passenger: {passengerNames}</p>
                  <p className="text-sm text-gray-500">Booking ID: {order?.bookingId || booking?.bookingId}</p>
                  <p className="text-sm text-gray-500">Booked on: {formatDateTime(order?.createdOn || booking?.bookingDate)}</p>
                </div>

                {/* Flight Details */}
                {tripInfos.length > 0 && tripInfos.map((trip: any, tripIndex: number) => (
                  <div key={tripIndex} className="mb-6">
                    <h4 className="font-semibold text-gray-900 mb-3">Flight {tripIndex + 1}</h4>
                    {trip.sI && trip.sI.map((segment: any, segIndex: number) => (
                      <div key={segIndex} className="bg-blue-50 p-4 rounded-lg mb-3">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-lg">{segment.fD?.aI?.code} {segment.fD?.fN}</span>
                            <span className="text-sm text-gray-600">({segment.fD?.aI?.name})</span>
                          </div>
                          <span className="text-sm bg-white px-2 py-1 rounded">
                            Aircraft: {segment.fD?.eT}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <p className="text-xs text-gray-500">Departure</p>
                            <p className="font-semibold">{formatDateTime(segment.dt)}</p>
                            <p className="text-sm">{segment.da?.city} ({segment.da?.code})</p>
                            <p className="text-xs text-gray-600">Terminal: {segment.da?.terminal || 'N/A'}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-xs text-gray-500">Duration</p>
                            <p className="font-semibold text-blue-600">{formatDuration(segment.duration)}</p>
                            <p className="text-xs text-gray-500">Stops: {segment.stops}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Arrival</p>
                            <p className="font-semibold">{formatDateTime(segment.at)}</p>
                            <p className="text-sm">{segment.aa?.city} ({segment.aa?.code})</p>
                            <p className="text-xs text-gray-600">Terminal: {segment.aa?.terminal || 'N/A'}</p>
                          </div>
                        </div>

                        {/* PNR Details */}
                        {travellerInfos.map((traveller: any, tIndex: number) => (
                          traveller.pnrDetails && Object.entries(traveller.pnrDetails).map(([route, pnr]) => (
                            route.includes(segment.da?.code || '') && route.includes(segment.aa?.code || '') && (
                              <div key={tIndex} className="mt-2 pt-2 border-t border-blue-200">
                                <p className="text-xs">
                                  <span className="font-semibold">PNR:</span> {pnr as string}
                                </p>
                              </div>
                            )
                          ))
                        ))}
                      </div>
                    ))}
                  </div>
                ))}

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-xs text-gray-500">Booking ID</p>
                    <p className="font-semibold">{order?.bookingId || booking?.bookingId}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-xs text-gray-500">Status</p>
                    <p className={`font-semibold capitalize ${getStatusColor(order?.status || booking?.status)}`}>
                      {order?.status || booking?.status || 'Unknown'}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-xs text-gray-500">Number of Passengers</p>
                    <p className="font-semibold">{travellerInfos?.length || 0} Passenger(s)</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-xs text-gray-500">Contact Email</p>
                    <p className="font-semibold truncate">{contactInfo.email}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-xs text-gray-500">Contact Phone</p>
                    <p className="font-semibold">{contactInfo.phone}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg col-span-2">
                    <p className="text-xs text-gray-500">Total Price</p>
                    <p className="font-semibold text-lg text-green-600">₹ {totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 border-t border-gray-200 pt-6">
                  <button
                    onClick={onClose}
                    className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                  >
                    Close
                  </button>
                  {(order?.status?.toLowerCase() === 'success' || booking?.status?.toLowerCase() === 'confirmed' || booking?.status?.toLowerCase() === 'pending') && (
                    <button
                      onClick={handleShowCancellation}
                      disabled={isCancelling}
                      className="flex-1 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isCancelling ? 'Processing...' : 'Cancel'}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Cancellation Modal */}
        {showCancellationModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
            <div className="bg-white rounded-xl max-w-md w-full">
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Cancel Booking</h3>

                {cancellationError ? (
                  <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg border border-red-200">
                    <p className="font-medium">Error:</p>
                    <p className="text-sm">{cancellationError}</p>
                  </div>
                ) : (
                  <>
                    {/* Cancellation Message */}
                    <div className="mb-6">
                      <p className="text-gray-600 mb-3">Are you sure you want to cancel this booking?</p>
                      <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                        <p className="text-sm text-yellow-800 font-medium">
                          ⚠️ Please note: Cancellation charges may apply. This action cannot be undone.
                        </p>
                      </div>
                    </div>

                    {/* Confirmation Checkbox */}
                    <label className="flex items-start gap-2 mb-6 cursor-pointer">
                      <input
                        type="checkbox"
                        className="mt-1 rounded text-red-600 focus:ring-red-500"
                        checked={cancellationConfirmed}
                        onChange={(e) => setCancellationConfirmed(e.target.checked)}
                      />
                      <span className="text-sm text-gray-600">
                        I understand that cancelling this booking will incur charges as per the cancellation policy and may not be reversible.
                      </span>
                    </label>
                  </>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowCancellationModal(false);
                      setCancellationError(null);
                      setCancellationConfirmed(false);
                    }}
                    disabled={isCancelling}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleCancelBooking}
                    disabled={isCancelling || (!cancellationConfirmed && !cancellationError) || !!cancellationError}
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {isCancelling ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Cancelling...
                      </>
                    ) : (
                      'Confirm Cancellation'
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
// ─── Hotel Helper Components ───────────────────────
const hotelStatusConfig: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  CONFIRMED: { bg: 'bg-green-50', text: 'text-green-700', dot: 'bg-green-500', label: 'Confirmed' },
  CANCELLED: { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500', label: 'Cancelled' },
  PENDING: { bg: 'bg-yellow-50', text: 'text-yellow-700', dot: 'bg-yellow-500', label: 'Pending' },
  FAILED: { bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400', label: 'Failed' },
  HELD: { bg: 'bg-purple-50', text: 'text-purple-700', dot: 'bg-purple-500', label: 'On Hold' },
};

const HotelCancelDialog = ({
  booking,
  onConfirm,
  onClose,
  isLoading,
}: {
  booking: HotelBooking;
  onConfirm: () => void;
  onClose: () => void;
  isLoading: boolean;
}) => (
  <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={!isLoading ? onClose : undefined} />
    <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-fade-in-up">
      {!isLoading && (
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
          <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Cancel Hotel Booking?</h3>
        <p className="text-gray-500 mb-1 text-sm">You are about to cancel your hotel booking:</p>
        <div className="bg-gray-50 rounded-lg p-4 my-4 text-left text-sm space-y-1">
          <p><span className="text-gray-500">Confirmation #:</span> <span className="font-semibold">{booking.confirmationNumber}</span></p>
          <p><span className="text-gray-500">Stay:</span> <span className="font-semibold">{formatDate(booking.checkIn)} → {formatDate(booking.checkOut)}</span></p>
          <p><span className="text-gray-500">Amount:</span> <span className="font-semibold">{booking.currencyCode} {booking.totalAmount?.toLocaleString()}</span></p>
        </div>
        <p className="text-xs text-red-500 mb-6 font-medium">⚠️ This action cannot be undone and may incur charges.</p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={`px-6 py-2.5 rounded-lg font-semibold text-sm transition-all ${isLoading ? 'bg-red-300 text-white cursor-not-allowed' : 'bg-red-600 text-white hover:bg-red-700 active:scale-95'}`}
          >
            {isLoading ? 'Cancelling...' : 'Yes, Cancel Booking'}
          </button>
          {!isLoading && (
            <button onClick={onClose} className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-semibold text-sm hover:bg-gray-50 transition-colors">
              Keep Booking
            </button>
          )}
        </div>
      </div>
    </div>
  </div>
);

const CabCancelDialog = ({
  booking,
  policy,
  onConfirm,
  onClose,
  isLoading,
}: {
  booking: any;
  policy: any;
  onConfirm: () => void;
  onClose: () => void;
  isLoading: boolean;
}) => (
  <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={!isLoading ? onClose : undefined} />
    <div className="relative bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden animate-fade-in-up">
      <div className="p-8">
        {!isLoading && (
          <button onClick={onClose} className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors">
            <FaTimesCircle size={20} />
          </button>
        )}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-50 rounded-2xl mb-6 text-red-500">
            <FaTimesCircle size={32} />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Cancel Cab Booking?</h3>
          <p className="text-gray-500 mb-6 text-sm">Review the cancellation policy and charges before proceeding.</p>

          <div className="bg-gray-50 rounded-2xl p-5 mb-6 text-left space-y-4 border border-gray-100">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Booking Reference</p>
              <p className="text-sm font-bold text-gray-900">{booking.bookingId}</p>
            </div>

            {policy && (
              <div className="space-y-3">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Cancellation Policy</p>
                <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
                  <p className="text-xs text-amber-800 leading-relaxed font-medium">
                    {policy.description || policy.cancellationPolicy?.[0]?.description || "Cancellation charges may apply as per vendor policy."}
                  </p>
                </div>
                {policy.refundAmount !== undefined && (
                  <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                    <p className="text-xs text-gray-500 font-bold uppercase">Estimated Refund</p>
                    <p className="text-sm font-bold text-green-600">{booking.currency} {policy.refundAmount.toLocaleString()}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex gap-3 mt-8">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 px-6 py-3 border border-gray-200 text-gray-700 font-bold rounded-2xl hover:bg-gray-50 transition-all text-sm"
            >
              Keep Booking
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className={`flex-1 px-6 py-3 rounded-2xl font-bold text-sm transition-all shadow-lg ${isLoading
                ? 'bg-red-300 text-white cursor-not-allowed'
                : 'bg-red-600 text-white hover:bg-red-700 shadow-red-100 active:scale-95'
                }`}
            >
              {isLoading ? 'Cancelling...' : 'Confirm Cancel'}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const HotelSuccessDialog = ({ result, onClose }: { result: any; onClose: () => void }) => (
  <div className="fixed inset-0 z-[70] flex items-center justify-center px-4">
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
          <div className="bg-gray-50 rounded-lg p-3 mb-4 text-sm font-bold text-gray-900">
            Cancellation #: {result.body.cancellationNumber}
          </div>
        )}
        <button onClick={onClose} className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-semibold text-sm hover:bg-blue-700 active:scale-95 transition-all">
          Done
        </button>
      </div>
    </div>
  </div>
);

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

  // Try to find the best name possible
  const hotelName = (booking as any).hotelName || booking.rateGainResponse?.body?.hotelName || booking.rateGainRequest?.BookReservation?.RoomSelection?.[0]?.Property?.Name || `Property ${booking.propertyCode}`;
  const roomType = (booking as any).roomType || booking.rateGainResponse?.body?.roomType || booking.rooms?.[0]?.roomType || 'Standard Room';

  // Handle Hotel Images: Prioritize dedicated hotelImage field, then provider specific paths, then fallback
  const hotelImage = booking.hotelImage || (booking as any).images?.[0];
  const rateGainImage = booking.rateGainResponse?.body?.hotelImage || booking.rateGainResponse?.body?.imageUrl || booking.rateGainResponse?.body?.imageUrlPath;
  const imageUrl = formatHotelImageUrl(hotelImage || rateGainImage) || 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=600&q=80';

  const paxCount = booking.rooms?.reduce((acc, r) => acc + (r.guests || 2), 0) || 2;

  // Modern UI changes: image background, gradient, badges
  return (
    <div className="bg-white rounded-2xl shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-300 flex flex-col h-full border border-gray-100 overflow-hidden group">
      {/* Image Section */}
      <div className="relative h-48 overflow-hidden bg-gray-100">
        <img
          src={imageUrl}
          alt={hotelName}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=600&q=80'; }}
        />
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none"></div>

        {/* Badges */}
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

        {/* Bottom Overlay Info */}
        <div className="absolute bottom-0 left-0 w-full p-4 z-10">
          <h3 className="text-xl font-bold text-white mb-1 line-clamp-1 truncate drop-shadow-md">{hotelName}</h3>
          <p className="text-xs text-white/90 font-medium line-clamp-1 drop-shadow-sm flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-blue-400 rounded-full inline-block"></span>
            {roomType}
          </p>
        </div>
      </div>

      {/* Content Section */}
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

        {/* Dates container */}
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

        {/* Footer Actions */}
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
            {booking.status === 'HELD' && (
              <button
                onClick={() => onViewDetails(booking)}
                className="flex justify-center items-center px-4 py-2 text-white bg-purple-600 hover:bg-purple-700 rounded-xl transition-all font-bold text-xs shadow-lg shadow-purple-100 active:scale-95"
              >
                Confirm Now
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

          </div>
        </div>
      </div>
    </div>
  );
};

const formatCancellationDate = (dateString: string) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const HotelBookingDetailsModal = ({ booking, onClose, onCancel }: { booking: HotelBooking; onClose: () => void; onCancel: (b: HotelBooking) => void }) => {
  const s = getEffectiveHotelStatus(booking);

  const hotelName = booking.hotelName || booking.rateGainResponse?.body?.hotelName || booking.rateGainRequest?.BookReservation?.RoomSelection?.[0]?.Property?.Name || `Property ${booking.propertyCode}`;
  const hotelImage = booking.hotelImage || (booking as any).images?.[0];
  const rateGainImage = booking.rateGainResponse?.body?.hotelImage || booking.rateGainResponse?.body?.imageUrl || booking.rateGainResponse?.body?.imageUrlPath;
  const imageUrl = formatHotelImageUrl(hotelImage || rateGainImage) || 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80';
  const paxCount = booking.rooms?.reduce((acc, r) => acc + (r.guests || 2), 0) || 2;
  const guestName = booking.guestName || "Primary Guest";

  // Extract traveler contact info with comprehensive fallback paths for both providers
  const travelerInfo = booking.rateGainRequest?.BookReservation?.RoomSelection?.[0]?.Guest?.[0] ||
    booking.rateGainRequest?.RoomSelection?.[0]?.Guest?.[0] ||
    booking.rateGainRequest?.Guest?.[0] ||
    {};

  const tjDelivery = (booking as any).tripJackRequest?.deliveryInfo || (booking as any).tripJackResponse?.order?.deliveryInfo;
  const tjEmail = tjDelivery?.emails?.[0] || (booking as any).tripJackResponse?.order?.deliveryInfo?.emails?.[0];
  const tjPhone = tjDelivery?.contacts?.[0] || (booking as any).tripJackResponse?.order?.deliveryInfo?.contacts?.[0];

  const contactEmail = travelerInfo.Email || travelerInfo.email || tjEmail || booking.email || (booking as any).emailAddress || 'Not Provided';
  const contactPhone = travelerInfo.Phone || travelerInfo.phone || tjPhone || booking.phone || (booking as any).phoneNumber || 'Not Provided';

  // Extract cancellation policies with comprehensive fallback paths for both providers
  const tjPolicies = (booking as any).tripJackResponse?.order?.hotelCancellationPolicies ||
    (booking as any).tripJackResponse?.itemInfos?.HOTEL?.cancellationPolicy ||
    (booking as any).tripJackResponse?.order?.itemInfos?.HOTEL?.cancellationPolicy || [];

  const cancellationPolicies = (Array.isArray(tjPolicies) && tjPolicies.length > 0) ? tjPolicies : (
    booking.rateGainResponse?.body?.cancellationPolicies ||
    booking.rateGainResponse?.body?.preCheckResponse?.rooms?.[0]?.rates?.[0]?.cancellationPolicies ||
    booking.rateGainResponse?.body?.preCheckResponse?.cancellationPolicies ||
    booking.rateGainResponse?.cancellationPolicies ||
    booking.rooms?.[0]?.cancellationPolicies ||
    booking.rooms?.[0]?.rates?.[0]?.cancellationPolicies ||
    []
  );

  const [modificationPolicy, setModificationPolicy] = useState<any>(null);
  const [loadingPolicy, setLoadingPolicy] = useState(false);

  useEffect(() => {
    const fetchPolicy = async () => {
      // For RG bookings, we might already have it in the stored response
      const storedPolicy = booking.rateGainResponse?.body?.modificationPolicies ||
        booking.rateGainResponse?.body?.booking?.modificationPolicies;

      if (storedPolicy) {
        setModificationPolicy({ allowed: !!storedPolicy.modification, details: storedPolicy });
        return;
      }

      if (!booking.confirmationNumber) return;
      setLoadingPolicy(true);
      try {
        const res = await getModificationPolicy(booking.confirmationNumber);
        setModificationPolicy(res);
      } catch (e) {
        console.error("Failed to fetch modification policy", e);
      } finally {
        setLoadingPolicy(false);
      }
    };
    fetchPolicy();
  }, [booking.confirmationNumber, booking.rateGainResponse]);

  const [isConfirming, setIsConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setIsConfirming(true);
    setConfirmError(null);
    try {
      const payload = {
        bookingId: booking.confirmationNumber || booking.reservationId,
        provider: booking.propertyId?.startsWith('TJ:') ? 'tripjack' : 'rategain'
      };
      const res = await confirmHotelBookingApi(payload);
      if (res.status === 'success' || res.status === true) {
        alert("Booking confirmed successfully!");
        onClose();
        window.location.reload();
      } else {
        setConfirmError(res.message || "Confirmation failed");
      }
    } catch (err: any) {
      setConfirmError(err.message || "Failed to confirm booking");
    } finally {
      setIsConfirming(false);
    }
  };

  return (

    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-[#f8f9fc] rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200 flex flex-col">

        {/* Header Actions */}
        <div className="absolute top-4 right-4 z-20 flex gap-2">
          <button onClick={onClose} className="p-2.5 bg-black/40 hover:bg-black/60 backdrop-blur-md rounded-full transition-colors text-white shadow-lg">
            <FaTimesCircle size={20} />
          </button>
        </div>

        {/* Hero Image Section */}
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

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1 custom-scrollbar">

          {/* Info Cards Grid */}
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
                <p className="font-bold text-gray-900 truncate">{(booking as any).referenceId || (booking as any).tripJackResponse?.order?.bookingId || (booking as any).bookingId || '---'}</p>
                <p className="text-xs text-gray-500 mt-1 uppercase tracking-tight">Booking Ref / API ID</p>
              </div>
            </div>

            {/* Traveler Contact Info */}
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

          {/* Dates & Price Summary */}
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

          {/* Rooms */}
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

          {/* Cancellation Policy */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <span className="w-4 h-[1px] bg-gray-300"></span> Cancellation Policy
            </h4>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              {cancellationPolicies.length > 0 ? (
                <div className="space-y-4">
                  {cancellationPolicies.map((policy: any, idx: number) => (
                    <div key={idx} className="flex items-start gap-3">
                      <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${parseFloat(policy.amount) === 0 ? 'bg-green-500' : 'bg-red-500'}`}></div>
                      <div className="flex-1 flex justify-between items-center">
                        <div>
                          <p className="font-bold text-gray-900 text-sm">
                            {policy.from ? `${formatCancellationDate(policy.from)} onwards` : 'Policy Detail'}
                          </p>
                          {policy.toDate && (
                            <p className="text-xs text-gray-500">Until {formatCancellationDate(policy.toDate)}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-red-600 text-sm">
                            Penalty: {policy.amount} {policy.currency || booking.currencyCode || ''}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic">No specific cancellation policy details available. Please refer to rate policies below.</p>
              )}
            </div>
          </div>

          {/* Modification Policy */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <span className="w-4 h-[1px] bg-gray-300"></span> Modification Policy
            </h4>
            <div className={`p-5 rounded-2xl border shadow-sm transition-all ${loadingPolicy ? 'bg-gray-50 border-gray-100 animate-pulse' : modificationPolicy?.allowed ? 'bg-green-50/50 border-green-100/50' : 'bg-gray-50/50 border-gray-100'}`}>
              {loadingPolicy ? (
                <div className="h-10 flex items-center gap-3">
                  <div className="w-4 h-4 rounded-full bg-gray-200 animate-bounce"></div>
                  <div className="h-4 w-32 bg-gray-200 rounded"></div>
                </div>
              ) : modificationPolicy ? (
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-lg ${modificationPolicy.allowed ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                    {modificationPolicy.allowed ? '✅' : '🚫'}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900 mb-1">
                      {modificationPolicy.allowed ? 'Modification Allowed' : 'Modification Restricted'}
                    </p>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {modificationPolicy.allowed
                        ? 'This booking can be modified (dates, rooms, or guests). Please note that changes may incur additional charges based on availability.'
                        : 'This booking is locked and cannot be modified via the automated system. For critical changes, please contact our support team.'}
                    </p>
                    {modificationPolicy.allowed && (
                      <div className="mt-3 inline-flex items-center gap-1.5 px-2 py-1 bg-green-100/50 text-green-700 rounded text-[10px] font-bold uppercase tracking-wider">
                        Flexible Booking
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic">No specific modification policy details available.</p>
              )}
            </div>
          </div>

          {/* Policies */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <span className="w-4 h-[1px] bg-gray-300"></span> Standard Procedures
            </h4>
            {booking.rooms?.some((r: any) => r.rateComments) && (
              <div className="p-5 bg-amber-50/80 border border-amber-100 rounded-2xl text-[13px] text-amber-900 shadow-sm">
                <p className="text-[10px] font-black text-amber-800 uppercase mb-3 tracking-widest flex items-center gap-2">
                  <FaInfoCircle size={12} className="text-amber-600" /> Important Rate Policies
                </p>
                {booking.rooms.map((room: any, idx: number) => room.rateComments && (
                  <div key={idx} className={booking.rooms.length > 1 ? "mb-4 pb-4 border-b border-amber-200/60 last:mb-0 last:pb-0 last:border-0" : ""}>
                    {booking.rooms.length > 1 && <p className="text-[10px] font-bold text-amber-800 uppercase mb-2">Room {idx + 1}</p>}
                    <ul className="space-y-2 ml-5 list-disc marker:text-amber-400">
                      {formatRateComments(room.rateComments).map((comment: string, i: number) => (
                        <li key={i} className="leading-relaxed">{comment}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
            <ul className="p-5 bg-gray-50 rounded-2xl border border-gray-100 space-y-2 text-xs font-medium text-gray-600 list-inside list-disc marker:text-gray-300">
              <li>Please carry a valid government-issued photo ID for check-in.</li>
              <li>Incidental charges and specific resort fees (if any) are settled directly with the property.</li>
            </ul>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-5 border-t border-gray-100 bg-white flex flex-col gap-3">
          {confirmError && (
            <div className="p-3 bg-red-50 text-red-600 rounded-xl border border-red-100 text-xs font-bold text-center">
              {confirmError}
            </div>
          )}

          <div className="flex gap-3">
            {booking.status === 'HELD' && (
              <button
                onClick={handleConfirm}
                disabled={isConfirming}
                className="flex-[2] py-3.5 px-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-purple-100 flex items-center justify-center gap-2"
              >
                {isConfirming ? (
                  <>
                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                    Confirming...
                  </>
                ) : (
                  <>🚀 Confirm & Pay Now</>
                )}
              </button>
            )}

            {booking.status !== 'CANCELLED' && booking.status !== 'FAILED' && booking.status !== 'HELD' && (
              <button
                onClick={() => onCancel(booking)}
                className="flex-1 py-3.5 px-4 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-xl transition-all border border-red-100 flex items-center justify-center gap-2"
              >
                Cancel Booking
              </button>
            )}
            <button onClick={onClose} className="flex-1 py-3.5 px-4 bg-gray-900 hover:bg-black text-white font-bold rounded-xl transition-all shadow-md">Close Dashboard</button>
          </div>
        </div>

      </div>
    </div>
  );
};

// ─── Cab Helper Components ─────────────────────────
const cabStatusConfig: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  CONFIRMED: { bg: 'bg-green-50', text: 'text-green-700', dot: 'bg-green-500', label: 'Confirmed' },
  CANCELLED: { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500', label: 'Cancelled' },
  PENDING: { bg: 'bg-yellow-50', text: 'text-yellow-700', dot: 'bg-yellow-500', label: 'Pending' },
  FAILED: { bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400', label: 'Failed' },
  PAYMENT_PENDING: { bg: 'bg-yellow-50', text: 'text-yellow-700', dot: 'bg-yellow-500', label: 'Payment Pending' },
  PAYMENT_SUCCESS: { bg: 'bg-green-50', text: 'text-green-700', dot: 'bg-green-500', label: 'Confirmed' },
};

const CabBookingCard = ({ booking, onCancel, onViewDetails }: { booking: any; onCancel: (b: any) => void; onViewDetails: (b: any) => void }) => {
  const s = cabStatusConfig[booking.status] || cabStatusConfig.PENDING;

  return (
    <div className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full border border-gray-100 overflow-hidden group">
      <div className="relative h-40 overflow-hidden bg-gray-100">
        <img
          src={booking.vehicleType?.toLowerCase().includes('innova') ? 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400' : 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400'}
          alt={booking.vehicleType}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1.5 rounded-full text-[10px] font-bold text-gray-800 shadow-sm flex items-center gap-1.5">
          <FaCar className="text-blue-600" />
          <span>CAB</span>
        </div>
        <div className="absolute top-3 right-3">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold shadow-sm ${s.bg} ${s.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`}></span>
            {s.label}
          </span>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1">{booking.vehicleType}</h3>
          <div className="flex items-center gap-1 text-[11px] text-gray-500 font-medium uppercase tracking-wider">
            <FaClock className="text-gray-400" />
            {new Date(booking.pickupDate).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>

        <div className="space-y-3 mb-5">
          <div className="flex items-start gap-2">
            <div className="mt-1 w-1.5 h-1.5 rounded-full bg-green-500 shrink-0"></div>
            <p className="text-xs text-gray-600 line-clamp-1 italic">{booking.origin?.displayAddress}</p>
          </div>
          <div className="flex items-start gap-2">
            <div className="mt-1 w-1.5 h-1.5 rounded-full bg-red-500 shrink-0"></div>
            <p className="text-xs text-gray-600 line-clamp-1 italic">{booking.destination?.displayAddress}</p>
          </div>
        </div>

        <div className="flex items-center justify-between mt-auto">
          <div>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Total cost</p>
            <p className="text-lg font-bold text-gray-900">
              {booking.currency} {booking.totalAmount?.toLocaleString()}
            </p>
          </div>

          <div className="flex gap-2">
            <button onClick={() => onViewDetails(booking)} className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-600 hover:text-white rounded-lg transition-all">
              <FaInfoCircle size={16} />
            </button>
            {(booking.status === 'CONFIRMED' || booking.status === 'PAYMENT_SUCCESS') && (
              <button onClick={() => onCancel(booking)} className="p-2 text-red-600 bg-red-50 hover:bg-red-600 hover:text-white rounded-lg transition-all">
                <FaTimesCircle size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const CabBookingDetailsModal = ({ booking, onClose, onCancel }: { booking: any; onClose: () => void; onCancel: (b: any) => void }) => {
  const s = cabStatusConfig[booking.status] || cabStatusConfig.PENDING;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
              <FaCar size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Cab Reservation</h2>
              <p className="text-xs text-gray-500 font-medium">Ref: {booking.bookingId}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400">
            <FaTimesCircle size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-6 space-y-6">
          {/* Status Banner */}
          <div className={`p-4 rounded-2xl ${s.bg} flex items-center justify-between`}>
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${s.dot}`}></span>
              <span className={`font-bold text-sm ${s.text}`}>{s.label}</span>
            </div>
            <p className="text-xs font-bold text-gray-500">Booked on {new Date(booking.createdAt).toLocaleDateString()}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Route */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Journey Route</h4>
              <div className="relative space-y-8 pl-4">
                <div className="absolute left-[19px] top-4 bottom-4 w-[2px] bg-dashed border-l-2 border-dashed border-gray-200"></div>

                <div className="relative flex gap-4">
                  <div className="w-4 h-4 rounded-full bg-green-500 ring-4 ring-green-50 shrink-0 z-10"></div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Pickup Location</p>
                    <p className="text-sm font-bold text-gray-900">{booking.origin?.displayAddress}</p>
                  </div>
                </div>

                <div className="relative flex gap-4">
                  <div className="w-4 h-4 rounded-full bg-red-500 ring-4 ring-red-50 shrink-0 z-10"></div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Drop Location</p>
                    <p className="text-sm font-bold text-gray-900">{booking.destination?.displayAddress}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Timing & Vehicle */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Trip Details</h4>
              <div className="bg-gray-50 rounded-2xl p-5 space-y-4 border border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shadow-sm text-blue-600">
                      <FaClock size={16} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase">Pickup Time</p>
                      <p className="text-sm font-bold text-gray-800">{new Date(booking.pickupDate).toLocaleString()}</p>
                    </div>
                  </div>
                  {booking.distance && (
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-gray-400 uppercase">Distance</p>
                      <p className="text-sm font-bold text-gray-800">{booking.distance}</p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shadow-sm text-blue-600">
                      <FaCar size={16} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase">Vehicle</p>
                      <p className="text-sm font-bold text-gray-800">{booking.vehicleType} ({booking.vehicleCategory})</p>
                    </div>
                  </div>
                  {booking.duration && (
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-gray-400 uppercase">Duration</p>
                      <p className="text-sm font-bold text-gray-800">{booking.duration} min</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Tracking & Ride Status (If Available) */}
          {(booking.trackingLink || booking.rideStatus) && (
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1">Ride Status</p>
                <p className="text-sm font-bold text-blue-900">{booking.rideStatus?.replace('_', ' ') || 'SCHEDULED'}</p>
              </div>
              {booking.trackingLink && (
                <a
                  href={booking.trackingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 transition-all flex items-center gap-2"
                >
                  <FaMapMarkerAlt />
                  Track Ride
                </a>
              )}
            </div>
          )}

          <hr className="border-gray-100" />

          {/* Passenger */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Passenger Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-xl">
                <FaUser className="text-gray-400" />
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">Name</p>
                  <p className="text-xs font-bold text-gray-900">{booking.passenger?.firstName} {booking.passenger?.lastName}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-xl">
                <FaPhoneAlt className="text-gray-400" />
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">Phone</p>
                  <p className="text-xs font-bold text-gray-900">{booking.passenger?.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-xl">
                <FaEnvelope className="text-gray-400" />
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">Email</p>
                  <p className="text-xs font-bold text-gray-900 truncate">{booking.passenger?.email}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Fare Breakup */}
          {booking.priceBreakup && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Fare Summary</h4>
              <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
                <div className="p-4 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Base Fare</span>
                    <span className="font-bold text-gray-900">{booking.currency} {(booking.totalAmount - (booking.order?.taxes || 0)).toLocaleString()}</span>
                  </div>
                  {booking.order?.taxes > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Taxes & Fees</span>
                      <span className="font-bold text-gray-900">{booking.currency} {booking.order.taxes.toLocaleString()}</span>
                    </div>
                  )}
                </div>
                <div className="bg-gray-50 p-4 flex justify-between items-center border-t border-gray-100">
                  <span className="text-sm font-bold text-gray-900">Paid Amount</span>
                  <span className="text-lg font-black text-blue-600">{booking.currency} {booking.totalAmount?.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          {/* Cancellation Policies */}
          {(booking.policies?.cancellationPolicy || booking.order?.policies?.cancellationPolicy) && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Cancellation & Amendment</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5 space-y-3">
                  <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest flex items-center gap-2">
                    <FaInfoCircle />
                    Refund Rules
                  </p>
                  {(booking.policies?.cancellationPolicy || booking.order?.policies?.cancellationPolicy).map((policy: any, idx: number) => (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0"></div>
                      <p className="text-xs text-amber-900 font-medium leading-relaxed">{policy.description}</p>
                    </div>
                  ))}
                </div>
                {booking.policies?.amendmentPolicy && (
                  <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5 space-y-2">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Modification Info</p>
                    <p className="text-xs text-gray-700 leading-relaxed">{booking.policies.amendmentPolicy}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Inclusions & Exclusions */}
          {(booking.order?.policies?.inclusions || booking.policies?.inclusions) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Inclusions</h4>
                <ul className="space-y-2">
                  {(booking.order?.policies?.inclusions || booking.policies?.inclusions).map((item: string, idx: number) => (
                    <li key={idx} className="flex items-center gap-2 text-xs text-gray-600 font-medium">
                      <span className="w-1 h-1 rounded-full bg-green-500"></span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Exclusions</h4>
                <ul className="space-y-2">
                  {(booking.order?.policies?.exclusions || booking.policies?.exclusions).map((item: string, idx: number) => (
                    <li key={idx} className="flex items-center gap-2 text-xs text-gray-600 font-medium">
                      <span className="w-1 h-1 rounded-full bg-red-500"></span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-1">Total Payment</p>
            <p className="text-2xl font-black text-gray-900">{booking.currency} {booking.totalAmount?.toLocaleString()}</p>
          </div>
          <div className="flex gap-3">
            <button onClick={onClose} className="px-6 py-2.5 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-all text-sm">Close</button>
            {(booking.status === 'CONFIRMED' || booking.status === 'PAYMENT_SUCCESS') && (
              <button onClick={() => onCancel(booking)} className="px-6 py-2.5 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-all text-sm shadow-lg shadow-red-200">Cancel Booking</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Flight Booking Card Component ──────────────────
const FlightBookingCard = ({ booking, onViewDetails, onCancel }: { booking: any; onViewDetails: (b: any) => void; onCancel: (b: any) => void }) => {
  const travellerInfos = booking?.itemInfos?.AIR?.travellerInfos || booking?.travellerInfo || [];
  const passengerNames = getPassengerNames(travellerInfos);

  let totalAmount = 0;
  if (booking?.order?.amount) {
    totalAmount = booking.order.amount;
  } else if (booking?.itemInfos?.AIR?.totalPriceInfo?.totalFareDetail?.fC?.TF) {
    totalAmount = booking.itemInfos.AIR.totalPriceInfo.totalFareDetail.fC.TF;
  } else {
    totalAmount = booking?.paymentInfos?.reduce((sum: any, p: { amount: any }) => sum + (p.amount || 0), 0) || 0;
  }

  // UPDATED: Safely get status string
  const status = typeof (booking?.order?.status || booking?.status) === 'string'
    ? (booking?.order?.status || booking?.status)?.toLowerCase()
    : 'unknown';

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col h-full border border-gray-100">
      <div className="relative h-40 overflow-hidden">
        <img
          src={'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=500'}
          alt="Flight"
          className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-semibold shadow-md flex items-center gap-1">
          <span>{getTypeIcon()}</span>
          <span className="text-gray-800">Flight</span>
        </div>
        <div className="absolute top-3 right-3">
          {/* UPDATED: Display status safely */}
          {/* <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold shadow-sm ${getStatusColor(status)}`}>
            {typeof status === 'string' ? status : 'Unknown'}
          </span> */}
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1">Flight Booking</h3>
          <p className="text-sm text-gray-600 mb-2 line-clamp-1">Passenger: {passengerNames}</p>
          <p className="text-xs text-gray-500">Booking ID: {booking?.order?.bookingId || booking?.bookingId}</p>
          <p className="text-xs text-gray-500 mt-1">Passengers: {travellerInfos?.length || 0}</p>
          <p className="text-xs font-semibold text-green-600 mt-1">₹ {totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>

        <div className="flex gap-2 mt-auto">
          <button
            onClick={() => onViewDetails(booking)}
            className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs font-medium"
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );
};

const MyBookingsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [mainTab, setMainTab] = useState('hotel'); // Default to hotel as per user request
  const [subTab, setSubTab] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [flightBookings, setFlightBookings] = useState<any[]>([]);
  const [hotelBookings, setHotelBookings] = useState<HotelBooking[]>([]);
  const [cabBookings, setCabBookings] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<any>(null);

  // For Hotel Cancellation
  const [showHotelCancelDialog, setShowHotelCancelDialog] = useState(false);
  const [isHotelCancelling, setIsHotelCancelling] = useState(false);
  const [hotelCancelResult, setHotelCancelResult] = useState<any>(null);

  // For Cab Cancellation
  const [showCabCancelDialog, setShowCabCancelDialog] = useState(false);
  const [isCabCancelLoading, setIsCabCancelLoading] = useState(false);
  const [cabCancelPolicy, setCabCancelPolicy] = useState<any>(null);

  const mainTabs = [
    { id: 'hotel', label: 'Hotel Bookings', icon: <FaHotel /> },
    { id: 'flight', label: 'Flight Bookings', icon: <FaPlane /> },
    { id: 'cab', label: 'Cab Bookings', icon: <FaCar /> }
  ];

  const subTabs = [
    { id: 'all', label: 'All Bookings' },
    { id: 'upcoming', label: 'Upcoming' },
    { id: 'past', label: 'Past' },
    { id: 'cancelled', label: 'Cancelled' }
  ];

  // Fetch bookings when component mounts or when mainTab changes
  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true);
      setError(null);

      try {
        const token = localStorage.getItem('authToken');

        if (mainTab === 'flight') {
          // Get user ID from sessionStorage for flights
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

          const response = await getMyFlightBookings(token as string, userId);
          if (response?.data?.bookings && Array.isArray(response.data.bookings)) {
            setFlightBookings(response.data.bookings);
            setPagination(response.data.pagination || null);
          } else if (response?.bookings && Array.isArray(response.bookings)) {
            setFlightBookings(response.bookings);
            setPagination(response.pagination || null);
          } else if (Array.isArray(response)) {
            setFlightBookings(response);
          } else {
            setFlightBookings([]);
          }
        } else if (mainTab === 'cab') {
          // Fetch Cab Bookings
          const userDataStr = localStorage.getItem('userData');
          const userStr = localStorage.getItem('user');
          const userId = user?.userId || user?.id || user?._id || localStorage.getItem('userId') ||
            (userDataStr ? JSON.parse(userDataStr)._id || JSON.parse(userDataStr).id : '') ||
            (userStr ? JSON.parse(userStr).userId || JSON.parse(userStr).id : '');

          if (!userId) {
            console.error("No userId found for cab bookings fetch");
            setCabBookings([]);
            setLoading(false);
            return;
          }

          const response = await getMyCabBookings(userId);
          if (response && (response.success || response.status === 'success') && Array.isArray(response.data)) {
            setCabBookings(response.data);
          } else if (Array.isArray(response)) {
            setCabBookings(response);
          } else if (response && Array.isArray(response.data)) {
            setCabBookings(response.data);
          } else {
            setCabBookings([]);
          }
        } else {
          // Fetch Hotel Bookings
          const response = await getBookings();
          // TEMPORARY DEBUG LOGGING: Store the raw response to state so we can see it!
          (window as any)._DEBUG_RESPONSE = response;

          if (response && response.body && Array.isArray(response.body.bookings)) {
            // Deduplicate by ID to prevent "two times coming" if backend returns duplicates
            const uniqueBookings = response.body.bookings.reduce((acc: any[], current: any) => {
              const x = acc.find(item => item._id === current._id || item.bookingId === current.bookingId);
              if (!x) return acc.concat([current]);
              else return acc;
            }, []);
            setHotelBookings(uniqueBookings);
            setPagination(response.body.pagination || null);
          } else if (response && response.body && Array.isArray(response.body)) {
            setHotelBookings(response.body);
          } else if (Array.isArray(response)) {
            setHotelBookings(response);
          } else {
            console.error("DEBUG: Failed to parse HotelBookings from response:", response);
            setHotelBookings([]);
          }
        }
      } catch (err: any) {
        console.error(`Error fetching ${mainTab} bookings:`, err);
        setError(err.message || `Failed to load ${mainTab} bookings. Please try again later.`);
        if (mainTab === 'flight') setFlightBookings([]);
        else if (mainTab === 'cab') setCabBookings([]);
        else setHotelBookings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [mainTab]);

  // Handle successful flight cancellation
  const handleCancelSuccess = (cancelledBookingId: string) => {
    setFlightBookings(prevBookings =>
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

  // Handle Hotel Cancellation
  const handleHotelCancelConfirm = async () => {
    if (!selectedBooking) return;
    setIsHotelCancelling(true);
    try {
      const cancelData = {
        ConfirmationNumber: selectedBooking.confirmationNumber,
        ReservationId: selectedBooking.reservationId
      };
      const response = await cancelHotelBookingApi(cancelData);
      setHotelCancelResult(response);

      // Update local state
      setHotelBookings(prev => prev.map(b =>
        b._id === selectedBooking._id ? { ...b, status: 'CANCELLED' } : b
      ));
    } catch (err: any) {
      console.error('Error cancelling hotel:', err);
      alert(err.message || 'Failed to cancel hotel booking');
    } finally {
      setIsHotelCancelling(false);
      setShowHotelCancelDialog(false);
    }
  };

  // Handle Cab Cancellation
  const handleCabCancelConfirm = async () => {
    if (!selectedBooking) return;
    try {
      setIsCabCancelLoading(true);
      const response = await cancelCabBookingApi(selectedBooking.bookingId);
      if (response && (response.status === 'success' || response.success || response.data?.amendStatus === 'SUCCESS' || response.bookingId)) {
        alert('Cab booking cancelled successfully!');
        // Update local state
        setCabBookings(prev => prev.map(b =>
          b.bookingId === selectedBooking.bookingId ? { ...b, status: 'CANCELLED' } : b
        ));
        setShowCabCancelDialog(false);
      }
    } catch (err: any) {
      console.error('Error cancelling cab:', err);
      alert(err.message || 'Failed to cancel cab booking');
    } finally {
      setIsCabCancelLoading(false);
      handleCloseModal();
    }
  };

  const getFilteredBookings = () => {
    let list = [];
    if (mainTab === 'hotel') list = hotelBookings;
    else if (mainTab === 'flight') list = flightBookings;
    else list = cabBookings;

    if (!list.length) return [];

    switch (subTab) {
      case 'all':
        return list;
      case 'upcoming':
        return list.filter(b => {
          const status = mainTab === 'hotel' || mainTab === 'cab'
            ? b.status
            : (b?.order?.status?.toLowerCase() || b?.status?.toLowerCase());
          return (mainTab === 'hotel' || mainTab === 'cab')
            ? (status === 'CONFIRMED' || status === 'PENDING' || status === 'HELD' || status === 'PAYMENT_SUCCESS')
            : (status !== 'cancelled' && status !== 'completed');
        });
      case 'past':
        return list.filter(b => {
          const status = mainTab === 'hotel' || mainTab === 'cab'
            ? b.status
            : (b?.order?.status?.toLowerCase() || b?.status?.toLowerCase());
          return (mainTab === 'hotel' || mainTab === 'cab') ? false : status === 'completed';
        });
      case 'cancelled':
        return list.filter(b => {
          const status = mainTab === 'hotel' || mainTab === 'cab'
            ? b.status
            : (b?.order?.status?.toLowerCase() || b?.status?.toLowerCase());
          return (mainTab === 'hotel' || mainTab === 'cab') ? status === 'CANCELLED' : status === 'cancelled';
        });
      default:
        return list;
    }
  };

  const getCounts = () => {
    let list = [];
    if (mainTab === 'hotel') list = hotelBookings;
    else if (mainTab === 'flight') list = flightBookings;
    else list = cabBookings;

    return {
      all: list.length,
      upcoming: list.filter(b => {
        const s = mainTab === 'hotel' || mainTab === 'cab' ? b.status : (b?.order?.status?.toLowerCase() || b?.status?.toLowerCase());
        return (mainTab === 'hotel' || mainTab === 'cab') ? (s === 'CONFIRMED' || s === 'PENDING' || s === 'HELD' || s === 'PAYMENT_SUCCESS') : (s !== 'cancelled' && s !== 'completed');
      }).length,
      past: list.filter(b => {
        const s = mainTab === 'hotel' || mainTab === 'cab' ? b.status : (b?.order?.status?.toLowerCase() || b?.status?.toLowerCase());
        return (mainTab === 'hotel' || mainTab === 'cab') ? false : s === 'completed';
      }).length,
      cancelled: list.filter(b => {
        const s = mainTab === 'hotel' || mainTab === 'cab' ? b.status : (b?.order?.status?.toLowerCase() || b?.status?.toLowerCase());
        return (mainTab === 'hotel' || mainTab === 'cab') ? s === 'CANCELLED' : s === 'cancelled';
      }).length,
    };
  };

  const filteredBookings = getFilteredBookings();
  const counts = getCounts();

  // Handle view details with API call
  const handleViewDetails = async (booking: any) => {
    setSelectedBooking(booking);
    setIsModalOpen(true);
    setSelectedBooking(null);

    if (mainTab === 'flight') {
      // Fetch detailed booking information for flights
      try {
        const bookingId = booking?.order?.bookingId || booking?.bookingId;
        const detailedBooking = await getTripJackBooking(bookingId);
        setSelectedBooking((prevBooking: any) => ({
          ...prevBooking,
          ...detailedBooking.data
        }));
      } catch (error) {
        console.error('Error fetching flight details:', error);
      }
    } else if (mainTab === 'cab') {
      // Fetch detailed booking information for cabs
      try {
        const bookingId = booking.bookingId;
        const detailedBooking = await getCabBookingDetails(bookingId);
        if (detailedBooking && detailedBooking.data && detailedBooking.data[0]) {
          setSelectedBooking((prevBooking: any) => ({
            ...prevBooking,
            ...detailedBooking.data[0]
          }));
        }
      } catch (error) {
        console.error('Error fetching cab details:', error);
      }
    } else {
      // Fetch fresh detailed booking information for hotels
      try {
        const detailedBooking = await getHotelBookingDetails(booking._id);
        if (detailedBooking) {
          setSelectedBooking((prevBooking: any) => ({
            ...prevBooking,
            ...detailedBooking
          }));
        }
      } catch (error) {
        console.error('Error fetching hotel details:', error);
      }
    }
  };

  // Handle cancel button click
  const handleCancel = async (booking: any) => {
    setSelectedBooking(booking);
    if (mainTab === 'hotel') {
      setShowHotelCancelDialog(true);
    } else if (mainTab === 'cab') {
      // For cabs, we fetch amendment charges before showing the dialog
      try {
        setLoading(true);
        const policyData = await getCabAmendmentCharges(booking.bookingId);
        if (policyData && policyData.success && policyData.data && policyData.data.amendment) {
          setCabCancelPolicy(policyData.data.amendment);
          setShowCabCancelDialog(true);
        } else if (policyData && policyData.success === false) {
          // Professional handling of "Amendment not Allowed"
          alert(`Cancellation not available: ${policyData.message || 'This booking status does not allow cancellations at this time.'}`);
        } else {
          setCabCancelPolicy(null);
          setShowCabCancelDialog(true);
        }
      } catch (error: any) {
        console.error('Error fetching cab cancellation charges:', error);
        const errorMsg = error.response?.data?.message || error.message;
        if (errorMsg?.includes('not Allowed')) {
          alert('Cancellation not available: This booking is currently being processed and cannot be cancelled yet. Please try again in a few minutes or contact support.');
        } else {
          alert(errorMsg || 'Failed to fetch cancellation details. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    } else {
      setIsModalOpen(true); // Flight modal handles its own cancellation dialog entrance via the "Cancel" button inside
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedBooking(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <PackagesHeader activeService="flights" />

      <div className="flex-1 container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">My Bookings</h1>
          <p className="text-sm text-gray-500 mt-1">Manage and track all your {mainTab === 'hotel' ? 'hotel' : 'flight'} bookings</p>
        </div>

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

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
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
                  {(counts as any)[tab.id] > 0 && (
                    <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${subTab === tab.id
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-gray-100 text-gray-600'
                      }`}>
                      {(counts as any)[tab.id]}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          <div className="relative">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700 shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              Filter
            </button>

            {showFilters && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 z-10">
                <div className="p-4">
                  <h4 className="font-semibold text-sm mb-3">Filter by</h4>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" className="rounded text-blue-600" />
                      <span className="text-sm">Price: Low to High</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" className="rounded text-blue-600" />
                      <span className="text-sm">Price: High to Low</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" className="rounded text-blue-600" />
                      <span className="text-sm">Date: Newest First</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" className="rounded text-blue-600" />
                      <span className="text-sm">Date: Oldest First</span>
                    </label>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
                      Apply
                    </button>
                    <button className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">
                      Reset
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600">Loading your {mainTab} bookings...</p>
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

        {!loading && !error && (
          <>
            {filteredBookings.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredBookings.map((booking) => (
                  mainTab === 'hotel' ? (
                    <HotelBookingCard
                      key={booking._id}
                      booking={booking}
                      onViewDetails={handleViewDetails}
                      onCancel={handleCancel}
                    />
                  ) : mainTab === 'cab' ? (
                    <CabBookingCard
                      key={booking.bookingId}
                      booking={booking}
                      onViewDetails={handleViewDetails}
                      onCancel={handleCancel}
                    />
                  ) : (
                    <FlightBookingCard
                      key={booking._id || booking.bookingId}
                      booking={booking}
                      onViewDetails={handleViewDetails}
                      onCancel={handleCancel}
                    />
                  )
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-lg">
                <div className="text-6xl mb-4">📅</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No bookings found</h3>
                <p className="text-gray-600 mb-2">
                  {mainTab === 'hotel'
                    ? "You don't have any hotel bookings yet."
                    : mainTab === 'cab'
                      ? "You don't have any cab bookings yet."
                      : subTab === 'all' ? "You don't have any flight bookings yet. Start planning your next trip!" :
                        subTab === 'upcoming' ? "You don't have any upcoming flight bookings." :
                          subTab === 'past' ? "You don't have any past flight bookings." :
                            "You don't have any cancelled flight bookings."
                  }
                </p>
                <p className="text-blue-600 font-bold mb-6">Add your bookings to get started</p>
                <button 
                  onClick={() => navigate('/')}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-bold shadow-lg shadow-blue-100"
                >
                  Add Your Bookings
                </button>
              </div>
            )}
          </>
        )}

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

        {!loading && !error && filteredBookings.length > 0 && subTab === 'upcoming' && mainTab === 'flight' && (
          <div className="mt-8 bg-blue-50 rounded-lg p-6">
            <h3 className="font-semibold text-lg mb-2">Upcoming Flight Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-600">Total Upcoming Trips</p>
                <p className="text-2xl font-bold text-blue-600">{filteredBookings.length}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Spent</p>
                <p className="text-2xl font-bold text-green-600">
                  ₹ {filteredBookings.reduce((sum, booking) => {
                    let amount = 0;
                    if (booking?.order?.amount) {
                      amount = booking.order.amount;
                    } else if (booking?.itemInfos?.AIR?.totalPriceInfo?.totalFareDetail?.fC?.TF) {
                      amount = booking.itemInfos.AIR.totalPriceInfo.totalFareDetail.fC.TF;
                    } else {
                      amount = booking?.paymentInfos?.reduce((s: any, p: { amount: any }) => s + (p.amount || 0), 0) || 0;
                    }
                    return sum + amount;
                  }, 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Passengers</p>
                <p className="text-2xl font-bold text-purple-600">
                  {filteredBookings.reduce((sum, booking: any) => {
                    const travellerInfos = booking?.itemInfos?.AIR?.travellerInfos || booking?.travellerInfo || [];
                    return sum + (travellerInfos?.length || 0);
                  }, 0)}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Booking Details Modal */}
      {isModalOpen && selectedBooking && (
        mainTab === 'hotel' ? (
          <HotelBookingDetailsModal
            booking={selectedBooking}
            onClose={handleCloseModal}
            onCancel={handleCancel}
          />
        ) : mainTab === 'cab' ? (
          <CabBookingDetailsModal
            booking={selectedBooking}
            onClose={handleCloseModal}
            onCancel={handleCancel}
          />
        ) : (
          <FlightBookingDetailsModal
            booking={selectedBooking}
            onClose={handleCloseModal}
            onCancelSuccess={handleCancelSuccess}
          />
        )
      )}

      {/* Hotel Specific Dialogs */}
      {showHotelCancelDialog && selectedBooking && (
        <HotelCancelDialog
          booking={selectedBooking}
          onConfirm={handleHotelCancelConfirm}
          onClose={() => setShowHotelCancelDialog(false)}
          isLoading={isHotelCancelling}
        />
      )}

      {hotelCancelResult && (
        <HotelSuccessDialog
          result={hotelCancelResult}
          onClose={() => setHotelCancelResult(null)}
        />
      )}

      {showCabCancelDialog && selectedBooking && (
        <CabCancelDialog
          booking={selectedBooking}
          policy={cabCancelPolicy}
          isLoading={isCabCancelLoading}
          onConfirm={handleCabCancelConfirm}
          onClose={() => setShowCabCancelDialog(false)}
        />
      )}

      <Footer />
    </div>
  );
};

export default MyBookingsPage;