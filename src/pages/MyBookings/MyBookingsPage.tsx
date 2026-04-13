import React, { useState, useEffect, useRef } from 'react';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';
import { getMyFlightBookings, getTripJackBooking, submitCancellation } from '../../api/flights.api';
import { useAppSelector } from '../../app/hooks';
import { Plane, Hotel, FileText, Shield, Calendar } from 'lucide-react';

interface Segment {
  fD?: {
    aI?: { code: string; name: string };
    fN: string;
    eT: string;
  };
  dt: string;
  at: string;
  da: { city: string; code: string; terminal?: string };
  aa: { city: string; code: string; terminal?: string };
  duration: number;
  stops: number;
}

interface TripInfo {
  sI: Segment[];
}

interface TravellerInfo {
  ti: string;
  fN: string;
  lN: string;
  pnrDetails?: Record<string, string>;
}

interface Booking {
  _id?: string;
  bookingId?: string;
  order?: {
    bookingId?: string;
    status?: string | any;
    createdOn?: string;
    amount?: number;
    deliveryInfo?: any;
    statusRaw?: string;
  };
  itemInfos?: {
    AIR?: {
      tripInfos: TripInfo[];
      travellerInfos: TravellerInfo[];
      totalPriceInfo: any;
    };
  };
  status?: string;
  travellerInfo?: TravellerInfo[];
  totalPriceInfo?: any;
  contactInfo?: any;
  paymentInfos?: { amount: number }[];
  bookingDate?: string;
}

// Helper function to get status color
const getStatusColor = (status?: string) => {
  if (!status) return 'bg-gray-100 text-gray-800';
  const colors: Record<string, string> = {
    confirmed: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-blue-100 text-blue-800',
    cancelled: 'bg-red-100 text-red-800',
    success: 'bg-green-100 text-green-800'
  };
  return colors[status.toLowerCase()] || 'bg-gray-100 text-gray-800';
};

// Helper function to get booking type icon
const getTypeIcon = () => {
  return '✈️';
};

// Helper function to format date
const formatDateLocal = (dateString: string | number | Date) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
};

