// // InsuranceCancellationChargesModal.jsx
// import React, { useState } from 'react';
// import { submitInsuranceCancellation } from '../../api/insuranceService.api';

// const InsuranceCancellationChargesModal = ({
//   isOpen,
//   onClose,
//   cancellationData,
//   bookingDetails,
//   onConfirmCancel,
//   isLoading: externalLoading = false,
//   error: externalError = null,
//   remarks: externalRemarks = '',
//   bookingId: propBookingId,
//   cancellationPayload,
// }) => {
//   const [confirmed, setConfirmed] = useState(false);
//   const [isCancelling, setIsCancelling] = useState(false);
//   const [internalError, setInternalError] = useState(null);

//   const extractErrorMessage = (data) => {
//     if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
//       const error = data.errors[0];
//       return error.details || error.message || 'An error occurred';
//     }
//     if (data?.status?.success === false && data?.errors?.length > 0) {
//       const error = data.errors[0];
//       return error.details || error.message || 'An error occurred';
//     }
//     if (data?.message) return data.message;
//     if (data?.error) return data.error;
//     if (typeof data === 'string') return data;
//     return 'Unable to process cancellation request';
//   };

//   const isErrorResponse = cancellationData?.error === true ||
//     cancellationData?.success === false ||
//     cancellationData?.status?.success === false;

//   let errorMessage = null;
//   if (isErrorResponse) {
//     errorMessage = extractErrorMessage(cancellationData);
//   }

//   const isCriticalError = isErrorResponse && (
//     errorMessage?.toLowerCase().includes('cancellation not allowed') ||
//     errorMessage?.toLowerCase().includes('contact support')
//   );

//   const allowCancellation = isErrorResponse ? !isCriticalError : true;

//   const handleConfirmCancellation = async () => {
//     if (!confirmed || isCancelling) return;

//     setIsCancelling(true);
//     setInternalError(null);

//     try {
//       if (cancellationPayload) {
//         console.log("Submitting insurance cancellation with payload:", cancellationPayload);
        
//         const response = await submitInsuranceCancellation(cancellationPayload);
//         console.log("Cancellation response:", response);
        
//         if (response?.success === false || response?.status === false) {
//           const errorMsg = response?.message || response?.errors?.[0]?.details || 'Cancellation failed';
//           throw new Error(errorMsg);
//         }
        
//         if (onConfirmCancel) {
//           await onConfirmCancel();
//         }
        
//         alert('Insurance policy cancelled successfully!');
//         onClose();
//       } else if (onConfirmCancel) {
//         await onConfirmCancel();
//       } else {
//         throw new Error('No cancellation payload or confirm handler provided');
//       }
//     } catch (err) {
//       console.error('Error during cancellation:', err);
//       const errorMsg = err.response?.data?.message || 
//                        err.response?.data?.error ||
//                        err.message || 
//                        'Failed to cancel policy. Please try again.';
//       setInternalError(errorMsg);
//       alert(`Cancellation failed: ${errorMsg}`);
//     } finally {
//       setIsCancelling(false);
//     }
//   };

//   if (isErrorResponse && allowCancellation) {
//     return (
//       <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[90] p-4">
//         <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
//           <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
//             <div className="flex items-center gap-3">
//               <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center">
//                 <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
//                 </svg>
//               </div>
//               <h3 className="text-lg font-bold text-gray-900">Cancellation Warning</h3>
//             </div>
//             <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
//               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//               </svg>
//             </button>
//           </div>

//           <div className="p-6">
//             <div className="w-16 h-16 mx-auto mb-4 bg-orange-100 rounded-full flex items-center justify-center">
//               <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
//               </svg>
//             </div>
//             <h4 className="text-lg font-semibold text-gray-900 mb-2 text-center">Unable to Fetch Cancellation Charges</h4>
//             <p className="text-gray-600 mb-4 text-center">{errorMessage || 'Request failed'}</p>

