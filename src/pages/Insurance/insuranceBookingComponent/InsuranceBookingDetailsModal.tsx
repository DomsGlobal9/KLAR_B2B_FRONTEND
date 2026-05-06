// // InsuranceBookingDetailsModal.jsx
// import React, { useState } from 'react';
// import InsuranceCancellationModal from './InsuranceCancellationModal';
// import InsuranceCancellationChargesModal from './InsuranceCancellationChargesModal';
// import { cancelInsuranceBooking, getInsuranceBookingDetailsFromDb } from '../../api/insuranceService.api';

// const getStatusColor = (status) => {
//   const statusString = typeof status === 'string' ? status : '';
//   const colors = {
//     confirmed: 'bg-green-100 text-green-800',
//     pending: 'bg-yellow-100 text-yellow-800',
//     completed: 'bg-blue-100 text-blue-800',
//     cancelled: 'bg-red-100 text-red-800',
//     success: 'bg-green-100 text-green-800',
//     initiated: 'bg-yellow-100 text-yellow-800'
//   };
//   return colors[statusString?.toLowerCase()] || 'bg-gray-100 text-gray-800';
// };

// const getTypeIcon = () => '🛡️';

// const formatDate = (dateString) => {
//   if (!dateString) return 'N/A';
//   return new Date(dateString).toLocaleDateString('en-US', {
//     month: 'long',
//     day: 'numeric',
//     year: 'numeric'
//   });
// };

// const formatDateTime = (dateTimeString) => {
//   if (!dateTimeString) return 'N/A';
//   return new Date(dateTimeString).toLocaleString('en-US', {
//     month: 'long',
//     day: 'numeric',
//     year: 'numeric',
//     hour: '2-digit',
//     minute: '2-digit'
//   });
// };

// const formatCurrency = (amount) => {
//   if (!amount && amount !== 0) return '₹ 0.00';
//   return `₹ ${amount?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
// };

// const InsuranceBookingDetailsModal = ({ booking, onClose, onCancelSuccess }) => {
//   const [showCancelModal, setShowCancelModal] = useState(false);
//   const [showCancellationCharges, setShowCancellationCharges] = useState(false);
//   const [cancellationData, setCancellationData] = useState(null);
//   const [cancellationRemarks, setCancellationRemarks] = useState('');
//   const [isCancelling, setIsCancelling] = useState(false);
//   const [cancellationError, setCancellationError] = useState(null);
//   const [cancellationPayload, setCancellationPayload] = useState(null);
//   const [loadingDetails, setLoadingDetails] = useState(false);
//   const [fullDetails, setFullDetails] = useState(null);

//   if (!booking) {
//     return (
//       <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//         <div className="bg-white rounded-xl max-w-4xl w-full p-12 text-center">
//           <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
//           <p className="text-gray-600">Loading booking details...</p>
//         </div>
//       </div>
//     );
//   }

//   const handleFetchFullDetails = async () => {
//     setLoadingDetails(true);
//     try {
//       const bookingId = booking?.bookingId || booking?._id;
//       if (!bookingId) return;
//       const response = await getInsuranceBookingDetailsFromDb(bookingId);
//       setFullDetails(response.data || response);
//     } catch (error) {
//       console.error('Error fetching full booking details:', error);
//     } finally {
//       setLoadingDetails(false);
//     }
//   };

//   const handleOpenCancelModal = () => {
//     setShowCancelModal(true);
//   };

//   const handleProceedToCharges = (data) => {
//     setCancellationData(data.charges);
//     setCancellationRemarks(data.remarks);
//     setCancellationPayload(data.cancellationPayload);
//     setShowCancelModal(false);
//     setShowCancellationCharges(true);
//   };

//   const handleConfirmCancellation = async () => {
//     if (isCancelling) return;
//     setIsCancelling(true);
//     setCancellationError(null);

//     try {
//       const bookingId = booking?.bookingId || booking?._id;
      
