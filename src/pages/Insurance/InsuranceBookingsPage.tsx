// import React, { useState, useEffect } from 'react';

// const InsuranceBookingsPage = () => {
//   const [subTab, setSubTab] = useState('all');
//   const [bookings, setBookings] = useState([]);
//   const [loading, setLoading] = useState(false);

//   const subTabs = [
//     { id: 'all', label: 'All Bookings' },
//     { id: 'initiated', label: 'Initiated' },
//     { id: 'completed', label: 'Completed' },
//     { id: 'cancelled', label: 'Cancelled' },
//   ];

//   // Dummy data fetch - replace with your actual insurance API service
//   useEffect(() => {
//     setLoading(true);
//     // Simulate API call
//     setTimeout(() => {
//       setBookings([]); // Initialize with empty array for now
//       setLoading(false);
//     }, 800);
//   }, []);

//   const filteredBookings = bookings.filter(b => {
//     if (subTab === 'all') return true;
//     return b.status?.toLowerCase() === subTab;
//   });

//   return (
//     <div className="animate-fadeIn">
//       {/* Sub-tabs Navigation */}
//       <div className="mb-6">
//         <div className="border-b border-gray-200 flex-1">
//           <nav className="flex space-x-6">
//             {subTabs.map((tab) => (
//               <button
//                 key={tab.id}
//                 onClick={() => setSubTab(tab.id)}
//                 className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors relative ${
//                   subTab === tab.id
//                     ? 'border-blue-600 text-blue-600'
//                     : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                 }`}
//               >
//                 {tab.label}
//               </button>
//             ))}
//           </nav>
//         </div>
//       </div>

//       {/* Content Area */}
//       {loading ? (
//         <div className="text-center py-12">
//           <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
//           <p className="text-gray-600">Loading insurance records...</p>
//         </div>
//       ) : filteredBookings.length > 0 ? (
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
//           {filteredBookings.map((booking) => (
//             <div 
//               key={booking.id} 
//               className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow"
//             >
//               {/* This mimics your BookingCard layout */}
//               <div className="flex justify-between items-start mb-4">
//                 <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-1 rounded">
//                   {booking.policyType || 'Travel Insurance'}
//                 </span>
//                 <span className={`text-xs font-medium px-2 py-1 rounded-full ${
//                   booking.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
//                 }`}>
//                   {booking.status}
//                 </span>
//               </div>
//               <h4 className="font-bold text-gray-900">{booking.policyName || 'Standard Plan'}</h4>
//               <p className="text-sm text-gray-500 mt-1">ID: {booking.id}</p>
//               <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
//                 <span className="text-lg font-bold text-gray-900">₹{booking.amount}</span>
//                 <button className="text-blue-600 text-sm font-semibold hover:underline">
//                   View Details
//                 </button>
//               </div>
//             </div>
//           ))}
//         </div>
//       ) : (
//         <div className="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
//           <div className="text-6xl mb-4">🛡️</div>
//           <h3 className="text-xl font-semibold text-gray-900 mb-2">No Insurance Found</h3>
//           <p className="text-gray-600 mb-6">
//             {subTab === 'all' 
//               ? "You haven't purchased any insurance policies yet." 
//               : `No ${subTab} insurance records found.`}
//           </p>
//           <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
//             Explore Insurance Plans
//           </button>
//         </div>
//       )}
//     </div>
//   );
// };

// export default InsuranceBookingsPage;































// // InsuranceBookingsPage.jsx
// import React, { useState, useEffect } from 'react';
// import InsuranceBookingCard from './InsuranceBookingCard';
// import InsuranceBookingDetailsModal from './InsuranceBookingDetailsModal';
// import InsuranceHoldConfirmationModal from './InsuranceHoldConfirmationModal';
// import { getInsuranceBookings, getInsuranceBookingById, validateInsuranceBooking } from '../../api/insuranceService.api';

// const InsuranceBookingsPage = () => {
//   const [subTab, setSubTab] = useState('all');
//   const [bookings, setBookings] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const [selectedBooking, setSelectedBooking] = useState(null);
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [showConfirmationDetails, setShowConfirmationDetails] = useState(false);
//   const [confirmationData, setConfirmationData] = useState(null);
//   const [pagination, setPagination] = useState(null);

