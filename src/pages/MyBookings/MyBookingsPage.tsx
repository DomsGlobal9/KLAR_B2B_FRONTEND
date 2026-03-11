import React, { useState } from 'react';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';
import { getHotelBookings, cancelBooking } from '@/features/hotels/services/hotelBookingService';

// Static booking data (same as before)
const bookingsData = {
  hotel: {
    upcoming: [
      {
        id: 'BK001',
        type: 'hotel',
        name: 'Grand Hyatt Dubai',
        location: 'Dubai, UAE',
        checkIn: '2024-03-15',
        checkOut: '4 Nights',
        guests: 2,
        rooms: 1,
        totalPrice: 1250,
        currency: 'USD',
        status: 'confirmed',
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500',
        bookingDate: '2024-02-10',
        bedType: 'King Bed',
        mealPlan: 'Breakfast Included'
      },
      {
        id: 'BK007',
        type: 'hotel',
        name: 'Burj Al Arab Jumeirah',
        location: 'Dubai, UAE',
        checkIn: '2024-04-05',
        checkOut: '3 Nights',
        guests: 2,
        rooms: 1,
        totalPrice: 4500,
        currency: 'USD',
        status: 'confirmed',
        image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=500',
        bookingDate: '2024-03-01',
        bedType: 'Suite',
        mealPlan: 'All Inclusive'
      },
      {
        id: 'BK011',
        type: 'hotel',
        name: 'Atlantis The Palm',
        location: 'Dubai, UAE',
        checkIn: '2024-06-20',
        checkOut: '5 Nights',
        guests: 4,
        rooms: 2,
        totalPrice: 3800,
        currency: 'USD',
        status: 'confirmed',
        image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=500',
        bookingDate: '2024-04-15',
        bedType: 'Twin Beds',
        mealPlan: 'Half Board'
      },
      {
        id: 'BK012',
        type: 'hotel',
        name: 'Four Seasons Hotel',
        location: 'Sydney, Australia',
        checkIn: '2024-07-10',
        checkOut: '6 Nights',
        guests: 2,
        rooms: 1,
        totalPrice: 4200,
        currency: 'USD',
        status: 'confirmed',
        image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=500',
        bookingDate: '2024-05-01',
        bedType: 'King Bed',
        mealPlan: 'Breakfast Included'
      }
    ],
    past: [
      {
        id: 'BK004',
        type: 'hotel',
        name: 'Marina Bay Sands',
        location: 'Singapore',
        checkIn: '2024-01-10',
        checkOut: '5 Nights',
        guests: 2,
        rooms: 1,
        totalPrice: 2800,
        currency: 'USD',
        status: 'completed',
        image: 'https://images.unsplash.com/photo-1542259418-7330e3e4f286?w=500',
        bookingDate: '2023-12-05',
        bedType: 'King Bed',
        mealPlan: 'Room Only'
      },
      {
        id: 'BK008',
        type: 'hotel',
        name: 'The Ritz Carlton',
        location: 'Paris, France',
        checkIn: '2023-11-15',
        checkOut: '4 Nights',
        guests: 2,
        rooms: 1,
        totalPrice: 3200,
        currency: 'USD',
        status: 'cancelled',
        image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=500',
        bookingDate: '2023-10-20',
        bedType: 'Double Bed',
        mealPlan: 'Breakfast Included'
      },
      {
        id: 'BK013',
        type: 'hotel',
        name: 'Waldorf Astoria',
        location: 'New York, USA',
        checkIn: '2023-09-05',
        checkOut: '4 Nights',
        guests: 2,
        rooms: 1,
        totalPrice: 3600,
        currency: 'USD',
        status: 'completed',
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500',
        bookingDate: '2023-08-10',
        bedType: 'King Bed',
        mealPlan: 'Breakfast Included'
      },
      {
        id: 'BK014',
        type: 'hotel',
        name: 'The Savoy',
        location: 'London, UK',
        checkIn: '2023-07-15',
        checkOut: '3 Nights',
        guests: 2,
        rooms: 1,
        totalPrice: 2900,
        currency: 'USD',
        status: 'completed',
        image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=500',
        bookingDate: '2023-06-20',
        bedType: 'Double Bed',
        mealPlan: 'Room Only'
      }
    ]
  },
  flight: {
    upcoming: [
      {
        id: 'BK002',
        type: 'flight',
        name: 'Emirates Airlines',
        location: 'New York to London',
        checkIn: '2024-03-25',
        checkOut: '5 Days',
        guests: 1,
        class: 'business',
        totalPrice: 3450,
        currency: 'USD',
        status: 'pending',
        image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=500',
        bookingDate: '2024-02-15',
        airline: 'Emirates',
        flightNumber: 'EK202',
        departureTime: '22:30',
        arrivalTime: '11:45'
      },
      {
        id: 'BK009',
        type: 'flight',
        name: 'Singapore Airlines',
        location: 'London to Singapore',
        checkIn: '2024-05-10',
        checkOut: '12 Days',
        guests: 1,
        class: 'economy',
        totalPrice: 1200,
        currency: 'USD',
        status: 'confirmed',
        image: 'https://images.unsplash.com/photo-1542296332-2e4473faf563?w=500',
        bookingDate: '2024-03-15',
        airline: 'Singapore Airlines',
        flightNumber: 'SQ317',
        departureTime: '11:30',
        arrivalTime: '07:45'
      },
      {
        id: 'BK015',
        type: 'flight',
        name: 'Qatar Airways',
        location: 'Doha to Maldives',
        checkIn: '2024-06-15',
        checkOut: '7 Days',
        guests: 2,
        class: 'business',
        totalPrice: 5200,
        currency: 'USD',
        status: 'confirmed',
        image: 'https://images.unsplash.com/photo-1542296332-2e4473faf563?w=500',
        bookingDate: '2024-04-20',
        airline: 'Qatar Airways',
        flightNumber: 'QR670',
        departureTime: '08:15',
        arrivalTime: '09:45'
      },
      {
        id: 'BK016',
        type: 'flight',
        name: 'Emirates Airlines',
        location: 'Dubai to Tokyo',
        checkIn: '2024-07-05',
        checkOut: '10 Days',
        guests: 1,
        class: 'first',
        totalPrice: 6800,
        currency: 'USD',
        status: 'confirmed',
        image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=500',
        bookingDate: '2024-05-10',
        airline: 'Emirates',
        flightNumber: 'EK318',
        departureTime: '02:55',
        arrivalTime: '17:20'
      }
    ],
    past: [
      {
        id: 'BK005',
        type: 'flight',
        name: 'Qatar Airways',
        location: 'Paris to Tokyo',
        checkIn: '2024-01-20',
        checkOut: '16 Days',
        guests: 2,
        class: 'economy',
        totalPrice: 1800,
        currency: 'USD',
        status: 'completed',
        image: 'https://images.unsplash.com/photo-1542296332-2e4473faf563?w=500',
        bookingDate: '2023-12-15',
        airline: 'Qatar Airways',
        flightNumber: 'QR41',
        departureTime: '15:20',
        arrivalTime: '16:40'
      },
      {
        id: 'BK010',
        type: 'flight',
        name: 'British Airways',
        location: 'London to New York',
        checkIn: '2023-12-10',
        checkOut: '7 Days',
        guests: 1,
        class: 'business',
        totalPrice: 2800,
        currency: 'USD',
        status: 'cancelled',
        image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=500',
        bookingDate: '2023-11-05',
        airline: 'British Airways',
        flightNumber: 'BA177',
        departureTime: '18:30',
        arrivalTime: '21:15'
      },
      {
        id: 'BK017',
        type: 'flight',
        name: 'Delta Airlines',
        location: 'Atlanta to Paris',
        checkIn: '2023-10-12',
        checkOut: '8 Days',
        guests: 1,
        class: 'economy',
        totalPrice: 950,
        currency: 'USD',
        status: 'completed',
        image: 'https://images.unsplash.com/photo-1542296332-2e4473faf563?w=500',
        bookingDate: '2023-09-05',
        airline: 'Delta',
        flightNumber: 'DL86',
        departureTime: '18:35',
        arrivalTime: '08:40'
      }
    ]
  }
};