//       if (cancellationPayload) {
//         const response = await cancelInsuranceBooking(cancellationPayload);
//         console.log('Cancellation response:', response);
        
//         setShowCancellationCharges(false);
//         onCancelSuccess(bookingId);
//         alert('Insurance booking cancelled successfully!');
//         onClose();
//       } else {
//         throw new Error('No cancellation payload provided');
//       }
//     } catch (error) {
//       const errorMessage = error.response?.data?.message ||
//         error.response?.data?.error ||
//         error.message ||
//         'Failed to cancel booking';
//       setCancellationError(errorMessage);
//       alert(`Cancellation failed: ${errorMessage}`);
//     } finally {
//       setIsCancelling(false);
//     }
//   };

//   const travellers = booking?.travellers || [];
//   const totalAmount = booking?.amount || booking?.totalPrice || 0;
//   const bookingStatus = typeof booking?.status === 'string' ? booking.status.toLowerCase() : '';

//   // Extract policy benefits from the response
//   const policyBenefits = booking?.tjBookingDetailsResponse?.itemInfos?.INSURANCE?.iinfo?.pli?.[0]?.pi?.[0]?.pbft || [];
//   const insuranceBenefits = policyBenefits.filter(b => b.type === 'INSURANCE_BENEFIT');
//   const assistanceBenefits = policyBenefits.filter(b => b.type === 'ASSISTANCE_BENEFIT');

//   return (
//     <>
//       <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//         <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
//           <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
//             <h2 className="text-xl font-bold text-gray-900">Insurance Booking Details</h2>
//             <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
//               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//               </svg>
//             </button>
//           </div>

//           <div className="p-6">
//             {/* Hero Image */}
//             <div className="relative h-48 rounded-lg overflow-hidden mb-6">
//               <img
//                 src="https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=500"
//                 alt="Insurance"
//                 className="w-full h-full object-cover"
//               />
//               <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-sm font-semibold shadow-md flex items-center gap-1">
//                 <span>{getTypeIcon()}</span>
//                 <span className="text-gray-800">Travel Insurance</span>
//               </div>
//               <div className="absolute top-3 right-3">
//                 <span className={`inline-block px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm ${getStatusColor(booking?.status)}`}>
//                   {booking?.status || 'Unknown'}
//                 </span>
//               </div>
//             </div>

//             {/* Booking Info */}
//             <div className="mb-6">
//               <h3 className="text-2xl font-bold text-gray-900 mb-2">Travel Insurance Policy</h3>
//               <p className="text-gray-600 mb-1">Insured: {travellers.map(t => `${t.fn || t.firstName} ${t.ln || t.lastName}`).join(', ')}</p>
//               <p className="text-sm text-gray-500">Policy ID: {booking?.bookingId || booking?._id}</p>
//               <p className="text-sm text-gray-500">Booked on: {formatDateTime(booking?.createdAt)}</p>
//             </div>

