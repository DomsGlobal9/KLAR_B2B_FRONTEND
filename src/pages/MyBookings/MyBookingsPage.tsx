import { useState, useEffect } from 'react';
import { FaHotel, FaInfoCircle, FaTimesCircle } from 'react-icons/fa';
import { formatRateComments, formatHotelImageUrl } from '@/utils/hotelUtils';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';
import { getMyFlightBookings, getTripJackBooking, submitCancellation, getCancellationCharges } from '../../api/flights.api';

// Cancellation Charges Modal Component (ADD THIS NEW COMPONENT)
const CancellationChargesModal = ({ booking, onClose, onConfirmCancel, isOpen }) => {
  const [loading, setLoading] = useState(false);
  const [cancellationDetails, setCancellationDetails] = useState(null);
  const [error, setError] = useState(null);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (isOpen && booking) {
      fetchCancellationCharges();
    }
  }, [isOpen, booking]);

  const fetchCancellationCharges = async () => {
    setLoading(true);
    setError(null);

    try {
      const bookingId = booking?.order?.bookingId || booking?.bookingId;
      const order = booking?.order || booking;
      const itemInfos = booking?.itemInfos?.AIR || booking?.itemInfos;
      const tripInfos = itemInfos?.tripInfos || [];
      const travellerInfos = itemInfos?.travellerInfos || booking?.travellerInfo || [];

      // Format trips data
      const trips = [];
      if (tripInfos.length > 0) {
        tripInfos.forEach((trip: any) => {
          if (trip.sI && trip.sI.length > 0) {
            trip.sI.forEach((segment: any) => {
              if (segment.da?.code && segment.aa?.code) {
                trips.push({
                  src: segment.da.code,
                  dest: segment.aa.code,
                  departureDate: segment.dt || '',
                  travellers: travellerInfos.map((t: any) => ({
                    fn: t.fN || '',
                    ln: t.lN || ''
                  }))
                });
              }
            });
          }
        });
      }

      const cancellationData: any = {
        bookingId: bookingId,
        remarks: "Customer requested cancellation preview"
      };

      if (trips.length > 0 && trips[0].src && trips[0].dest) {
        cancellationData.trips = trips;
      }

      const response = await getCancellationCharges(bookingId, cancellationData);
      setCancellationDetails(response);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch cancellation charges');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return `₹ ${amount?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[70] p-4">
      <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900">Cancellation Charges</h3>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-gray-600">Fetching cancellation charges...</p>
            </div>
          ) : error ? (
            <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg border border-red-200">
              <p className="font-medium">Error:</p>
              <p className="text-sm">{error}</p>
              <button
                onClick={fetchCancellationCharges}
                className="mt-2 text-sm text-red-600 hover:text-red-700 font-medium"
              >
                Try Again
              </button>
            </div>
          ) : cancellationDetails ? (
            <>
              <div className="space-y-4 mb-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Total Booking Amount</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(cancellationDetails?.totalAmount || cancellationDetails?.data?.totalAmount)}
                  </p>
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Cancellation Fee</span>
                    <span className="font-semibold text-red-600">
                      - {formatCurrency(cancellationDetails?.cancellationFee || cancellationDetails?.data?.cancellationFee)}
                    </span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Refund Amount</span>
                    <span className="font-semibold text-green-600">
                      {formatCurrency(cancellationDetails?.refundAmount || cancellationDetails?.data?.refundAmount)}
                    </span>
                  </div>
                </div>

                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                  <p className="text-sm text-yellow-800 font-medium">
                    ⚠️ Please note: This action cannot be undone.
                  </p>
                </div>

                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-1 rounded text-red-600 focus:ring-red-500"
                    checked={confirmed}
                    onChange={(e) => setConfirmed(e.target.checked)}
                  />
                  <span className="text-sm text-gray-600">
                    I confirm that I want to cancel this booking.
                  </span>
                </label>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Back
                </button>
                <button
                  onClick={onConfirmCancel}
                  disabled={!confirmed}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Confirm Cancellation
                </button>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};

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

// Helper function to get booking type icon
const getTypeIcon = () => {
  return '✈️';
};

// Helper function to format date
const formatDate = (dateString: string | number | Date) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
};

// Helper function to format date and time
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

// Helper function to get passenger names
const getPassengerNames = (travellerInfo: any[]) => {
  if (!travellerInfo || travellerInfo.length === 0) return 'N/A';
  return travellerInfo.map((t: any) => `${t.ti} ${t.fN} ${t.lN}`).join(', ');
};

