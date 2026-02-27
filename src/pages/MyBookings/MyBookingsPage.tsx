
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';

const MyBookingsPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState('');
  const [redirectCountdown, setRedirectCountdown] = useState(30);
  const [isRedirecting, setIsRedirecting] = useState(false);

  // Handle countdown and redirect
  useEffect(() => {
    let countdownTimer;
    let redirectTimer;

    if (isRedirecting && redirectCountdown > 0) {
      countdownTimer = setInterval(() => {
        setRedirectCountdown(prev => prev - 1);
      }, 1000);
    }

    if (redirectCountdown === 0 && isRedirecting) {
      // Redirect to main page (adjust the route as needed)
      navigate('/');
    }

    return () => {
      clearInterval(countdownTimer);
      clearTimeout(redirectTimer);
    };
  }, [isRedirecting, redirectCountdown, navigate]);

  const handleNotify = () => {
    if (!email) {
      setPopupMessage('Please enter your email address');
      setShowPopup(true);
      return;
    }
    
    // Simple email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setPopupMessage('Please enter a valid email address');
      setShowPopup(true);
      return;
    }

    setPopupMessage('We will reach you soon! ✨');
    setShowPopup(true);
    setIsRedirecting(true);
    setRedirectCountdown(30);
    setEmail(''); // Clear the input after successful submission
  };

  const handleClosePopup = () => {
    setShowPopup(false);
    setIsRedirecting(false);
    setRedirectCountdown(30);
  };

  const handleManualRedirect = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white pt-20">
      <PackagesHeader activeService="hotels" />
      
      <div className="flex-1 flex items-center justify-center relative">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-3xl mx-auto">
            {/* Simple Card Design */}
            <div className="bg-gray-50 rounded-2xl p-12 md:p-16">
              <div className="text-center">
                {/* Minimal Icon */}
                <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-sm mb-8">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>

                {/* Simple Text */}
                <h2 className="text-3xl md:text-4xl font-light text-gray-900 mb-4">
                  Bookings Page
                </h2>
                
                <p className="text-lg text-gray-400 mb-8 max-w-md mx-auto">
                  Coming soon — we're building something thoughtful.
                </p>

                {/* Simple Timeline */}
                <div className="flex items-center justify-center gap-4 mb-12">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-sm text-gray-500">Design</span>
                  </div>
                  <div className="w-8 h-px bg-gray-200"></div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                    <span className="text-sm text-gray-500">Development</span>
                  </div>
                  <div className="w-8 h-px bg-gray-200"></div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-gray-200 rounded-full"></div>
                    <span className="text-sm text-gray-400">Launch</span>
                  </div>
                </div>

                {/* Simple Input Group */}
                <div className="max-w-sm mx-auto">
                  <div className="relative">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Your email"
                      className="w-full px-5 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-gray-300 text-sm pr-28"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleNotify();
                        }
                      }}
                      disabled={isRedirecting}
                    />
                    <button 
                      onClick={handleNotify}
                      disabled={isRedirecting}
                      className={`absolute right-1 top-1 px-4 py-2 text-white text-sm rounded-lg transition-colors cursor-pointer ${
                        isRedirecting 
                          ? 'bg-gray-400 cursor-not-allowed' 
                          : 'bg-gray-900 hover:bg-gray-800'
                      }`}
                    >
                      {isRedirecting ? 'Notified' : 'Notify'}
                    </button>
                  </div>
                </div>

                {/* Simple Footer Note */}
                <p className="text-xs text-gray-300 mt-6">
                  We'll let you know when we launch. No spam, ever.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Popup Modal */}
      {showPopup && (
        <div className="fixed inset-0 flex items-center justify-center z-50 px-4">
          {/* Overlay */}
          <div 
            className="absolute inset-0 bg-black bg-opacity-30 backdrop-blur-sm"
            onClick={handleClosePopup}
          ></div>
          
          {/* Popup Content */}
          <div className="relative bg-white rounded-2xl shadow-xl max-w-md w-full p-8 transform animate-fade-in-up">
            <button 
              onClick={handleClosePopup}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
              disabled={isRedirecting}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            <div className="text-center">
              {/* Success Icon or Warning Icon based on message */}
              <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
                popupMessage.includes('valid') || popupMessage.includes('enter') 
                  ? 'bg-yellow-100' 
                  : 'bg-green-100'
              }`}>
                {popupMessage.includes('valid') || popupMessage.includes('enter') ? (
                  <svg className="w-8 h-8 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                ) : (
                  <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {popupMessage.includes('valid') || popupMessage.includes('enter') 
                  ? 'Oops!' 
                  : 'Thank You!'}
              </h3>
              
              <p className="text-gray-600 mb-4">
                {popupMessage}
              </p>

              {/* Countdown Timer for Success Message */}
              {!popupMessage.includes('valid') && !popupMessage.includes('enter') && (
                <div className="mb-6">
                  <div className="flex items-center justify-center gap-2 text-sm text-gray-500 mb-2">
                    <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Redirecting in {redirectCountdown} seconds</span>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-green-500 transition-all duration-1000 ease-linear"
                      style={{ width: `${((30 - redirectCountdown) / 30) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}
              
              {popupMessage.includes('valid') || popupMessage.includes('enter') ? (
                <button
                  onClick={handleClosePopup}
                  className="px-6 py-2 bg-yellow-500 text-white rounded-lg font-medium hover:bg-yellow-600 transition-colors"
                >
                  Try Again
                </button>
              ) : (
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={handleManualRedirect}
                    className="px-6 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors"
                  >
                    Go Now
                  </button>
                  <button
                    onClick={handleClosePopup}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                  >
                    Stay Here
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add custom animation */}
      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.3s ease-out;
        }
      `}</style>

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