//             {/* Policy Coverage Details */}
//             {insuranceBenefits.length > 0 && (
//               <div className="mb-6">
//                 <h4 className="font-semibold text-gray-900 mb-3">Insurance Coverage</h4>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//                   {insuranceBenefits.slice(0, 8).map((benefit, idx) => (
//                     <div key={idx} className="bg-blue-50 p-3 rounded-lg">
//                       <p className="font-semibold text-sm text-blue-800">{benefit.name}</p>
//                       {benefit.sumins && (
//                         <p className="text-xs text-blue-600 mt-1">Coverage: {benefit.sumins}</p>
//                       )}
//                       {benefit.dsc && (
//                         <p className="text-xs text-gray-600 mt-1 line-clamp-2">{benefit.dsc}</p>
//                       )}
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {/* Assistance Benefits */}
//             {assistanceBenefits.length > 0 && (
//               <div className="mb-6">
//                 <h4 className="font-semibold text-gray-900 mb-3">Assistance Services</h4>
//                 <div className="flex flex-wrap gap-2">
//                   {assistanceBenefits.map((benefit, idx) => (
//                     <span key={idx} className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded-full">
//                       {benefit.name}
//                     </span>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {/* Price Summary */}
//             <div className="mb-6">
//               <h4 className="font-semibold text-gray-900 mb-3">Price Summary</h4>
//               <div className="bg-gray-50 p-4 rounded-lg">
//                 <div className="flex justify-between mb-2">
//                   <span className="text-gray-600">Premium Amount</span>
//                   <span className="font-semibold">{formatCurrency(totalAmount)}</span>
//                 </div>
//                 <div className="flex justify-between mb-2">
//                   <span className="text-gray-600">GST</span>
//                   <span className="font-semibold">{formatCurrency(totalAmount * 0.18)}</span>
//                 </div>
//                 <div className="flex justify-between font-bold border-t pt-2 mt-2">
//                   <span>Total Paid</span>
//                   <span className="text-green-600 text-xl">{formatCurrency(totalAmount)}</span>
//                 </div>
//               </div>
//             </div>

//             {/* Traveller Details */}
//             {travellers.length > 0 && (
//               <div className="mb-6">
//                 <h4 className="font-semibold text-gray-900 mb-3">Traveller Details</h4>
//                 <div className="space-y-3">
//                   {travellers.map((traveller, index) => (
//                     <div key={index} className="bg-gray-50 p-3 rounded-lg">
//                       <p className="font-semibold">
//                         {traveller.fn || traveller.firstName} {traveller.ln || traveller.lastName}
//                       </p>
//                       <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
//                         <p className="text-gray-600">Age: <span className="text-gray-900">{traveller.age || 'N/A'}</span></p>
//                         <p className="text-gray-600">Gender: <span className="text-gray-900">{traveller.gen || traveller.gender || 'N/A'}</span></p>
//                         <p className="text-gray-600 col-span-2">Email: <span className="text-gray-900">{traveller.eid || traveller.email || 'N/A'}</span></p>
//                         <p className="text-gray-600 col-span-2">Phone: <span className="text-gray-900">{traveller.pnum || traveller.phone || 'N/A'}</span></p>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {/* Action Buttons */}
//             <div className="flex gap-3 border-t border-gray-200 pt-6">
//               <button
//                 onClick={onClose}
//                 className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
//               >
//                 Close
//               </button>
//               {bookingStatus !== 'cancelled' && (
//                 <button
//                   onClick={handleOpenCancelModal}
//                   className="flex-1 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors font-medium"
//                 >
//                   Cancel Policy
//                 </button>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Modals */}
//       {showCancelModal && (
//         <InsuranceCancellationModal
//           booking={booking}
//           isOpen={showCancelModal}
//           onClose={() => setShowCancelModal(false)}
//           onProceed={handleProceedToCharges}
//         />
//       )}

//       {showCancellationCharges && cancellationData && (
//         <InsuranceCancellationChargesModal
//           isOpen={showCancellationCharges}
//           onClose={() => setShowCancellationCharges(false)}
//           cancellationData={cancellationData}
//           bookingDetails={booking}
//           onConfirmCancel={handleConfirmCancellation}
//           isLoading={isCancelling}
//           error={cancellationError}
//           remarks={cancellationRemarks}
//           bookingId={booking?.bookingId || booking?._id}
//           cancellationPayload={cancellationPayload}
//         />
//       )}
//     </>
//   );
// };

// export default InsuranceBookingDetailsModal;
























// // InsuranceBookingDetailsModal.jsx
// import React, { useState } from 'react';
// import InsuranceCancellationModal from './InsuranceCancellationModal';
// import InsuranceCancellationChargesModal from './InsuranceCancellationChargesModal';

