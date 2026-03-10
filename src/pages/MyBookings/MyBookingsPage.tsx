import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaHotel, FaCalendarAlt, FaUser, FaCheckCircle, FaTimesCircle, FaClock, FaSignOutAlt, FaInfoCircle, FaMapMarkerAlt } from 'react-icons/fa';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';
import { getHotelBookings, cancelBooking } from '@/features/hotels/services/hotelBookingService';

const MyBookingsPage = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getHotelBookings();
      setBookings(data);
    } catch (err: any) {
      console.error('Failed to fetch bookings:', err);
      setError(err.message || 'Failed to load bookings. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelBooking = async (booking: any) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    setCancellingId(booking.confirmationNumber);
    try {
      const cancelPayload = {
        ConfirmationNumber: booking.confirmationNumber,
        ReservationId: booking.reservationId,
        PropertyCode: booking.propertyCode,
      };

      const response = await cancelBooking(cancelPayload);
      
      if (response.status === 'success' || response.status === true) {
        alert('Booking cancelled successfully.');
        fetchBookings(); // Refresh the list
        if (selectedBooking?.confirmationNumber === booking.confirmationNumber) {
          setSelectedBooking(null);
        }
      } else {
        alert(`Cancellation failed: ${response.description || 'Check policies.'}`);
      }
    } catch (err: any) {
      console.error('Cancellation error:', err);
      alert(`Error: ${err.message}`);
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'CONFIRMED':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-bold border border-green-100">
            <FaCheckCircle size={10} /> CONFIRMED
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-700 rounded-full text-xs font-bold border border-red-100">
            <FaTimesCircle size={10} /> CANCELLED
          </span>
        );
      case 'PENDING':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 bg-yellow-50 text-yellow-700 rounded-full text-xs font-bold border border-yellow-100">
            <FaClock size={10} /> PENDING
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-bold border border-gray-200">
            {status || 'UNKNOWN'}
          </span>
        );
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 pt-20">
      <PackagesHeader activeService="hotels" />

      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
            <p className="text-gray-500 mt-1">Manage your hotel reservations and cancellations</p>
          </div>
          <button
            onClick={fetchBookings}
            className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors shadow-sm"
          >
            Refresh List
          </button>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-500 font-medium">Loading your bookings...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-100 p-6 rounded-2xl text-center max-w-2xl mx-auto shadow-sm">
            <FaTimesCircle className="text-red-500 text-4xl mx-auto mb-4" />
            <h3 className="text-lg font-bold text-red-800 mb-2">Oops! Something went wrong</h3>
            <p className="text-red-600 mb-6">{error}</p>
            <button
              onClick={fetchBookings}
              className="bg-red-600 text-white px-8 py-2.5 rounded-xl font-bold hover:bg-red-700 transition-all shadow-lg"
            >
              Try Again
            </button>
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl text-center max-w-2xl mx-auto shadow-sm border border-gray-100">
            <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <FaHotel className="text-blue-500 text-3xl" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No bookings found</h3>
            <p className="text-gray-500 mb-8 max-w-xs mx-auto">
              You haven't made any bookings yet. Ready to plan your next trip?
            </p>
            <button
              onClick={() => navigate('/hotels/search')}
              className="bg-[#1e1e6e] text-white px-10 py-3 rounded-xl font-bold hover:bg-blue-900 transition-all shadow-lg"
            >
              Search Hotels
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {bookings.map((booking) => (
              <div
                key={booking._id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group"
              >
                <div className="flex flex-col lg:flex-row">
                  {/* Left: Info Section */}
                  <div className="flex-grow p-6">
                    <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] px-2 py-0.5 bg-blue-100 text-blue-700 rounded-md font-bold uppercase trekking-wider">
                            Hotel Booking
                          </span>
                          <span className="text-xs text-gray-400">ID: {booking.confirmationNumber}</span>
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 group-hover:text-blue-700 transition-colors">
                          {booking.propertyCode || 'Hotel Property'}
                        </h2>
                        <p className="text-sm text-gray-500">RateGain Reservation: {booking.reservationId}</p>
                      </div>
                      <div>{getStatusBadge(booking.status)}</div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-4 border-y border-gray-50">
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Check-in</p>
                        <div className="flex items-center gap-2">
                          <FaCalendarAlt className="text-blue-500" size={14} />
                          <p className="text-sm font-semibold">{formatDate(booking.checkIn)}</p>
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Check-out</p>
                        <div className="flex items-center gap-2">
                          <FaSignOutAlt className="text-pink-500" size={14} />
                          <p className="text-sm font-semibold">{formatDate(booking.checkOut)}</p>
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Guest</p>
                        <div className="flex items-center gap-2">
                          <FaUser className="text-gray-400" size={14} />
                          <p className="text-sm font-semibold truncate max-w-[120px]">
                            {booking.guestName || 'Primary Guest'}
                          </p>
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Total Paid</p>
                        <p className="text-base font-bold text-blue-600">
                          {booking.currencyCode} {booking.totalAmount?.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                      <div className="text-xs text-gray-400">
                        Booked on: {formatDate(booking.createdAt)}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setSelectedBooking(booking)}
                          className="px-4 py-2 text-xs font-bold text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1.5"
                        >
                          <FaInfoCircle size={12} /> View Details
                        </button>
                        {booking.status?.toUpperCase() === 'CONFIRMED' && (
                          <button
                            onClick={() => handleCancelBooking(booking)}
                            disabled={cancellingId === booking.confirmationNumber}
                            className={`px-6 py-2 text-xs font-bold rounded-lg transition-all border ${
                              cancellingId === booking.confirmationNumber
                                ? 'bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed'
                                : 'bg-white text-red-600 border-red-100 hover:bg-red-50 hover:border-red-200'
                            }`}
                          >
                            {cancellingId === booking.confirmationNumber ? (
                              <span className="flex items-center gap-2">
                                <div className="w-3 h-3 border-b-2 border-red-500 rounded-full animate-spin"></div>
                                Processing...
                              </span>
                            ) : (
                              'Cancel Booking'
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedBooking(null)}></div>
          <div className="relative bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b flex justify-between items-center bg-gray-50">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <FaInfoCircle className="text-blue-600" /> Booking Details
              </h2>
              <button 
                onClick={() => setSelectedBooking(null)}
                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
              >
                <FaTimesCircle className="text-gray-400" size={20} />
              </button>
            </div>
            
            <div className="overflow-y-auto p-6 space-y-8">
              {/* Hotel Header */}
              <div className="bg-blue-50/50 p-4 rounded-2xl flex items-center gap-4 border border-blue-100/50">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                  <FaHotel className="text-blue-600 text-xl" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">{selectedBooking.propertyCode}</h3>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <FaMapMarkerAlt size={10} /> Property ID: {selectedBooking.propertyId}
                  </div>
                </div>
                <div className="ml-auto">
                  {getStatusBadge(selectedBooking.status)}
                </div>
              </div>

              {/* Timing Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Check-In</p>
                  <p className="text-lg font-bold">{formatDate(selectedBooking.checkIn)}</p>
                  <p className="text-xs text-gray-500">Standard Check-in Time</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Check-Out</p>
                  <p className="text-lg font-bold">{formatDate(selectedBooking.checkOut)}</p>
                  <p className="text-xs text-gray-500">Standard Check-out Time</p>
                </div>
              </div>

              {/* Room Details */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-gray-900 border-l-4 border-blue-600 pl-3">Room Information</h4>
                <div className="grid gap-3">
                  {selectedBooking.rooms?.map((room: any, idx: number) => (
                    <div key={idx} className="p-4 border border-gray-100 rounded-2xl bg-white shadow-sm flex items-center justify-between">
                      <div>
                        <p className="font-bold text-gray-900">{room.roomType || 'Standard Room'}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-2 mt-1">
                          <FaUser size={10} /> {room.guests || 2} Adults
                        </p>
                      </div>
                      <p className="font-bold text-blue-600">
                        {selectedBooking.currencyCode} {room.price?.toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pricing Breakdown */}
              <div className="p-6 bg-gray-900 text-white rounded-3xl shadow-lg">
                <h4 className="text-xs font-bold text-gray-400 uppercase mb-4 trekking-wider">Pricing Summary</h4>
                <div className="space-y-2 pb-4 border-b border-gray-800">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Room Total</span>
                    <span>{selectedBooking.currencyCode} {selectedBooking.totalAmount?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Taxes & Fees</span>
                    <span className="text-green-400 uppercase text-[10px] font-bold">Included</span>
                  </div>
                </div>
                <div className="flex justify-between items-center pt-4">
                  <span className="font-bold text-lg">Total Paid</span>
                  <span className="text-2xl font-bold text-blue-400">
                    {selectedBooking.currencyCode} {selectedBooking.totalAmount?.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* RateGain Meta */}
              <div className="text-[10px] text-gray-400 text-center space-y-1 bg-gray-50/50 py-3 rounded-2xl border border-dashed border-gray-200">
                <p>Confirmation: {selectedBooking.confirmationNumber}</p>
                <p>RateGain ResID: {selectedBooking.reservationId}</p>
                <p>Booking Created: {new Date(selectedBooking.createdAt).toLocaleString()}</p>
              </div>
            </div>

            <div className="p-6 border-t flex gap-3">
              <button 
                onClick={() => setSelectedBooking(null)}
                className="flex-grow py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors"
              >
                Close
              </button>
              {selectedBooking.status?.toUpperCase() === 'CONFIRMED' && (
                <button 
                  onClick={() => handleCancelBooking(selectedBooking)}
                  disabled={cancellingId === selectedBooking.confirmationNumber}
                  className="flex-grow py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors shadow-lg shadow-red-200"
                >
                  {cancellingId === selectedBooking.confirmationNumber ? 'Cancelling...' : 'Cancel Reservation'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <PackagesFooter />
    </div>
  );
};

export default MyBookingsPage;





// import React, { useState } from 'react';
// import PackagesHeader from '../../components/Packages/PackagesHeader';
// import PackagesFooter from '../../components/Packages/PackagesFooter';

// // Static booking data
// const bookingsData = {
//   hotel: {
//     upcoming: [
//       {
//         id: 'BK001',
//         type: 'hotel',
//         name: 'Grand Hyatt Dubai',
//         location: 'Dubai, UAE',
//         checkIn: '2024-03-15',
//         checkOut: '4 Nights',
//         guests: 2,
//         rooms: 1,
//         totalPrice: 1250,
//         currency: 'USD',
//         status: 'confirmed',
//         image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500',
//         bookingDate: '2024-02-10',
//         bedType: 'King Bed',
//         mealPlan: 'Breakfast Included'
//       },
//       {
//         id: 'BK007',
//         type: 'hotel',
//         name: 'Burj Al Arab Jumeirah',
//         location: 'Dubai, UAE',
//         checkIn: '2024-04-05',
//         checkOut: '3 Nights',
//         guests: 2,
//         rooms: 1,
//         totalPrice: 4500,
//         currency: 'USD',
//         status: 'confirmed',
//         image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=500',
//         bookingDate: '2024-03-01',
//         bedType: 'Suite',
//         mealPlan: 'All Inclusive'
//       }
//     ],
//     past: [
//       {
//         id: 'BK004',
//         type: 'hotel',
//         name: 'Marina Bay Sands',
//         location: 'Singapore',
//         checkIn: '2024-01-10',
//         checkOut: '5 Nights',
//         guests: 2,
//         rooms: 1,
//         totalPrice: 2800,
//         currency: 'USD',
//         status: 'completed',
//         image: 'https://images.unsplash.com/photo-1542259418-7330e3e4f286?w=500',
//         bookingDate: '2023-12-05',
//         bedType: 'King Bed',
//         mealPlan: 'Room Only'
//       },
//       {
//         id: 'BK008',
//         type: 'hotel',
//         name: 'The Ritz Carlton',
//         location: 'Paris, France',
//         checkIn: '2023-11-15',
//         checkOut: '4 Nights',
//         guests: 2,
//         rooms: 1,
//         totalPrice: 3200,
//         currency: 'USD',
//         status: 'cancelled',
//         image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=500',
//         bookingDate: '2023-10-20',
//         bedType: 'Double Bed',
//         mealPlan: 'Breakfast Included'
//       }
//     ]
//   },
//   flight: {
//     upcoming: [
//       {
//         id: 'BK002',
//         type: 'flight',
//         name: 'Emirates Airlines',
//         location: 'New York to London',
//         checkIn: '2024-03-25',
//         checkOut: '5 Days',
//         guests: 1,
//         class: 'business',
//         totalPrice: 3450,
//         currency: 'USD',
//         status: 'pending',
//         image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=500',
//         bookingDate: '2024-02-15',
//         airline: 'Emirates',
//         flightNumber: 'EK202',
//         departureTime: '22:30',
//         arrivalTime: '11:45'
//       },
//       {
//         id: 'BK009',
//         type: 'flight',
//         name: 'Singapore Airlines',
//         location: 'London to Singapore',
//         checkIn: '2024-05-10',
//         checkOut: '12 Days',
//         guests: 1,
//         class: 'economy',
//         totalPrice: 1200,
//         currency: 'USD',
//         status: 'confirmed',
//         image: 'https://images.unsplash.com/photo-1542296332-2e4473faf563?w=500',
//         bookingDate: '2024-03-15',
//         airline: 'Singapore Airlines',
//         flightNumber: 'SQ317',
//         departureTime: '11:30',
//         arrivalTime: '07:45'
//       }
//     ],
//     past: [
//       {
//         id: 'BK005',
//         type: 'flight',
//         name: 'Qatar Airways',
//         location: 'Paris to Tokyo',
//         checkIn: '2024-01-20',
//         checkOut: '16 Days',
//         guests: 2,
//         class: 'economy',
//         totalPrice: 1800,
//         currency: 'USD',
//         status: 'completed',
//         image: 'https://images.unsplash.com/photo-1542296332-2e4473faf563?w=500',
//         bookingDate: '2023-12-15',
//         airline: 'Qatar Airways',
//         flightNumber: 'QR41',
//         departureTime: '15:20',
//         arrivalTime: '16:40'
//       },
//       {
//         id: 'BK010',
//         type: 'flight',
//         name: 'British Airways',
//         location: 'London to New York',
//         checkIn: '2023-12-10',
//         checkOut: '7 Days',
//         guests: 1,
//         class: 'business',
//         totalPrice: 2800,
//         currency: 'USD',
//         status: 'cancelled',
//         image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=500',
//         bookingDate: '2023-11-05',
//         airline: 'British Airways',
//         flightNumber: 'BA177',
//         departureTime: '18:30',
//         arrivalTime: '21:15'
//       }
//     ]
//   }
// };

// // Helper function to get status color
// const getStatusColor = (status) => {
//   const colors = {
//     confirmed: 'bg-green-100 text-green-800',
//     pending: 'bg-yellow-100 text-yellow-800',
//     completed: 'bg-blue-100 text-blue-800',
//     cancelled: 'bg-red-100 text-red-800'
//   };
//   return colors[status] || 'bg-gray-100 text-gray-800';
// };

// // Helper function to get booking type icon
// const getTypeIcon = (type) => {
//   const icons = {
//     hotel: '🏨',
//     flight: '✈️'
//   };
//   return icons[type] || '📅';
// };

// const BookingCard = ({ booking }) => {
//   return (
//     <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
//       <div className="md:flex">
//         {/* Image Section */}
//         <div className="md:w-56 h-48 md:h-auto relative">
//           <img 
//             src={booking.image} 
//             alt={booking.name}
//             className="w-full h-full object-cover"
//           />
//           <div className="absolute top-2 left-2 bg-white px-3 py-1.5 rounded-full text-sm font-semibold shadow-md flex items-center gap-1">
//             {getTypeIcon(booking.type)} {booking.type.charAt(0).toUpperCase() + booking.type.slice(1)}
//           </div>
//         </div>

//         {/* Content Section */}
//         <div className="p-6 flex-1">
//           <div className="flex justify-between items-start">
//             <div>
//               <h3 className="text-xl font-semibold text-gray-900 mb-1">{booking.name}</h3>
//               <p className="text-gray-600 mb-2">{booking.location}</p>
//               <p className="text-sm text-gray-500 mb-3">Booking ID: {booking.id}</p>
//             </div>
//             <div className="text-right">
//               <span className={`inline-block px-3 py-1.5 rounded-full text-xs font-semibold ${getStatusColor(booking.status)}`}>
//                 {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
//               </span>
//             </div>
//           </div>

//           {/* Type-specific details */}
//           {booking.type === 'hotel' && (
//             <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
//               <div>
//                 <p className="text-xs text-gray-500">Check-in</p>
//                 <p className="font-semibold">{new Date(booking.checkIn).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Duration</p>
//                 <p className="font-semibold">{booking.checkOut}</p>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Guests/Rooms</p>
//                 <p className="font-semibold">{booking.guests} Guests / {booking.rooms} Room</p>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Total Price</p>
//                 <p className="font-semibold text-green-600">{booking.currency} {booking.totalPrice.toLocaleString()}</p>
//               </div>
//             </div>
//           )}

//           {booking.type === 'flight' && (
//             <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
//               <div>
//                 <p className="text-xs text-gray-500">Departure</p>
//                 <p className="font-semibold">{new Date(booking.checkIn).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
//                 <p className="text-xs text-gray-600">{booking.departureTime}</p>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Duration</p>
//                 <p className="font-semibold">{booking.checkOut}</p>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Class</p>
//                 <p className="font-semibold">{booking.class.charAt(0).toUpperCase() + booking.class.slice(1)}</p>
//               </div>
//               <div>
//                 <p className="text-xs text-gray-500">Total Price</p>
//                 <p className="font-semibold text-green-600">{booking.currency} {booking.totalPrice.toLocaleString()}</p>
//               </div>
//             </div>
//           )}

//           {/* Additional details */}
//           <div className="mt-4 flex flex-wrap gap-2">
//             {booking.type === 'hotel' && (
//               <>
//                 <span className="text-xs bg-gray-100 px-2 py-1 rounded">
//                   {booking.bedType}
//                 </span>
//                 <span className="text-xs bg-gray-100 px-2 py-1 rounded">
//                   {booking.mealPlan}
//                 </span>
//               </>
//             )}
//             {booking.type === 'flight' && (
//               <>
//                 <span className="text-xs bg-gray-100 px-2 py-1 rounded">
//                   {booking.airline} - {booking.flightNumber}
//                 </span>
//                 <span className="text-xs bg-gray-100 px-2 py-1 rounded">
//                   {booking.class} Class
//                 </span>
//               </>
//             )}
//             <span className="text-xs bg-gray-100 px-2 py-1 rounded">
//               Booked on {new Date(booking.bookingDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
//             </span>
//           </div>

//           {/* Action Buttons */}
//           <div className="mt-4 flex gap-2">
//             <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
//               View Details
//             </button>
//             {booking.status === 'confirmed' && (
//               <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
//                 Modify
//               </button>
//             )}
//             {(booking.status === 'confirmed' || booking.status === 'pending') && (
//               <button className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-sm font-medium">
//                 Cancel
//               </button>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// const MyBookingsPage = () => {
//   const [mainTab, setMainTab] = useState('hotel'); // 'hotel' or 'flight'
//   const [subTab, setSubTab] = useState('all'); // 'all', 'upcoming', 'past', 'cancelled'
//   const [showFilters, setShowFilters] = useState(false);

//   const mainTabs = [
//     { id: 'hotel', label: 'Hotel Bookings', icon: '🏨' },
//     { id: 'flight', label: 'Flight Bookings', icon: '✈️' }
//   ];

//   const subTabs = [
//     { id: 'all', label: 'All Bookings' },
//     { id: 'upcoming', label: 'Upcoming' },
//     { id: 'past', label: 'Past' },
//     { id: 'cancelled', label: 'Cancelled' }
//   ];

//   // Get filtered bookings based on main tab, sub tab, and status
//   const getFilteredBookings = () => {
//     let bookings = [];
    
//     if (mainTab === 'hotel') {
//       if (subTab === 'all') {
//         bookings = [...bookingsData.hotel.upcoming, ...bookingsData.hotel.past];
//       } else if (subTab === 'upcoming') {
//         bookings = bookingsData.hotel.upcoming.filter(b => b.status !== 'cancelled');
//       } else if (subTab === 'past') {
//         bookings = bookingsData.hotel.past.filter(b => b.status === 'completed');
//       } else if (subTab === 'cancelled') {
//         bookings = bookingsData.hotel.past.filter(b => b.status === 'cancelled');
//       }
//     } else {
//       if (subTab === 'all') {
//         bookings = [...bookingsData.flight.upcoming, ...bookingsData.flight.past];
//       } else if (subTab === 'upcoming') {
//         bookings = bookingsData.flight.upcoming.filter(b => b.status !== 'cancelled');
//       } else if (subTab === 'past') {
//         bookings = bookingsData.flight.past.filter(b => b.status === 'completed');
//       } else if (subTab === 'cancelled') {
//         bookings = bookingsData.flight.past.filter(b => b.status === 'cancelled');
//       }
//     }

//     return bookings;
//   };

//   const filteredBookings = getFilteredBookings();

//   // Get counts for sub tabs
//   const getCounts = () => {
//     if (mainTab === 'hotel') {
//       return {
//         all: bookingsData.hotel.upcoming.length + bookingsData.hotel.past.length,
//         upcoming: bookingsData.hotel.upcoming.filter(b => b.status !== 'cancelled').length,
//         past: bookingsData.hotel.past.filter(b => b.status === 'completed').length,
//         cancelled: bookingsData.hotel.past.filter(b => b.status === 'cancelled').length
//       };
//     } else {
//       return {
//         all: bookingsData.flight.upcoming.length + bookingsData.flight.past.length,
//         upcoming: bookingsData.flight.upcoming.filter(b => b.status !== 'cancelled').length,
//         past: bookingsData.flight.past.filter(b => b.status === 'completed').length,
//         cancelled: bookingsData.flight.past.filter(b => b.status === 'cancelled').length
//       };
//     }
//   };

//   const counts = getCounts();

//   return (
//     <div className="min-h-screen flex flex-col bg-gray-50">
//       <PackagesHeader activeService="hotels" />
      
//       <div className="flex-1 container mx-auto px-4 py-8 pt-35">
//         {/* Page Header */}
//         <div className="mb-8">
//           <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
//           <p className="text-gray-600 mt-2">Manage and track all your travel bookings in one place</p>
//         </div>

//         {/* Main Tabs - Hotel/Flight */}
//         <div className="bg-white rounded-lg p-2 mb-6 inline-flex shadow-sm">
//           {mainTabs.map((tab) => (
//             <button
//               key={tab.id}
//               onClick={() => {
//                 setMainTab(tab.id);
//                 setSubTab('all');
//               }}
//               className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-sm transition-all ${
//                 mainTab === tab.id
//                   ? 'bg-blue-600 text-white shadow-md'
//                   : 'text-gray-600 hover:bg-gray-100'
//               }`}
//             >
//               <span>{tab.icon}</span>
//               {tab.label}
//             </button>
//           ))}
//         </div>

//         {/* Sub Tabs and Filter Section */}
//         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
//           <div className="border-b border-gray-200 flex-1">
//             <nav className="flex space-x-6">
//               {subTabs.map((tab) => (
//                 <button
//                   key={tab.id}
//                   onClick={() => setSubTab(tab.id)}
//                   className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors relative ${
//                     subTab === tab.id
//                       ? 'border-blue-600 text-blue-600'
//                       : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                   }`}
//                 >
//                   {tab.label}
//                   <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
//                     subTab === tab.id
//                       ? 'bg-blue-100 text-blue-600'
//                       : 'bg-gray-100 text-gray-600'
//                   }`}>
//                     {counts[tab.id]}
//                   </span>
//                 </button>
//               ))}
//             </nav>
//           </div>
          
//           {/* Filter Button */}
//           <div className="relative">
//             <button
//               onClick={() => setShowFilters(!showFilters)}
//               className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700 shadow-sm"
//             >
//               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
//               </svg>
//               Filter
//             </button>

//             {/* Filter Dropdown */}
//             {showFilters && (
//               <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 z-10">
//                 <div className="p-4">
//                   <h4 className="font-semibold text-sm mb-3">Filter by</h4>
//                   <div className="space-y-2">
//                     <label className="flex items-center gap-2">
//                       <input type="checkbox" className="rounded text-blue-600" />
//                       <span className="text-sm">Price: Low to High</span>
//                     </label>
//                     <label className="flex items-center gap-2">
//                       <input type="checkbox" className="rounded text-blue-600" />
//                       <span className="text-sm">Price: High to Low</span>
//                     </label>
//                     <label className="flex items-center gap-2">
//                       <input type="checkbox" className="rounded text-blue-600" />
//                       <span className="text-sm">Date: Newest First</span>
//                     </label>
//                     <label className="flex items-center gap-2">
//                       <input type="checkbox" className="rounded text-blue-600" />
//                       <span className="text-sm">Date: Oldest First</span>
//                     </label>
//                   </div>
//                   <div className="mt-4 flex gap-2">
//                     <button className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
//                       Apply
//                     </button>
//                     <button className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">
//                       Reset
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Bookings List */}
//         <div className="space-y-4">
//           {filteredBookings.length > 0 ? (
//             filteredBookings.map((booking) => (
//               <BookingCard key={booking.id} booking={booking} />
//             ))
//           ) : (
//             <div className="text-center py-12 bg-white rounded-lg">
//               <div className="text-6xl mb-4">📅</div>
//               <h3 className="text-xl font-semibold text-gray-900 mb-2">No bookings found</h3>
//               <p className="text-gray-600 mb-6">
//                 {subTab === 'all' && "You don't have any bookings yet. Start planning your next trip!"}
//                 {subTab === 'upcoming' && "You don't have any upcoming bookings."}
//                 {subTab === 'past' && "You don't have any past bookings."}
//                 {subTab === 'cancelled' && "You don't have any cancelled bookings."}
//               </p>
//               <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
//                 Browse {mainTab === 'hotel' ? 'Hotels' : 'Flights'}
//               </button>
//             </div>
//           )}
//         </div>

//         {/* Summary Section */}
//         {filteredBookings.length > 0 && subTab === 'upcoming' && (
//           <div className="mt-8 bg-blue-50 rounded-lg p-6">
//             <h3 className="font-semibold text-lg mb-2">
//               Upcoming {mainTab === 'hotel' ? 'Hotel' : 'Flight'} Summary
//             </h3>
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//               <div>
//                 <p className="text-sm text-gray-600">Total Upcoming Trips</p>
//                 <p className="text-2xl font-bold text-blue-600">{filteredBookings.length}</p>
//               </div>
//               <div>
//                 <p className="text-sm text-gray-600">Total Spent</p>
//                 <p className="text-2xl font-bold text-green-600">
//                   ${filteredBookings.reduce((sum, booking) => sum + booking.totalPrice, 0).toLocaleString()}
//                 </p>
//               </div>
//               <div>
//                 <p className="text-sm text-gray-600">Next Trip</p>
//                 <p className="font-semibold">
//                   {new Date(Math.min(...filteredBookings.map(b => new Date(b.checkIn)))).toLocaleDateString('en-US', { 
//                     month: 'long', 
//                     day: 'numeric', 
//                     year: 'numeric' 
//                   })}
//                 </p>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>

//       <PackagesFooter />
//     </div>
//   );
// };

// export default MyBookingsPage;