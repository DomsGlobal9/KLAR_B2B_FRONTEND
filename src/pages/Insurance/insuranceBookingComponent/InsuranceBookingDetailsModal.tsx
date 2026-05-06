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
























// InsuranceBookingDetailsModal.jsx
import React, { useState } from 'react';
import InsuranceCancellationModal from './InsuranceCancellationModal';
import InsuranceCancellationChargesModal from './InsuranceCancellationChargesModal';

const getStatusColor = (status) => {
  const statusString = typeof status === 'string' ? status : '';
  const colors = {
    confirmed: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-blue-100 text-blue-800',
    cancelled: 'bg-red-100 text-red-800',
    success: 'bg-green-100 text-green-800',
    initiated: 'bg-yellow-100 text-yellow-800'
  };
  return colors[statusString?.toLowerCase()] || 'bg-gray-100 text-gray-800';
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

  if (!booking) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-4xl w-full p-12 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">Loading booking details...</p>
        </div>
      </div>
    );
  }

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

  const travellers = booking?.travellers || [];
  const totalAmount = booking?.amount || booking?.totalPrice || 0;
  const bookingStatus = typeof booking?.status === 'string' ? booking.status.toLowerCase() : '';

  // Extract policy benefits from the response
  const policyBenefits = booking?.tjBookingDetailsResponse?.itemInfos?.INSURANCE?.iinfo?.pli?.[0]?.pi?.[0]?.pbft || [];
  const insuranceBenefits = policyBenefits.filter(b => b.type === 'INSURANCE_BENEFIT');
  const assistanceBenefits = policyBenefits.filter(b => b.type === 'ASSISTANCE_BENEFIT');

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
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
                <span className={`inline-block px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm ${getStatusColor(booking?.status)}`}>
                  {booking?.status || 'Unknown'}
                </span>
              </div>
            </div>

            {/* Booking Info */}
            <div className="mb-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Travel Insurance Policy</h3>
              <p className="text-gray-600 mb-1">Insured: {travellers.map(t => `${t.fn || t.firstName} ${t.ln || t.lastName}`).join(', ')}</p>
              <p className="text-sm text-gray-500">Policy ID: {booking?.bookingId || booking?._id}</p>
              <p className="text-sm text-gray-500">Booked on: {formatDateTime(booking?.createdAt)}</p>
            </div>

            {/* Policy Coverage Details */}
            {insuranceBenefits.length > 0 && (
              <div className="mb-6">
                <h4 className="font-semibold text-gray-900 mb-3">Insurance Coverage</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {insuranceBenefits.slice(0, 8).map((benefit, idx) => (
                    <div key={idx} className="bg-blue-50 p-3 rounded-lg">
                      <p className="font-semibold text-sm text-blue-800">{benefit.name}</p>
                      {benefit.sumins && (
                        <p className="text-xs text-blue-600 mt-1">Coverage: {benefit.sumins}</p>
                      )}
                      {benefit.dsc && (
                        <p className="text-xs text-gray-600 mt-1 line-clamp-2">{benefit.dsc}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Assistance Benefits */}
            {assistanceBenefits.length > 0 && (
              <div className="mb-6">
                <h4 className="font-semibold text-gray-900 mb-3">Assistance Services</h4>
                <div className="flex flex-wrap gap-2">
                  {assistanceBenefits.map((benefit, idx) => (
                    <span key={idx} className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded-full">
                      {benefit.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Price Summary */}
            <div className="mb-6">
              <h4 className="font-semibold text-gray-900 mb-3">Price Summary</h4>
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
                <h4 className="font-semibold text-gray-900 mb-3">Traveller Details</h4>
                <div className="space-y-3">
                  {travellers.map((traveller, index) => (
                    <div key={index} className="bg-gray-50 p-3 rounded-lg">
                      <p className="font-semibold">
                        {traveller.fn || traveller.firstName} {traveller.ln || traveller.lastName}
                      </p>
                      <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                        <p className="text-gray-600">Age: <span className="text-gray-900">{traveller.age || 'N/A'}</span></p>
                        <p className="text-gray-600">Gender: <span className="text-gray-900">{traveller.gen || traveller.gender || 'N/A'}</span></p>
                        <p className="text-gray-600 col-span-2">Email: <span className="text-gray-900">{traveller.eid || traveller.email || 'N/A'}</span></p>
                        <p className="text-gray-600 col-span-2">Phone: <span className="text-gray-900">{traveller.pnum || traveller.phone || 'N/A'}</span></p>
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
              {bookingStatus !== 'cancelled' && (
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
          booking={booking}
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
          bookingDetails={booking}
          onCancelSuccess={onCancelSuccess}
          remarks={cancellationRemarks}
          bookingId={booking?.bookingId || booking?._id}
          cancellationPayload={cancellationPayload}
        />
      )}
    </>
  );
};

export default InsuranceBookingDetailsModal;