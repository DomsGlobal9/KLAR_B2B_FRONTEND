import React, { useState } from 'react';
import { confirmCancellation } from "../../api/flights.api";

interface CancellationCharge {
  type?: string;
  amount?: number;
  description?: string;
  passengerName?: string;
  passengerType?: string;
  segmentInfo?: string;
}

interface CancellationBreakdown {
  totalAmount: number;
  cancellationFee: number;
  refundAmount: number;
  charges?: CancellationCharge[];
  breakdown?: {
    perPassenger?: CancellationCharge[];
    perSegment?: CancellationCharge[];
    taxes?: CancellationCharge[];
    penalties?: CancellationCharge[];
  };
}

interface CancellationChargesDisplayModalProps {
  isOpen: boolean;
  onClose: () => void;
  cancellationData: any; // The response from the API
  bookingDetails?: any; // Optional booking details for context
  onConfirmCancel?: () => Promise<void>; // Optional confirm cancel handler
  isLoading?: boolean;
  error?: string | null;
  remarks?: string;
  bookingId?: string; // Added remarks prop
}

const CancellationChargesDisplayModal: React.FC<CancellationChargesDisplayModalProps> = ({
  isOpen,
  onClose,
  cancellationData,
  bookingDetails,
  onConfirmCancel,
  isLoading: externalLoading = false,
  error: externalError = null,
  remarks: externalRemarks = '',
  bookingId: propBookingId,
}) => {
  const [confirmed, setConfirmed] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [internalError, setInternalError] = useState<string | null>(null);

  // Add this inside the component, after the useState declarations
// Check if this is an error response
const isErrorResponse = cancellationData?.error === true;
const errorMessage = isErrorResponse ? cancellationData?.message : null;
const allowCancellation = isErrorResponse ? cancellationData?.allowCancellation : true;

// If it's an error response but still allow cancellation
if (isErrorResponse && allowCancellation) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[90] p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
        {/* Header */}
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

        {/* Warning Content */}
        <div className="p-6">
          <div className="w-16 h-16 mx-auto mb-4 bg-orange-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h4 className="text-lg font-semibold text-gray-900 mb-2 text-center">Unable to Fetch Cancellation Charges</h4>
          <p className="text-gray-600 mb-4 text-center">{errorMessage}</p>
          
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
            <p className="text-sm text-amber-800">
              <strong>Note:</strong> We couldn't retrieve the cancellation charges at this moment. 
              You can still proceed with cancellation, but please note that standard cancellation policies will apply.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Go Back
            </button>
            {onConfirmCancel && (
              <button
                onClick={async () => {
                  setConfirmed(true);
                  await onConfirmCancel();
                }}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Proceed with Cancellation
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// If it's a critical error (no cancellation allowed)
if (isErrorResponse && !allowCancellation) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[90] p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
        {/* Header */}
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

        {/* Error Content */}
        <div className="p-6 text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h4 className="text-lg font-semibold text-gray-900 mb-2">Unable to Process Cancellation</h4>
          <p className="text-gray-600 mb-4">{errorMessage}</p>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

  if (!isOpen) return null;

  const formatCurrency = (amount: number) => {
    if (!amount && amount !== 0) return '₹ 0.00';
    return `₹ ${amount?.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  // Enhanced data extraction to handle the new response structure
  const responseData = cancellationData?.data || cancellationData;

  console.log('Cancellation Data received:', cancellationData);
  console.log('Response Data extracted:', responseData);
  console.log('Trips extracted:', responseData?.trips);

  // Extract booking details
  const bookingId = responseData?.bookingId ||
    cancellationData?.bookingId ||
    bookingDetails?.order?.bookingId ||
    bookingDetails?.bookingId;

  // Extract trips information
  const trips = responseData?.trips || [];
  console.log('Trips after extraction:', trips);

  // Calculate totals from trips data
  let totalBookingAmount = 0;
  let totalCancellationFee = 0;
  let totalRefundAmount = 0;

  const tripDetails = trips.map((trip: any) => {
    let tripTotalFare = 0;
    let tripCancellationFee = 0;
    let tripRefundAmount = 0;

    // Process amendment info for each passenger type
    if (trip.amendmentInfo) {
      Object.entries(trip.amendmentInfo).forEach(([passengerType, info]: [string, any]) => {
        const totalFare = info.totalFare || 0;
        const amendmentCharges = info.amendmentCharges || 0;
        const refundAmount = info.refundAmount || 0;

        tripTotalFare += totalFare;
        tripCancellationFee += amendmentCharges;
        tripRefundAmount += refundAmount;
      });
    }

    totalBookingAmount += tripTotalFare;
    totalCancellationFee += tripCancellationFee;
    totalRefundAmount += tripRefundAmount;

    return {
      ...trip,
      totalFare: tripTotalFare,
      cancellationFee: tripCancellationFee,
      refundAmount: tripRefundAmount,
      passengerBreakdown: trip.amendmentInfo || {}
    };
  });

  // Use calculated values or fallback to direct values
  const totalAmount = totalBookingAmount ||
    responseData?.totalAmount ||
    cancellationData?.totalAmount || 0;

  const cancellationFee = totalCancellationFee ||
    responseData?.cancellationFee ||
    cancellationData?.cancellationFee || 0;

  const refundAmount = totalRefundAmount ||
    responseData?.refundAmount ||
    cancellationData?.refundAmount || 0;

  const remarks = externalRemarks ||
    responseData?.remarks ||
    cancellationData?.remarks || '';

  // Get passenger names for context
  const getPassengerNames = () => {
    if (!bookingDetails) return [];
    const itemInfos = bookingDetails?.itemInfos?.AIR || bookingDetails?.itemInfos;
    const travellerInfos = itemInfos?.travellerInfos || bookingDetails?.travellerInfo || [];
    return travellerInfos.map((t: any) => `${t.ti || ''} ${t.fN || ''} ${t.lN || ''}`.trim());
  };

  const passengerNames = getPassengerNames();

  // Check if booking is eligible for cancellation
  const isEligibleForCancellation = cancellationFee !== undefined && cancellationData !== null;

  // ✅ KEEP THIS SIMPLER VERSION
  const handleConfirmCancellation = async () => {
    if (!confirmed || isCancelling) return;

    setIsCancelling(true);
    setInternalError(null);

    try {
      // Just call the parent's handler - it will make the API call
      if (onConfirmCancel) {
        await onConfirmCancel();
      }
    } catch (err: any) {
      console.error('Error during cancellation:', err);

      const errorStatus = err.response?.status;
      const errorData = err.response?.data;
      const errorMessage = errorData?.message || errorData?.error || err.message || '';

      console.log('Error status:', errorStatus);
      console.log('Error data:', errorData);

      if (errorStatus === 400 && (errorMessage.toLowerCase().includes('pending') || errorData?.status === 'PENDING')) {
        setInternalError('Your cancellation request has been submitted and is pending processing. You will receive a confirmation once processed.');
      } else if (errorStatus === 400) {
        setInternalError(errorMessage || 'Your cancellation request has been submitted and is pending processing. You will receive a confirmation once processed.');
      } else {
        setInternalError(errorMessage || 'Failed to cancel booking. Please try again.');
      }
    } finally {
      setIsCancelling(false);
    }
  };

  // Determine if we're in a loading state
  const isLoading = externalLoading || isCancelling;
  const displayError = externalError || internalError;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[90] p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center">
              <svg
                className="w-5 h-5 text-orange-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900">Cancellation Charges Preview</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={isLoading}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {isLoading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-orange-600 mb-4"></div>
            <p className="text-gray-600">
              {isCancelling ? 'Processing cancellation...' : 'Fetching cancellation charges...'}
            </p>
          </div>
        ) : displayError ? (
          <div className="p-12 text-center">
            <div className="text-5xl mb-4">⚠️</div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">Unable to Process</h4>
            <p className="text-gray-600 mb-4">{displayError}</p>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
            >
              Close
            </button>
          </div>
        ) : !isEligibleForCancellation ? (
          <div className="p-12 text-center">
            <div className="text-5xl mb-4">🔒</div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">Cancellation Not Available</h4>
            <p className="text-gray-600 mb-4">
              This booking may not be eligible for cancellation or the cancellation period has passed.
            </p>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <div className="p-6 space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
                  <p className="text-sm text-blue-700 font-medium mb-1">Total Booking Amount</p>
                  <p className="text-2xl font-bold text-blue-900">{formatCurrency(totalAmount)}</p>
                </div>
                <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-4 border border-red-200">
                  <p className="text-sm text-red-700 font-medium mb-1">Total Cancellation Fee</p>
                  <p className="text-2xl font-bold text-red-900">- {formatCurrency(cancellationFee)}</p>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
                  <p className="text-sm text-green-700 font-medium mb-1">Total Refund Amount</p>
                  <p className="text-2xl font-bold text-green-900">{formatCurrency(refundAmount)}</p>
                </div>
              </div>

              {/* Booking Reference */}
              {bookingId && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Booking ID</p>
                  <p className="text-sm font-mono font-semibold text-gray-800">{bookingId}</p>
                </div>
              )}

              {/* Passenger Names */}
              {passengerNames.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Passengers
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {passengerNames.map((name: string, idx: React.Key) => (
                      <span key={idx} className="text-sm bg-gray-100 text-gray-700 px-3 py-1 rounded-full">
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Trip Details Section */}
              {trips.length > 0 && (
                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                    </svg>
                    Trip Details
                  </h4>

                  {tripDetails.map((trip: any, index: number) => (
                    <div key={index} className="border border-gray-200 rounded-lg overflow-hidden">
                      {/* Trip Header */}
                      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-3 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-semibold text-gray-800">
                              {trip.src} → {trip.dest}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              Departure: {trip.departureDate ? new Date(trip.departureDate).toLocaleString() : 'N/A'}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-gray-500">Flight Numbers</p>
                            <p className="text-sm font-medium text-gray-700">
                              {trip.flightNumbers?.join(', ') || 'N/A'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Airlines Info */}
                      {trip.airlines && trip.airlines.length > 0 && (
                        <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                          <p className="text-xs text-gray-500">Airlines</p>
                          <p className="text-sm font-medium text-gray-700">
                            {trip.airlines.join(', ')}
                          </p>
                        </div>
                      )}

                      {/* Passenger Type Breakdown */}
                      {trip.passengerBreakdown && Object.keys(trip.passengerBreakdown).length > 0 && (
                        <div className="divide-y divide-gray-100">
                          {Object.entries(trip.passengerBreakdown).map(([passengerType, details]: [string, any], idx: number) => (
                            <div key={idx} className="px-4 py-3">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-semibold text-gray-800">
                                  {passengerType} Passenger
                                </span>
                                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                                  {passengerType}
                                </span>
                              </div>
                              <div className="grid grid-cols-3 gap-3 text-sm">
                                <div>
                                  <p className="text-xs text-gray-500">Total Fare</p>
                                  <p className="font-semibold text-gray-800">
                                    {formatCurrency(details.totalFare || 0)}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-xs text-gray-500">Cancellation Fee</p>
                                  <p className="font-semibold text-red-600">
                                    - {formatCurrency(details.amendmentCharges || 0)}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-xs text-gray-500">Refund Amount</p>
                                  <p className="font-semibold text-green-600">
                                    {formatCurrency(details.refundAmount || 0)}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Trip Summary */}
                      <div className="bg-gray-50 px-4 py-3 border-t border-gray-200">
                        <div className="grid grid-cols-3 gap-3 text-sm">
                          <div>
                            <p className="text-xs text-gray-500">Trip Total</p>
                            <p className="font-semibold text-gray-800">
                              {formatCurrency(trip.totalFare)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Trip Cancellation Fee</p>
                            <p className="font-semibold text-red-600">
                              - {formatCurrency(trip.cancellationFee)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Trip Refund</p>
                            <p className="font-semibold text-green-600">
                              {formatCurrency(trip.refundAmount)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Remarks */}
              {remarks && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">Cancellation Reason</p>
                  <p className="text-sm text-gray-700">{remarks}</p>
                </div>
              )}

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
                    <span className="text-sm font-medium text-gray-700">
                      I confirm that I want to cancel this booking
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      This action is irreversible and cancellation charges will apply
                    </p>
                  </div>
                </label>
              </div>

              {/* Warning Message */}
              {/* <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className="text-sm font-semibold text-amber-800 mb-1">Important Notes:</p>
                    <ul className="text-xs text-amber-700 space-y-1 list-disc list-inside">
                      <li>This cancellation is subject to airline/partner policies</li>
                      <li>Refund may take 7-10 business days to reflect in your account</li>
                      <li>Cancellation charges are non-refundable</li>
                      <li>Once confirmed, this action cannot be undone</li>
                    </ul>
                  </div>
                </div>
              </div> */}
            </div>

            {/* Footer Buttons */}
            <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium text-sm"
                disabled={isCancelling}
              >
                Back to Booking
              </button>
              {onConfirmCancel && (
                <button
                  onClick={handleConfirmCancellation}
                  disabled={!confirmed || isCancelling}
                  className={`flex-1 px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors ${!confirmed || isCancelling
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-red-600 text-white hover:bg-red-700'
                    }`}
                >
                  {isCancelling ? 'Processing...' : 'Confirm Cancellation'}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CancellationChargesDisplayModal;