//             <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
//               <p className="text-sm text-amber-800">
//                 <strong>Note:</strong> You can still proceed with cancellation, but standard policy terms will apply.
//               </p>
//             </div>

//             <div className="flex gap-3">
//               <button onClick={onClose} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
//                 Go Back
//               </button>
//               <button
//                 onClick={handleConfirmCancellation}
//                 disabled={isCancelling}
//                 className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
//               >
//                 {isCancelling ? 'Processing...' : 'Proceed with Cancellation'}
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   if (isErrorResponse && !allowCancellation) {
//     return (
//       <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[90] p-4">
//         <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
//           <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
//             <div className="flex items-center gap-3">
//               <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center">
//                 <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
//                 </svg>
//               </div>
//               <h3 className="text-lg font-bold text-gray-900">Cancellation Unavailable</h3>
//             </div>
//             <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
//               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//               </svg>
//             </button>
//           </div>

//           <div className="p-6 text-center">
//             <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
//               <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
//               </svg>
//             </div>
//             <h4 className="text-lg font-semibold text-gray-900 mb-2">Unable to Process Cancellation</h4>
//             <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4 text-left">
//               <p className="text-sm text-red-800 font-medium mb-1">Error Details:</p>
//               <p className="text-sm text-red-700">{errorMessage || 'Cancellation is not available for this policy'}</p>
//             </div>
//             <button onClick={onClose} className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
//               Close
//             </button>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   if (!isOpen) return null;

//   const formatCurrency = (amount) => {
//     if (!amount && amount !== 0) return '₹ 0.00';
//     return `₹ ${amount?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
//   };

//   const responseData = cancellationData?.data || cancellationData;

//   const totalAmount = responseData?.totalAmount || cancellationData?.totalAmount || 0;
//   const cancellationFee = responseData?.cancellationFee || cancellationData?.cancellationFee || 0;
//   const refundAmount = responseData?.refundAmount || cancellationData?.refundAmount || 0;
//   const remarks = externalRemarks || responseData?.remarks || cancellationData?.remarks || '';

//   const isLoading = externalLoading || isCancelling;
//   const displayError = externalError || internalError;

//   // Extract policy benefits for display
//   const policyName = bookingDetails?.productId || responseData?.policyName || 'Travel Insurance';
//   const policyNumber = propBookingId || bookingDetails?.bookingId;

//   return (
//     <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[90] p-4">
//       <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
//         <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
//           <div className="flex items-center gap-3">
//             <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center">
//               <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
//               </svg>
//             </div>
//             <h3 className="text-xl font-bold text-gray-900">Policy Cancellation Preview</h3>
//           </div>
//           <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors" disabled={isLoading}>
//             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//             </svg>
//           </button>
//         </div>

//         {isLoading ? (
//           <div className="p-12 text-center">
//             <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-orange-600 mb-4"></div>
//             <p className="text-gray-600">
//               {isCancelling ? 'Processing cancellation...' : 'Calculating cancellation charges...'}
//             </p>
//           </div>
//         ) : displayError ? (
//           <div className="p-12 text-center">
//             <div className="text-5xl mb-4">⚠️</div>
//             <h4 className="text-lg font-semibold text-gray-900 mb-2">Unable to Process</h4>
//             <p className="text-gray-600 mb-4">{displayError}</p>
//             <button onClick={onClose} className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors">
//               Close
//             </button>
//           </div>
//         ) : (
//           <>
//             <div className="p-6 space-y-6">
//               {/* Amount Summary Cards */}
//               <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                 <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
//                   <p className="text-sm text-blue-700 font-medium mb-1">Premium Paid</p>
//                   <p className="text-2xl font-bold text-blue-900">{formatCurrency(totalAmount)}</p>
//                 </div>
//                 <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-4 border border-red-200">
//                   <p className="text-sm text-red-700 font-medium mb-1">Cancellation Fee</p>
//                   <p className="text-2xl font-bold text-red-900">- {formatCurrency(cancellationFee)}</p>
//                 </div>
//                 <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
//                   <p className="text-sm text-green-700 font-medium mb-1">Refund Amount</p>
//                   <p className="text-2xl font-bold text-green-900">{formatCurrency(refundAmount)}</p>
//                 </div>
//               </div>

//               {/* Policy Details */}
//               <div className="bg-gray-50 rounded-lg p-4">
//                 <div className="grid grid-cols-2 gap-4">
//                   <div>
//                     <p className="text-xs text-gray-500">Policy Name</p>
//                     <p className="text-sm font-semibold text-gray-800">{policyName}</p>
//                   </div>
//                   <div>
//                     <p className="text-xs text-gray-500">Policy Number</p>
//                     <p className="text-sm font-mono font-semibold text-gray-800">{policyNumber}</p>
//                   </div>
//                 </div>
//               </div>

//               {/* Insured Person Details */}
//               {bookingDetails?.travellers && bookingDetails.travellers.length > 0 && (
//                 <div>
//                   <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
//                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
//                     </svg>
//                     Insured Person(s)
//                   </h4>
//                   <div className="flex flex-wrap gap-2">
//                     {bookingDetails.travellers.map((traveller, idx) => (
//                       <span key={idx} className="text-sm bg-gray-100 text-gray-700 px-3 py-1 rounded-full">
//                         {traveller.fn || traveller.firstName} {traveller.ln || traveller.lastName}
//                       </span>
//                     ))}
//                   </div>
//                 </div>
//               )}

//               {/* Cancellation Reason */}
//               {remarks && (
//                 <div className="bg-gray-50 rounded-lg p-4">
//                   <p className="text-xs text-gray-500 mb-1">Cancellation Reason</p>
//                   <p className="text-sm text-gray-700">{remarks}</p>
//                 </div>
//               )}

//               {/* Refund Timeline Note */}
//               <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
//                 <div className="flex items-start gap-2">
//                   <svg className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
//                     <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
//                   </svg>
//                   <p className="text-xs text-blue-700">
//                     Refund will be processed within 7-10 business days to your original payment method.
//                   </p>
//                 </div>
//               </div>

//               {/* Confirmation Checkbox */}
//               <div className="bg-gray-50 rounded-lg p-4">
//                 <label className="flex items-start gap-3 cursor-pointer">
//                   <input
//                     type="checkbox"
//                     className="mt-1 rounded text-red-600 focus:ring-red-500"
//                     checked={confirmed}
//                     onChange={(e) => setConfirmed(e.target.checked)}
//                     disabled={isCancelling}
//                   />
//                   <div>
//                     <span className="text-sm font-medium text-gray-700">I confirm that I want to cancel this insurance policy</span>
//                     <p className="text-xs text-gray-500 mt-1">This action is irreversible and cancellation charges will apply</p>
//                   </div>
//                 </label>
//               </div>
//             </div>

//             {/* Action Buttons */}
//             <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex gap-3">
//               <button
//                 onClick={onClose}
//                 className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium text-sm"
//                 disabled={isCancelling}
//               >
//                 Back to Policy
//               </button>
//               <button
//                 onClick={handleConfirmCancellation}
//                 disabled={!confirmed || isCancelling}
//                 className={`flex-1 px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors ${
//                   !confirmed || isCancelling
//                     ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
//                     : 'bg-red-600 text-white hover:bg-red-700'
//                 }`}
//               >
//                 {isCancelling ? 'Processing...' : 'Confirm Cancellation'}
//               </button>
//             </div>
//           </>
//         )}
//       </div>
//     </div>
//   );
// };

// export default InsuranceCancellationChargesModal;






















// InsuranceCancellationChargesModal.jsx
import React, { useState } from 'react';
import { cancelInsuranceAmendment } from '@/api/insuranceService.api';

const InsuranceCancellationChargesModal = ({
  isOpen,
  onClose,
  cancellationData,
  bookingDetails,
  onCancelSuccess,
  remarks: externalRemarks = '',
  bookingId: propBookingId,
  cancellationPayload,
}) => {
  const [confirmed, setConfirmed] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [internalError, setInternalError] = useState(null);

  const extractErrorMessage = (data) => {
    if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
      const error = data.errors[0];
      return error.details || error.message || 'An error occurred';
    }
    if (data?.status?.success === false && data?.errors?.length > 0) {
      const error = data.errors[0];
      return error.details || error.message || 'An error occurred';
    }
    if (data?.message) return data.message;
    if (data?.error) return data.error;
    if (typeof data === 'string') return data;
    return 'Unable to process cancellation request';
  };

  const isErrorResponse = cancellationData?.error === true ||
    cancellationData?.success === false ||
    cancellationData?.status?.success === false;

  let errorMessage = null;
  if (isErrorResponse) {
    errorMessage = extractErrorMessage(cancellationData);
  }

  const isCriticalError = isErrorResponse && (
    errorMessage?.toLowerCase().includes('cancellation not allowed') ||
    errorMessage?.toLowerCase().includes('contact support')
  );

  const allowCancellation = isErrorResponse ? !isCriticalError : true;

  const handleConfirmCancellation = async () => {
    if (!confirmed || isCancelling) return;

    setIsCancelling(true);
    setInternalError(null);

    try {
      if (cancellationPayload) {
        console.log("Submitting cancellation with payload:", cancellationPayload);
        
        // Call /amendment/cancel API
        const response = await cancelInsuranceAmendment(cancellationPayload);
        console.log("Cancellation response:", response);
        
        if (response?.success === false || response?.status === false) {
          const errorMsg = response?.message || response?.errors?.[0]?.details || 'Cancellation failed';
          throw new Error(errorMsg);
        }
        
        // Notify parent of successful cancellation
        if (onCancelSuccess && propBookingId) {
          onCancelSuccess(propBookingId);
        }
        
        alert('Insurance policy cancelled successfully!');
        onClose();
      } else {
        throw new Error('No cancellation payload provided');
      }
    } catch (err) {
      console.error('Error during cancellation:', err);
      const errorMsg = err.response?.data?.message || 
                       err.response?.data?.error ||
                       err.message || 
                       'Failed to cancel policy. Please try again.';
      setInternalError(errorMsg);
      alert(`Cancellation failed: ${errorMsg}`);
    } finally {
      setIsCancelling(false);
    }
  };

  if (isErrorResponse && allowCancellation) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[90] p-4">
        <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center">
                <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-900">Cancellation Warning</h3>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="p-6">
            <div className="w-16 h-16 mx-auto mb-4 bg-orange-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2 text-center">Unable to Fetch Cancellation Charges</h4>
            <p className="text-gray-600 mb-4 text-center">{errorMessage || 'Request failed'}</p>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
              <p className="text-sm text-amber-800">
                <strong>Note:</strong> You can still proceed with cancellation, but standard policy terms will apply.
              </p>
            </div>

            <div className="flex gap-3">
              <button onClick={onClose} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                Go Back
              </button>
              <button
                onClick={handleConfirmCancellation}
                disabled={isCancelling}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {isCancelling ? 'Processing...' : 'Proceed with Cancellation'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isErrorResponse && !allowCancellation) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[90] p-4">
        <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center">
                <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-900">Cancellation Unavailable</h3>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="p-6 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">Unable to Process Cancellation</h4>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4 text-left">
              <p className="text-sm text-red-800 font-medium mb-1">Error Details:</p>
              <p className="text-sm text-red-700">{errorMessage || 'Cancellation is not available for this policy'}</p>
            </div>
            <button onClick={onClose} className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isOpen) return null;

  const formatCurrency = (amount) => {
    if (!amount && amount !== 0) return '₹ 0.00';
    return `₹ ${amount?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const responseData = cancellationData?.data || cancellationData;

  const totalAmount = responseData?.totalAmount || cancellationData?.totalAmount || 0;
  const cancellationFee = responseData?.cancellationFee || cancellationData?.cancellationFee || 0;
  const refundAmount = responseData?.refundAmount || cancellationData?.refundAmount || 0;
  const remarks = externalRemarks || responseData?.remarks || cancellationData?.remarks || '';

  const isLoading = isCancelling;
  const displayError = internalError;

  const policyName = bookingDetails?.productId || responseData?.policyName || 'Travel Insurance';
  const policyNumber = propBookingId || bookingDetails?.bookingId;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[90] p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center">
              <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900">Policy Cancellation Preview</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors" disabled={isLoading}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {isLoading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-orange-600 mb-4"></div>
            <p className="text-gray-600">Processing cancellation...</p>
          </div>
        ) : displayError ? (
          <div className="p-12 text-center">
            <div className="text-5xl mb-4">⚠️</div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">Unable to Process</h4>
            <p className="text-gray-600 mb-4">{displayError}</p>
            <button onClick={onClose} className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors">
              Close
            </button>
          </div>
        ) : (
          <>
            <div className="p-6 space-y-6">
              {/* Amount Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
                  <p className="text-sm text-blue-700 font-medium mb-1">Premium Paid</p>
                  <p className="text-2xl font-bold text-blue-900">{formatCurrency(totalAmount)}</p>
                </div>
                <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-4 border border-red-200">
                  <p className="text-sm text-red-700 font-medium mb-1">Cancellation Fee</p>
                  <p className="text-2xl font-bold text-red-900">- {formatCurrency(cancellationFee)}</p>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
                  <p className="text-sm text-green-700 font-medium mb-1">Refund Amount</p>
                  <p className="text-2xl font-bold text-green-900">{formatCurrency(refundAmount)}</p>
                </div>
              </div>

              {/* Policy Details */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Policy Name</p>
                    <p className="text-sm font-semibold text-gray-800">{policyName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Policy Number</p>
                    <p className="text-sm font-mono font-semibold text-gray-800">{policyNumber}</p>
                  </div>
                </div>
              </div>

              {/* Insured Person Details */}
              {bookingDetails?.travellers && bookingDetails.travellers.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Insured Person(s)
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {bookingDetails.travellers.map((traveller, idx) => (
                      <span key={idx} className="text-sm bg-gray-100 text-gray-700 px-3 py-1 rounded-full">
                        {traveller.fn || traveller.firstName} {traveller.ln || traveller.lastName}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Cancellation Reason */}
              {remarks && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">Cancellation Reason</p>
                  <p className="text-sm text-gray-700">{remarks}</p>
                </div>
              )}

              {/* Refund Timeline Note */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <p className="text-xs text-blue-700">
                    Refund will be processed within 7-10 business days to your original payment method.
                  </p>
                </div>
              </div>

              {/* Confirmation Checkbox */}
              <div className="bg-gray-50 rounded-lg p-4">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-1 rounded text-red-600 focus:ring-red-500"
                    checked={confirmed}
                    onChange={(e) => setConfirmed(e.target.checked)}
                    disabled={isCancelling}
                  />
                  <div>
                    <span className="text-sm font-medium text-gray-700">I confirm that I want to cancel this insurance policy</span>
                    <p className="text-xs text-gray-500 mt-1">This action is irreversible and cancellation charges will apply</p>
                  </div>
                </label>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium text-sm"
                disabled={isCancelling}
              >
                Back to Policy
              </button>
              <button
                onClick={handleConfirmCancellation}
                disabled={!confirmed || isCancelling}
                className={`flex-1 px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors ${
                  !confirmed || isCancelling
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-red-600 text-white hover:bg-red-700'
                }`}
              >
                {isCancelling ? 'Processing...' : 'Confirm Cancellation'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default InsuranceCancellationChargesModal;