import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';
import { getFlightBookings, getFlightBookingsByBookingId, validateBooking } from '../../api/flightService.api';
import BookingCard from './bookingComponent/BookingCard';
import BookingDetailsModal from './bookingComponent/BookingDetailsModal';
import HoldConfirmationDetailsModal from './bookingComponent/HoldConfirmationDetailsModal';

const MyBookingsPage = () => {
  const navigate = useNavigate();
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

  const [visaBookings, setVisaBookings] = useState<any[]>([]);
  const [loadingVisa, setLoadingVisa] = useState(false);
  const [visaError, setVisaError] = useState<string | null>(null);
  const [cancellingVisaId, setCancellingVisaId] = useState<string | null>(null);

  const mainTabs = [
    { id: 'hotel', label: 'Hotel Bookings', icon: '🏨' },
    { id: 'flight', label: 'Flight Bookings', icon: '✈️' },
    { id: 'visa', label: 'Visa Bookings', icon: '✈️' }
  ];

  const subTabs = [
    { id: 'all', label: 'All Bookings' },
    { id: 'initiated', label: 'Initiated' },
    { id: 'hold', label: 'Hold' },
    { id: 'upcoming', label: 'Upcoming' },
    { id: 'past', label: 'Past' },
    { id: 'cancelled', label: 'Cancelled' },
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

  const fetchVisaBookings = async () => {
    if (mainTab !== 'visa') return;

    setLoadingVisa(true);
    setVisaError(null);

    try {
      const response = await fetch('http://localhost:5014/api/visa/all');
      const data = await response.json();

      if (response.ok) {
        setVisaBookings(Array.isArray(data) ? data : data.data || []);
      } else {
        setVisaError(data.message || 'Failed to fetch visa bookings');
      }
    } catch (err) {
      console.error('Error fetching visa bookings:', err);
      setVisaError('Could not connect to the server. Please try again later.');
    } finally {
      setLoadingVisa(false);
    }
  };

  useEffect(() => {
    fetchVisaBookings();
  }, [mainTab]);

  const hotelBookings = [];

  const handleCancelVisa = async (id: any) => {
    if (!window.confirm('Are you sure you want to cancel this visa booking?')) return;

    try {
      setCancellingVisaId(id);

      const response = await fetch(`http://localhost:5014/api/visa/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: "Cancelled" })
      });

      if (!response.ok) {
        throw new Error('Failed to persist cancellation status');
      }

      await fetchVisaBookings();
      alert('Visa booking cancelled successfully');
    } catch (error) {
      console.error(error);
      alert('Failed to cancel the visa booking. Please try again.');
    } finally {
      setCancellingVisaId(null);
    }
  };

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

      // Call validate API
      const response = await validateBooking({ bookingId });

      // Fix: Check response.status.success instead of response.success
      if (response.status?.success === true) {
        // Store the validation response data
        setConfirmationData({
          booking: booking,
          validationResponse: response,
          price: response.totalPrice || response.amount || booking?.amount || booking?.totalPrice,
          bookingId: bookingId,
          flightDetails: response.flightDetails || booking,
          passengers: response.passengers || booking?.travellers || booking?.passengers
        });

        // Show the confirmation details modal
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

      // The data parameter now contains the updated booking with CONFIRMED status
      console.log("Final confirmation data:", data);

      // Update the booking in the local state with the new status
      setBookings(prevBookings =>
        prevBookings.map((booking: any) => {
          const bookingId = booking?.order?.bookingId || booking?.bookingId;
          if (bookingId === data.bookingId) {
            // Update the booking status to CONFIRMED/Success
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

      // Show success message
      alert("Booking confirmed successfully!");

      // Optional: Refresh the bookings list from API to ensure sync
      // Uncomment if you want to fetch fresh data from server
      /*
      const response = await getFlightBookings();
      if (response.success === true) {
        setBookings(response.data);
      }
      */

    } catch (error) {
      console.error("Final confirmation failed:", error);
      alert("Failed to confirm booking");
    }
  };

  const getFilteredBookings = () => {
    if (mainTab === 'hotel') return hotelBookings;
    if (mainTab === 'visa') return [];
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
    if (mainTab === 'hotel') return {};

    if (mainTab === 'visa') {
      const getStatus = (v: any) => (v?.status || '').toLowerCase();
      return {
        all: visaBookings.filter((v: any) => getStatus(v) !== 'cancelled').length || 0,
        initiated: visaBookings.filter((v: any) => getStatus(v) === 'initiated' || getStatus(v) === 'pending').length || 0,
        hold: visaBookings.filter((v: any) => getStatus(v) === 'on_hold').length || 0,
        upcoming: visaBookings.filter((v: any) => getStatus(v) === 'success' || getStatus(v) === 'approved').length || 0,
        past: visaBookings.filter((v: any) => getStatus(v) === 'completed' || getStatus(v) === 'rejected').length || 0,
        cancelled: visaBookings.filter((v: any) => getStatus(v) === 'cancelled').length || 0,
      };
    }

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

  const getFilteredVisaBookings = () => {
    if (!visaBookings.length) return [];

    const getStatus = (v: any) => (v?.status || '').toLowerCase();

    switch (subTab) {
      case 'all':
        return visaBookings.filter((v: any) => getStatus(v) !== 'cancelled');
      case 'initiated':
        return visaBookings.filter((v: any) => getStatus(v) === 'initiated' || getStatus(v) === 'pending');
      case 'hold':
        return visaBookings.filter((v: any) => getStatus(v) === 'on_hold');
      case 'upcoming':
        return visaBookings.filter((v: any) => getStatus(v) === 'success' || getStatus(v) === 'approved');
      case 'past':
        return visaBookings.filter((v: any) => getStatus(v) === 'completed' || getStatus(v) === 'rejected');
      case 'cancelled':
        return visaBookings.filter((v: any) => getStatus(v) === 'cancelled');
      default:
        return visaBookings;
    }
  };

  const filteredVisaBookings = getFilteredVisaBookings();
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

        {(loading && mainTab === 'flight') || (loadingVisa && mainTab === 'visa') ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600">
              {mainTab === 'visa' ? 'Loading your visa bookings...' : 'Loading your flight bookings...'}
            </p>
          </div>
        ) : null}

        {((error && mainTab === 'flight') || (visaError && mainTab === 'visa')) && (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-100">
            <div className="text-6xl mb-4">⚠️</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Oops! Something went wrong</h3>
            <p className="text-gray-600 mb-6">{mainTab === 'visa' ? visaError : error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {mainTab !== 'visa' && !loading && !error && (
          <>
            {filteredBookings.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredBookings.map((booking) => (
                  <BookingCard
                    key={booking._id || booking.bookingId}
                    booking={booking}
                    onViewDetails={handleViewDetails}
                    onCancelSuccess={handleCancelSuccess}
                    onConfirmBooking={handleConfirmBooking}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-lg">
                <div className="text-6xl mb-4">📅</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {mainTab === 'visa' ? 'No visas found' : 'No bookings found'}
                </h3>
                <p className="text-gray-600 mb-6">
                  {mainTab === 'hotel'
                    ? "You don't have any hotel bookings yet."
                    : subTab === 'all' ? "You don't have any flight bookings yet. Start planning your next trip!" :
                      subTab === 'upcoming' ? "You don't have any upcoming flight bookings." :
                        subTab === 'past' ? "You don't have any past flight bookings." :
                          "You don't have any cancelled flight bookings."
                  }
                </p>
                <button
                  onClick={() => navigate(mainTab === 'hotel' ? '/hotels' : '/flights')}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Browse {mainTab === 'hotel' ? 'Hotels' : 'Flights'}
                </button>
              </div>
            )}
          </>
        )}

        {mainTab === 'visa' && !loadingVisa && !visaError && (
          <>
            {filteredVisaBookings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredVisaBookings.map((visa: any) => (
                  <div key={visa._id} className="bg-white rounded-2xl p-6 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] border border-gray-100 hover:shadow-lg transition-all duration-300">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 text-xl border border-blue-100">
                          ✈️
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 text-lg">{visa.destinationCountry || visa.country || 'N/A'}</h4>
                          <span className="text-xs text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md font-medium">{visa.visaType || 'Unknown'} Visa</span>
                        </div>
                      </div>
                      <span className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide border ${visa.status?.toLowerCase() === 'approved' ? 'bg-green-50 text-green-700 border-green-200' :
                        visa.status?.toLowerCase() === 'pending' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                          visa.status?.toLowerCase() === 'rejected' ? 'bg-red-50 text-red-700 border-red-200' :
                            visa.status?.toLowerCase() === 'cancelled' ? 'bg-red-100 text-red-800 border-red-300' :
                              'bg-gray-50 text-gray-700 border-gray-200'
                        }`}>
                        {visa.status || 'Pending'}
                      </span>
                    </div>

                    <div className="space-y-3.5 pt-5 border-t border-gray-100">
                      <div className="flex justify-between text-sm items-center">
                        <span className="text-gray-500 font-medium">Applicant</span>
                        <span className="font-semibold text-gray-900">{visa.fullName || visa.applicantName || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between text-sm items-center">
                        <span className="text-gray-500 font-medium">Email</span>
                        <span className="font-semibold text-gray-900">{visa.email || visa.businessEmail || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between text-sm items-center">
                        <span className="text-gray-500 font-medium">Phone Number</span>
                        <span className="font-semibold text-gray-900">{visa.mobileNumber || visa.contactNumber || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between text-sm items-center">
                        <span className="text-gray-500 font-medium">Booking Date</span>
                        <span className="font-semibold text-gray-900">
                          {(visa.travelDate || visa.bookingDate || visa.createdAt) && !isNaN(new Date(visa.travelDate || visa.bookingDate || visa.createdAt).valueOf())
                            ? new Date(visa.travelDate || visa.bookingDate || visa.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })
                            : 'N/A'
                          }
                        </span>
                      </div>
                    </div>
                    {visa.status?.toLowerCase() !== 'cancelled' && (
                      <div className="mt-5 pt-4 border-t border-gray-100">
                        <button
                          onClick={() => handleCancelVisa(visa._id)}
                          disabled={cancellingVisaId === visa._id}
                          className={`w-full py-2.5 rounded-xl border text-sm font-medium transition-all duration-200 shadow-sm ${cancellingVisaId === visa._id
                            ? 'border-red-200 text-red-400 cursor-not-allowed bg-red-50 opacity-70'
                            : 'border-red-500 text-red-600 hover:bg-red-50 hover:shadow-md'
                            }`}
                        >
                          {cancellingVisaId === visa._id ? 'Cancelling...' : 'Cancel Booking'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-24 bg-white rounded-[24px] border border-gray-100 shadow-[0_2px_20px_rgba(0,0,0,0.04)] mt-2 mx-auto w-full max-w-4xl">
                <div className="mb-6 relative">
                  {/* Subtle glow behind icon */}
                  <div className="absolute inset-0 bg-blue-100 blur-xl rounded-full opacity-50 scale-150"></div>
                  <div className="relative">
                    <img
                      src="https://cdn3d.iconscout.com/3d/premium/thumb/calendar-6332612-5209354.png"
                      alt="Calendar"
                      className="w-24 h-24 object-contain drop-shadow-md"
                    />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-[#111827] mb-3">
                  {subTab === 'cancelled' ? 'No cancelled visas found' : 'No bookings found'}
                </h3>
                <p className="text-[#6B7280] mb-8 max-w-sm text-center text-[15px] leading-relaxed">
                  {subTab === 'cancelled' ? "You don't have any cancelled visas yet." : "You don't have any visa bookings yet. Start planning your next trip!"}
                </p>
                <button
                  onClick={() => navigate('/visas')}
                  className="px-8 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-[12px] font-medium transition-all duration-200 shadow-[0_4px_12px_rgba(37,99,235,0.25)] hover:shadow-[0_6px_16px_rgba(37,99,235,0.35)] active:scale-95"
                >
                  Browse Visa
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
      </div>
      {showConfirmationDetails && confirmationData && (
        <HoldConfirmationDetailsModal
          data={confirmationData}
          onClose={() => setShowConfirmationDetails(false)}
          onConfirm={handleFinalConfirmation}
        />
      )}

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