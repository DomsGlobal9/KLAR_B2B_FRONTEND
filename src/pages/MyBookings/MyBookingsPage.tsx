import React, { useState, useEffect } from 'react';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';
import { getMyFlightBookings } from '../../api/flights.api'; // Adjust the import path as needed

// Helper function to get status color
const getStatusColor = (status) => {
  const colors = {
    confirmed: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-blue-100 text-blue-800',
    cancelled: 'bg-red-100 text-red-800'
  };
  return colors[status?.toLowerCase()] || 'bg-gray-100 text-gray-800';
};

// Helper function to get booking type icon
const getTypeIcon = () => {
  return '✈️'; // Always flight icon since this is flight bookings page
};

// Helper function to format date
const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-US', { 
    month: 'long', 
    day: 'numeric', 
    year: 'numeric' 
  });
};

// Helper function to get passenger names
const getPassengerNames = (travellerInfo) => {
  if (!travellerInfo || travellerInfo.length === 0) return 'N/A';
  return travellerInfo.map(t => `${t.ti} ${t.fN} ${t.lN}`).join(', ');
};

// Helper function to get contact info
const getContactInfo = (contactInfo) => {
  if (!contactInfo) return { email: 'N/A', phone: 'N/A' };
  return {
    email: contactInfo.emails?.[0] || 'N/A',
    phone: contactInfo.contacts?.[0] || 'N/A'
  };
};