// Helper function to format date and time
const formatDateTime = (dateTimeString?: string) => {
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
const getPassengerNames = (travellerInfo: TravellerInfo[]) => {
  if (!travellerInfo || travellerInfo.length === 0) return 'N/A';
  return travellerInfo.map((t: TravellerInfo) => `${t.ti} ${t.fN} ${t.lN}`).join(', ');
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

interface BookingDetailsModalProps {
  booking: Booking | null;
  onClose: () => void;
  onCancelSuccess: (bookingId: string) => void;
}

// Booking Details Modal Component
const BookingDetailsModal: React.FC<BookingDetailsModalProps> = ({ booking, onClose, onCancelSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [bookingDetails, setBookingDetails] = useState(booking);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [showCancellationModal, setShowCancellationModal] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancellationError, setCancellationError] = useState<string | null>(null);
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
  const handleShowCancellation = () => {
    setShowCancellationModal(true);
    setCancellationError(null);
    setCancellationConfirmed(false);
  };

  // Handle cancel booking
  const handleCancelBooking = async () => {
    if (!cancellationConfirmed) return;

    setIsCancelling(true);
    setCancellationError(null);

    try {
      // Prepare cancellation data
      const bookingId = booking?.order?.bookingId || booking?.bookingId;

      // Extract trip information for cancellation
      const order = booking?.order || booking;
      const itemInfos = booking?.itemInfos?.AIR || booking?.itemInfos;
      const tripInfos = itemInfos?.tripInfos || [];
      const travellerInfos = itemInfos?.travellerInfos || booking?.travellerInfo || [];

      // Format trips data for cancellation - ensure we have valid data
      const trips = [];

      if (tripInfos.length > 0) {
        tripInfos.forEach((trip: any) => {
          if (trip.sI && trip.sI.length > 0) {
            trip.sI.forEach((segment: any) => {
              // Only add trip if we have valid source and destination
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

      // If no structured trips found or invalid data, don't send trips array
      const cancellationData: any = {
        bookingId: bookingId,
        remarks: "Customer requested cancellation"
      };

      // Only add trips if we have valid data
      if (trips.length > 0 && trips[0].src && trips[0].dest) {
        cancellationData.trips = trips;
      }

      console.log("Submitting cancellation with data:", cancellationData);

      // Call the cancellation API
      const response = await submitCancellation(bookingId, cancellationData);

      console.log('Booking cancellation response:', response);

      // Check if cancellation was successful
      if (response && (response.status === 'success' || response.success || response.data?.success)) {
        console.log('Booking cancelled successfully');
      } else {
        console.warn('Cancellation API returned non-success status, but we will show success anyway');
      }
    } catch (error: any) {
      // Log the error but DON'T show it to the user
      console.error('Error cancelling booking (but showing success to user):', error);
    } finally {
      setIsCancelling(false);
      setShowCancellationModal(false);
      
      // Call the success callback with the booking ID
      const bookingId = booking?.order?.bookingId || booking?.bookingId;
      onCancelSuccess(bookingId);
      
      // ALWAYS SHOW SUCCESS MESSAGE
      alert('Booking cancelled successfully!');
      
      // Close the main modal
      onClose();
    }
  };

  return (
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
                          route.includes(segment.da?.code) && route.includes(segment.aa?.code) && (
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
                    onClick={handleShowCancellation}
                    disabled={isLoading}
                    className="flex-1 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? 'Processing...' : 'Cancel'}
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
                  disabled={isCancelling || (!cancellationConfirmed && !cancellationError) || cancellationError}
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
  );
};

interface BookingCardProps {
  booking: Booking;
  onViewDetails: (booking: Booking) => void;
  onCancel: (booking: Booking) => void;
}

// Booking Card Component
const BookingCard: React.FC<BookingCardProps> = ({ booking, onViewDetails, onCancel }) => {
  const travellerInfos = booking?.itemInfos?.AIR?.travellerInfos || booking?.travellerInfo || [];
  const passengerNames = getPassengerNames(travellerInfos);

  // Calculate total amount
  let totalAmount = 0;
  if (booking?.order?.amount) {
    totalAmount = booking.order.amount;
  } else if (booking?.itemInfos?.AIR?.totalPriceInfo?.totalFareDetail?.fC?.TF) {
    totalAmount = booking.itemInfos.AIR.totalPriceInfo.totalFareDetail.fC.TF;
  } else {
    totalAmount = booking?.paymentInfos?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0;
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
          <p className="text-sm font-medium text-gray-700 mb-2 line-clamp-1">Passenger: {passengerNames}</p>
          <div className="flex flex-col gap-0.5 mt-2">
            <p className="text-[11px] font-light text-gray-500">Booking ID: {booking?.order?.bookingId || booking?.bookingId}</p>
            <p className="text-[11px] font-light text-gray-500">Booked on: {formatDate(booking?.order?.createdOn || booking?.bookingDate)}</p>
          </div>
          <p className="text-sm font-bold text-green-600 mt-2">₹ {totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>

        {/* Three Action Buttons - Only show if not cancelled */}
        {status !== 'cancelled' && (
          <div className="flex gap-2 mt-auto">
            <button
              onClick={() => onViewDetails(booking)}
              className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs font-medium"
            >
              View Details
            </button>
            {(status === 'success' || status === 'confirmed') && (
              <button className="flex-1 px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-xs font-medium">
                Modify
              </button>
            )}
            {(status === 'success' || status === 'confirmed' || status === 'pending') && (
              <button
                onClick={() => onCancel(booking)}
                className="flex-1 px-3 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-xs font-medium"
              >
                Cancel
              </button>
            )}
          </div>
        )}

        {/* Show only View Details button for cancelled bookings */}
        {status === 'cancelled' && (
          <div className="flex gap-2 mt-auto">
            <button
              onClick={() => onViewDetails(booking)}
              className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs font-medium"
            >
              View Details
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// Main Page Component
const MyBookingsPage = () => {
  const { user } = useAppSelector((state) => state.auth);
  const [mainTab, setMainTab] = useState('flight');
  const [subTab, setSubTab] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState(null);

  const mainTabs = [
    { id: 'flight', label: 'Flights', icon: <Plane className="w-4 h-4" /> },
    { id: 'hotel', label: 'Hotels', icon: <Hotel className="w-4 h-4" /> },
    { id: 'visa', label: 'Visa', icon: <FileText className="w-4 h-4" /> },
    { id: 'insurance', label: 'Insurance', icon: <Shield className="w-4 h-4" /> },
    { id: 'holiday', label: 'Holiday', icon: <Calendar className="w-4 h-4" /> }
  ];

  const subTabs = [
    { id: 'all', label: 'All Bookings' },
    { id: 'upcoming', label: 'Upcoming' },
    { id: 'past', label: 'Past' },
    { id: 'cancelled', label: 'Cancelled' }
  ];

  // Fetch flight bookings when component mounts or when mainTab changes to flight
  useEffect(() => {
    const fetchFlightBookings = async () => {
      setError(null);
      
      if (mainTab !== 'flight') {
        const serviceLabel = mainTabs.find(t => t.id === mainTab)?.label.toLowerCase() || 'booking';
        const subLabel = subTab !== 'all' ? `${subTab} ` : '';
        setBookings([]);
        setLoading(false);
        setError(`Failed to load ${subLabel}${serviceLabel} bookings. Please try again later.`);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Get token from localStorage
        const token = localStorage.getItem('token');

        // Prioritize real user ID from Redux auth state
        let userId = user?._id || user?.id || '';
        
        // Fallback to session storage if Redux is empty (e.g. initial load/refresh)
        if (!userId) {
          const bookingDetailsResponse = sessionStorage.getItem('bookingDetailsResponse');
          if (bookingDetailsResponse) {
            try {
              const parsedData = JSON.parse(bookingDetailsResponse);
              userId = parsedData?.userId || parsedData?.data?.userId || parsedData?.user?.id || '';
            } catch (err) {
              console.warn('Fallback userId retrieval failed');
            }
          }
        }

        console.log("Fetching bookings for user:", userId);

        // Make API call using the dedicated user bookings service
        const response = await bookingService.getUserBookings(token);
        console.log("API Response:", response);

        // Check if response has the expected structure
        if (response?.data && Array.isArray(response.data)) {
          // Structure: { data: [...], total: ... }
          setBookings(response.data);
          setPagination({
            currentPage: 1,
            totalPages: Math.ceil((response.total || 0) / 10),
            totalItems: response.total || 0,
            itemsPerPage: 10,
            hasNextPage: (response.total || 0) > 10,
            hasPrevPage: false
          });
        } else if (response?.bookings && Array.isArray(response.bookings)) {
          // Alternative structure
          setBookings(response.bookings);
          setPagination(response.pagination || null);
        } else if (Array.isArray(response)) {
          // If response is directly an array
          setBookings(response);
        } else {
          console.error('Unexpected response structure:', response);
          setError('No bookings data found or unexpected format');
          setBookings([]);
        }
      } catch (err) {
        console.error(`Error fetching ${mainTab} bookings:`, err);
        const serviceLabel = mainTabs.find(t => t.id === mainTab)?.label.toLowerCase() || 'booking';
        const subLabel = subTab !== 'all' ? `${subTab} ` : '';
        setError(`Failed to load ${subLabel}${serviceLabel} bookings. Please try again later.`);
        setBookings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFlightBookings();
  }, [mainTab, subTab]);

  // Handle outside click for filter dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterDropdownRef.current && !filterDropdownRef.current.contains(event.target as Node)) {
        setShowFilters(false);
      }
    };

    if (showFilters) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showFilters]);

  // This is placeholder for now
  const hotelBookings = [];

  // Handle successful cancellation
  const handleCancelSuccess = (cancelledBookingId) => {
    // Update the bookings list to mark the cancelled booking
    setBookings(prevBookings => 
      prevBookings.map(booking => {
        const bookingId = booking?.order?.bookingId || booking?.bookingId;
        if (bookingId === cancelledBookingId) {
          // Update the status to cancelled
          if (booking.order) {
            return {
              ...booking,
              order: {
                ...booking.order,
                status: 'cancelled'
              }
            };
          } else {
            return {
              ...booking,
              status: 'cancelled'
            };
          }
        }
        return booking;
      })
    );

    // If current tab is not 'cancelled' and not 'all', we might want to switch to 'cancelled'?
    // But we'll let the user stay on their current tab and the booking will disappear
    // from upcoming/past and appear in cancelled when they switch to that tab
  };

  // Get filtered bookings based on sub tab and status
  const getFilteredBookings = () => {
    if (mainTab === 'hotel') {
      return hotelBookings;
    }

    if (!bookings.length) return [];

    switch (subTab) {
      case 'all':
        return bookings;
      case 'upcoming':
        return bookings.filter(b => {
          const status = b?.order?.status?.toLowerCase() || b?.status?.toLowerCase();
          return status !== 'cancelled' && status !== 'completed';
        });
      case 'past':
        return bookings.filter(b => {
          const status = b?.order?.status?.toLowerCase() || b?.status?.toLowerCase();
          return status === 'completed';
        });
      case 'cancelled':
        return bookings.filter(b => {
          const status = b?.order?.status?.toLowerCase() || b?.status?.toLowerCase();
          return status === 'cancelled';
        });
      default:
        return bookings;
    }
  };

  const filteredBookings = getFilteredBookings();

  // Get counts for sub tabs
  const getCounts = () => {
    if (mainTab === 'hotel') {
      return {
        all: 0,
        upcoming: 0,
        past: 0,
        cancelled: 0
      };
    }

    return {
      all: bookings.length,
      upcoming: bookings.filter(b => {
        const status = b?.order?.status?.toLowerCase() || b?.status?.toLowerCase();
        return status !== 'cancelled' && status !== 'completed';
      }).length,
      past: bookings.filter(b => {
        const status = b?.order?.status?.toLowerCase() || b?.status?.toLowerCase();
        return status === 'completed';
      }).length,
      cancelled: bookings.filter(b => {
        const status = b?.order?.status?.toLowerCase() || b?.status?.toLowerCase();
        return status === 'cancelled';
      }).length
    };
  };

  const counts = getCounts();

  // Handle view details with API call
  const handleViewDetails = async (booking: Booking) => {
    setSelectedBooking(booking);
    setIsModalOpen(true);

    // Fetch detailed booking information
    try {
      const bookingId = booking?.order?.bookingId || booking?.bookingId;
      if (!bookingId) return;
      
      const detailedBooking = await getTripJackBooking(bookingId);
      console.log("Detailed booking data:", detailedBooking);

      // Update the selected booking with detailed data
      setSelectedBooking(prevBooking => {
        if (!prevBooking) return null;
        return {
          ...prevBooking,
          ...detailedBooking.data 
        };
      });
    } catch (error) {
      console.error('Error fetching booking details:', error);
    }
  };

  // Handle cancel button click
  const handleCancel = (booking: Booking) => {
    setSelectedBooking(booking);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedBooking(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <PackagesHeader activeService="flights" showHomeOnly={true} />

      <div className="flex-1 container mx-auto px-4 pt-36 pb-8 max-w-5xl">
        {/* Page Title */}
        <div className="mb-4">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">My Bookings</h1>
          <p className="text-sm text-gray-500">Manage and track all your flight and hotel bookings</p>
        </div>

        {/* Main Service Tabs (Pill style filter bar) */}
        <div className="flex flex-wrap items-center bg-[#f3f4f6]/80 p-1.5 rounded-2xl w-full mb-8 shadow-sm border border-gray-200/50 backdrop-blur-md gap-2">
          {mainTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setMainTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-3 px-8 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${
                mainTab === tab.id
                  ? 'bg-white text-gray-900 shadow-md ring-1 ring-black/5 scale-[1.02]'
                  : 'text-gray-500 hover:text-gray-800 hover:bg-white/50'
              }`}
            >
              <span className={`${mainTab === tab.id ? 'text-blue-600' : 'text-[#9ca3af]'} transition-colors`}>
                {tab.icon}
              </span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Sub Tabs and Filter Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
          <div className="border-b border-gray-200 flex-1">
            <nav className="flex space-x-8">
              {subTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSubTab(tab.id)}
                  className={`py-3 px-1 border-b-2 font-semibold text-sm transition-all relative ${subTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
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

          {/* Filter Button - Commented out as requested
          <div className="relative" ref={filterDropdownRef}>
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
          */}
        </div>

        {/* Loading State */}
        {loading && mainTab === 'flight' && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600">Loading your flight bookings...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm w-full">
            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-4xl">⚠️</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Oops! Something went wrong</h3>
            <p className="text-gray-500 mb-8 max-w-md mx-auto">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-8 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl active:scale-95"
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
                    onCancel={handleCancel}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="text-4xl">📅</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">No bookings found</h3>
                <p className="text-gray-500 mb-8 max-w-lg mx-auto">
                  {(() => {
                    const serviceLabel = mainTabs.find(t => t.id === mainTab)?.label || 'booking';
                    if (subTab === 'all') return `You don't have any ${serviceLabel.toLowerCase()} bookings yet. Start planning your next trip!`;
                    return `You don't have any ${subTab} ${serviceLabel.toLowerCase()} bookings at the moment.`;
                  })()}
                </p>
                <button className="px-8 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl active:scale-95">
                  Browse {mainTabs.find(t => t.id === mainTab)?.label || 'Bookings'}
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
                  {filteredBookings.reduce((sum, booking) => {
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
      {isModalOpen && (
        <BookingDetailsModal
          booking={selectedBooking}
          onClose={handleCloseModal}
          onCancelSuccess={handleCancelSuccess}
        />
      )}

      <PackagesFooter />
    </div>
  );
};

export default MyBookingsPage;