// const getStatusColor = (status) => {
//   const statusString = typeof status === 'string' ? status : '';
//   const colors = {
//     confirmed: 'bg-green-100 text-green-800',
//     pending: 'bg-yellow-100 text-yellow-800',
//     completed: 'bg-blue-100 text-blue-800',
//     cancelled: 'bg-red-100 text-red-800',
//     success: 'bg-green-100 text-green-800',
//     initiated: 'bg-yellow-100 text-yellow-800'
//   };
//   return colors[statusString?.toLowerCase()] || 'bg-gray-100 text-gray-800';
// };

// const getTypeIcon = () => '🛡️';

// const formatDate = (dateString) => {
//   if (!dateString) return 'N/A';
//   return new Date(dateString).toLocaleDateString('en-US', {
//     month: 'long',
//     day: 'numeric',
//     year: 'numeric'
//   });
// };

// const formatDateTime = (dateTimeString) => {
//   if (!dateTimeString) return 'N/A';
//   return new Date(dateTimeString).toLocaleString('en-US', {
//     month: 'long',
//     day: 'numeric',
//     year: 'numeric',
//     hour: '2-digit',
//     minute: '2-digit'
//   });
// };

// const formatCurrency = (amount) => {
//   if (!amount && amount !== 0) return '₹ 0.00';
//   return `₹ ${amount?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
// };

// const InsuranceBookingDetailsModal = ({ booking, onClose, onCancelSuccess }) => {
//   const [showCancelModal, setShowCancelModal] = useState(false);
//   const [showCancellationCharges, setShowCancellationCharges] = useState(false);
//   const [cancellationData, setCancellationData] = useState(null);
//   const [cancellationRemarks, setCancellationRemarks] = useState('');
//   const [cancellationPayload, setCancellationPayload] = useState(null);

//   if (!booking) {
//     return (
//       <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//         <div className="bg-white rounded-xl max-w-4xl w-full p-12 text-center">
//           <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
//           <p className="text-gray-600">Loading booking details...</p>
//         </div>
//       </div>
//     );
//   }

//   const handleOpenCancelModal = () => {
//     setShowCancelModal(true);
//   };

//   const handleProceedToCharges = (data) => {
//     setCancellationData(data.charges);
//     setCancellationRemarks(data.remarks);
//     setCancellationPayload(data.cancellationPayload);
//     setShowCancelModal(false);
//     setShowCancellationCharges(true);
//   };

//   const travellers = booking?.travellers || [];
//   const totalAmount = booking?.amount || booking?.totalPrice || 0;
//   const bookingStatus = typeof booking?.status === 'string' ? booking.status.toLowerCase() : '';

//   // Extract policy benefits from the response
//   const policyBenefits = booking?.tjBookingDetailsResponse?.itemInfos?.INSURANCE?.iinfo?.pli?.[0]?.pi?.[0]?.pbft || [];
//   const insuranceBenefits = policyBenefits.filter(b => b.type === 'INSURANCE_BENEFIT');
//   const assistanceBenefits = policyBenefits.filter(b => b.type === 'ASSISTANCE_BENEFIT');

//   return (
//     <>
//       <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//         <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
//           <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
//             <h2 className="text-xl font-bold text-gray-900">Insurance Booking Details</h2>
//             <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
//               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//               </svg>
//             </button>
//           </div>

//           <div className="p-6">
//             {/* Hero Image */}
//             <div className="relative h-48 rounded-lg overflow-hidden mb-6">
//               <img
//                 src="https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=500"
//                 alt="Insurance"
//                 className="w-full h-full object-cover"
//               />
//               <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-sm font-semibold shadow-md flex items-center gap-1">
//                 <span>{getTypeIcon()}</span>
//                 <span className="text-gray-800">Travel Insurance</span>
//               </div>
//               <div className="absolute top-3 right-3">
//                 <span className={`inline-block px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm ${getStatusColor(booking?.status)}`}>
//                   {booking?.status || 'Unknown'}
//                 </span>
//               </div>
//             </div>