//   const subTabs = [
//     { id: 'all', label: 'All Bookings' },
//     { id: 'initiated', label: 'Initiated' },
//     { id: 'completed', label: 'Completed' },
//     { id: 'cancelled', label: 'Cancelled' },
//   ];

//   // Fetch insurance bookings from API
//   useEffect(() => {
//     fetchInsuranceBookings();
//   }, []);

//   const fetchInsuranceBookings = async () => {
//     setLoading(true);
//     setError(null);
//     try {
//       const response = await getInsuranceBookings();
//       console.log('Insurance bookings response:', response);
      
//       if (response.status === true && response.body?.bookings) {
//         setBookings(response.body.bookings);
//         setPagination(response.body.pagination);
//       } else if (response.bookings) {
//         setBookings(response.bookings);
//       } else if (Array.isArray(response)) {
//         setBookings(response);
//       } else {
//         setBookings([]);
//       }
//     } catch (err) {
//       console.error('Error fetching insurance bookings:', err);
//       setError(err.message || 'Failed to fetch insurance bookings');
//       setBookings([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const getStatus = (booking) => {
//     const status = booking?.status || booking?.order?.status;
//     return typeof status === 'string' ? status.toLowerCase() : '';
//   };

//   const getFilteredBookings = () => {
//     if (!bookings.length) return [];

//     switch (subTab) {
//       case 'all':
//         return bookings;
//       case 'initiated':
//         return bookings.filter(b => getStatus(b) === 'initiated');
//       case 'completed':
//         return bookings.filter(b => getStatus(b) === 'success');
//       case 'cancelled':
//         return bookings.filter(b => getStatus(b) === 'cancelled');
//       default:
//         return bookings;
//     }
//   };

//   const getCounts = () => {
//     return {
//       all: bookings.length || 0,
//       initiated: bookings.filter(b => getStatus(b) === 'initiated').length || 0,
//       completed: bookings.filter(b => getStatus(b) === 'success').length || 0,
//       cancelled: bookings.filter(b => getStatus(b) === 'cancelled').length || 0,
//     };
//   };

//   const filteredBookings = getFilteredBookings();
//   const counts = getCounts();

//   const handleViewDetails = async (booking) => {
//     setIsModalOpen(true);
//     setSelectedBooking(null);
//     try {
//       const bookingId = booking?.bookingId || booking?._id;
//       const detailedBooking = await getInsuranceBookingById(bookingId);
//       setSelectedBooking(detailedBooking.data || detailedBooking);
//     } catch (error) {
//       console.error('Error fetching booking details:', error);
//       setIsModalOpen(false);
//     }
//   };

//   const handleCloseModal = () => {
//     setIsModalOpen(false);
//     setSelectedBooking(null);
//   };

//   const handleCancelSuccess = (cancelledBookingId) => {
//     setBookings(prevBookings =>
//       prevBookings.map(booking => {
//         if (booking.bookingId === cancelledBookingId || booking._id === cancelledBookingId) {
//           return { ...booking, status: 'cancelled' };
//         }
//         return booking;
//       })
//     );
//   };

//   const handleConfirmBooking = async (booking, validationResponse) => {
//     try {
//       const bookingId = booking?.bookingId || booking?._id;
//       if (!bookingId) return;

//       const response = await validateInsuranceBooking({ bookingId });

//       if (response.status?.success === true || response.success === true) {
//         setConfirmationData({
//           booking: booking,
//           validationResponse: response,
//           price: response.totalPrice || response.amount || booking?.amount,
//           bookingId: bookingId,
//           insuranceDetails: response.insuranceDetails || booking,
//           travellers: response.travellers || booking?.travellers || []
//         });
//         setShowConfirmationDetails(true);
//       } else {
//         alert(response.message || 'Validation failed. Please try again.');
//       }
//     } catch (error) {
//       console.error("Validation failed:", error);
//       alert(error?.response?.data?.message || 'Validation failed. Please try again.');
//     }
//   };

