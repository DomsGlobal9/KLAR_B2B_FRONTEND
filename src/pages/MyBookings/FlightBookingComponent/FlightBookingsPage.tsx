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

  const fetchFlightBookings = async (page: number = 1, filter: string = 'all') => {
    setLoading(true);
    setError(null);

    try {
      const response = await getFlightBookings({
        page,
        limit: 10,
        filter: filter as 'all' | 'upcoming' | 'past' | 'cancelled'
      });

      if (response.success === true) {
        setBookings(response.data);
        setPagination(response.pagination);
      } else {
        setError('Failed to fetch flight bookings');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load flight bookings');
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlightBookings(1, subTab);
  }, [subTab]);

  const handleTabChange = (tab: string) => {
    setSubTab(tab);
  };

  const handlePageChange = (newPage: number) => {
    fetchFlightBookings(newPage, subTab);
  };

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

  const isCancellable = (booking: any): boolean => {
    if (!booking) return false;

    const status = booking.status?.toUpperCase();
    if (status === 'INITIATED' || status === 'CANCELLED' || status === 'CANCEL_REQUESTED') {
      return false;
    }

    if (!booking.departureDate) return false;

    const parts = booking.departureDate.split('/');
    if (parts.length !== 3) return false;

    const dateStr = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const departureDate = new Date(dateStr);
    departureDate.setHours(0, 0, 0, 0);

    return departureDate >= today;
  };

  const getCounts = () => {
    return {
      all: pagination?.total || 0,
      upcoming: 0,
      past: 0,
      cancelled: 0,
    };
  };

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
          onClick={() => fetchFlightBookings(1, subTab)}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <>
      <FlightTabs subTab={subTab} onSubTabChange={handleTabChange} counts={counts} />

      {bookings.length > 0 ? (
        <>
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
                      Departure Date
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
                  {bookings.map((booking, index) => (
                    <BookingCard
                      key={booking._id || booking.bookingId}
                      booking={booking}
                      index={index + 1 + ((pagination?.page || 1) - 1) * (pagination?.limit || 10)}
                      onViewDetails={handleViewDetails}
                      onCancelSuccess={handleCancelSuccess}
                      onConfirmBooking={handleConfirmBooking}
                      isCancellable={isCancellable(booking)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-4 flex justify-center">
              <nav className="flex items-center gap-0.5">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={!pagination.hasPrevPage}
                  className={`px-2 py-1 rounded text-xs transition-colors ${pagination.hasPrevPage
                    ? 'text-gray-700 hover:bg-gray-100'
                    : 'text-gray-400 cursor-not-allowed'
                    }`}
                >
                  ‹
                </button>

                {[...Array(pagination.totalPages)].map((_, i) => {
                  const pageNum = i + 1;
                  const isActive = pagination.page === pageNum;
                  const showPage =
                    pageNum === 1 ||
                    pageNum === pagination.totalPages ||
                    Math.abs(pagination.page - pageNum) <= 1;

                  if (!showPage) {
                    if (i === 1 || i === pagination.totalPages - 2) {
                      return <span key={i} className="px-1 text-gray-400 text-xs">…</span>;
                    }
                    return null;
                  }

                  return (
                    <button
                      key={i}
                      onClick={() => handlePageChange(pageNum)}
                      className={`px-2.5 py-1 rounded text-xs transition-colors ${isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                        }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={!pagination.hasNextPage}
                  className={`px-2 py-1 rounded text-xs transition-colors ${pagination.hasNextPage
                    ? 'text-gray-700 hover:bg-gray-100'
                    : 'text-gray-400 cursor-not-allowed'
                    }`}
                >
                  ›
                </button>
              </nav>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12 bg-white rounded-lg">
          <div className="text-6xl mb-4">✈️</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No flight bookings found</h3>
          <p className="text-gray-600 mb-6">
            {subTab === 'all'
              ? "You don't have any flight bookings yet. Start planning your next trip!"
              : subTab === 'upcoming'
                ? "You don't have any upcoming flight bookings."
                : subTab === 'past'
                  ? "You don't have any past flight bookings."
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