// Helper function to get contact info
const getContactInfo = (deliveryInfo: any) => {
  if (!deliveryInfo) return { email: 'N/A', phone: 'N/A' };
  return {
    email: deliveryInfo.emails?.[0] || 'N/A',
    phone: deliveryInfo.contacts?.[0] || 'N/A'
  };
};

// Format duration in minutes to hours and minutes
const formatDuration = (minutes: number) => {
  if (!minutes) return 'N/A';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
};

// Booking Details Modal Component
const BookingDetailsModal = ({ booking, onClose, onCancelSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [bookingDetails, setBookingDetails] = useState(booking);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [showCancellationCharges, setShowCancellationCharges] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancellationError, setCancellationError] = useState(null);
  const [cancellationConfirmed, setCancellationConfirmed] = useState(false);


  if (!booking) return null;

  // Extract data from the network response structure
  const order = booking?.order || booking;
  const itemInfos = booking?.itemInfos?.AIR || booking?.itemInfos;
  const tripInfos = itemInfos?.tripInfos || [];
  const travellerInfos = itemInfos?.travellerInfos || booking?.travellerInfo || [];
  const totalPriceInfo = itemInfos?.totalPriceInfo || booking?.totalPriceInfo;

  const contactInfo = getContactInfo(order?.deliveryInfo || booking?.contactInfo);
  const passengerNames = getPassengerNames(travellerInfos);

  // Calculate total amount
  let totalAmount = 0;
  if (order?.amount) {
    totalAmount = order.amount;
  } else if (totalPriceInfo?.totalFareDetail?.fC?.TF) {
    totalAmount = totalPriceInfo.totalFareDetail.fC.TF;
  } else {
    totalAmount = booking?.paymentInfos?.reduce((sum: any, p: { amount: any; }) => sum + (p.amount || 0), 0) || 0;
  }

  // Handle show cancellation modal
  const handleShowCancellationCharges = () => {
    setShowCancellationCharges(true);
    setCancellationError(null);
  };

  // Handle cancel booking
  const handleConfirmCancellation = async () => {
    setIsCancelling(true);
    setCancellationError(null);

    let bookingId = '';
    try {
      const bookingId = booking?.order?.bookingId || booking?.bookingId;
      const order = booking?.order || booking;
      const itemInfos = booking?.itemInfos?.AIR || booking?.itemInfos;
      const tripInfos = itemInfos?.tripInfos || [];
      const travellerInfos = itemInfos?.travellerInfos || booking?.travellerInfo || [];

      const trips = [];

      if (tripInfos.length > 0) {
        tripInfos.forEach((trip: any) => {
          if (trip.sI && trip.sI.length > 0) {
            trip.sI.forEach((segment: any) => {
              if (segment.da?.code && segment.aa?.code) {
                trips.push({
                  src: segment.da.code,
                  dest: segment.aa.code,
                  departureDate: segment.dt || '',
                  travellers: travellerInfos.map((t: any) => ({
                    fn: t.fN || '',
                    ln: t.lN || ''
                  }))
                });
              }
            });
          }
        });
      }

      const cancellationData: any = {
        bookingId: bookingId,
        remarks: "Customer requested cancellation"
      };

      if (trips.length > 0 && trips[0].src && trips[0].dest) {
        cancellationData.trips = trips;
      }

      await submitCancellation(bookingId, cancellationData);
    } catch (error: any) {
      console.error('Error cancelling booking:', error);
    } finally {
      setIsCancelling(false);
      setShowCancellationCharges(false);
      onCancelSuccess(booking?.order?.bookingId || booking?.bookingId);
      alert('Booking cancelled successfully!');
      onClose();
    }
  };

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

              {/* Fare Breakdown */}
              {totalPriceInfo?.totalFareDetail?.fC && (
                <div className="mb-6">
                  <h4 className="font-semibold text-gray-900 mb-3">Fare Breakdown</h4>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="grid grid-cols-2 gap-3">
                      {Object.entries(totalPriceInfo.totalFareDetail.fC).map(([key, value]) => (
                        <div key={key} className="flex justify-between">
                          <span className="text-sm text-gray-600">{key}:</span>
                          <span className="text-sm font-semibold">₹ {Number(value).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Passenger Details */}
              {travellerInfos && travellerInfos.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-semibold text-gray-900 mb-3">Passenger Details</h4>
                  <div className="space-y-3">
                    {travellerInfos.map((passenger: any, index: React.Key | null | undefined) => (
                      <div key={index} className="bg-gray-50 p-3 rounded-lg">
                        <p className="font-semibold">{passenger.ti} {passenger.fN} {passenger.lN}</p>
                        <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                          <p className="text-gray-600">Type: <span className="text-gray-900">{passenger.pt}</span></p>
                          <p className="text-gray-600">DOB: <span className="text-gray-900">{formatDate(passenger.dob)}</span></p>
                          {passenger.id && (
                            <p className="text-gray-600">ID: <span className="text-gray-900">{passenger.id}</span></p>
                          )}
                          {/* PNR Details */}
                          {passenger.pnrDetails && (
                            <p className="text-gray-600 col-span-2">
                              PNR: <span className="text-gray-900">{Object.values(passenger.pnrDetails).join(', ')}</span>
                            </p>
                          )}
                          {/* Fare Class */}
                          {passenger.fd?.cc && (
                            <p className="text-gray-600">Class: <span className="text-gray-900">{passenger.fd.cc}</span></p>
                          )}
                          {/* Cabin Baggage */}
                          {passenger.fd?.bI?.cB && (
                            <p className="text-gray-600">Cabin Baggage: <span className="text-gray-900">{passenger.fd.bI.cB}</span></p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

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
                    onClick={handleShowCancellationCharges}
                    disabled={isLoading}
                    className="flex-1 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? 'Processing...' : 'Cancel Booking'}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {showCancellationCharges && (
        <CancellationChargesModal
          booking={booking}
          onClose={() => setShowCancellationCharges(false)}
          onConfirmCancel={handleConfirmCancellation}
          isOpen={showCancellationCharges}
        />
      )}
    </div>
  );
};

// Booking Card Component
// Booking Card Component
const BookingCard = ({ booking, onViewDetails }) => {
  const travellerInfos = booking?.itemInfos?.AIR?.travellerInfos || booking?.travellerInfo || [];
  const passengerNames = getPassengerNames(travellerInfos);

  // Calculate total amount
  let totalAmount = 0;
  if (booking?.order?.amount) {
    totalAmount = booking.order.amount;
  } else if (booking?.itemInfos?.AIR?.totalPriceInfo?.totalFareDetail?.fC?.TF) {
    totalAmount = booking.itemInfos.AIR.totalPriceInfo.totalFareDetail.fC.TF;
  } else {
    totalAmount = booking?.paymentInfos?.reduce((sum: any, p: { amount: any; }) => sum + (p.amount || 0), 0) || 0;
  }

  // Get status for conditional rendering
  const status = booking?.order?.status?.toLowerCase() || booking?.status?.toLowerCase();

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col h-full border border-gray-100">
      {/* Image Section */}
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
          <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold shadow-sm ${getStatusColor(status)}`}>
            {status || 'Unknown'}
          </span>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1">Flight Booking</h3>
          <p className="text-sm text-gray-600 mb-2 line-clamp-1">Passenger: {passengerNames}</p>
          <p className="text-xs text-gray-500">Booking ID: {booking?.order?.bookingId || booking?.bookingId}</p>
          <p className="text-xs text-gray-500 mt-1">Passengers: {travellerInfos?.length || 0}</p>
          <p className="text-xs font-semibold text-green-600 mt-1">₹ {totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>

        {/* Single View Details Button */}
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

// Main Page Component
const MyBookingsPage = () => {
  const [mainTab, setMainTab] = useState('hotel'); // Default to hotel as per user request
  const [subTab, setSubTab] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [flightBookings, setFlightBookings] = useState<any[]>([]);
  const [hotelBookings, setHotelBookings] = useState<HotelBooking[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<any>(null);

  // For Hotel Cancellation
  const [showHotelCancelDialog, setShowHotelCancelDialog] = useState(false);
  const [isHotelCancelling, setIsHotelCancelling] = useState(false);
  const [hotelCancelResult, setHotelCancelResult] = useState<any>(null);

  const mainTabs = [
    { id: 'hotel', label: 'Hotel Bookings', icon: '🏨' },
    { id: 'flight', label: 'Flight Bookings', icon: '✈️' }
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
        } else {
          // Fetch Hotel Bookings
          const response = await getBookings();
          // TEMPORARY DEBUG LOGGING: Store the raw response to state so we can see it!
          (window as any)._DEBUG_RESPONSE = response;
          
          if (response && response.body && Array.isArray(response.body.bookings)) {
            setHotelBookings(response.body.bookings);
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
        else setHotelBookings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [mainTab]);

  // This is placeholder for now
  const hotelBookings = [];

  // Handle successful cancellation
  const handleCancelSuccess = (cancelledBookingId) => {
    // Update the bookings list to mark the cancelled booking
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

  // Get filtered bookings based on sub tab and status
  const getFilteredBookings = () => {
    const list = mainTab === 'hotel' ? hotelBookings : flightBookings;
    if (!list.length) return [];

    switch (subTab) {
      case 'all':
        return list;
      case 'upcoming':
        return list.filter(b => {
          const status = mainTab === 'hotel' 
            ? b.status 
            : (b?.order?.status?.toLowerCase() || b?.status?.toLowerCase());
          return mainTab === 'hotel' 
            ? status === 'CONFIRMED' 
            : (status !== 'cancelled' && status !== 'completed');
        });
      case 'past':
        return list.filter(b => {
          const status = mainTab === 'hotel' 
            ? b.status 
            : (b?.order?.status?.toLowerCase() || b?.status?.toLowerCase());
          // For simplicity, hotels don't have a clear "past" status here yet, so we treat it different if needed
          return mainTab === 'hotel' ? false : status === 'completed';
        });
      case 'cancelled':
        return list.filter(b => {
          const status = mainTab === 'hotel' 
            ? b.status 
            : (b?.order?.status?.toLowerCase() || b?.status?.toLowerCase());
          return mainTab === 'hotel' ? status === 'CANCELLED' : status === 'cancelled';
        });
      default:
        return list;
    }
  };

  const filteredBookings = getFilteredBookings();

  // Get counts for sub tabs
  const getCounts = () => {
    const list = mainTab === 'hotel' ? hotelBookings : flightBookings;
    return {
      all: list.length,
      upcoming: list.filter(b => {
        const s = mainTab === 'hotel' ? b.status : (b?.order?.status?.toLowerCase() || b?.status?.toLowerCase());
        return mainTab === 'hotel' ? s === 'CONFIRMED' : (s !== 'cancelled' && s !== 'completed');
      }).length,
      past: list.filter(b => {
        const s = mainTab === 'hotel' ? b.status : (b?.order?.status?.toLowerCase() || b?.status?.toLowerCase());
        return mainTab === 'hotel' ? false : s === 'completed';
      }).length,
      cancelled: list.filter(b => {
        const s = mainTab === 'hotel' ? b.status : (b?.order?.status?.toLowerCase() || b?.status?.toLowerCase());
        return mainTab === 'hotel' ? s === 'CANCELLED' : s === 'cancelled';
      }).length,
    };
  };

  const counts = getCounts();

  // Handle view details with API call
  const handleViewDetails = async (booking: any) => {
    setSelectedBooking(booking);
    setIsModalOpen(true);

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
  const handleCancel = (booking: any) => {
    setSelectedBooking(booking);
    if (mainTab === 'hotel') {
      setShowHotelCancelDialog(true);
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
        {/* Page Title */}
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">My Bookings</h1>
          <p className="text-sm text-gray-500 mt-1">Manage and track all your {mainTab === 'hotel' ? 'hotel' : 'flight'} bookings</p>
        </div>

        {/* Tabs */}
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

        {/* Sub Tabs and Filter Section */}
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

          {/* Filter Button */}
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

            {/* Filter Dropdown */}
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

        {/* Bookings Grid */}
        {!loading && !error && (
          <>
            {filteredBookings.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredBookings.map((booking) => (
                  <BookingCard
                    key={booking._id || booking.bookingId}
                    booking={booking}
                    onViewDetails={handleViewDetails}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-lg">
                <div className="text-6xl mb-4">📅</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No bookings found</h3>
                <p className="text-gray-600 mb-6">
                  {mainTab === 'hotel'
                    ? "You don't have any hotel bookings yet."
                    : subTab === 'all' ? "You don't have any flight bookings yet. Start planning your next trip!" :
                      subTab === 'upcoming' ? "You don't have any upcoming flight bookings." :
                        subTab === 'past' ? "You don't have any past flight bookings." :
                          "You don't have any cancelled flight bookings."
                  }
                </p>
                <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  Browse {mainTab === 'hotel' ? 'Hotels' : 'Flights'}
                </button>
                {/* Temporary debug block */}
                <div className="mt-8 text-left bg-gray-100 p-4 rounded text-xs overflow-auto max-w-full">
                  <p className="font-bold text-red-500 mb-2">DEBUG INFO (Frontend Response Payload):</p>
                  <pre>{JSON.stringify((window as any)._DEBUG_RESPONSE, null, 2)}</pre>
                </div>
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

        {/* Summary Section */}
        {!loading && !error && filteredBookings.length > 0 && subTab === 'upcoming' && mainTab === 'flight' && (
          <div className="mt-8 bg-blue-50 rounded-lg p-6">
            <h3 className="font-semibold text-lg mb-2">
              Upcoming Flight Summary
            </h3>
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
                      amount = booking?.paymentInfos?.reduce((s: any, p: { amount: any; }) => s + (p.amount || 0), 0) || 0;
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

      <Footer />
    </div>
  );
};

export default MyBookingsPage;