//             {/* Booking Info */}
//             <div className="mb-6">
//               <h3 className="text-2xl font-bold text-gray-900 mb-2">Travel Insurance Policy</h3>
//               <p className="text-gray-600 mb-1">Insured: {travellers.map(t => `${t.fn || t.firstName} ${t.ln || t.lastName}`).join(', ')}</p>
//               <p className="text-sm text-gray-500">Policy ID: {booking?.bookingId || booking?._id}</p>
//               <p className="text-sm text-gray-500">Booked on: {formatDateTime(booking?.createdAt)}</p>
//             </div>

//             {/* Policy Coverage Details */}
//             {insuranceBenefits.length > 0 && (
//               <div className="mb-6">
//                 <h4 className="font-semibold text-gray-900 mb-3">Insurance Coverage</h4>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//                   {insuranceBenefits.slice(0, 8).map((benefit, idx) => (
//                     <div key={idx} className="bg-blue-50 p-3 rounded-lg">
//                       <p className="font-semibold text-sm text-blue-800">{benefit.name}</p>
//                       {benefit.sumins && (
//                         <p className="text-xs text-blue-600 mt-1">Coverage: {benefit.sumins}</p>
//                       )}
//                       {benefit.dsc && (
//                         <p className="text-xs text-gray-600 mt-1 line-clamp-2">{benefit.dsc}</p>
//                       )}
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {/* Assistance Benefits */}
//             {assistanceBenefits.length > 0 && (
//               <div className="mb-6">
//                 <h4 className="font-semibold text-gray-900 mb-3">Assistance Services</h4>
//                 <div className="flex flex-wrap gap-2">
//                   {assistanceBenefits.map((benefit, idx) => (
//                     <span key={idx} className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded-full">
//                       {benefit.name}
//                     </span>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {/* Price Summary */}
//             <div className="mb-6">
//               <h4 className="font-semibold text-gray-900 mb-3">Price Summary</h4>
//               <div className="bg-gray-50 p-4 rounded-lg">
//                 <div className="flex justify-between mb-2">
//                   <span className="text-gray-600">Premium Amount</span>
//                   <span className="font-semibold">{formatCurrency(totalAmount)}</span>
//                 </div>
//                 <div className="flex justify-between mb-2">
//                   <span className="text-gray-600">GST (18%)</span>
//                   <span className="font-semibold">{formatCurrency(totalAmount * 0.18)}</span>
//                 </div>
//                 <div className="flex justify-between font-bold border-t pt-2 mt-2">
//                   <span>Total Paid</span>
//                   <span className="text-green-600 text-xl">{formatCurrency(totalAmount)}</span>
//                 </div>
//               </div>
//             </div>

//             {/* Traveller Details */}
//             {travellers.length > 0 && (
//               <div className="mb-6">
//                 <h4 className="font-semibold text-gray-900 mb-3">Traveller Details</h4>
//                 <div className="space-y-3">
//                   {travellers.map((traveller, index) => (
//                     <div key={index} className="bg-gray-50 p-3 rounded-lg">
//                       <p className="font-semibold">
//                         {traveller.fn || traveller.firstName} {traveller.ln || traveller.lastName}
//                       </p>
//                       <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
//                         <p className="text-gray-600">Age: <span className="text-gray-900">{traveller.age || 'N/A'}</span></p>
//                         <p className="text-gray-600">Gender: <span className="text-gray-900">{traveller.gen || traveller.gender || 'N/A'}</span></p>
//                         <p className="text-gray-600 col-span-2">Email: <span className="text-gray-900">{traveller.eid || traveller.email || 'N/A'}</span></p>
//                         <p className="text-gray-600 col-span-2">Phone: <span className="text-gray-900">{traveller.pnum || traveller.phone || 'N/A'}</span></p>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {/* Action Buttons */}
//             <div className="flex gap-3 border-t border-gray-200 pt-6">
//               <button
//                 onClick={onClose}
//                 className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
//               >
//                 Close
//               </button>
//               {bookingStatus !== 'cancelled' && (
//                 <button
//                   onClick={handleOpenCancelModal}
//                   className="flex-1 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors font-medium"
//                 >
//                   Cancel Policy
//                 </button>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Modals */}
//       {showCancelModal && (
//         <InsuranceCancellationModal
//           booking={booking}
//           isOpen={showCancelModal}
//           onClose={() => setShowCancelModal(false)}
//           onProceed={handleProceedToCharges}
//         />
//       )}