// Booking Details Modal Component
const BookingDetailsModal = ({ booking, onClose }) => {
  if (!booking) return null;

  const contactInfo = getContactInfo(booking.contactInfo);
  const passengerNames = getPassengerNames(booking.travellerInfo);
  const totalAmount = booking.paymentInfos?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Booking Details</h2>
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

        {/* Modal Content */}
        <div className="p-6">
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
              <span className={`inline-block px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm ${getStatusColor(booking.status)}`}>
                {booking.status?.charAt(0).toUpperCase() + booking.status?.slice(1) || 'Unknown'}
              </span>
            </div>
          </div>

          {/* Basic Info */}
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Flight Booking</h3>
            <p className="text-gray-600 mb-1">Passenger: {passengerNames}</p>
            <p className="text-sm text-gray-500">Booking ID: {booking.bookingId}</p>
            <p className="text-sm text-gray-500">Booked on: {formatDate(booking.bookingDate)}</p>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-500">Booking ID</p>
              <p className="font-semibold">{booking.bookingId}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-500">Status</p>
              <p className={`font-semibold capitalize ${getStatusColor(booking.status)}`}>{booking.status}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-500">Number of Passengers</p>
              <p className="font-semibold">{booking.travellerInfo?.length || 0} Passenger(s)</p>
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

          {/* Passenger Details */}
          {booking.travellerInfo && booking.travellerInfo.length > 0 && (
            <div className="mb-6">
              <h4 className="font-semibold text-gray-900 mb-3">Passenger Details</h4>
              <div className="space-y-3">
                {booking.travellerInfo.map((passenger, index) => (
                  <div key={index} className="bg-gray-50 p-3 rounded-lg">
                    <p className="font-semibold">{passenger.ti} {passenger.fN} {passenger.lN}</p>
                    <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                      <p className="text-gray-600">Type: <span className="text-gray-900">{passenger.pt}</span></p>
                      <p className="text-gray-600">DOB: <span className="text-gray-900">{formatDate(passenger.dob)}</span></p>
                      <p className="text-gray-600">Nationality: <span className="text-gray-900">{passenger.pNat}</span></p>
                      <p className="text-gray-600">Document: <span className="text-gray-900">{passenger.di}</span></p>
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
            {booking.status?.toLowerCase() === 'confirmed' && (
              <button className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium">
                Modify
              </button>
            )}
            {(booking.status?.toLowerCase() === 'confirmed' || booking.status?.toLowerCase() === 'pending') && (
              <button className="flex-1 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors font-medium">
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Booking Card Component
const BookingCard = ({ booking, onViewDetails }) => {
  const passengerNames = getPassengerNames(booking.travellerInfo);
  const totalAmount = booking.paymentInfos?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0;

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
          <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold shadow-sm ${getStatusColor(booking.status)}`}>
            {booking.status}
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

      {/* Content Section */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1">Flight Booking</h3>
          <p className="text-sm text-gray-600 mb-2 line-clamp-1">Passenger: {passengerNames}</p>
          <p className="text-xs text-gray-500">Booking ID: {booking.bookingId}</p>
          <p className="text-xs text-gray-500 mt-1">Passengers: {booking.travellerInfo?.length || 0}</p>
          <p className="text-xs font-semibold text-green-600 mt-1">₹ {totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>

        {/* Three Action Buttons */}
        <div className="flex gap-2 mt-auto">
          <button
            onClick={() => onViewDetails(booking)}
            className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs font-medium"
          >
            View Details
          </button>
          {booking.status?.toLowerCase() === 'confirmed' && (
            <button className="flex-1 px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-xs font-medium">
              Modify
            </button>
          )}
          {(booking.status?.toLowerCase() === 'confirmed' || booking.status?.toLowerCase() === 'pending') && (
            <button className="flex-1 px-3 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-xs font-medium">
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Main Page ──────────────────────────────────────
const MyBookingsPage = () => {
  const [mainTab, setMainTab] = useState('flight'); // Set flight as default since this is flight bookings page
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

// Fetch flight bookings when component mounts or when mainTab changes to flight
useEffect(() => {
  const fetchFlightBookings = async () => {
    if (mainTab !== 'flight') return;
    
    setLoading(true);
    setError(null);
    
    try {
      // Get token from localStorage
      const token = localStorage.getItem('authToken');
      
      // Get user ID from sessionStorage
      const bookingDetailsResponse = sessionStorage.getItem('bookingDetailsResponse');
      let userId = '';
      
      if (bookingDetailsResponse) {
        try {
          const parsedData = JSON.parse(bookingDetailsResponse);
          // Extract user ID - adjust the path based on your actual data structure
          userId = parsedData?.userId || parsedData?.data?.userId || parsedData?.user?.id || '';
          console.log("User ID from session storage:", userId);
        } catch (parseError) {
          console.error('Error parsing bookingDetailsResponse:', parseError);
        }
      }
      
      // Make API call with userId if available
      const response = await getMyFlightBookings(token, userId);
      console.log("API Response:", response);
      
      // Check if response has the expected structure
      if (response?.data?.bookings && Array.isArray(response.data.bookings)) {
        setBookings(response.data.bookings);
        setPagination(response.data.pagination || null);
      } else if (response?.bookings && Array.isArray(response.bookings)) {
        // Alternative structure
        setBookings(response.bookings);
        setPagination(response.pagination || null);
      } else if (Array.isArray(response)) {
        // If response is directly an array
        setBookings(response);
      } else {
        console.error('Unexpected response structure:', response);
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

  // This is placeholder for now
  const hotelBookings = [];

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
        return bookings.filter(b => 
          b.status?.toLowerCase() !== 'cancelled' && 
          b.status?.toLowerCase() !== 'completed'
          // Note: You might want to add date comparison if you have departure dates
        );
      case 'past':
        return bookings.filter(b => 
          b.status?.toLowerCase() === 'completed'
          // Note: You might want to add date comparison if you have departure dates
        );
      case 'cancelled':
        return bookings.filter(b => b.status?.toLowerCase() === 'cancelled');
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
      upcoming: bookings.filter(b => 
        b.status?.toLowerCase() !== 'cancelled' && 
        b.status?.toLowerCase() !== 'completed'
      ).length,
      past: bookings.filter(b => 
        b.status?.toLowerCase() === 'completed'
      ).length,
      cancelled: bookings.filter(b => b.status?.toLowerCase() === 'cancelled').length
    };
  };

  const counts = getCounts();

  // Handle view details
  const handleViewDetails = (booking) => {
    setSelectedBooking(booking);
    setIsModalOpen(true);
  };

  // Tab buttons
  const tabs: { key: TabFilter; label: string }[] = [
    { key: 'ALL', label: 'All Bookings' },
    { key: 'CONFIRMED', label: 'Confirmed' },
    { key: 'CANCELLED', label: 'Cancelled' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <PackagesHeader activeService="flights" />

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
              key={tab.id}
              onClick={() => {
                setMainTab(tab.id);
                setSubTab('all');
              }}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-sm transition-all ${
                mainTab === tab.id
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
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors relative ${
                    subTab === tab.id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                  {counts[tab.id] > 0 && (
                    <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                      subTab === tab.id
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
        {loading && mainTab === 'flight' && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600">Loading your flight bookings...</p>
          </div>
        )}

        {/* Error State */}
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

        {/* Bookings Grid */}
        {!loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredBookings.length > 0 ? (
              filteredBookings.map((booking) => (
                <BookingCard 
                  key={booking._id || booking.bookingId} 
                  booking={booking} 
                  onViewDetails={handleViewDetails}
                />
              ))
            ) : (
              <div className="col-span-1 sm:col-span-2 lg:col-span-3 xl:col-span-4 text-center py-12 bg-white rounded-lg">
                <div className="text-6xl mb-4">📅</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No bookings found</h3>
                <p className="text-gray-600 mb-6">
                  {mainTab === 'hotel' 
                    ? "You don't have any hotel bookings yet."
                    : subTab === 'all' && "You don't have any flight bookings yet. Start planning your next trip!"
                  }
                  {mainTab === 'flight' && subTab === 'upcoming' && "You don't have any upcoming flight bookings."}
                  {mainTab === 'flight' && subTab === 'past' && "You don't have any past flight bookings."}
                  {mainTab === 'flight' && subTab === 'cancelled' && "You don't have any cancelled flight bookings."}
                </p>
                <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  Browse {mainTab === 'hotel' ? 'Hotels' : 'Flights'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Pagination */}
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
                    const amount = booking.paymentInfos?.reduce((s, p) => s + (p.amount || 0), 0) || 0;
                    return sum + amount;
                  }, 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Passengers</p>
                <p className="text-2xl font-bold text-purple-600">
                  {filteredBookings.reduce((sum, booking) => sum + (booking.travellerInfo?.length || 0), 0)}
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
        />
      )}

      <PackagesFooter />
    </div>
  );
};

export default MyBookingsPage;