//   const handleFinalConfirmation = async (data) => {
//     try {
//       setShowConfirmationDetails(false);
//       setBookings(prevBookings =>
//         prevBookings.map((booking) => {
//           if (booking.bookingId === data.bookingId || booking._id === data.bookingId) {
//             return { ...booking, status: 'success' };
//           }
//           return booking;
//         })
//       );
//       alert("Insurance booking confirmed successfully!");
//     } catch (error) {
//       console.error("Final confirmation failed:", error);
//       alert("Failed to confirm booking. Please contact support.");
//     }
//   };

//   return (
//     <div className="animate-fadeIn">
//       {/* Sub-tabs Navigation with Counts */}
//       <div className="mb-6">
//         <div className="border-b border-gray-200 flex-1">
//           <nav className="flex space-x-6">
//             {subTabs.map((tab) => (
//               <button
//                 key={tab.id}
//                 onClick={() => setSubTab(tab.id)}
//                 className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors relative ${
//                   subTab === tab.id
//                     ? 'border-blue-600 text-blue-600'
//                     : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                 }`}
//               >
//                 {tab.label}
//                 {counts[tab.id] > 0 && (
//                   <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
//                     subTab === tab.id
//                       ? 'bg-blue-100 text-blue-600'
//                       : 'bg-gray-100 text-gray-600'
//                   }`}>
//                     {counts[tab.id]}
//                   </span>
//                 )}
//               </button>
//             ))}
//           </nav>
//         </div>
//       </div>

//       {/* Loading State */}
//       {loading && (
//         <div className="text-center py-12">
//           <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
//           <p className="text-gray-600">Loading insurance records...</p>
//         </div>
//       )}

//       {/* Error State */}
//       {error && !loading && (
//         <div className="text-center py-12 bg-white rounded-lg">
//           <div className="text-6xl mb-4">⚠️</div>
//           <h3 className="text-xl font-semibold text-gray-900 mb-2">Oops! Something went wrong</h3>
//           <p className="text-gray-600 mb-6">{error}</p>
//           <button 
//             onClick={fetchInsuranceBookings} 
//             className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
//           >
//             Try Again
//           </button>
//         </div>
//       )}

//       {/* Content Area */}
//       {!loading && !error && (
//         <>
//           {filteredBookings.length > 0 ? (
//             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
//               {filteredBookings.map((booking) => (
//                 <InsuranceBookingCard
//                   key={booking._id || booking.bookingId}
//                   booking={booking}
//                   onViewDetails={handleViewDetails}
//                   onCancelSuccess={handleCancelSuccess}
//                   onConfirmBooking={handleConfirmBooking}
//                 />
//               ))}
//             </div>
//           ) : (
//             <div className="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
//               <div className="text-6xl mb-4">🛡️</div>
//               <h3 className="text-xl font-semibold text-gray-900 mb-2">No Insurance Found</h3>
//               <p className="text-gray-600 mb-6">
//                 {subTab === 'all' 
//                   ? "You haven't purchased any insurance policies yet." 
//                   : `No ${subTab} insurance records found.`}
//               </p>
//               <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
//                 Explore Insurance Plans
//               </button>
//             </div>
//           )}
//         </>
//       )}

//       {/* Modals */}
//       {showConfirmationDetails && confirmationData && (
//         <InsuranceHoldConfirmationModal
//           data={confirmationData}
//           onClose={() => setShowConfirmationDetails(false)}
//           onConfirm={handleFinalConfirmation}
//         />
//       )}

//       {isModalOpen && (
//         <InsuranceBookingDetailsModal
//           booking={selectedBooking}
//           onClose={handleCloseModal}
//           onCancelSuccess={handleCancelSuccess}
//         />
//       )}
//     </div>
//   );
// };

// export default InsuranceBookingsPage;





















// InsuranceBookingsPage.jsx
import React, { useState, useEffect } from 'react';
import InsuranceBookingCard from './insuranceBookingComponent/InsuranceBookingCard';
import InsuranceBookingDetailsModal from './insuranceBookingComponent/InsuranceBookingDetailsModal';
import { getInsuranceBookings, getInsuranceBookingById } from '../../api/insuranceService.api';