//       {showCancellationCharges && cancellationData && (
//         <InsuranceCancellationChargesModal
//           isOpen={showCancellationCharges}
//           onClose={() => setShowCancellationCharges(false)}
//           cancellationData={cancellationData}
//           bookingDetails={booking}
//           onCancelSuccess={onCancelSuccess}
//           remarks={cancellationRemarks}
//           bookingId={booking?.bookingId || booking?._id}
//           cancellationPayload={cancellationPayload}
//         />
//       )}
//     </>
//   );
// };

// export default InsuranceBookingDetailsModal;























// InsuranceBookingDetailsModal.tsx
import React, { useState, useEffect } from 'react';
import InsuranceCancellationModal from './InsuranceCancellationModal';
import InsuranceCancellationChargesModal from './InsuranceCancellationChargesModal';
import { getInsuranceBookingById } from '@/api/insuranceService.api';

const getStatusColor = (status) => {
  const statusString = typeof status === 'string' ? status : '';
  const colors = {
    confirmed: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-blue-100 text-blue-800',
    cancelled: 'bg-red-100 text-red-800',
    success: 'bg-green-100 text-green-800',
    SUCCESS: 'bg-green-100 text-green-800',
    initiated: 'bg-yellow-100 text-yellow-800',
    INITIATED: 'bg-yellow-100 text-yellow-800'
  };
  return colors[statusString] || colors[statusString?.toUpperCase()] || 'bg-gray-100 text-gray-800';
};

const getTypeIcon = () => '🛡️';

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
};

