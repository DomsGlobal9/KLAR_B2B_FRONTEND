import React, { useState, useEffect } from 'react';
import { getFlightBookings, getFlightBookingsByBookingId, validateBooking } from '../../../api/flightService.api';
import BookingCard from '../bookingComponent/BookingCard';
import BookingDetailsModal from '../bookingComponent/BookingDetailsModal';
import HoldConfirmationDetailsModal from '../bookingComponent/HoldConfirmationDetailsModal';
import FlightTabs from './FlightTabs';

interface FlightBookingsPageProps {
  user: any;
}

const FlightBookingsPage: React.FC<FlightBookingsPageProps> = () => {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showConfirmationDetails, setShowConfirmationDetails] = useState(false);
  const [confirmationData, setConfirmationData] = useState<any>(null);
  const [subTab, setSubTab] = useState('all');
  const [pagination, setPagination] = useState<any>(null);

  useEffect(() => {
    const abortController = new AbortController();

    const fetchFlightBookings = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await getFlightBookings();
        if (!abortController.signal.aborted) {
          if (response.success === true) {
            setBookings(response.data);
            setPagination(response.pagination || null);
          } else {
            setError('Failed to fetch flight bookings');
          }
        }
      } catch (err: any) {
        if (!abortController.signal.aborted) {
          setError(err.message || 'Failed to load flight bookings');
          setBookings([]);
        }
      } finally {
        if (!abortController.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchFlightBookings();

    return () => {
      abortController.abort();
    };
  }, []);

  const handleCancelSuccess = (cancelledBookingId: any) => {
    setBookings((prevBookings) =>
      prevBookings.map((booking) => {
        const bookingId = booking?.order?.bookingId || booking?.bookingId;
        if (bookingId === cancelledBookingId) {
          if (booking.order) {
            return { ...booking, order: { ...booking.order, status: 'cancelled' } };
          } else {
            return { ...booking, status: 'cancelled' };
          }
        }
        return booking;
      }),
    );
  };

  const handleViewDetails = async (booking: any) => {
    setIsModalOpen(true);
    setSelectedBooking(null);

    try {
      const bookingId = booking?.order?.bookingId || booking?.bookingId;
      const detailedBooking = await getFlightBookingsByBookingId(bookingId);
      setSelectedBooking(detailedBooking.data);
    } catch (error) {
      setIsModalOpen(false);
    }
  };

  const handleConfirmBooking = async (booking: any) => {
    try {
      const bookingId = booking?.bookingId || booking?.order?.bookingId;

      if (!bookingId) {
        alert('Booking ID not found');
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
          passengers: response.passengers || booking?.travellers || booking?.passengers,
        });
        setShowConfirmationDetails(true);
      } else {
        alert(response.message || response.status?.message || 'Validation failed');
      }
    } catch (error: any) {
      alert(error?.response?.data?.message || 'Failed to validate booking');
    }
  };

  const handleFinalConfirmation = async (data: any) => {
    try {
      setShowConfirmationDetails(false);

      setBookings((prevBookings) =>
        prevBookings.map((booking: any) => {
          const bookingId = booking?.order?.bookingId || booking?.bookingId;
          if (bookingId === data.bookingId) {
            if (booking.order) {
              return {
                ...booking,
                order: {
                  ...booking.order,
                  status: 'success',
                },
              };
            } else {
              return {
                ...booking,
                status: 'success',
              };
            }
          }
          return booking;
        }),
      );

      alert('Booking confirmed successfully!');
    } catch (error) {
      alert('Failed to confirm booking');
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedBooking(null);
  };

  const getFilteredBookings = () => {
    const getStatus = (b: any) => {
      const status = b?.order?.status || b?.status;
      return typeof status === 'string' ? status.toLowerCase() : '';
    };

    switch (subTab) {
      case 'all':
        return bookings;
      case 'confirmed':
        return bookings.filter(b => getStatus(b) === 'success' || getStatus(b) === 'completed');
      case 'cancelled':
        return bookings.filter(b => getStatus(b) === 'cancelled');
      default:
        return bookings;
    }
  };

  const getCounts = () => {
    const getStatus = (b: any) => {
      const status = b?.order?.status || b?.status;
      return typeof status === 'string' ? status.toLowerCase() : '';
    };

    return {
      all: bookings.length || 0,
      confirmed: bookings.filter(b => getStatus(b) === 'success' || getStatus(b) === 'completed').length || 0,
      cancelled: bookings.filter(b => getStatus(b) === 'cancelled').length || 0,
    };
  };

  const filteredBookings = getFilteredBookings();
  const counts = getCounts();

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">Loading your flight bookings...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 bg-white rounded-lg">
        <div className="text-6xl mb-4">⚠️</div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Oops! No Booking details found</h3>
        <p className="text-gray-600 mb-6">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <>
      <FlightTabs subTab={subTab} onSubTabChange={setSubTab} counts={counts} />

      {filteredBookings.length > 0 ? (
        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 w-full">
          <div className="overflow-x-auto">
            <table className="w-full table-auto divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    #
                  </th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Booking Date
                  </th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Booking ID
                  </th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Passengers
                  </th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Amount
                  </th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredBookings.map((booking, index) => (
                  <BookingCard
                    key={booking._id || booking.bookingId}
                    booking={booking}
                    index={index + 1}
                    onViewDetails={handleViewDetails}
                    onCancelSuccess={handleCancelSuccess}
                    onConfirmBooking={handleConfirmBooking}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-8 flex justify-center">
              <nav className="flex items-center gap-2">
                <button
                  disabled={!pagination.hasPrevPage}
                  className={`px-3 py-2 rounded-lg border ${
                    pagination.hasPrevPage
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
                  className={`px-3 py-2 rounded-lg border ${
                    pagination.hasNextPage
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
      ) : (
        <div className="text-center py-12 bg-white rounded-lg">
          <div className="text-6xl mb-4">✈️</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No flight bookings found</h3>
          <p className="text-gray-600 mb-6">
            {subTab === 'all'
              ? "You don't have any flight bookings yet. Start planning your next trip!"
              : subTab === 'confirmed'
                ? "You don't have any confirmed flight bookings."
                : "You don't have any cancelled flight bookings."}
          </p>
          <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            Search Flights
          </button>
        </div>
      )}

      {showConfirmationDetails && confirmationData && (
        <HoldConfirmationDetailsModal
          data={confirmationData}
          onClose={() => setShowConfirmationDetails(false)}
          onConfirm={handleFinalConfirmation}
        />
      )}

      {isModalOpen && selectedBooking && (
        <BookingDetailsModal
          booking={selectedBooking}
          onClose={handleCloseModal}
          onCancelSuccess={handleCancelSuccess}
        />
      )}
    </>
  );
};

export default FlightBookingsPage;