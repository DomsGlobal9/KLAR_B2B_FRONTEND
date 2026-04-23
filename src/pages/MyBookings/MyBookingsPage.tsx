import React, { useState, useEffect } from 'react';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';
import { getFlightBookings, getFlightBookingsByBookingId } from '../../api/flightService.api';
import BookingCard from './bookingComponent/BookingCard';
import BookingDetailsModal from './bookingComponent/BookingDetailsModal';

const MyBookingsPage = () => {
  const [mainTab, setMainTab] = useState('flight');
  const [subTab, setSubTab] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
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

    fetchFlightBookings();
  }, [mainTab]);

  const hotelBookings = [];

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

  const handleViewDetails = async (booking: any) => {
    setIsModalOpen(true);
    setSelectedBooking(null);

    try {
      const bookingId = booking?.order?.bookingId || booking?.bookingId;
      const detailedBooking = await getFlightBookingsByBookingId(bookingId);
      setSelectedBooking(detailedBooking.data);
    } catch (error) {
      console.error('Error fetching booking details:', error);
      setIsModalOpen(false);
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
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mt-30">My Bookings</h1>
          <p className="text-sm text-gray-500 mt-1">Manage and track all your flight bookings</p>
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

        {loading && mainTab === 'flight' && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600">Loading your flight bookings...</p>
          </div>
        )}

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