// Helper function to get status color
const getStatusColor = (status) => {
  const colors = {
    confirmed: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-blue-100 text-blue-800',
    cancelled: 'bg-red-100 text-red-800'
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
};

// Helper function to get booking type icon
const getTypeIcon = (type) => {
  const icons = {
    hotel: '🏨',
    flight: '✈️'
  };
  return icons[type] || '📅';
};

// Booking Details Modal Component
const BookingDetailsModal = ({ booking, onClose }) => {
  if (!booking) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Booking Details</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          {/* Image */}
          <div className="relative h-64 rounded-lg overflow-hidden mb-6">
            <img
              src={booking.image}
              alt={booking.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-sm font-semibold shadow-md flex items-center gap-1">
              <span>{getTypeIcon(booking.type)}</span>
              <span className="text-gray-800">{booking.type.charAt(0).toUpperCase() + booking.type.slice(1)}</span>
            </div>
            <div className="absolute top-3 right-3">
              <span className={`inline-block px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm ${getStatusColor(booking.status)}`}>
                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
              </span>
            </div>
          </div>

          {/* Basic Info */}
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">{booking.name}</h3>
            <p className="text-gray-600 mb-1">{booking.location}</p>
            <p className="text-sm text-gray-500">Booking ID: {booking.id}</p>
            <p className="text-sm text-gray-500">Booked on: {new Date(booking.bookingDate).toLocaleDateString('en-US', { 
              month: 'long', 
              day: 'numeric', 
              year: 'numeric' 
            })}</p>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {booking.type === 'hotel' ? (
              <>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Check-in Date</p>
                  <p className="font-semibold">{new Date(booking.checkIn).toLocaleDateString('en-US', { 
                    month: 'long', 
                    day: 'numeric', 
                    year: 'numeric' 
                  })}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Duration</p>
                  <p className="font-semibold">{booking.checkOut}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Guests</p>
                  <p className="font-semibold">{booking.guests} Guests</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Rooms</p>
                  <p className="font-semibold">{booking.rooms} Room(s)</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Bed Type</p>
                  <p className="font-semibold">{booking.bedType}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Meal Plan</p>
                  <p className="font-semibold">{booking.mealPlan}</p>
                </div>
              </>
            ) : (
              <>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Departure Date</p>
                  <p className="font-semibold">{new Date(booking.checkIn).toLocaleDateString('en-US', { 
                    month: 'long', 
                    day: 'numeric', 
                    year: 'numeric' 
                  })}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Duration</p>
                  <p className="font-semibold">{booking.checkOut}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Airline</p>
                  <p className="font-semibold">{booking.airline}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Flight Number</p>
                  <p className="font-semibold">{booking.flightNumber}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Departure Time</p>
                  <p className="font-semibold">{booking.departureTime}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Arrival Time</p>
                  <p className="font-semibold">{booking.arrivalTime}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Class</p>
                  <p className="font-semibold capitalize">{booking.class}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Passengers</p>
                  <p className="font-semibold">{booking.guests} Passenger(s)</p>
                </div>
              </>
            )}
            <div className="bg-gray-50 p-3 rounded-lg col-span-2">
              <p className="text-xs text-gray-500">Total Price</p>
              <p className="font-semibold text-lg text-green-600">{booking.currency} {booking.totalPrice.toLocaleString()}</p>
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
            {booking.status === 'confirmed' && (
              <button className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium">
                Modify
              </button>
            )}
            {(booking.status === 'confirmed' || booking.status === 'pending') && (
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

// Updated BookingCard Component
const BookingCard = ({ booking, onViewDetails }) => {
  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col h-full border border-gray-100">
      {/* Image Section */}
      <div className="relative h-40 overflow-hidden">
        <img
          src={booking.image}
          alt={booking.name}
          className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-semibold shadow-md flex items-center gap-1">
          <span>{getTypeIcon(booking.type)}</span>
          <span className="text-gray-800">{booking.type}</span>
        </div>
        <div className="absolute top-3 right-3">
          <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold shadow-sm ${getStatusColor(booking.status)}`}>
            {booking.status}
          </span>
        </div>
      </div>

      {/* Content Section - Only showing name, location, and booking ID */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1">{booking.name}</h3>
          <p className="text-sm text-gray-600 mb-2 line-clamp-1">{booking.location}</p>
          <p className="text-xs text-gray-500">Booking ID: {booking.id}</p>
        </div>

        {/* Three Action Buttons */}
        <div className="flex gap-2 mt-auto">
          <button
            onClick={() => onViewDetails(booking)}
            className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs font-medium"
          >
            View Details
          </button>
          {booking.status === 'confirmed' && (
            <button className="flex-1 px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-xs font-medium">
              Modify
            </button>
          )}
          {(booking.status === 'confirmed' || booking.status === 'pending') && (
            <button className="flex-1 px-3 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-xs font-medium">
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const MyBookingsPage = () => {
  const [mainTab, setMainTab] = useState('hotel');
  const [subTab, setSubTab] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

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

  // Get filtered bookings based on main tab, sub tab, and status
  const getFilteredBookings = () => {
    let bookings = [];

    if (mainTab === 'hotel') {
      if (subTab === 'all') {
        bookings = [...bookingsData.hotel.upcoming, ...bookingsData.hotel.past];
      } else if (subTab === 'upcoming') {
        bookings = bookingsData.hotel.upcoming.filter(b => b.status !== 'cancelled');
      } else if (subTab === 'past') {
        bookings = bookingsData.hotel.past.filter(b => b.status === 'completed');
      } else if (subTab === 'cancelled') {
        bookings = bookingsData.hotel.past.filter(b => b.status === 'cancelled');
      }
    } else {
      if (subTab === 'all') {
        bookings = [...bookingsData.flight.upcoming, ...bookingsData.flight.past];
      } else if (subTab === 'upcoming') {
        bookings = bookingsData.flight.upcoming.filter(b => b.status !== 'cancelled');
      } else if (subTab === 'past') {
        bookings = bookingsData.flight.past.filter(b => b.status === 'completed');
      } else if (subTab === 'cancelled') {
        bookings = bookingsData.flight.past.filter(b => b.status === 'cancelled');
      }
    }

    return bookings;
  };

  const filteredBookings = getFilteredBookings();

  // Get counts for sub tabs
  const getCounts = () => {
    if (mainTab === 'hotel') {
      return {
        all: bookingsData.hotel.upcoming.length + bookingsData.hotel.past.length,
        upcoming: bookingsData.hotel.upcoming.filter(b => b.status !== 'cancelled').length,
        past: bookingsData.hotel.past.filter(b => b.status === 'completed').length,
        cancelled: bookingsData.hotel.past.filter(b => b.status === 'cancelled').length
      };
    } else {
      return {
        all: bookingsData.flight.upcoming.length + bookingsData.flight.past.length,
        upcoming: bookingsData.flight.upcoming.filter(b => b.status !== 'cancelled').length,
        past: bookingsData.flight.past.filter(b => b.status === 'completed').length,
        cancelled: bookingsData.flight.past.filter(b => b.status === 'cancelled').length
      };
    }
  };

  const counts = getCounts();

  // Handle view details
  const handleViewDetails = (booking) => {
    setSelectedBooking(booking);
    setIsModalOpen(true);
  };

  // Handle close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedBooking(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <PackagesHeader activeService="hotels" />

      <div className="flex-1 container mx-auto px-4 py-8 pt-35">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
          <p className="text-gray-600 mt-2">Manage and track all your travel bookings in one place</p>
        </div>

        {/* Main Tabs - Hotel/Flight */}
        <div className="bg-white rounded-lg p-2 mb-6 inline-flex shadow-sm">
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
                  <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${subTab === tab.id
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-gray-100 text-gray-600'
                    }`}>
                    {counts[tab.id]}
                  </span>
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

        {/* Bookings Grid - Four cards per row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredBookings.length > 0 ? (
            filteredBookings.map((booking) => (
              <BookingCard 
                key={booking.id} 
                booking={booking} 
                onViewDetails={handleViewDetails}
              />
            ))
          ) : (
            <div className="col-span-1 sm:col-span-2 lg:col-span-3 xl:col-span-4 text-center py-12 bg-white rounded-lg">
              <div className="text-6xl mb-4">📅</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No bookings found</h3>
              <p className="text-gray-600 mb-6">
                {subTab === 'all' && "You don't have any bookings yet. Start planning your next trip!"}
                {subTab === 'upcoming' && "You don't have any upcoming bookings."}
                {subTab === 'past' && "You don't have any past bookings."}
                {subTab === 'cancelled' && "You don't have any cancelled bookings."}
              </p>
              <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Browse {mainTab === 'hotel' ? 'Hotels' : 'Flights'}
              </button>
            </div>
          )}
        </div>

        {/* Summary Section */}
        {filteredBookings.length > 0 && subTab === 'upcoming' && (
          <div className="mt-8 bg-blue-50 rounded-lg p-6">
            <h3 className="font-semibold text-lg mb-2">
              Upcoming {mainTab === 'hotel' ? 'Hotel' : 'Flight'} Summary
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-600">Total Upcoming Trips</p>
                <p className="text-2xl font-bold text-blue-600">{filteredBookings.length}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Spent</p>
                <p className="text-2xl font-bold text-green-600">
                  ${filteredBookings.reduce((sum, booking) => sum + booking.totalPrice, 0).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Next Trip</p>
                <p className="font-semibold">
                  {new Date(Math.min(...filteredBookings.map(b => new Date(b.checkIn)))).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                  })}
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