const InsuranceBookingsPage = () => {
  const [subTab, setSubTab] = useState('all');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [pagination, setPagination] = useState(null);

  const subTabs = [
    { id: 'all', label: 'All Bookings' },
    { id: 'initiated', label: 'Initiated' },
    { id: 'completed', label: 'Completed' },
    { id: 'cancelled', label: 'Cancelled' },
  ];

  // Fetch insurance bookings from API
  useEffect(() => {
    fetchInsuranceBookings();
  }, []);

  const fetchInsuranceBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getInsuranceBookings();
      console.log('Insurance bookings response:', response);
      
      // Handle different response structures
      if (response?.status === true && response?.body?.bookings) {
        setBookings(response.body.bookings);
        setPagination(response.body.pagination);
      } else if (response?.bookings) {
        setBookings(response.bookings);
      } else if (Array.isArray(response)) {
        setBookings(response);
      } else if (response?.data?.bookings) {
        setBookings(response.data.bookings);
      } else {
        setBookings([]);
      }
    } catch (err) {
      console.error('Error fetching insurance bookings:', err);
      setError(err.message || 'Failed to fetch insurance bookings');
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatus = (booking) => {
    const status = booking?.status || booking?.order?.status;
    return typeof status === 'string' ? status.toLowerCase() : '';
  };

  const getFilteredBookings = () => {
    if (!bookings.length) return [];

    switch (subTab) {
      case 'all':
        return bookings;
      case 'initiated':
        return bookings.filter(b => getStatus(b) === 'initiated');
      case 'completed':
        return bookings.filter(b => getStatus(b) === 'success' || getStatus(b) === 'confirmed');
      case 'cancelled':
        return bookings.filter(b => getStatus(b) === 'cancelled');
      default:
        return bookings;
    }
  };

  const getCounts = () => {
    return {
      all: bookings.length || 0,
      initiated: bookings.filter(b => getStatus(b) === 'initiated').length || 0,
      completed: bookings.filter(b => getStatus(b) === 'success' || getStatus(b) === 'confirmed').length || 0,
      cancelled: bookings.filter(b => getStatus(b) === 'cancelled').length || 0,
    };
  };

  const filteredBookings = getFilteredBookings();
  const counts = getCounts();

  const handleViewDetails = async (booking) => {
     console.log('Opening details for booking:', booking);
    setIsModalOpen(true);
    setSelectedBooking(null);
    try {
      const bookingId = booking?.bookingId || booking?._id;
      const detailedBooking = await getInsuranceBookingById(bookingId);
      setSelectedBooking(detailedBooking?.data || detailedBooking);
      setSelectedBooking(booking);
    } catch (error) {
      console.error('Error fetching booking details:', error);
      setIsModalOpen(false);
      setSelectedBooking(booking);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedBooking(null);
  };

  const handleCancelSuccess = (cancelledBookingId) => {
    setBookings(prevBookings =>
      prevBookings.map(booking => {
        if (booking.bookingId === cancelledBookingId || booking._id === cancelledBookingId) {
          return { ...booking, status: 'cancelled' };
        }
        return booking;
      })
    );
  };

  return (
    <div className="animate-fadeIn">
      {/* Sub-tabs Navigation with Counts */}
      <div className="mb-6">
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
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">Loading insurance records...</p>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="text-center py-12 bg-white rounded-lg">
          <div className="text-6xl mb-4">⚠️</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Oops! Something went wrong</h3>
          <p className="text-gray-600 mb-6">{error}</p>
          <button 
            onClick={fetchInsuranceBookings} 
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Content Area */}
      {!loading && !error && (
        <>
          {filteredBookings.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBookings.map((booking) => (
                <InsuranceBookingCard
                  key={booking._id || booking.bookingId}
                  booking={booking}
                  onViewDetails={handleViewDetails}
                  onCancelSuccess={handleCancelSuccess}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
              <div className="text-6xl mb-4">🛡️</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Insurance Found</h3>
              <p className="text-gray-600 mb-6">
                {subTab === 'all' 
                  ? "You haven't purchased any insurance policies yet." 
                  : `No ${subTab} insurance records found.`}
              </p>
              <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Explore Insurance Plans
              </button>
            </div>
          )}
        </>
      )}

      {/* Modal */}
      {isModalOpen && (
        <InsuranceBookingDetailsModal
          booking={selectedBooking}
          onClose={handleCloseModal}
          onCancelSuccess={handleCancelSuccess}
        />
      )}
    </div>
  );
};

export default InsuranceBookingsPage;