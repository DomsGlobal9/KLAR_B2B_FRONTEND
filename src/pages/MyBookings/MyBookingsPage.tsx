import React, { useState, useEffect, useRef } from 'react';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';
import { getMyFlightBookings, getTripJackBooking, submitCancellation } from '../../api/flights.api';
import { useAppSelector } from '../../app/hooks';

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

  const handleConfirmCancellation = async () => {
    if (isCancelling) return;

    setIsCancelling(true);
    setCancellationError(null);

    try {
      const bookingId = booking?.order?.bookingId || booking?.bookingId;
      console.log('=== CANCELLATION DEBUG ===');
      console.log('1. Booking ID:', bookingId);

      const itemInfos = booking?.itemInfos?.AIR || booking?.itemInfos;
      const tripInfos = itemInfos?.tripInfos || [];
      const travellerInfos = itemInfos?.travellerInfos || booking?.travellerInfo || [];

      console.log('2. Item Infos:', itemInfos);
      console.log('3. Trip Infos:', tripInfos);
      console.log('4. Traveller Infos:', travellerInfos);

      const trips = [];
      if (tripInfos.length > 0) {
        tripInfos.forEach((trip: any) => {
          if (trip.sI && trip.sI.length > 0) {
            const firstSegment = trip.sI[0];
            const lastSegment = trip.sI[trip.sI.length - 1];
            const pureDate = firstSegment.dt ? firstSegment.dt.split('T')[0] : '';

            trips.push({
              src: firstSegment.da.code,
              dest: lastSegment.aa.code,
              departureDate: pureDate,
              travellers: travellerInfos.map((t: any) => ({
                fn: t.fN || '',
                ln: t.lN || ''
              }))
            });
          }
        });
      }

      const cancellationRequestData: any = {
        bookingId: bookingId,
        remarks: cancellationRemarks || "Customer requested cancellation"
      };

      if (trips.length > 0) {
        cancellationRequestData.trips = trips;
      }

      console.log('5. Final Request Data:', JSON.stringify(cancellationRequestData, null, 2));

      const response = await confirmCancellation(bookingId, cancellationRequestData);
      console.log('6. API Response:', response);

      setShowCancellationCharges(false);
      onCancelSuccess(booking?.order?.bookingId || booking?.bookingId);
      alert('Booking cancelled successfully!');
      onClose();
    } catch (error: any) {
      console.error('=== CANCELLATION ERROR ===');
      console.error('Full error object:', error);
      console.error('Error response:', error.response);
      console.error('Error data:', error.response?.data);
      console.error('Error status:', error.response?.status);
      console.error('Error message:', error.message);

      // Show more specific error message
      const errorMessage = error.response?.data?.message ||
        error.response?.data?.error ||
        error.response?.data?.errors?.join(', ') ||
        error.message ||
        'Failed to cancel booking';

      setCancellationError(errorMessage);
      alert(`Cancellation failed: ${errorMessage}`); // This will show the real error
    } finally {
      setIsCancelling(false);
    }
  };

  const order = booking?.order || booking;
  const itemInfos = booking?.itemInfos?.AIR || booking?.itemInfos;
  const tripInfos = itemInfos?.tripInfos || [];
  const travellerInfos = itemInfos?.travellerInfos || booking?.travellerInfo || [];
  const totalPriceInfo = itemInfos?.totalPriceInfo || booking?.totalPriceInfo;

  const contactInfo = getContactInfo(order?.deliveryInfo || booking?.contactInfo);
  const passengerNames = getPassengerNames(travellerInfos);

  let totalAmount = 0;
  if (order?.amount) {
    totalAmount = order.amount;
  } else if (totalPriceInfo?.totalFareDetail?.fC?.TF) {
    totalAmount = totalPriceInfo.totalFareDetail.fC.TF;
  } else {
    totalAmount = booking?.paymentInfos?.reduce((sum: any, p: { amount: any }) => sum + (p.amount || 0), 0) || 0;
  }

  // Safely get status for cancel button check
  const orderStatus = typeof (order?.status) === 'string' ? order.status.toLowerCase() : '';
  const bookingStatus = typeof (booking?.status) === 'string' ? booking.status.toLowerCase() : '';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Flight Booking Details</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6">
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
                {typeof (order?.status || booking?.status) === 'string'
                  ? (order?.status || booking?.status)
                  : 'Unknown'}
              </span>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Flight Booking</h3>
            <p className="text-gray-600 mb-1">Passenger: {passengerNames}</p>
            <p className="text-sm text-gray-500">Booking ID: {order?.bookingId || booking?.bookingId}</p>
            <p className="text-sm text-gray-500">Booked on: {formatDateTime(order?.createdOn || booking?.bookingDate)}</p>
          </div>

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

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-500">Booking ID</p>
              <p className="font-semibold">{order?.bookingId || booking?.bookingId}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-500">Status</p>
              <p className={`font-semibold capitalize ${getStatusColor(order?.status || booking?.status)}`}>
                {/* {order?.status || booking?.status || 'Unknown'} */}
                {typeof (order?.status || booking?.status) === 'string'
                  ? (order?.status || booking?.status)
                  : 'Unknown'}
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
                      {passenger.pnrDetails && (
                        <p className="text-gray-600 col-span-2">
                          PNR: <span className="text-gray-900">{Object.values(passenger.pnrDetails).join(', ')}</span>
                        </p>
                      )}
                      {passenger.fd?.cc && (
                        <p className="text-gray-600">Class: <span className="text-gray-900">{passenger.fd.cc}</span></p>
                      )}
                      {passenger.fd?.bI?.cB && (
                        <p className="text-gray-600">Cabin Baggage: <span className="text-gray-900">{passenger.fd.bI.cB}</span></p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3 border-t border-gray-200 pt-6">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              Close
            </button>
            {(orderStatus === 'success' || bookingStatus === 'confirmed' || bookingStatus === 'pending') && (
              <button
                onClick={handleOpenRemarkModal}
                className="flex-1 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors font-medium"
              >
                Cancel Booking
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Cancellation Modal - Now handles API call */}
      {showRemarkModal && (
        <CancellationModal
          booking={booking}
          isOpen={showRemarkModal}
          onClose={() => setShowRemarkModal(false)}
          onProceed={handleProceedToCharges}
        />
      )}

      {/* Cancellation Charges Display Modal - Only displays pre-fetched data */}
      {showCancellationCharges && cancellationData && (
        <CancellationChargesDisplayModal
          isOpen={showCancellationCharges}
          onClose={() => setShowCancellationCharges(false)}
          cancellationData={cancellationData}
          bookingDetails={booking}
          onConfirmCancel={handleConfirmCancellation}
          isLoading={isCancelling}
          error={cancellationError}
          remarks={cancellationRemarks}
          bookingId={booking?.order?.bookingId || booking?.bookingId}
        />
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

  let totalAmount = 0;
  if (booking?.order?.amount) {
    totalAmount = booking.order.amount;
  } else if (booking?.itemInfos?.AIR?.totalPriceInfo?.totalFareDetail?.fC?.TF) {
    totalAmount = booking.itemInfos.AIR.totalPriceInfo.totalFareDetail.fC.TF;
  } else {
    totalAmount = booking?.paymentInfos?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0;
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
    { id: 'hotel', label: 'Hotel Bookings', icon: '🏨' },
    { id: 'flight', label: 'Flight Bookings', icon: '✈️' }
  ];

  const subTabs = [
    { id: 'all', label: 'All Bookings' },
    { id: 'upcoming', label: 'Upcoming' },
    { id: 'past', label: 'Past' },
    { id: 'cancelled', label: 'Cancelled' }
  ];

  useEffect(() => {
    const fetchFlightBookings = async () => {
      if (mainTab !== 'flight') return;

      setLoading(true);
      setError(null);

      try {
        const token = localStorage.getItem('authToken');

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

        const response = await getMyFlightBookings(token, userId);

        if (response?.data?.bookings && Array.isArray(response.data.bookings)) {
          setBookings(response.data.bookings);
          setPagination(response.data.pagination || null);
        } else if (response?.bookings && Array.isArray(response.bookings)) {
          setBookings(response.bookings);
          setPagination(response.pagination || null);
        } else if (Array.isArray(response)) {
          setBookings(response);
        } else {
          setError('Unexpected response format from server');
          setBookings([]);
        }
      } catch (err) {
        console.error('Error fetching flight bookings:', err);
        setError('Failed to load flight bookings. Please try again later.');
        setBookings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFlightBookings();
  }, [mainTab]);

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

  const handleCancelSuccess = (cancelledBookingId) => {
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

  const getFilteredBookings = () => {
    if (mainTab === 'hotel') return hotelBookings;
    if (!bookings.length) return [];

    switch (subTab) {
      case 'all':
        return bookings;
      case 'upcoming':
        return bookings.filter(b => {
          const status = b?.order?.status || b?.status;
          const statusString = typeof status === 'string' ? status.toLowerCase() : '';
          return statusString !== 'cancelled' && statusString !== 'completed';
        });
      case 'past':
        return bookings.filter(b => {
          const status = b?.order?.status || b?.status;
          const statusString = typeof status === 'string' ? status.toLowerCase() : '';
          return statusString === 'completed';
        });
      case 'cancelled':
        return bookings.filter(b => {
          const status = b?.order?.status || b?.status;
          const statusString = typeof status === 'string' ? status.toLowerCase() : '';
          return statusString === 'cancelled';
        });
      default:
        return bookings;
    }
  };

  const getCounts = () => {
    if (mainTab === 'hotel') return { all: 0, upcoming: 0, past: 0, cancelled: 0 };

    return {
      all: bookings.length,
      upcoming: bookings.filter(b => {
        const status = b?.order?.status || b?.status;
        const statusString = typeof status === 'string' ? status.toLowerCase() : '';
        return statusString !== 'cancelled' && statusString !== 'completed';
      }).length,
      past: bookings.filter(b => {
        const status = b?.order?.status || b?.status;
        const statusString = typeof status === 'string' ? status.toLowerCase() : '';
        return statusString === 'completed';
      }).length,
      cancelled: bookings.filter(b => {
        const status = b?.order?.status || b?.status;
        const statusString = typeof status === 'string' ? status.toLowerCase() : '';
        return statusString === 'cancelled';
      }).length
    };
  };

  const filteredBookings = getFilteredBookings();
  const counts = getCounts();

  // Handle view details with API call
  const handleViewDetails = async (booking: Booking) => {
    setSelectedBooking(booking);
    setIsModalOpen(true);
    setSelectedBooking(null);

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
      <PackagesHeader activeService="flights" />

      <div className="flex-1 container mx-auto px-4 pt-36 pb-8 max-w-5xl">
        {/* Page Title */}
        <div className="mb-6">
          <h1 className="text-2xl md:text-4xl font-bold text-gray-900">My Bookings</h1>
          <p className="text-sm text-gray-500 mt-1">Manage and track all your flight and hotel bookings</p>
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

          {/* Filter Button */}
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
        </div>

        {loading && mainTab === 'flight' && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600">Loading your flight bookings...</p>
          </div>
        )}

        {error && mainTab === 'flight' && (
          <div className="text-center py-16 bg-white rounded-3xl border border-gray-100 shadow-sm max-w-2xl mx-auto">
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