const formatDateTime = (dateTimeString) => {
  if (!dateTimeString) return 'N/A';
  return new Date(dateTimeString).toLocaleString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const formatCurrency = (amount) => {
  if (!amount && amount !== 0) return '₹ 0.00';
  return `₹ ${amount?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const InsuranceBookingDetailsModal = ({ booking, onClose, onCancelSuccess }) => {
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showCancellationCharges, setShowCancellationCharges] = useState(false);
  const [cancellationData, setCancellationData] = useState(null);
  const [cancellationRemarks, setCancellationRemarks] = useState('');
  const [cancellationPayload, setCancellationPayload] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fullBooking, setFullBooking] = useState(null);

  // Fetch full booking details if only partial data is passed
  useEffect(() => {
    const fetchFullDetails = async () => {
      if (!booking) return;
      
      // If booking already has full details, use it
      if (booking.tjBookingDetailsResponse || booking.tjBookResponse) {
        setFullBooking(booking);
        return;
      }
      
      // Otherwise fetch from API
      setLoading(true);
      try {
        const bookingId = booking?.bookingId || booking?._id;
        if (bookingId) {
          const response = await getInsuranceBookingById(bookingId);
          console.log('Fetched full booking details:', response);
          setFullBooking(response?.data || response);
        } else {
          setFullBooking(booking);
        }
      } catch (error) {
        console.error('Error fetching full booking details:', error);
        setFullBooking(booking);
      } finally {
        setLoading(false);
      }
    };
    
    fetchFullDetails();
  }, [booking]);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-4xl w-full p-12 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">Loading booking details...</p>
        </div>
      </div>
    );
  }

  if (!fullBooking && !booking) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-4xl w-full p-12 text-center">
          <p className="text-gray-600">No booking details available</p>
          <button onClick={onClose} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg">Close</button>
        </div>
      </div>
    );
  }

  const currentBooking = fullBooking || booking;
  
  // Extract data from different possible response structures
  const travellers = currentBooking?.travellers || [];
  const totalAmount = currentBooking?.amount || currentBooking?.totalPrice || 0;
  const bookingStatus = currentBooking?.status || 'Unknown';
  const bookingId = currentBooking?.bookingId || currentBooking?._id;
  const createdAt = currentBooking?.createdAt || currentBooking?.order?.createdOn;
  
  // Extract policy benefits from the response (from your backend JSON structure)
  const tjDetails = currentBooking?.tjBookingDetailsResponse || currentBooking?.tjBookResponse;
  const insuranceInfo = tjDetails?.itemInfos?.INSURANCE?.iinfo;
  const policyData = insuranceInfo?.pli?.[0]?.pi?.[0];
  const policyBenefits = policyData?.pbft || [];
  
  const insuranceBenefits = policyBenefits.filter(b => b.type === 'INSURANCE_BENEFIT');
  const assistanceBenefits = policyBenefits.filter(b => b.type === 'ASSISTANCE_BENEFIT');
  const policyName = policyData?.pn || policyData?.pi || 'Travel Insurance';
  const coverageRegion = policyData?.rname || 'Worldwide';

  const handleOpenCancelModal = () => {
    setShowCancelModal(true);
  };

  const handleProceedToCharges = (data) => {
    setCancellationData(data.charges);
    setCancellationRemarks(data.remarks);
    setCancellationPayload(data.cancellationPayload);
    setShowCancelModal(false);
    setShowCancellationCharges(true);
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Insurance Booking Details</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="p-6">
            {/* Hero Image */}
            <div className="relative h-48 rounded-lg overflow-hidden mb-6">
              <img
                src="https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=500"
                alt="Insurance"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-sm font-semibold shadow-md flex items-center gap-1">
                <span>{getTypeIcon()}</span>
                <span className="text-gray-800">Travel Insurance</span>
              </div>
              <div className="absolute top-3 right-3">
                <span className={`inline-block px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm ${getStatusColor(bookingStatus)}`}>
                  {bookingStatus}
                </span>
              </div>
            </div>

            {/* Policy Info - Booking Details */}
            <div className="mb-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">{policyName}</h3>
              <p className="text-sm text-blue-600 mb-1">Coverage: {coverageRegion}</p>
              <p className="text-gray-600 mb-1">
                Insured: {travellers.map(t => `${t.fn || t.firstName || ''} ${t.ln || t.lastName || ''}`.trim()).join(', ') || 'N/A'}
              </p>
              <p className="text-sm text-gray-500">Policy ID: {bookingId}</p>
              {createdAt && <p className="text-sm text-gray-500">Booked on: {formatDateTime(createdAt)}</p>}
            </div>

            {/* Policy Coverage Details */}
            {insuranceBenefits.length > 0 && (
              <div className="mb-6">
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  Insurance Coverage
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {insuranceBenefits.slice(0, 8).map((benefit, idx) => (
                    <div key={idx} className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                      <p className="font-semibold text-sm text-blue-800">{benefit.name}</p>
                      {benefit.sumins && (
                        <p className="text-xs text-blue-600 mt-1 font-medium">Coverage: {benefit.sumins}</p>
                      )}
                      {benefit.dsc && (
                        <p className="text-xs text-gray-600 mt-1 line-clamp-2">{benefit.dsc}</p>
                      )}
                    </div>
                  ))}
                </div>
                {insuranceBenefits.length > 8 && (
                  <p className="text-xs text-gray-500 mt-2 text-center">+ {insuranceBenefits.length - 8} more benefits</p>
                )}
              </div>
            )}

            {/* Assistance Benefits */}
            {assistanceBenefits.length > 0 && (
              <div className="mb-6">
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  Assistance Services
                </h4>
                <div className="flex flex-wrap gap-2">
                  {assistanceBenefits.map((benefit, idx) => (
                    <span key={idx} className="text-xs bg-purple-50 text-purple-700 px-3 py-1.5 rounded-full border border-purple-100">
                      {benefit.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Price Summary */}
            <div className="mb-6">
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Price Summary
              </h4>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Premium Amount</span>
                  <span className="font-semibold">{formatCurrency(totalAmount)}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">GST (18%)</span>
                  <span className="font-semibold">{formatCurrency(totalAmount * 0.18)}</span>
                </div>
                <div className="flex justify-between font-bold border-t pt-2 mt-2">
                  <span>Total Paid</span>
                  <span className="text-green-600 text-xl">{formatCurrency(totalAmount)}</span>
                </div>
              </div>
            </div>

            {/* Traveller Details */}
            {travellers.length > 0 && (
              <div className="mb-6">
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Insured Person(s)
                </h4>
                <div className="space-y-3">
                  {travellers.map((traveller, index) => (
                    <div key={index} className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                      <p className="font-semibold text-gray-900">
                        {traveller.fn || traveller.firstName} {traveller.ln || traveller.lastName}
                      </p>
                      <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                        <p className="text-gray-600">Age: <span className="text-gray-900">{traveller.age || 'N/A'}</span></p>
                        <p className="text-gray-600">Gender: <span className="text-gray-900">{traveller.gen || traveller.gender || 'N/A'}</span></p>
                        <p className="text-gray-600 col-span-2">Email: <span className="text-gray-900 break-all">{traveller.eid || traveller.email || 'N/A'}</span></p>
                        <p className="text-gray-600 col-span-2">Phone: <span className="text-gray-900">{traveller.pnum || traveller.phone || 'N/A'}</span></p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Nominee Details if available */}
            {travellers.some(t => t.ni && t.ni.length > 0) && (
              <div className="mb-6">
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Nominee Details
                </h4>
                {travellers.map((traveller, idx) => (
                  traveller.ni && traveller.ni.map((nominee, nIdx) => (
                    <div key={`${idx}-${nIdx}`} className="bg-red-50 p-3 rounded-lg border border-red-100">
                      <p className="font-semibold text-gray-900">{nominee.nn || nominee.name}</p>
                      <p className="text-sm text-gray-600">Relationship: {nominee.nr || nominee.relation || 'Legal Heir'}</p>
                    </div>
                  ))
                ))}
              </div>
            )}

            {/* Important Documents / Contact Info */}
            <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h4 className="font-semibold text-yellow-800 mb-2 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Important Information
              </h4>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li>• Policy document will be sent to your registered email within 24 hours</li>
                <li>• For claims, please contact our 24/7 assistance hotline</li>
                <li>• Keep your policy ID handy for any service requests</li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 border-t border-gray-200 pt-6">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
              >
                Close
              </button>
              {bookingStatus !== 'cancelled' && bookingStatus !== 'CANCELLED' && (
                <button
                  onClick={handleOpenCancelModal}
                  className="flex-1 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors font-medium"
                >
                  Cancel Policy
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showCancelModal && (
        <InsuranceCancellationModal
          booking={currentBooking}
          isOpen={showCancelModal}
          onClose={() => setShowCancelModal(false)}
          onProceed={handleProceedToCharges}
        />
      )}

      {showCancellationCharges && cancellationData && (
        <InsuranceCancellationChargesModal
          isOpen={showCancellationCharges}
          onClose={() => setShowCancellationCharges(false)}
          cancellationData={cancellationData}
          bookingDetails={currentBooking}
          onCancelSuccess={onCancelSuccess}
          remarks={cancellationRemarks}
          bookingId={bookingId}
          cancellationPayload={cancellationPayload}
        />
      )}
    </>
  );
};

export default InsuranceBookingDetailsModal;